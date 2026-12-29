// paint.js — the colours the player can choose for the igloo (outside and inside) and the furniture. Index 0 of every list is the original colour.
window.G = window.G || {};
(function (G) {
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const COMMON = [['Rosa', '#f2b8c6'], ['Minze', '#b8e3cf'], ['Himmelblau', '#b7d6f0'], ['Butter', '#f5e3a0'], ['Flieder', '#d3c3ec'], ['Pfirsich', '#f6c9a8'], ['Koralle', '#ee9a8c'], ['Grün', '#9fd08e'],
    ['Türkis', '#8fd3d6'], ['Grau', '#c3c9cf'], ['Weiss', '#f6f9fa'], ['Dunkelblau', '#5b7fa8'], ['Braun', '#a98466'], ['Schwarz', '#4a4f58'], ['Gold', '#e3b95c'], ['Lila', '#a98ad0']];
  const P = G.art.PALETTE;
  const PARTS = {                                                  // [label, original colour]
    outer: ['Iglu aussen', ['Schnee', '#dce8ee']], door: ['Türlicht', ['Warm', '#f2c27a']], wall: ['Wand innen', ['Eisblau', '#78abd0']], floor: ['Boden', ['Eisblau', '#b4d0e4']],
    rug: ['Teppich', ['Rot', '#c9776b']], wood: ['Möbelholz', ['Holz', P.wood]], fabric: ['Stoff', ['Rot', P.houseRed]],
  };
  const list = part => [PARTS[part][1]].concat(COMMON);
  const FORM_DEFAULT = { outer: [null, '#b98f68', '#e3aa9b', '#e8b66d'], wall: [null, '#b98f68', '#e6b9aa', '#e8b66d'], floor: [null, '#a9835e', '#c9a27a', '#d9c28f'] };     // inside colours that go with the house shape (when no colour was picked)
  // what the buttons say and show for each house shape (igloo, log cabin, town house, tent)
  const FORMS = [
    { name: 'Iglu', im: 'Im Iglu', ins: 'Ins Iglu', empty: 'Das Iglu ist noch leer.', label: { outer: 'Iglu aussen' }, first: {} },
    { name: 'Holzhütte', im: 'In der Holzhütte', ins: 'In die Holzhütte', empty: 'Die Holzhütte ist noch leer.', label: { outer: 'Hütte aussen', wall: 'Holzwand' }, first: { outer: 'Holz', wall: 'Holz', floor: 'Dielen' } },
    { name: 'Stadthaus', im: 'Im Stadthaus', ins: 'Ins Stadthaus', empty: 'Das Stadthaus ist noch leer.', label: { outer: 'Haus aussen', wall: 'Tapete' }, first: { outer: 'Altrosa', wall: 'Altrosa', floor: 'Parkett' } },
    { name: 'Zelt', im: 'Im Zelt', ins: 'Ins Zelt', empty: 'Das Zelt ist noch leer.', label: { outer: 'Zelt aussen', door: 'Eingang', wall: 'Zelt innen' }, first: { outer: 'Sand', wall: 'Sand', floor: 'Wiese' } },
  ];
  // the underwater house: its own shapes and colours (art: art-seahouse.js)
  const SEA_DEFAULT = { outer: ['#c98b7b', '#e3b9a0', '#d1a85b'], wall: ['#8fb9b4', '#e6c9b8', '#93a9b3'], floor: ['#c9b48c', '#dccfa8', '#a9835e'], rug: ['#6f93a8', '#c98b7b', '#b9705f'] };
  const SEA_FORMS = [
    { name: 'Glaskuppel', im: 'In der Glaskuppel', ins: 'In die Glaskuppel', empty: 'Die Glaskuppel ist noch leer.', label: { outer: 'Kuppel aussen' }, first: { outer: 'Koralle', wall: 'Meergrün', floor: 'Sandfarben', rug: 'Blau' } },
    { name: 'Muschelhaus', im: 'Im Muschelhaus', ins: 'Ins Muschelhaus', empty: 'Das Muschelhaus ist noch leer.', label: { outer: 'Muschel aussen' }, first: { outer: 'Muschel', wall: 'Perlmutt', floor: 'Sand', rug: 'Koralle' } },
    { name: 'U-Boot', im: 'Im U-Boot', ins: 'Ins U-Boot', empty: 'Das U-Boot ist noch leer.', label: { outer: 'U-Boot aussen' }, first: { outer: 'Ocker', wall: 'Metall', floor: 'Dielen', rug: 'Rot' } },
  ];
  const sea = () => G.state.house === 'sea', forms = () => (sea() ? SEA_FORMS : FORMS);
  const preset = part => (sea() ? SEA_DEFAULT : FORM_DEFAULT)[part];              // colours that go with the house shape
  const form = () => forms()[G.state.colors.form | 0] || forms()[0];
  const label = part => form().label[part] || PARTS[part][0];
  const first = part => {                                          // [name, colour] of the first button: the original colour of this house shape
    const f = G.state.colors.form | 0, o = PARTS[part][1], c = (f || sea()) && preset(part) ? preset(part)[f] || preset(part)[0] : o[1];
    return [form().first[part] || o[0], f === 3 && !sea() && part === 'floor' ? mix(c, '#1e3c28', .38) : c];
  };
  const get = part => { const l = list(part), i = G.state.colors[part] | 0, f = G.state.colors.form | 0; if (!i && (f || sea()) && preset(part)) return preset(part)[f] || preset(part)[0]; return (l[i] || l[0])[1]; };
  const isOrig = part => !(G.state.colors[part] | 0) || !list(part)[G.state.colors[part]];
  G.paint = {
    PARTS, get FORMS() { return forms(); }, form, label, first, list, get, mix, isOrig,
    wood() { if (isOrig('wood')) return [P.wood, P.woodLit, P.woodShade]; const c = get('wood'); return [c, mix(c, '#ffffff', .25), mix(c, '#000000', .3)]; },
    fabric() { const c = get('fabric'); return [c, mix(c, '#ffffff', .3), mix(c, '#000000', .28)]; },
    snow() { if (isOrig('outer')) return [P.snowMid, '#f6fafb', P.bellyShade]; const c = get('outer'); return [c, mix(c, '#ffffff', .45), mix(c, '#3b5a78', .3)]; },
    wall() { const c = get('wall'); return [mix(c, '#1d3a5c', .42), c, mix(c, '#ffffff', .35)]; },
    floor() { const c = get('floor'); return [mix(c, '#ffffff', .12), mix(c, '#2a4a68', .2)]; },
    rug() { const c = get('rug'); return [c, mix(c, '#ffffff', .45)]; },
  };
})(window.G);
