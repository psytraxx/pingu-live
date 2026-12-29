// art-quests.js — the photo hunt and the parcel post: the reindeer with the camera and the snowy owl with the post bag (next to the polar bear in the ice world), and the parcel the penguin carries.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, makeTexture, soft, shaded, fillPath } = G.art, K = G.art.critters;
  const TAU = Math.PI * 2, FUR = ['#eef0ea', '#ffffff', '#c4cdd1'];
  const A = G.art.quests = {};
  const ground = g => fillPath(g, q => q.ellipse(65, 151, 52, 6, 0, 0, TAU), 'rgba(70,100,130,.22)');
  const parcel = (g, x, y, w, h) => {                          // brown paper, golden string with a bow
    shaded(g, q => q.roundRect(x, y, w, h, 3), '#c39a6b', '#dbb88c', '#9a7650', x, x + w);
    g.fillStyle = P.gold; g.fillRect(x + w / 2 - 2, y + 1, 4, h - 2); g.fillRect(x + 1, y + h / 2 - 2, w - 2, 4);
    [-1, 1].forEach(d => soft(g, [q => q.ellipse(x + w / 2 + d * 6, y - 1, 6, 3.6, d * -.5, 0, TAU)], P.gold, 1.6));
  };
  const DEER = ['#a58c78', '#cbb5a2', '#76604f'], CREAM = ['#ece2d2', '#fbf6ec', '#c9bba6'];
  A.deerTexture = () => K.pair(130, 158, (g, c) => {
    ground(g); g.lineCap = 'round';
    [-1, 1].forEach(d => {                                       // antlers: one curved beam with three points
      const line = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(65 + d * 15, 46); g.bezierCurveTo(65 + d * 22, 34, 65 + d * 48, 32, 65 + d * 42, 7); g.moveTo(65 + d * 36, 27); g.lineTo(65 + d * 55, 17); g.moveTo(65 + d * 25, 35); g.lineTo(65 + d * 24, 15); g.stroke(); };
      line(7.6, P.woodShade); line(5.8, '#d9c7a8');
      K.body(g, q => q.ellipse(65 + d * 36, 61, 13, 7, d * .35, 0, TAU), DEER, 65 + d * 36 - 13, 54, 65 + d * 36 + 13, 68, 2.4);       // ears
      K.flat(g, q => q.ellipse(65 + d * 36, 62, 8, 3.6, d * .35, 0, TAU), '#dcc2bd', 0);
    });
    K.body(g, q => q.ellipse(65, 118, 38, 33, 0, 0, TAU), DEER, 27, 85, 103, 151);
    [[45, 143], [85, 143]].forEach(([x, y]) => { K.body(g, q => q.ellipse(x, y, 15, 10, 0, 0, TAU), DEER, x - 15, y - 10, x + 15, y + 10); K.flat(g, q => q.ellipse(x, y + 5, 13, 5.5, 0, 0, TAU), '#4a3a30', 1.8); });
    K.body(g, q => { q.moveTo(33, 98); q.quadraticCurveTo(65, 82, 97, 98); q.quadraticCurveTo(92, 114, 82, 112); q.quadraticCurveTo(74, 122, 65, 114); q.quadraticCurveTo(56, 122, 48, 112); q.quadraticCurveTo(38, 114, 33, 98); q.closePath(); }, CREAM, 33, 88, 97, 120, 2.2);      // the pale mane
    K.body(g, q => q.ellipse(65, 69, 31, 29, 0, 0, TAU), DEER, 34, 40, 96, 98);
    K.body(g, q => q.ellipse(65, 83, 21, 14.5, 0, 0, TAU), CREAM, 44, 69, 86, 98, 2.2);
    K.nose(g, 65, 76, 7.5, 5.2); K.smile(g, 65, 85, 7);
    K.eye(g, 50, 63, 7.2, c); K.eye(g, 81, 63, 7, c); K.cheek(g, 41, 76); K.cheek(g, 90, 76);
    soft(g, [q => q.roundRect(55, 105, 16, 8, 2)], '#3a4753', 2);
    shaded(g, q => q.roundRect(43, 111, 44, 28, 5), '#4b5a69', '#6b7c8c', '#34404c', 43, 87);                       // the camera
    K.flat(g, q => q.arc(65, 125, 10.5, 0, TAU), P.gold, 2); K.flat(g, q => q.arc(65, 125, 7, 0, TAU), '#25323d', 1.4);
    fillPath(g, q => q.arc(68, 122, 2.2, 0, TAU), 'rgba(195,221,228,.8)'); soft(g, [q => q.roundRect(77, 114, 6, 4, 1)], P.cream, 1.2);
    [[39, 126, .3], [91, 126, -.3]].forEach(([x, y, r]) => K.body(g, q => q.ellipse(x, y, 9, 12, r, 0, TAU), DEER, x - 9, y - 12, x + 9, y + 12));
  });
  A.owlTexture = () => K.pair(130, 158, (g, c) => {
    ground(g);
    const BODY = q => { q.moveTo(65, 24); q.bezierCurveTo(108, 24, 112, 74, 108, 108); q.bezierCurveTo(104, 144, 90, 149, 65, 149); q.bezierCurveTo(40, 149, 26, 144, 22, 108); q.bezierCurveTo(18, 74, 22, 24, 65, 24); q.closePath(); };
    [[50, 148], [80, 148]].forEach(([x, y]) => [-6, 0, 6].forEach(d => K.flat(g, q => q.ellipse(x + d, y, 4, 5, 0, 0, TAU), P.foot, 1.6)));
    K.body(g, BODY, FUR, 20, 24, 110, 149);
    K.clip(g, BODY, () => {                                      // small grey flecks on the breast
      g.strokeStyle = 'rgba(92,108,122,.5)'; g.lineWidth = 2.6; g.lineCap = 'round';
      [[48, 104], [64, 104], [80, 104], [40, 116], [56, 116], [48, 128], [64, 128], [80, 140], [56, 140]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y - 4, 5, .22 * Math.PI, .78 * Math.PI); g.stroke(); });
    });
    [-1, 1].forEach(d => { const x = 65 + d * 42; K.body(g, q => q.ellipse(x, 107, 11, 32, d * -.14, 0, TAU), FUR, x - 11, 75, x + 11, 139);      // wings
      g.strokeStyle = 'rgba(92,108,122,.5)'; g.lineWidth = 2.4; [98, 110, 122].forEach(y => { g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.stroke(); }); });
    [47, 83].forEach(x => { K.flat(g, q => q.arc(x, 66, 18, 0, TAU), '#fbfaf5', 1.6); K.flat(g, q => q.arc(x, 66, 11.5, 0, TAU), '#e6bd62', 1.6); });
    K.eye(g, 48, 66, 7.6, c); K.eye(g, 82, 66, 7.4, c); K.cheek(g, 36, 84); K.cheek(g, 94, 84);
    K.body(g, q => { q.moveTo(59, 73); q.quadraticCurveTo(65, 69, 71, 73); q.quadraticCurveTo(70, 84, 65, 88); q.quadraticCurveTo(60, 84, 59, 73); q.closePath(); }, ['#5d6872', '#87939d', '#3d4750'], 59, 70, 71, 88, 1.8);
    // the postman's cap
    K.body(g, q => { q.moveTo(33, 40); q.bezierCurveTo(28, 14, 46, 9, 65, 9); q.bezierCurveTo(84, 9, 102, 14, 97, 40); q.quadraticCurveTo(65, 32, 33, 40); q.closePath(); }, [P.houseBlue || '#6f93a8', '#94b3c5', '#4c6c80'], 32, 9, 98, 40);
    K.flat(g, q => { q.moveTo(33, 40); q.quadraticCurveTo(65, 31, 97, 40); q.quadraticCurveTo(84, 50, 65, 49); q.quadraticCurveTo(46, 50, 33, 40); q.closePath(); }, '#34495a', 2);
    K.flat(g, q => q.roundRect(56, 18, 18, 12, 2), P.gold, 1.8); g.strokeStyle = P.woodShade; g.lineWidth = 1.8; g.beginPath(); g.moveTo(57, 19); g.lineTo(65, 25); g.lineTo(73, 19); g.stroke();
    // bag over the shoulder, a letter looks out
    g.strokeStyle = P.wood; g.lineWidth = 5; g.beginPath(); g.moveTo(32, 90); g.quadraticCurveTo(62, 98, 84, 116); g.stroke();
    K.flat(g, q => { q.moveTo(74, 105); q.lineTo(94, 101); q.lineTo(97, 118); q.lineTo(77, 121); q.closePath(); }, P.cream, 1.8);
    shaded(g, q => q.roundRect(68, 113, 36, 28, 5), P.wood, P.woodLit, P.woodShade, 68, 104);
    shaded(g, q => { q.moveTo(67, 113); q.lineTo(105, 113); q.lineTo(101, 128); q.quadraticCurveTo(86, 134, 71, 128); q.closePath(); }, P.woodLit, '#bf9d80', P.wood, 67, 105);
    K.flat(g, q => q.arc(86, 129, 3, 0, TAU), P.gold, 1.4);
  });
  A.parcelTexture = () => makeTexture(48, 44, g => parcel(g, 5, 10, 38, 30));
})(window.G);
