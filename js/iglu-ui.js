// iglu-ui.js — the igloo panel: look inside (built furniture is shown), build furniture from wood and choose the colours of the igloo, the furniture and more.
window.G = window.G || {};
(function (G) {
  const NAMES = { chair: 'Stuhl', table: 'Tisch', bed: 'Bett', sofa: 'Sofa', shelf: 'Regal', lamp: 'Lampe', plant: 'Pflanze', wardrobe: 'Schrank', fireplace: 'Kamin' };
  const KINDS = Object.keys(NAMES);
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false, openedAt = 0, built = '';         // built = for which house the buttons are (igloo or underwater house)
  const fresh = () => performance.now() - openedAt < 500;   // the tap/click that opened the panel must not also press a button under the finger

  const make = k => { const s = G.home.size(); if (!G.state.build(k)) return; G.scenes.toast(NAMES[k] + (G.home.size() > s ? ' gebaut, dein Haus wächst!' : ' gebaut')); render(); };

  function build() {
    if (built === G.state.house) return; built = G.state.house;
    $('igluBuild').innerHTML = KINDS.map(k => `<button type="button" data-k="${k}">${NAMES[k]} <small></small></button>`).join('');
    $('igluPaint').innerHTML = `<div class="paintRow"><span>Haus</span><div class="forms">${G.paint.FORMS.map(({ name: f }, i) => `<button type="button" class="formBtn" data-f="${i}">${f}</button>`).join('')}</div></div>` + Object.keys(G.paint.PARTS).map(part => `<div class="paintRow" data-part="${part}"><span>${G.paint.PARTS[part][0]}</span><div class="sw">${G.paint.list(part).map((c, i) => `<button type="button" class="swatch" data-i="${i}" title="${c[0]}" aria-label="${G.paint.PARTS[part][0]}: ${c[0]}" style="background:${c[1]}"></button>`).join('')}</div></div>`).join('');
    document.querySelectorAll('#iglu [data-k]').forEach(b => b.addEventListener('click', () => { if (!fresh()) make(b.dataset.k); }));
    document.querySelectorAll('#iglu .formBtn').forEach(b => b.addEventListener('click', () => { if (fresh()) return; G.state.setColor('form', +b.dataset.f); b.blur(); if (G.iglooRefresh) G.iglooRefresh(); render(); }));
    document.querySelectorAll('#iglu .swatch').forEach(b => b.addEventListener('click', () => {
      if (fresh()) return; G.state.setColor(b.closest('.paintRow').dataset.part, +b.dataset.i); b.blur(); if (G.iglooRefresh) G.iglooRefresh(); render();
    }));
  }
  function render() {
    build();
    const tex = G.art.interiorTexture(G.state.furniture), cv = $('igluView'), g = cv.getContext('2d');
    g.clearRect(0, 0, cv.width, cv.height); g.drawImage(tex.image, 0, 0, cv.width, cv.height); tex.dispose();
    const w = G.state.wood, f = G.state.furniture, total = KINDS.reduce((a, k) => a + f[k], 0);
    $('igluInfo').textContent = total ? G.paint.form().im + ': ' + KINDS.filter(k => f[k]).map(k => `${f[k]} ${NAMES[k]}`).join(', ') : G.paint.form().empty;
    document.querySelectorAll('#iglu [data-k]').forEach(b => { const c = G.state.cost(b.dataset.k); b.disabled = w < c; b.querySelector('small').textContent = `${c} Holz`; });
    $('igluTitle').textContent = G.paint.form().name; $('iglu').setAttribute('aria-label', G.paint.form().name);
    document.querySelectorAll('#iglu .paintRow[data-part]').forEach(r => {            // the names and the first colour go with the house shape
      const p = r.dataset.part, l = G.paint.label(p), c = G.paint.first(p), b = r.querySelector('.swatch');
      r.querySelector('span').textContent = l; b.style.background = c[1]; b.title = c[0];
      r.querySelectorAll('.swatch').forEach(q => q.setAttribute('aria-label', l + ': ' + q.title));
    });
    document.querySelectorAll('#iglu .paintRow').forEach(r => r.querySelectorAll('.swatch').forEach(b => b.classList.toggle('on', (G.state.colors[r.dataset.part] | 0) === +b.dataset.i)));
    document.querySelectorAll('#iglu .formBtn').forEach(b => b.classList.toggle('on', (G.state.colors.form | 0) === +b.dataset.f));
    $('igluHave').textContent = `Holz: ${w}`;
  }
  function show() { open = true; openedAt = performance.now(); G.ui.modal = true; G.scenes.prompt(''); $('iglu').hidden = false; render(); $('iglu').focus({ preventScroll: true }); /* nicht auf einen Bauen-Knopf: sonst baut Leertaste/Enter sofort */ }
  function hide() { open = false; G.ui.modal = false; $('iglu').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }

  $('igluClose').addEventListener('click', hide);
  $('igluArrange').addEventListener('click', () => { if (fresh()) return; hide(); if (G.iglooArrange) G.iglooArrange(); });
  addEventListener('keydown', e => {
    if (!open) return;
    const k = KINDS[+(e.code.match(/^Digit([1-9])$/) || [])[1] - 1];
    if (k && !e.repeat && !fresh()) make(k);
    if ((e.code === 'Escape' || e.code === 'KeyE') && !e.repeat && !fresh()) { e.preventDefault(); hide(); }
  });
  G.state.on(() => { if (open) render(); });
  G.iglu = { open: show, close: hide, get isOpen() { return open; } };
})(window.G);
