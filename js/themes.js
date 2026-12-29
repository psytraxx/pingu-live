// themes.js — a theme is the set of parallax layers for one world. Add a new world by adding a theme here
// (draw functions live in art.js / art-sea.js) and a scene in js/scene-*.js.
window.G = window.G || {};
(function (G) {
  const L = G.art.layers, S = G.art.sea;
  G.themes = {
    ice: {
      id: 'ice', clear: '#7fa2b8',
      sky: L.sky, sun: { w: 520, h: 520, draw: L.sun, pos: (vw, vh) => [vw / 2 - 280, vh * 0.64] },
      layers: [
        { name: 'clouds',    h: 300, speed: 0.06, drift: 8, top: true, draw: L.clouds },
        { name: 'mountains', h: 400, bottom: 100, speed: 0.15, draw: L.mountains },
        { name: 'hills',     h: 300, bottom: 100, speed: 0.32, draw: L.hills },
        { name: 'trees',     h: 330, bottom: 96,  speed: 0.62, draw: L.trees },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0,  draw: L.ground },
      ],
      front: { name: 'front', h: 90, bottom: 0, speed: 1.55, draw: L.front },
    },
    city: {      // the polar town: same sky and far mountains as the ice world, houses instead of glaciers
      id: 'city', clear: '#7fa2b8',
      sky: L.sky, sun: { w: 520, h: 520, draw: L.sun, pos: (vw, vh) => [vw / 2 - 280, vh * 0.64] },
      layers: [
        { name: 'clouds',    h: 300, speed: 0.06, drift: 8, top: true, draw: L.clouds },
        { name: 'mountains', h: 400, bottom: 100, speed: 0.15, draw: L.mountains },
        { name: 'hills',     h: 300, bottom: 100, speed: 0.32, draw: G.art.city.hills },
        { name: 'trees',     h: 330, bottom: 96,  speed: 0.62, draw: G.art.city.trees },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0,  draw: L.ground },
      ],
      front: { name: 'front', h: 90, bottom: 0, speed: 1.55, draw: L.front },
    },
    inside: {    // inside the igloo: snow-block walls and a floor (same layer count as the other themes)
      id: 'inside', clear: '#78abd0',
      sky: G.art.inside.sky, sun: { w: 1100, h: 700, draw: G.art.inside.glow, pos: (vw, vh) => [vw * 0.12, vh * 0.55] },
      layers: [
        { name: 'clouds',    h: 8,   speed: 0, top: true, topGap: 0, draw: G.art.inside.none },
        { name: 'mountains', h: 540, bottom: 100, speed: 1, draw: G.art.inside.wall },
        { name: 'hills',     h: 8,   bottom: 100, speed: 0, draw: G.art.inside.none },
        { name: 'trees',     h: 8,   bottom: 100, speed: 0, draw: G.art.inside.none },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0, draw: G.art.inside.floor },
      ],
      front: { name: 'front', h: 8, bottom: 0, speed: 1, draw: G.art.inside.none },
    },
    insea: {     // inside the underwater house: the sea and its fish are seen through the windows, which are holes in the wall
      id: 'insea', clear: '#3f6f89',
      sky: G.art.seahouse.ceiling, sun: { w: 8, h: 8, draw: G.art.seahouse.none, pos: () => [0, 0] },
      layers: [
        { name: 'clouds',    h: 540, bottom: 100, speed: 0.35, draw: G.art.seahouse.view },
        { name: 'mountains', h: 540, bottom: 100, speed: 1, draw: G.art.seahouse.wall },
        { name: 'hills',     h: 8,   bottom: 100, speed: 0, draw: G.art.seahouse.none },
        { name: 'trees',     h: 8,   bottom: 100, speed: 0, draw: G.art.seahouse.none },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0, draw: G.art.seahouse.floor },
      ],
      front: { name: 'front', h: 8, bottom: 0, speed: 1, draw: G.art.seahouse.none },
    },
    cinema: {    // foyer and halls of the cinema
      id: 'cinema', clear: '#6e3a42',
      sky: G.art.cinema.sky, sun: { w: 1100, h: 700, draw: G.art.cinema.glow, pos: (vw, vh) => [0, vh * 0.55] },
      layers: [
        { name: 'clouds',    h: 8,   speed: 0, top: true, topGap: 0, draw: G.art.cinema.none },
        { name: 'mountains', h: 540, bottom: 100, speed: 0.55, draw: G.art.cinema.wall },
        { name: 'hills',     h: 8,   bottom: 100, speed: 0, draw: G.art.cinema.none },
        { name: 'trees',     h: 8,   bottom: 100, speed: 0, draw: G.art.cinema.none },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0, draw: G.art.cinema.floor },
      ],
      front: { name: 'front', h: 8, bottom: 0, speed: 1, draw: G.art.cinema.none },
    },
    terminal: {  // inside the airport: bright hall, panorama windows
      id: 'terminal', clear: '#d9d2c0',
      sky: G.art.airport.sky, sun: { w: 1100, h: 700, draw: G.art.airport.glow, pos: (vw, vh) => [0, vh * 0.55] },
      layers: [
        { name: 'clouds',    h: 8,   speed: 0, top: true, topGap: 0, draw: G.art.airport.none },
        { name: 'mountains', h: 540, bottom: 100, speed: 0.55, draw: G.art.airport.wall },
        { name: 'hills',     h: 8,   bottom: 100, speed: 0, draw: G.art.airport.none },
        { name: 'trees',     h: 8,   bottom: 100, speed: 0, draw: G.art.airport.none },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0, draw: G.art.airport.floor },
      ],
      front: { name: 'front', h: 8, bottom: 0, speed: 1, draw: G.art.airport.none },
    },
    cabin: {     // inside the plane
      id: 'cabin', clear: '#9cc6e0',
      sky: G.art.airport.cabinSky, sun: { w: 600, h: 600, draw: G.art.beach.sun, pos: (vw, vh) => [vw * 0.7, vh * 0.7] },
      layers: [
        { name: 'clouds',    h: 300, speed: 0.5, drift: 220, top: true, topGap: 40, draw: G.art.airport.cabinClouds },
        { name: 'mountains', h: 540, bottom: 100, speed: 0.55, draw: G.art.airport.cabinWall },
        { name: 'hills',     h: 8,   bottom: 100, speed: 0, draw: G.art.airport.none },
        { name: 'trees',     h: 8,   bottom: 100, speed: 0, draw: G.art.airport.none },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0, draw: G.art.airport.cabinFloor },
      ],
      front: { name: 'front', h: 8, bottom: 0, speed: 1, draw: G.art.airport.none },
    },
    wagon: {     // inside the old train
      id: 'wagon', clear: '#6a4f3c',
      sky: G.art.wagon.ceiling, sun: { w: 8, h: 8, draw: G.art.airport.none, pos: (vw, vh) => [vw * 0.7, vh * 0.7] },
      layers: [
        { name: 'clouds',    h: 300, bottom: 300, speed: 0.5, drift: 260, draw: G.art.wagon.outside },
        { name: 'mountains', h: 540, bottom: 100, speed: 0.55, draw: G.art.wagon.wall },
        { name: 'hills',     h: 8,   bottom: 100, speed: 0, draw: G.art.airport.none },
        { name: 'trees',     h: 8,   bottom: 100, speed: 0, draw: G.art.airport.none },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0, draw: G.art.wagon.floor },
      ],
      front: { name: 'front', h: 8, bottom: 0, speed: 1, draw: G.art.airport.none },
    },
    room: {      // a plain quiet room (pet shop inside)
      id: 'room', clear: '#b9d6d0',
      sky: G.art.airport.sky, sun: { w: 1100, h: 700, draw: G.art.airport.glow, pos: (vw, vh) => [0, vh * 0.55] },
      layers: [
        { name: 'clouds',    h: 8,   speed: 0, top: true, topGap: 0, draw: G.art.airport.none },
        { name: 'mountains', h: 540, bottom: 100, speed: 0.55, draw: G.art.airport.roomWall },
        { name: 'hills',     h: 8,   bottom: 100, speed: 0, draw: G.art.airport.none },
        { name: 'trees',     h: 8,   bottom: 100, speed: 0, draw: G.art.airport.none },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0, draw: G.art.airport.roomFloor },
      ],
      front: { name: 'front', h: 8, bottom: 0, speed: 1, draw: G.art.airport.none },
    },
    forest: {    // the northern forest: misty blue-green spruce woods and snow
      id: 'forest', clear: '#a9bfc3',
      sky: G.art.forest.sky, sun: { w: 520, h: 520, draw: G.art.forest.sun, pos: (vw, vh) => [vw / 2 + 80, vh * 0.66] },
      layers: [
        { name: 'clouds',    h: 300, speed: 0.06, drift: 8, top: true, draw: G.art.forest.clouds },
        { name: 'mountains', h: 400, bottom: 100, speed: 0.15, draw: G.art.forest.mountains },
        { name: 'hills',     h: 300, bottom: 100, speed: 0.32, draw: G.art.forest.hills },
        { name: 'trees',     h: 330, bottom: 96,  speed: 0.62, draw: G.art.forest.trees },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0,  draw: G.art.forest.ground },
      ],
      front: { name: 'front', h: 90, bottom: 0, speed: 1.55, draw: G.art.forest.front },
    },
    observatory: {    // inside the observatory: night-blue paneling, dark wooden floor
      id: 'observatory', clear: '#1d2c52',
      sky: G.art.forest.nightSky, sun: { w: 1100, h: 700, draw: G.art.forest.nightGlow, pos: (vw, vh) => [vw * 0.5, vh * 0.6] },
      layers: [
        { name: 'clouds',    h: 8,   speed: 0, top: true, topGap: 0, draw: G.art.inside.none },
        { name: 'mountains', h: 540, bottom: 100, speed: 0.55, draw: G.art.forest.obsWall },
        { name: 'hills',     h: 8,   bottom: 100, speed: 0, draw: G.art.inside.none },
        { name: 'trees',     h: 8,   bottom: 100, speed: 0, draw: G.art.inside.none },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0, draw: G.art.forest.obsFloor },
      ],
      front: { name: 'front', h: 8, bottom: 0, speed: 1, draw: G.art.inside.none },
    },
    moon: {      // on the moon: stars, the earth in the sky, grey dust and craters
      id: 'moon', clear: '#1f2e50', skyW: 900,      // wide sky texture: on the dark sky the stretched grain would show as stripes
      sky: G.art.moon.sky, sun: { w: 260, h: 260, draw: G.art.moon.earth, pos: (vw, vh) => [vw * 0.16, vh * 0.6] },
      layers: [
        { name: 'clouds',    h: 1100, bottom: 100, speed: 0.03, draw: G.art.moon.stars },
        { name: 'mountains', h: 300, bottom: 100, speed: 0.15, draw: G.art.moon.mountains },
        { name: 'hills',     h: 200, bottom: 100, speed: 0.32, draw: G.art.moon.hills },
        { name: 'trees',     h: 200, bottom: 96,  speed: 0.62, draw: G.art.moon.trees },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0,  draw: G.art.moon.ground },
      ],
      front: { name: 'front', h: 90, bottom: 0, speed: 1.55, draw: G.art.moon.front },
    },
    magic: {     // the magic school: a violet evening over the snow (never day or night)
      id: 'magic', clear: '#a58fae', skyW: 900,
      sky: G.art.magic.sky, sun: { w: 420, h: 420, draw: G.art.magic.moon, pos: (vw, vh) => [-vw * 0.3, vh * 0.66] },
      layers: [
        { name: 'clouds',    h: 300, speed: 0.06, drift: 6, top: true, draw: G.art.magic.clouds },
        { name: 'mountains', h: 400, bottom: 100, speed: 0.15, draw: G.art.magic.mountains },
        { name: 'hills',     h: 300, bottom: 100, speed: 0.32, draw: G.art.magic.hills },
        { name: 'trees',     h: 560, bottom: -134, speed: 0.62, draw: G.art.magic.trees },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0,  draw: L.ground },
      ],
      front: { name: 'front', h: 90, bottom: 0, speed: 1.55, draw: L.front },
    },
    beach: {     // the South Sea: warm sky, turquoise water, palms and sand
      id: 'beach', clear: '#a6cfd8',
      sky: G.art.beach.sky, sun: { w: 520, h: 520, draw: G.art.beach.sun, pos: (vw, vh) => [vw / 2 + 120, vh * 0.66] },
      layers: [
        { name: 'clouds',    h: 300, speed: 0.06, drift: 8, top: true, draw: G.art.beach.clouds },
        { name: 'mountains', h: 400, bottom: 100, speed: 0.15, draw: G.art.beach.mountains },
        { name: 'hills',     h: 300, bottom: 100, speed: 0.32, draw: G.art.beach.hills },
        { name: 'trees',     h: 330, bottom: 96,  speed: 0.62, draw: G.art.beach.trees },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0,  draw: G.art.beach.ground },
      ],
      front: { name: 'front', h: 90, bottom: 0, speed: 1.55, draw: G.art.beach.front },
    },
    sea: {
      id: 'sea', clear: '#3f6f89',
      sky: S.sky, sun: { w: 1500, h: 700, draw: S.rays, pos: (vw, vh) => [0, vh - 350] },
      layers: [
        { name: 'clouds',    h: 150, speed: 0.06, drift: 10, top: true, topGap: 0, draw: S.clouds },
        { name: 'mountains', h: 400, bottom: 100, speed: 0.15, draw: S.mountains },
        { name: 'hills',     h: 300, bottom: 100, speed: 0.32, draw: S.hills },
        { name: 'trees',     h: 330, bottom: 96,  speed: 0.62, draw: S.trees },
        { name: 'ground',    h: 120, bottom: 0,   speed: 1.0,  draw: S.ground },
      ],
      front: { name: 'front', h: 90, bottom: 0, speed: 1.55, draw: S.front },
    },
  };
  // rooms of the magic castle: one wall picture as wide as a background tile (it stands still with the room), one floor
  const A = G.art.school, N = G.art.magic.none, room = (id, clear, wall, floor, h = 760) => ({
    id, clear, free: true, sky: (g, w, hh) => { g.fillStyle = clear; g.fillRect(0, 0, w, hh); }, sun: { w: 8, h: 8, draw: N, pos: () => [0, 0] },
    layers: [
      { name: 'clouds',    h: 8, speed: 0, top: true, topGap: 0, draw: N },
      { name: 'mountains', h, bottom: 100, speed: 1, follow: 0, draw: wall },
      { name: 'hills',     h: 8, bottom: 100, speed: 0, draw: N },
      { name: 'trees',     h: 8, bottom: 100, speed: 0, draw: N },
      { name: 'ground',    h: 120, bottom: 0, speed: 1, draw: floor },
    ],
    front: { name: 'front', h: 8, bottom: 0, speed: 1, draw: N },
  });
  Object.assign(G.themes, { school: room('school', '#4a5876', A.hallWall, A.hallFloor), stairs: room('stairs', '#46536f', A.stairWall, A.hallFloor, 1000), library: room('library', '#4b4a5e', A.libraryWall, A.woodFloor),
    classroom: room('classroom', '#54617c', A.classWall, A.woodFloor), cellar: room('cellar', '#3c4a58', A.cellarWall, A.hallFloor) });
  G.themes.common = [1, 2, 3, 4].map(i => room('common' + i, A.commonClear(i), A.commonWall(i), A.woodFloor));
})(window.G);
