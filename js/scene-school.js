// scene-school.js — the rooms of the magic castle Sternfrost.
// school = great hall in the middle (doors: outside, potion cellar, stairwell), stairs = stairwell with stairs that turn (library left, classroom right, tower on top),
// library, classroom (Zottel's wands), cellar (Kessi's cauldron), common = the common room of the penguin's own house. Pictures: art-school.js, art-magic.js; rules: magic.js.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, A = G.art.magic, D = G.art.school, M = G.magic, SC = C.HERO_SCALE, HO = M.HOUSES;
  const R = G.schoolDebug = { x: 0, h: 0, floor: 0, cam: 0, camY: 0, items: [], spots: [], rings: [], tick: null, sayUntil: 0, setX(x) { R.x = x; } };
  const say = text => { G.scenes.prompt(text); R.sayUntil = performance.now() + 1500; };
  const put = (world, w, h, tex, x, y, front) => { const m = world.addProp(M.mesh(w, h, tex), front); R.items.push({ m, x, y }); return m; };
  const leave = (id, opts = {}) => c => { G.scenes.prompt(''); c.transition(id, opts); };
  const door = (world, label, x, y, text, go, o = {}) => { const m = put(world, 180, 250, D.innerDoorTexture(label, o), x, y + 117); return { sickOk: true, cx: x, h: y, halfW: 80, yMax: 240, reach: o.reach || 120, text: text + ' (E)', farText: 'Geh näher an die Tür', go, mesh: m }; };
  const ring = (world, o) => { const r = { left: 0, k: 0, ...o }; R.rings.push(r); return r; };
  const part = (world, w, h, tex, x, y, o) => ({ m: world.addProp(M.mesh(w, h, tex)), x, y, ...o });
  const noMesh = { scale: { setScalar() {} } };

  // what all rooms have in common; o: { id, hint, len, build(ctx, opts), tick(dt, t, base), theme | themeOf, walk (stairwell) }
  function room(o) {
    const def = {
      id: o.id, theme: o.theme, hud: true, hint: o.hint || 'Pfeiltasten: laufen, Leertaste: springen, E: benutzen',
      enter(ctx, opts = {}) { Object.assign(R, { id: o.id, len: o.len, items: [], spots: [], rings: [], sayUntil: 0, floor: 0, h: 0, camY: 0, x: 200 }); o.build(ctx, opts); G.music.film('magic'); },
      exit({ world }) { G.scenes.prompt(''); G.music.filmEnd(); world.setCamY(0); R.items.forEach(i => M.drop(world, i.m)); R.rings.forEach(r => r.list.forEach(p => M.drop(world, p.m))); R.items = []; R.spots = []; R.rings = []; },
      pointer(sx, sy, ctx) {
        const here = R.spots.filter(s => Math.abs((s.h || 0) - R.h) < 70), g = ctx.world.groundY - R.camY, off = s => Math.abs(sx - (s.cx - R.cam)) / s.halfW, hit = list => list.filter(s => off(s) < 1 && sy > g + (s.h || 0) - 50 && sy < g + (s.h || 0) + s.yMax).sort((a, b) => off(a) - off(b))[0], s = hit(here) || hit(R.spots); if (!s) return false;
        const a = here.includes(s) && G.hotspots.active([s], R.x); if (a) a.go(ctx); else say(here.includes(s) ? s.farText : 'Steig zuerst die Treppe hoch oder runter'); return true;
      },
      update(dt, ctx) {
        const { world, hero } = ctx, st = hero.state, t = performance.now() / 1000, base = world.groundY - 8, jump = G.input.consumeJump(), dir = (G.input.right ? 1 : 0) - (G.input.left ? 1 : 0), x0 = R.x;
        if (o.walk) o.walk(dt, dir, st); else R.x = Math.min(R.len - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, R.x + dir * C.WALK_SPEED * dt));
        const move = o.walk ? (R.moved ? dir : dir * .04) : R.x !== x0 ? dir : dir * .04, camX = G.cameraFor(R.x, R.len, world.viewW), sx = (R.x - camX) / SC; R.cam = camX;
        hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14)); hero.update(dt, move, jump, R.floor); R.h = R.floor + st.y * SC;
        const want = o.walk ? Math.max(0, Math.min(250, R.h - 130)) : 0; R.camY += (want - R.camY) * Math.min(1, dt * 4); if (R.camY < .3) R.camY = 0; world.setCamY(R.camY);
        world.setCamera(camX, dt); if (o.tick) o.tick(dt, t, base); R.items.forEach(i => i.m.position.set(i.x - camX, base + i.y, 0)); R.rings.forEach(r => M.floatRing(r, dt, t, camX, base));
        const act = G.hotspots.active(R.spots.filter(s => Math.abs((s.h || 0) - R.h) < 70), R.x); if (performance.now() > R.sayUntil) G.scenes.prompt(act ? G.scenes.label(act) : '');
        R.spots.forEach(s => { if (!s.noPulse) M.bump(s, act); }); if (G.input.consumeUse() && act) act.go(ctx);
      },
    };
    if (o.themeOf) Object.defineProperty(def, 'theme', { get: o.themeOf }); if (o.sub) def.sub = o.sub; G.scenes.register(def);
  }

  // ---------- great hall ----------
  const HALL = { out: 130, table: [560, 1240], hat: 1640, cellar: 1960, stairs: 2200 };
  room({
    id: 'school', theme: G.themes.school, len: 2340,
    build({ world }, opts) {
      const gate = put(world, 170, 230, A.doorTexture(), HALL.out, 107); put(world, 330, 470, D.podiumTexture(), HALL.hat, 227); put(world, 150, 120, A.pedestalTexture(), HALL.hat, 78); R.hat = put(world, 150, 140, A.hatTexture(), HALL.hat, 187);
      HALL.table.forEach((x, k) => { const b = put(world, 528, 136, D.tableTexture(1 - k), x + 40, 86); b.material.color.set(0xb9c0d0); }); HALL.table.forEach((x, k) => put(world, 660, 170, D.tableTexture(k), x, 72));
      const tex = D.candleTexture(); R.candles = [];
      for (let i = 0; i < 34; i++) { const far = i % 3 === 0, s = far ? .55 : .8 + (i * 37 % 10) / 30, x = 260 + i * 60 + (i * 53 % 40), y = 262 + (i * 97 % 190), m = put(world, 70, 90, tex, x, y); m.scale.setScalar(s); if (far) m.material.color.set(0xc4c4d4); R.candles.push({ it: R.items[R.items.length - 1], x, y, s, i }); }
      R.magic = 0; R.k = 0;
      R.spots = [{ sickOk: true, cx: HALL.out, halfW: 95, yMax: 230, reach: 130, text: 'Nach draussen (E)', farText: 'Geh näher an die Tür', go: leave('magic', { spawn: 'castle' }), mesh: gate },
        ...HALL.table.map(x => ({ cx: x, halfW: 320, yMax: 170, reach: 300, noPulse: true, text: M.spellText('Kerzen'), farText: 'Geh näher zum Tisch', go: () => { if (!M.canCast()) return; if (R.magic > 1) { G.scenes.toast('Der Zauber wirkt schon'); return; } R.magic = M.SPELL; G.music.fx('magic'); M.sparkle(R.x, G.groundTop + 200, 24, 200); G.scenes.toast('Die Kerzen tanzen!'); }, mesh: noMesh })),
        { cx: HALL.hat, halfW: 80, yMax: 270, reach: 120, noPulse: true, text: 'Mit Zwirbel, dem Hut, sprechen (E)', farText: 'Geh näher zum Hut', go: () => M.openHat(), mesh: noMesh },
        door(world, 'TRÄNKEKELLER', HALL.cellar, 0, 'Hinunter in den Tränkekeller', leave('cellar')), door(world, 'TREPPENHAUS', HALL.stairs, 0, 'Ins Treppenhaus', leave('stairs', { from: 'school' }))];
      R.x = opts.from === 'stairs' ? HALL.stairs - 60 : opts.from === 'cellar' ? HALL.cellar - 60 : HALL.out + 110;
    },
    tick(dt, t) {
      R.magic = Math.max(0, R.magic - dt); R.k += ((R.magic > 0 ? 1 : 0) - R.k) * Math.min(1, dt * 1.8); const k = R.k;
      R.candles.forEach(c => { const a = t * .9 + c.i * .8; c.it.x = c.x + Math.cos(a) * 60 * k; c.it.y = c.y + Math.sin(t * .8 + c.i * 1.7) * 7 * (1 - k) + Math.sin(a) * 46 * k; if (c.i % 3) { if (k > .02) c.it.m.material.color.setHSL((c.i * .13 + t * .12) % 1, .55 * k, 1 - .3 * k); else c.it.m.material.color.set(0xffffff); } });
      R.hat.rotation.z = Math.sin(t * 1.5) * .04; R.hat.scale.y = 1 + Math.sin(t * 2.2) * .015;
    },
  });

  // ---------- stairwell: two stairs hang one above the other and turn around the middle. When the lower one is on the left, the upper one is on the right. ----------
  const X0 = 750, R0 = 90, R1 = 420, H1 = 190, H2 = 380, T = { a: 0, from: 0, k: 1, wait: 0 };       // a = angle of the lower stairs (0 = right, PI = left)
  const cos = up => (up ? -1 : 1) * Math.cos(T.a), rise = (up, r) => (up ? H2 - H1 * (r - R0) / (R1 - R0) : H1 * (r - R0) / (R1 - R0));
  function turn() { if (T.k < 1) return false; T.from = T.a; T.k = 0; G.music.fx('whoosh'); return true; }
  // highest floor under x that is not above the feet; on = the stairs the penguin stands on
  function floorAt(x, feet) {
    let f = 0, on = null; const test = (h, w) => { if (h <= feet + 24 && h > f) { f = h; on = w; } };
    if (x <= X0 - R1 || x >= X0 + R1) test(H1, null); if (Math.abs(x - X0) <= R0) test(H2, null);
    [false, true].forEach(up => { const c = cos(up); if (Math.abs(c) < .3) return; const r = (x - X0) / c; if (r >= R0 && r <= R1) test(rise(up, r), up ? 'up' : 'low'); });
    return { f, on };
  }
  room({
    id: 'stairs', theme: G.themes.stairs, len: 1500, hint: 'Pfeiltasten: laufen, E: Türen und die Kugel, die Treppen dreht',
    build({ world }, opts) {
      const h = G.state.house4, lever = (x, y) => { const m = put(world, 60, 100, D.leverTexture(), x, y + 46); return { sickOk: true, cx: x, h: y, halfW: 38, yMax: 110, reach: 130, text: 'Treppen drehen (E)', farText: 'Geh näher zur Kugel', go: () => { if (turn()) M.sparkle(x, G.groundTop + y + 70, 10, 30); }, mesh: m }; };
      T.a = opts.from === 'library' ? 0 : opts.from === 'classroom' ? Math.PI : 0; T.k = 1; T.wait = C.STAIR_WAIT; R.on = null;
      const doors = [door(world, 'GROSSE HALLE', X0, 0, 'In die Grosse Halle', leave('school', { from: 'stairs' }), { reach: 50 }), door(world, 'BIBLIOTHEK', 130, H1, 'In die Bibliothek', leave('library')), door(world, 'KLASSENZIMMER', 1370, H1, 'Ins Klassenzimmer', leave('classroom')),
        door(world, 'TURM', X0, H2, 'In deinen Gemeinschaftsraum', c => { if (G.state.house4) leave('common')(c); else G.scenes.toast('Der Hut Zwirbel in der Grossen Halle sagt dir zuerst, welches dein Haus ist', 3500); }, { reach: 60, house: h, four: !h })];
      if (!h) doors[3].text = 'Zum Turm der vier Häuser (E)';
      [[165, 330, H1], [1335, 330, H1], [X0, 190, H2]].forEach(([x, w, y]) => put(world, w, 70, D.landingTexture(w), x, y - 24));
      T.m = [0, 1].map(n => ({ side: put(world, ...D.STAIR, D.stairTexture(n), 0, 0), front: put(world, 110, 290, D.stairFrontTexture(n), 0, 0) })); T.it = T.m.map(q => [q.side, q.front].map(m => R.items.find(i => i.m === m)));
      R.spots = [...doors, lever(X0 + 78, 0), lever(280, H1), lever(1220, H1), lever(X0 + 74, H2)];
      const at = { library: [190, H1], classroom: [1310, H1], common: [X0 - 30, H2] }[opts.from] || [X0 - 40, 0]; R.x = at[0]; R.floor = R.h = at[1]; R.camY = Math.max(0, Math.min(250, R.h - 130));
    },
    walk(dt, dir, st) {
      T.wait -= dt; if (T.k >= 1 && T.wait < 0) turn(); const busy = T.k < 1, before = R.on && R.on.r;
      if (busy) { T.k = Math.min(1, T.k + dt / C.STAIR_TURN); T.a = T.from + Math.PI * (.5 - .5 * Math.cos(Math.PI * T.k)); if (T.k >= 1) { T.a = Math.abs(Math.cos(T.a) - 1) < .01 ? 0 : Math.PI; T.wait = C.STAIR_WAIT; } }
      const feet = R.floor + st.y * SC, step = dir * C.WALK_SPEED * dt; R.moved = false;
      if (st.grounded && R.on) {                                                             // standing on stairs: they carry the penguin round
        const up = R.on.up, c = cos(up), s = c < 0 ? -1 : 1; let r = R.on.r + step * s, off = r < R0 || (r > R1 && Math.abs(c) > .985); if (r > R1 && !off) r = R1; R.moved = Math.abs(r - before) > .01;
        if (!off) { R.on.r = r; R.x = X0 + r * c; R.floor = rise(up, r); st.y = 0; return; }
        R.x = r < R0 ? X0 + s * (R0 - 2) : X0 + s * (R1 + 2); R.floor = r < R0 ? (up ? H2 : 0) : H1; R.on = null; st.y = 0; return;
      }
      let nx = Math.min(R.len - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, R.x + step)); const q = floorAt(nx, feet);
      if (st.grounded && q.f < R.floor - 26) nx = R.x;                                        // at the edge of a landing: wait for the stairs (jumping down is possible)
      R.moved = nx !== R.x; R.x = nx; const n = floorAt(R.x, feet); R.floor = n.f; if (st.grounded) st.y = 0; else st.y = (feet - n.f) / SC;
      R.on = null; if (n.on && (st.grounded || st.y <= .5)) R.on = { up: n.on === 'up', r: Math.max(R0, Math.min(R1, (R.x - X0) / cos(n.on === 'up'))) };
    },
    tick(dt, t) {
      const s = Math.sin(T.a); T.m.forEach((q, n) => { const c = cos(!!n), [a, b] = T.it[n], y = n * H1; a.x = X0 + c * (R0 + R1) / 2; a.y = y + 8 + 119; q.side.scale.x = (n ? -1 : 1) * (Math.abs(c) < .02 ? .02 : c); b.x = X0; b.y = y + 127; const k = Math.abs(s); q.front.visible = k > .8; q.front.scale.x = Math.max(.01, k); q.front.material.opacity = Math.min(1, Math.max(0, (k - .8) * 6)); q.side.material.opacity = Math.min(1, Math.abs(c) * 4 + .15); });
      if (T.k < 1 && Math.random() < dt * 14) M.sparkle(X0 + cos(false) * 250, G.groundTop + 80 + Math.random() * 230, 1, 120);
    },
  });
  G.stairDebug = { T, turn };

  // ---------- library ----------
  const PAGES = ['Pinguine können bis zu fünfhundert Meter tief tauchen.', 'Ein Narwal hat einen langen gedrehten Stosszahn.', 'Jede Schneeflocke hat sechs Arme.', 'Polarlichter leuchten meistens grün.', 'Eisbären haben unter dem weissen Fell eine schwarze Haut.', 'Schneehasen haben im Winter ein weisses Fell.', 'Das Licht vom Mond braucht nur gut eine Sekunde bis zu uns.']; let page = Math.floor(Math.random() * PAGES.length);
  room({
    id: 'library', theme: G.themes.library, len: 1500,
    build({ world }) {
      const back = door(world, 'TREPPENHAUS', 130, 0, 'Ins Treppenhaus', leave('stairs', { from: 'library' })), shelf = put(world, 230, 210, A.shelfTexture(), 560, 97), desk = put(world, 260, 170, D.deskTexture(), 960, 76), globe = put(world, 130, 180, D.globeTexture(), 1290, 82);
      const r = ring(world, { x: 560, y: 285, rx: 150, ry: 46, list: [0, 1, 2, 3, 4].map(i => part(world, 46, 34, A.bookTexture(i), 560 + (i - 2) * 43, 214)) }), far = ring(world, { x: 1080, y: 330, rx: 250, ry: 60, list: [5, 6, 7].map(i => part(world, 46, 34, A.bookTexture(i), 0, 0, { hide: true })) }); far.left = 1e9;       // three books always fly around
      R.spots = [back, { cx: 560, halfW: 115, yMax: 240, reach: 150, noPulse: true, text: M.spellText('Bücher'), farText: 'Geh näher zum Regal', go: () => M.enchant(r, G.groundTop + 120, 'Die Bücher fliegen!'), mesh: shelf },
        { cx: 960, halfW: 130, yMax: 170, reach: 150, noPulse: true, text: 'Im grossen Buch lesen (E)', farText: 'Geh näher zum Buch', go: () => { page = (page + 1) % PAGES.length; G.music.fx('ding'); G.scenes.toast(PAGES[page], 5000); }, mesh: desk },
        { cx: 1290, halfW: 65, yMax: 180, reach: 120, noPulse: true, text: 'Globus drehen (E)', farText: 'Geh näher zum Globus', go: () => { R.spin = 1.2; G.music.fx('whoosh'); }, mesh: globe }]; R.globe = globe; R.spin = 0; R.x = 200;
    },
    tick(dt, t) { R.spin = Math.max(0, R.spin - dt); R.globe.scale.x = R.spin > 0 ? Math.cos((1.2 - R.spin) * Math.PI * 2 / .6) * .5 + .5 || .01 : 1; },
  });

  // ---------- classroom: Zottel's wands and the chalk that draws by itself ----------
  function buyWand() {
    if (G.state.items.wand > 0) { G.scenes.toast('Zottel: Üb an der Tafel, mit Kreide geht es am besten', 2500); return; }
    if (!G.state.buy('wand')) { G.scenes.toast('Zu wenig Münzen: Ein Zauberstab kostet ' + C.SHOP_PRICE, 2500); return; }
    G.music.fx('magic'); M.sparkle(R.x, G.groundTop + 90, 20, 80); G.scenes.toast('Du hast einen Zauberstab!', 2500);
  }
  room({
    id: 'classroom', theme: G.themes.classroom, len: 1400,
    build({ world }) {
      const board = put(world, 330, 250, D.boardTexture(), 640, 117); R.draw = put(world, 286, 160, D.chalkDrawTexture(), 640, 140); R.draw.material.opacity = 0; R.show = 0;
      R.yeti = put(world, 150, 150, A.yetiTexture(), 1060, 102); R.yetiIt = R.items[R.items.length - 1]; const shop = put(world, 260, 200, A.wandShopTexture(), 1060, 92); put(world, 190, 110, D.schoolDeskTexture(), 350, 46); put(world, 190, 110, D.schoolDeskTexture(), 850, 46);
      const r = ring(world, { x: 640, y: 265, rx: 130, ry: 34, list: [0, 1, 2, 3].map(i => part(world, 30, 12, D.chalkTexture(i), 570 + i * 46, 56)) }); r.list.forEach(p => { p.m.visible = true; });
      R.spots = [door(world, 'TREPPENHAUS', 1290, 0, 'Ins Treppenhaus', leave('stairs', { from: 'classroom' })), { cx: 640, halfW: 165, yMax: 250, reach: 170, noPulse: true, text: M.spellText('Kreide'), farText: 'Geh näher zur Tafel', go: () => { if (r.left > 1) { G.scenes.toast('Der Zauber wirkt schon'); return; } M.enchant(r, G.groundTop + 120, 'Die Kreide malt von selbst!'); if (r.left > 1) R.show = M.SPELL; }, mesh: board },
        { cx: 1060, halfW: 130, yMax: 210, reach: 170, text: () => (G.state.items.wand > 0 ? 'Mit Zottel sprechen (E)' : 'Zauberstab kaufen: ' + C.SHOP_PRICE + ' Münzen (E)'), farText: 'Geh näher zu Zottel', go: buyWand, mesh: shop }]; R.x = 1230;
    },
    tick(dt, t) { R.show = Math.max(0, R.show - dt); R.draw.material.opacity += ((R.show > 0 ? 1 : 0) - R.draw.material.opacity) * Math.min(1, dt * 1.2); R.yetiIt.y = 102 + Math.sin(t * 1.5) * 2; },
  });

  // ---------- potion cellar ----------
  room({
    id: 'cellar', theme: G.themes.cellar, len: 1200,
    build({ world }) {
      R.dragon = put(world, 150, 150, A.dragonTexture(), 865, 67); const pot = put(world, 190, 170, A.cauldronTexture(), 700, 77), bub = G.art.bubbleTexture(); R.brew = put(world, 132, 26, A.brewTexture(), 700, 122);
      R.bubbles = [0, 1, 2, 3, 4].map(i => { const m = put(world, 18, 18, bub, 0, 0); return { it: R.items[R.items.length - 1], m, ph: i / 5 }; });
      R.spots = [door(world, 'GROSSE HALLE', 130, 0, 'Hinauf in die Grosse Halle', leave('school', { from: 'cellar' })), { cx: 700, halfW: 105, yMax: 190, reach: 200, noPulse: true, text: 'Zaubertrank brauen (E)', farText: 'Geh näher zum Kessel', go: () => M.openBrew(), mesh: pot }]; R.x = 200;
    },
    tick(dt, t) { R.bubbles.forEach((b, i) => { const k = (t * .45 + b.ph) % 1; b.it.x = 660 + ((i * 37) % 80) + Math.sin(t * 2 + i) * 5; b.it.y = 128 + k * 70; b.m.material.opacity = 1 - k; b.m.scale.setScalar(.6 + k * .7); }); R.dragon.scale.y = 1 + Math.sin(t * 2) * .012; R.brew.material.color.setHSL((t * .05) % 1, .38, .68); },
  });

  // ---------- common room of the own house, high up in the tower ----------
  const TALK = [null, ['Funkel: Ein guter Plan ist der halbe Weg!', 'Funkel: Wer ein Ziel hat, findet immer einen Weg.', 'Funkel: Psst, ich kenne eine Abkürzung.'], ['Brumm: Mutig ist, wer Angst hat und es trotzdem versucht.', 'Brumm: Komm, wir fliegen vom Balkon!', 'Brumm: Ich passe auf dich auf.'], ['Hoppla: Gute Freunde lassen einander nie im Stich.', 'Hoppla: Schritt für Schritt schaffen wir alles.', 'Hoppla: Möchtest du einen Kakao?'], ['Blubb: Wer viel fragt, wird klug.', 'Blubb: Hast du heute schon ein Buch gelesen?', 'Blubb: Ich denke gerade über die Sterne nach.']]; let word = 0;
  const own = () => G.state.house4 || 1;
  room({
    id: 'common', themeOf: () => G.themes.common[own() - 1], sub: own, len: 1380,
    build({ world }) {
      const i = own(); R.fire = null; const hearth = put(world, 300, 430, D.hearthTexture(i), 600, 207); R.fire = put(world, 130, 110, D.fireTexture(), 600, 59); put(world, 430, 46, D.rugTexture(i), 600, -14); put(world, 170, 170, D.chairTexture(i), 380, 76); put(world, 190, 200, D.specialTexture(i), 1240, 92); R.pet = put(world, 150, 170, D.petTexture(i), 800, 77);
      R.spots = [door(world, 'TREPPENHAUS', 130, 0, 'Ins Treppenhaus', leave('stairs', { from: 'common' })), { cx: 600, halfW: 90, yMax: 300, reach: 90, noPulse: true, text: 'Haus ' + HO[i].name + ': ' + HO[i].virtue, farText: 'Geh näher zum Kamin', go: () => G.scenes.toast('Der Kamin knistert, hier ist es schön warm'), mesh: hearth },
        { cx: 800, halfW: 75, yMax: 170, reach: 100, noPulse: true, text: 'Mit ' + HO[i].pet + ' sprechen (E)', farText: 'Geh näher zu ' + HO[i].pet, go: () => { word++; R.hop = 1; G.music.fx('ding'); G.scenes.toast(TALK[i][word % 3], 3500); }, mesh: R.pet },
        { cx: 1000, halfW: 115, yMax: 420, reach: 100, noPulse: true, text: 'Vom Balkon losfliegen (E)', farText: 'Geh näher zum Fenster', go: leave('magic', { spawn: 'tower' }), mesh: noMesh }]; R.hop = 0; R.x = 200; R.petIt = R.items[R.items.length - 1];
    },
    tick(dt, t) { R.hop = Math.max(0, R.hop - dt * 1.8); R.petIt = R.items.find(q => q.m === R.pet); R.petIt.y = 77 + Math.abs(Math.sin(R.hop * Math.PI * 2)) * 16; R.pet.scale.y = 1 + Math.sin(t * 2) * .01; R.fire.scale.set(1 + Math.sin(t * 7) * .04, 1 + Math.sin(t * 9) * .07 + Math.sin(t * 5.3) * .05, 1); },
  });
})(window.G);
