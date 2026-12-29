// state.js — the player's progress (fish caught, coins). Saved in localStorage so it survives scene changes and reloads.
window.G = window.G || {};
(function (G) {
  const KEY = 'anninas-abenteuer-v1';
  // a new chick: gender by chance, and an accessory nobody else has yet (all 5 are used up before they repeat)
  const ACCS = ['hat', 'scarf', 'glasses', 'crown', 'flower'];
  function newChick(list) {
    const used = list.slice(list.length - list.length % ACCS.length).map(c => c.acc), free = ACCS.filter(a => !used.includes(a));
    return { g: Math.random() < 0.5 ? 'boy' : 'girl', acc: free[Math.floor(Math.random() * free.length)], t: 0 };       // t = seconds of play since the last fish
  }
  const s = { fish: 0, coins: 0, wood: 0, shells: 0, furniture: { chair: 0, table: 0, bed: 0, sofa: 0, shelf: 0, lamp: 0, plant: 0, wardrobe: 0, fireplace: 0 }, colors: { form: 0, outer: 0, door: 0, wall: 0, floor: 0, rug: 0, wood: 0, fabric: 0 }, trash: 0, hearts: 5, heartT: 0, gender: 'boy', name: '', off: {}, chicks: 0, chickList: [], eggFeed: 0, chicksStay: false, items: { hat: 0, scarf: 0, boots: 0, ball: 0, boat: 0, teddy: 0, pack1: 0, pack2: 0, case1: 0, case2: 0, ticket: 0, egg: 0, home: 0, snowglobe: 0, pennant: 0, pin: 0, moonstone: 0, camera: 0, rocket1: 0, rocket2: 0, rocket3: 0, wand: 0, tuch1: 0, tuch2: 0, tuch3: 0, tuch4: 0 }, moonstoneAt: 0, listeners: [] };
  // two houses, each with its own furniture and colours: 'ice' (igloo) and 'sea' (underwater house). s.furniture / s.colors always belong to the house the penguin is in (s.house); outside that is the igloo
  s.house = 'ice'; s.land = { furniture: s.furniture, colors: s.colors }; s.sea = { furniture: { ...s.furniture }, colors: { ...s.colors }, own: 0 };        // own: the underwater house has been bought
  s.buySeaHouse = () => { const p = G.CONFIG.SEAHOUSE_PRICE; if (s.sea.own || s.coins < p) return false; s.sea.own = 1; s.add('coins', -p); return true; };
  s.enterHouse = h => { s.house = h === 'sea' ? 'sea' : 'ice'; const o = s.house === 'sea' ? s.sea : s.land; s.furniture = o.furniture; s.colors = o.colors; };
  s.inHouse = (h, fn) => { if (h === s.house) return fn(); const keep = [s.house, s.furniture, s.colors]; s.enterHouse(h); try { return fn(); } finally { [s.house, s.furniture, s.colors] = keep; } };      // draw something of the other house
  try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); s.fish = d.fish | 0; s.coins = d.coins | 0; s.wood = d.wood | 0; s.shells = d.shells | 0; s.trash = d.trash | 0; s.hearts = d.hearts === undefined ? 5 : Math.max(0, Math.min(5, d.hearts | 0)); s.heartT = +d.heartT || 0; s.gender = d.gender === 'girl' ? 'girl' : 'boy'; s.name = String(d.name || '').slice(0, 12); s.off = (d.off && typeof d.off === 'object') ? d.off : {}; s.chickList = Array.isArray(d.chickList) ? d.chickList.filter(c => c && (c.g === 'boy' || c.g === 'girl')).map(c => ({ g: c.g, acc: String(c.acc || 'hat'), t: Math.max(0, +c.t || 0) })) : []; while (s.chickList.length < (d.chicks | 0)) s.chickList.push(newChick(s.chickList)); s.chicks = s.chickList.length; s.eggFeed = d.eggFeed | 0; s.chicksStay = !!d.chicksStay; s.moonstoneAt = +d.moonstoneAt || 0; Object.keys(s.furniture).forEach(k => { s.furniture[k] = (d.furniture && d.furniture[k]) | 0; }); Object.keys(s.colors).forEach(k => { s.colors[k] = Math.max(0, (d.colors && d.colors[k]) | 0); }); Object.keys(s.items).forEach(k => { s.items[k] = (d.items && d.items[k]) | 0; }); { const q = (d.sea && typeof d.sea === 'object') ? d.sea : {}; s.sea.own = q.own ? 1 : 0; ['furniture', 'colors'].forEach(p => Object.keys(s.sea[p]).forEach(k => { s.sea[p][k] = Math.max(0, (q[p] && q[p][k]) | 0); })); } } catch (e) { /* no storage: start fresh */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ fish: s.fish, coins: s.coins, wood: s.wood, shells: s.shells, trash: s.trash, hearts: s.hearts, heartT: s.heartT, furniture: s.land.furniture, colors: s.land.colors, sea: s.sea, items: s.items, gender: s.gender, name: s.name, off: s.off, chicks: s.chicks, chickList: s.chickList, eggFeed: s.eggFeed, chicksStay: s.chicksStay, moonstoneAt: s.moonstoneAt })); } catch (e) { /* ignore */ } }
  s.add = (kind, n) => { s[kind] = Math.max(0, s[kind] + n); save(); s.listeners.forEach(f => f(kind, n)); };
  // one piece of furniture costs 3 wood
  const COSTS = { chair: 3, table: 3, bed: 3, sofa: 4, shelf: 3, lamp: 2, plant: 2, wardrobe: 4, fireplace: 5 }; s.cost = k => COSTS[k] || 3;
  s.setColor = (part, i) => { if (!(part in s.colors)) return; s.colors[part] = Math.max(0, i | 0); save(); s.listeners.forEach(f => f('colors', 0)); };
  s.build = kind => { const c = COSTS[kind] || 3; if (s.wood < c || !(kind in s.furniture)) return false; s.wood -= c; s.furniture[kind]++; save(); s.listeners.forEach(f => f('furniture', 1)); return true; };
  // shop: every item costs the same, can be bought as often as you like
  s.buy = kind => { const price = G.CONFIG.SHOP_PRICE; if (s.coins < price || !(kind in s.items) || s.items[kind] > 0) return false;   // every thing can be bought only once (food, eggs, houses and tickets are separate)
    s.coins -= price; s.items[kind]++; save(); s.listeners.forEach(f => f('items', 1)); return true; };
  // magic school: the talking hat gives one of four houses (1 … 4) and its neckerchief; only the newest one counts
  Object.defineProperty(s, 'house4', { get: () => [1, 2, 3, 4].find(i => s.items['tuch' + i] > 0) || 0 });
  s.setHouse4 = n => { [1, 2, 3, 4].forEach(i => { s.items['tuch' + i] = i === n ? 1 : 0; delete s.off['tuch' + i]; }); save(); s.listeners.forEach(f => f('items', 1)); };
  s.setName = n => { s.name = String(n || '').trim().slice(0, 12); save(); s.listeners.forEach(f => f('name', 0)); };
  s.buyTicket = () => { const p = G.CONFIG.TICKET_PRICE; if (s.coins < p || s.items.ticket > 0) return false; s.coins -= p; s.items.ticket = 1; save(); s.listeners.forEach(f => f('items', 1)); return true; };
  s.buyPet = (kind, price) => { if (s.coins < price || !(kind in s.items)) return false; s.coins -= price; s.items[kind]++; save(); s.listeners.forEach(f => f('items', 1)); return true; };
  s.useRocket = n => { const k = 'rocket' + n; if (!(s.items[k] > 0)) return false; s.items[k]--; save(); s.listeners.forEach(f => f('items', -1)); return true; };
  // an egg is fed with fish (1 per feeding); after 5 feedings a penguin chick hatches. Chicks need a mini house each (placed next to the igloo) and then follow the penguin.
  s.feedEgg = () => {
    if (s.items.egg < 1) return 'noegg';
    if (s.fish < 1) return 'nofish';
    s.fish -= 1; s.eggFeed++;
    let r = 'fed';
    if (s.eggFeed >= 5) { s.eggFeed = 0; s.items.egg--; s.chickList.push(newChick(s.chickList)); s.chicks = s.chickList.length; r = 'hatched'; }
    save(); s.listeners.forEach(f => f('fish', -1)); s.listeners.forEach(f => f('items', 1)); return r;
  };
  s.activeChicks = () => Math.min(s.chicks, s.items.home, 5);
  // hunger: every chick that lives with the penguin (has a mini house) needs a fish every CHICK_HUNGER_SECONDS of play, wherever it is. Too late: it turns green; CHICK_GREEN_SECONDS later it dies.
  s.chickGreen = c => c.t >= G.CONFIG.CHICK_HUNGER_SECONDS;
  s.hungriest = () => { let b = -1; for (let i = 0; i < s.activeChicks(); i++) if (b < 0 || s.chickList[i].t > s.chickList[b].t) b = i; return b; };
  s.feedChick = (i = s.hungriest()) => {
    const c = i < s.activeChicks() ? s.chickList[i] : null;
    if (!c) return 'nochick';
    if (c.t < G.CONFIG.CHICK_FULL_SECONDS) return 'full';
    if (s.fish < 1) return 'nofish';
    const saved = s.chickGreen(c); c.t = 0; s.add('fish', -1); s.listeners.forEach(f => f('chickfed', i)); return saved ? 'saved' : 'fed';
  };
  let chickSave = 0;
  s.tickChicks = dt => {                                 // returns what happened: { green, died } = number of chicks
    const C = G.CONFIG, out = { green: 0, died: 0 }; let changed = false;
    for (let i = s.activeChicks() - 1; i >= 0; i--) {
      const c = s.chickList[i], was = c.t; c.t += dt;
      if (Math.floor(was / 60) !== Math.floor(c.t / 60)) changed = true;
      if (was < C.CHICK_HUNGER_SECONDS && c.t >= C.CHICK_HUNGER_SECONDS) out.green++;
      if (c.t >= C.CHICK_HUNGER_SECONDS + C.CHICK_GREEN_SECONDS) { s.chickList.splice(i, 1); s.chicks = s.chickList.length; out.died++; s.listeners.forEach(f => f('chickdied', i)); }
    }
    chickSave += dt; if (changed || out.died || chickSave > 10) { chickSave = 0; save(); }
    if (changed || out.died) s.listeners.forEach(f => f('chicks', 0));
    return out;
  };
  s.setChicksStay = b => { s.chicksStay = !!b; save(); s.listeners.forEach(f => f('chicks', 0)); };
  s.useTicket = () => { if (s.items.ticket < 1) return false; s.items.ticket = 0; save(); s.listeners.forEach(f => f('items', 0)); return true; };
  // clothes / backpacks / suitcases can be taken off in the bag (they stay bought)
  s.wears = k => s.items[k] > 0 && !s.off[k];
  s.toggleWear = k => { if (!(s.items[k] > 0)) return false; if (s.off[k]) delete s.off[k]; else s.off[k] = true; save(); s.listeners.forEach(f => f('wear', 0)); return true; };
  s.setGender = g => { s.gender = g === 'girl' ? 'girl' : 'boy'; save(); s.listeners.forEach(f => f('gender', 0)); };
  // sick after TRASH_LIMIT bottles: only fishing, selling fish and the doctor are allowed until healed
  Object.defineProperty(s, 'sick', { get: () => s.trash >= G.CONFIG.TRASH_LIMIT || s.hearts <= 0 });
  s.heal = () => { const p = G.CONFIG.DOCTOR_PRICE; if (!s.sick || s.coins < p) return false; s.coins -= p; s.trash = 0; s.hearts = 5; s.heartT = 0; save(); s.listeners.forEach(f => f('trash', 0)); return true; };
  // hearts: one is lost every minute of play (the clock only runs while a world is shown); fish menus refill them
  let saveT = 0;
  s.tick = dt => {
    if (s.hearts <= 0) return;                            // the clock runs from the start (also with full hearts)
    s.heartT += dt; saveT += dt;
    if (s.heartT >= G.CONFIG.HEART_SECONDS) { s.heartT -= G.CONFIG.HEART_SECONDS; s.hearts = Math.max(0, s.hearts - 1); save(); s.listeners.forEach(f => f('hearts', -1)); }
    else if (saveT > 10) { saveT = 0; save(); }
  };
  s.eat = () => { if (s.hearts >= 5) return false; s.hearts++; save(); s.listeners.forEach(f => f('hearts', 1)); return true; };
  // new game: everything back to the start (including the saved game)
  s.reset = () => {
    try { localStorage.removeItem('pingu-layout'); localStorage.removeItem('pingu-layout-meer'); } catch (e) {}
    s.fish = s.coins = s.wood = s.shells = s.trash = 0; s.hearts = 5; s.heartT = 0; s.gender = 'boy'; s.name = ''; s.off = {}; s.chicks = 0; s.chickList = []; s.eggFeed = 0; s.chicksStay = false; s.moonstoneAt = 0;
    s.sea.own = 0; [s.land, s.sea].forEach(o => { Object.keys(o.furniture).forEach(k => { o.furniture[k] = 0; }); Object.keys(o.colors).forEach(k => { o.colors[k] = 0; }); }); Object.keys(s.items).forEach(k => { s.items[k] = 0; });
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    s.listeners.forEach(f => f('reset', 0));
  };
  // moonstones: ms until the next one lies on the moon (0 = one is there now); the clock also runs while the game is closed
  s.moonstoneWait = () => { const all = G.CONFIG.MOONSTONE_MINUTES * 60000; return Math.max(0, Math.min(all, s.moonstoneAt - Date.now())); };
  s.takeMoonstone = () => { if (s.moonstoneWait() > 0) return false; s.moonstoneAt = Date.now() + G.CONFIG.MOONSTONE_MINUTES * 60000; s.items.moonstone++; save(); s.listeners.forEach(f => f('moonstone', 1)); return true; };
  s.sellMoonstones = () => { const n = s.items.moonstone; if (n < 1) return 0; s.items.moonstone = 0; s.coins += n * G.CONFIG.COINS_PER_MOONSTONE; save(); s.listeners.forEach(f => f('moonstone', -n)); s.listeners.forEach(f => f('coins', 1)); return n * G.CONFIG.COINS_PER_MOONSTONE; };
  s.popcorn = false;                // popcorn in hand: only inside the cinema, never saved
  s.setPopcorn = b => { s.popcorn = !!b; s.listeners.forEach(f => f('popcorn', 0)); };
  s.on = f => s.listeners.push(f);
  G.state = s;
})(window.G);
