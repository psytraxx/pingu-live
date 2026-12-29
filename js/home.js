// home.js — playing together, every player has a house of their own in the ice world: the host at IGLOO_X, the guest one house further on.
// For this the ice world grows while the other player is there. Each device sends how its house looks; both houses carry the owner's name and can be visited.
// Everything that arrives is checked here (known keys, limited numbers) before it is used.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, GUEST_X = C.IGLOO_X + 1240, GROW = 880;    // between the houses: room for both rows of mini houses
  const VERSION = 6, ACCS = ['hat', 'scarf', 'glasses', 'crown', 'flower'];     // raise VERSION when both devices need the same game
  const num = (v, hi) => Math.max(0, Math.min(hi, v | 0));
  let sent = '', sentAt = 0, friend = null, linkedAt = 0, warnedAt = 0;

  function mine() { return friend && G.net.role === 'guest' ? GUEST_X : C.IGLOO_X; }
  function theirs() { return friend ? (G.net.role === 'guest' ? C.IGLOO_X : GUEST_X) : null; }
  // how far a house has grown inside: 0 = no furniture ... 1 = HOUSE_FULL pieces or more
  const sizeOf = f => Math.min(1, Object.keys(f).reduce((a, k) => a + f[k], 0) / C.HOUSE_FULL);
  function own() {
    const lay = k => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch (e) { return {}; /* default places */ } }, l = lay('pingu-layout');
    const s = G.state;
    return { k: 'home', v: VERSION, f: s.land.furniture, c: s.land.colors, u: { own: s.sea.own, f: s.sea.furniture, c: s.sea.colors, l: lay('pingu-layout-meer') }, i: { boat: s.items.boat, teddy: s.items.teddy, ball: s.items.ball, home: s.items.home }, l,
      q: s.chickList.slice(0, s.activeChicks()).map(c => ({ g: c.g, acc: c.acc, h: s.chickGreen(c) ? 1 : 0 })), w: !!s.chicksStay };
  }
  function take(d) {
    const s = G.state, o = v => (v && typeof v === 'object' ? v : {}), i = o(d.i), out = { i: {} };
    const house = (v, forms) => {                         // furniture, colours and places of one house
      const f = o(v.f), c = o(v.c), l = o(v.l), h = { f: {}, c: {}, l: {} };
      Object.keys(s.furniture).forEach(k => { h.f[k] = num(f[k], 20); });
      Object.keys(s.colors).forEach(k => { h.c[k] = num(c[k], k === 'form' ? forms : G.paint.PARTS[k] ? G.paint.list(k).length - 1 : 40); });
      Object.keys(l).slice(0, 150).forEach(k => { if (/^[a-z]{2,12}#\d{1,2}$/.test(k)) h.l[k] = num(l[k], 20000); });
      return h;
    };
    Object.assign(out, house(d, 3)); out.sea = house(o(d.u), 2); out.sea.own = !!o(d.u).own;
    ['boat', 'teddy', 'ball', 'home'].forEach(k => { out.i[k] = num(i[k], 20); });
    out.chicks = (Array.isArray(d.q) ? d.q : []).slice(0, 5).map(q => ({ g: o(q).g === 'girl' ? 'girl' : 'boy', acc: ACCS.includes(o(q).acc) ? o(q).acc : 'hat' }));
    out.stay = !!d.w;
    friend = out; friend.sig = JSON.stringify(out);
    out.chicks.forEach((c, k) => { c.t = o(d.q[k]).h ? C.CHICK_HUNGER_SECONDS * 1.4 : 0; });       // a starving chick is green for the friend too (colour only, not part of sig)
  }
  function send() {                                       // on every change, and again every few seconds in case a message got lost
    if (G.net.status !== 'on') return;
    const m = own(), j = JSON.stringify(m), now = performance.now();
    if (j !== sent || now - sentAt > 5000) { sent = j; sentAt = now; G.net.send(m); }
  }
  // a device that has not reloaded the page runs an older game: it sends no house, or one of another version
  function check() {
    const now = performance.now();
    if (G.net.status !== 'on' || friend || now - linkedAt < 6000 || now - warnedAt < 15000) return;
    warnedAt = now; G.scenes.toast('Bitte auf beiden Geräten die Seite neu laden');
  }
  setInterval(() => { send(); check(); }, 700);
  G.net.on((type, d) => {
    if (type === 'hello') { sent = ''; friend = null; linkedAt = performance.now(); warnedAt = 0; send(); }
    else if (type === 'gone' || (type === 'status' && G.net.status === 'off')) { friend = null; sent = ''; G.mateName = ''; }
    else if (type === 'data' && d.k === 'home' && d.v === VERSION) take(d);
  });

  G.home = {
    GUEST_X, mine, theirs,
    get friend() { return friend; },
    seaX: other => C.SEAHOUSE_X + (friend && (G.net.role === 'guest') !== !!other ? C.SEAHOUSE_NEXT : 0),      // the underwater houses: own / the friend's
    grow: () => (friend ? GROW : 0),                                  // how much longer the ice world is right now
    who: () => G.mateName || 'Pinguin',
    // the animals' mini houses stand between the two houses, each player sees their own next to their own house
    miniX: (i, other) => ((other ? theirs() : mine()) === C.IGLOO_X ? C.IGLOO_X + 210 + i * 90 : GUEST_X - 210 - i * 90),
    miniMid: () => (mine() === C.IGLOO_X ? C.IGLOO_X + 390 : GUEST_X - 390),
    size: () => sizeOf(G.state.furniture),                            // of the house being drawn (inside as(): the friend's)
    layout: null,                                                     // set while the friend's rooms are being drawn
    // run a drawing function with the friend's house instead of the own one (nothing is saved)
    as(fn) {
      if (!friend) return fn();
      const s = G.state, f = s.house === 'sea' ? friend.sea : friend, keep = [s.colors, s.furniture, s.items, G.home.layout];
      s.colors = { ...f.c }; s.furniture = { ...f.f }; s.items = { ...s.items, ...friend.i }; G.home.layout = f.l;
      try { return fn(); } finally { [s.colors, s.furniture, s.items, G.home.layout] = keep; }
    },
  };
})(window.G);
