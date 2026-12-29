// home.js — playing together, every player has a house of their own in the ice world: the host at IGLOO_X, the guest one house further on.
// For this the ice world grows while the other player is there. Each device sends how its house looks; both houses carry the owner's name and can be visited.
// Everything that arrives is checked here (known keys, limited numbers) before it is used.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, GUEST_X = C.IGLOO_X + 820, GROW = 460;
  const num = (v, hi) => Math.max(0, Math.min(hi, v | 0));
  let sent = '', friend = null;

  function mine() { return friend && G.net.role === 'guest' ? GUEST_X : C.IGLOO_X; }
  function theirs() { return friend ? (G.net.role === 'guest' ? C.IGLOO_X : GUEST_X) : null; }
  function own() {
    let l = {}; try { l = JSON.parse(localStorage.getItem('pingu-layout') || '{}'); } catch (e) { /* default places */ }
    const s = G.state;
    return { k: 'home', f: s.furniture, c: s.colors, i: { boat: s.items.boat, teddy: s.items.teddy, ball: s.items.ball }, l };
  }
  function take(d) {
    const s = G.state, o = v => (v && typeof v === 'object' ? v : {}), f = o(d.f), c = o(d.c), i = o(d.i), l = o(d.l), out = { f: {}, c: {}, i: {}, l: {} };
    Object.keys(s.furniture).forEach(k => { out.f[k] = num(f[k], 12); });
    Object.keys(s.colors).forEach(k => { out.c[k] = num(c[k], k === 'form' ? 3 : G.paint.PARTS[k] ? G.paint.list(k).length - 1 : 40); });
    ['boat', 'teddy', 'ball'].forEach(k => { out.i[k] = num(i[k], 20); });
    Object.keys(l).slice(0, 150).forEach(k => { if (/^[a-z]{2,12}#\d{1,2}$/.test(k)) out.l[k] = num(l[k], 20000); });
    friend = out; friend.sig = JSON.stringify(out);
  }
  function send() { if (G.net.status !== 'on') return; const m = own(), j = JSON.stringify(m); if (j !== sent) { sent = j; G.net.send(m); } }
  setInterval(send, 700);
  G.net.on((type, d) => {
    if (type === 'hello') { sent = ''; friend = null; send(); }
    else if (type === 'gone' || (type === 'status' && G.net.status === 'off')) { friend = null; sent = ''; G.mateName = ''; }
    else if (type === 'data' && d.k === 'home') take(d);
  });

  G.home = {
    GUEST_X, mine, theirs,
    get friend() { return friend; },
    grow: () => (friend ? GROW : 0),                                  // how much longer the ice world is right now
    who: () => G.mateName || 'Pinguin',
    // the animals' mini houses stand between the two houses, each player sees their own next to their own house
    miniX: i => (mine() === C.IGLOO_X ? C.IGLOO_X + 210 + i * 90 : GUEST_X - 210 - i * 90),
    miniMid: () => (mine() === C.IGLOO_X ? C.IGLOO_X + 390 : GUEST_X - 390),
    layout: null,                                                     // set while the friend's rooms are being drawn
    // run a drawing function with the friend's house instead of the own one (nothing is saved)
    as(fn) {
      if (!friend) return fn();
      const s = G.state, keep = [s.colors, s.furniture, s.items, G.home.layout];
      s.colors = { ...friend.c }; s.furniture = { ...friend.f }; s.items = { ...s.items, ...friend.i }; G.home.layout = friend.l;
      try { return fn(); } finally { [s.colors, s.furniture, s.items, G.home.layout] = keep; }
    },
  };
})(window.G);
