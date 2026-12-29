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
  const FORM_DEFAULT = { wall: [null, '#b98f68', '#e6b9aa', '#e8b66d'], floor: [null, '#a9835e', '#c9a27a', '#d9c28f'] };     // inside colours that go with the house shape (when no colour was picked)
  const get = part => { const l = list(part), i = G.state.colors[part] | 0, f = G.state.colors.form | 0; if (!i && f && FORM_DEFAULT[part]) return FORM_DEFAULT[part][f]; return (l[i] || l[0])[1]; };
  const isOrig = part => !(G.state.colors[part] | 0) || !list(part)[G.state.colors[part]];
  G.paint = {
    PARTS, list, get, mix, isOrig,
    wood() { if (isOrig('wood')) return [P.wood, P.woodLit, P.woodShade]; const c = get('wood'); return [c, mix(c, '#ffffff', .25), mix(c, '#000000', .3)]; },
    fabric() { const c = get('fabric'); return [c, mix(c, '#ffffff', .3), mix(c, '#000000', .28)]; },
    snow() { if (isOrig('outer')) return [P.snowMid, '#f6fafb', P.bellyShade]; const c = get('outer'); return [c, mix(c, '#ffffff', .45), mix(c, '#3b5a78', .3)]; },
    wall() { const c = get('wall'); return [mix(c, '#1d3a5c', .42), c, mix(c, '#ffffff', .35)]; },
    floor() { const c = get('floor'); return [mix(c, '#ffffff', .12), mix(c, '#2a4a68', .2)]; },
    rug() { const c = get('rug'); return [c, mix(c, '#ffffff', .45)]; },
  };
})(window.G);
