// (22/12) Style Studio: the boutique, the clothes and the customer who wears them. The customer always has a plain base outfit on (a white
// T-shirt, grey shorts to the knee, socks); the chosen clothes lie over it. The same clothes are drawn on the figure, on the colour cards and on
// the tabs. Figure units: the feet at (0, 0), the middle of the head at (0, -290), about 335 tall.
import * as K from './kit.js';
import { shades, choice, tab, orderCard, reply, buttons, halfBoard, waiting, slot } from './shops.js';

const { INK } = K, TONE = ['#fff8fb', '#a8487a'];
const L = (skin, hair, cut, top, kind, legs, more = {}) => ({ skin: K.SKIN[skin], hair: K.HAIR[hair], cut, top, kind, legs, shoe: '#6e3f26', ...more });
/** The customers: girls first. girl: may ask for a skirt or a dress. */
export const SHOPPERS = [
  L(0, 'black', 'plaits', '#f0a03a', 'dress', '#fff2e2', { tie: '#e8485a', girl: true }), L(2, 'chestnut', 'bob', '#c05a94', 'stripes', '#54427a', { girl: true }), L(0, 'blonde', 'pony', '#5cb878', 'dots', '#5a6aa0', { tie: '#e8485a', girl: true }),
  L(3, 'black', 'curly', '#4a9ad0', 'dress', '#fff2e2', { girl: true, gold: true }), L(1, 'chestnut', 'long', '#e8705a', 'dress', '#f7e0c8', { girl: true }), L(1, 'ginger', 'fringe', '#37a89a', 'overall', '#4a78b8', { freckles: true, girl: true }),
  L(1, 'black', 'spiky', '#3f9ad0', 'tee', '#3d4a78'), L(3, 'black', 'short', '#e8583e', 'stripes', '#4a5a86'), L(0, 'blonde', 'short', '#7a5ab0', 'dots', '#4a5a86', { freckles: true }), L(2, 'brown', 'short', '#4fae4a', 'vest', '#5a4a3a'),
];
export const suits = (look, order) => !!look.girl || !order.some((o) => o.item === 'skirt' || o.item === 'dress');
const OWNER = K.LOOKS.tailor;

// ---------------------------------------------------------------- the clothes
/** An arm: the elbow and the hand for side k (-1 left, 1 right), a: how far it is lifted from the body, b: the bend of the elbow. */
const armOf = (k, a, b) => { const ex = k * (28 + Math.sin(a) * 38), ey = -231 + Math.cos(a) * 38; return [[k * 27, -231], [ex, ey], [ex + k * Math.sin(a + b) * 36, ey + Math.cos(a + b) * 36]]; };
const REST = [0.3, -0.16];
const sleeve = (c, k, pose, len, w, s, hem) => { const [p, q] = armOf(k, pose[0], pose[1]), e = [p[0] + (q[0] - p[0]) * len, p[1] + (q[1] - p[1]) * len]; K.limb(c, [p, e], w, s.m); const n = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1, ux = (e[0] - p[0]) / n, uy = (e[1] - p[1]) / n; if (hem) K.line(c, [[e[0] + ux * 5 - uy * (w / 2 - 1.5), e[1] + uy * 5 + ux * (w / 2 - 1.5)], [e[0] + ux * 5 + uy * (w / 2 - 1.5), e[1] + uy * 5 - ux * (w / 2 - 1.5)]], hem, 3); };
const shirt = (w = 0, hem = -148) => (c) => { c.moveTo(-15, -246); c.quadraticCurveTo(-29, -243, -33 - w, -232); c.quadraticCurveTo(-27 - w, -205, -29 - w, hem); c.quadraticCurveTo(0, hem + 7, 29 + w, hem); c.quadraticCurveTo(27 + w, -205, 33 + w, -232); c.quadraticCurveTo(29, -243, 15, -246); c.quadraticCurveTo(0, -226, -15, -246); };
/** Each piece: wear(c, shades, [left pose, right pose], pictureOnly). */
const WEAR = {
  'T-shirt': (c, s, P) => {
    for (const i of [0, 1]) sleeve(c, i ? 1 : -1, P[i], 0.52, 24, s, s.d); const body = shirt(2, -144); K.shape(c, body, s.m);
    K.inside(c, body, () => { K.shape(c, () => { c.moveTo(13, -246); c.quadraticCurveTo(20, -200, 15, -130); c.lineTo(50, -130); c.lineTo(50, -250); }, s.d + '66', null); K.line(c, [[-40, -151], [40, -151]], s.d, 3); });
    K.bend(c, [-15, -246], [0, -224, 0], [15, -246], s.d, 5); K.star(c, 0, -196, 15, s.trim, INK, 2.2); K.bend(c, [-22, -170], [-19, -162], [-23, -155], s.d, 2.2); K.shape(c, body, null);
  },
  skirt: (c, s) => {
    const body = () => { c.moveTo(-28, -174); c.lineTo(28, -174); c.quadraticCurveTo(38, -124, 50, -84); for (let i = 0; i < 5; i++) c.quadraticCurveTo(40 - i * 20, -72, 30 - i * 20, -82 + (i === 4 ? -2 : 0)); c.quadraticCurveTo(-38, -124, -28, -174); };
    K.shape(c, body, s.m); K.inside(c, body, () => { for (const k of [-2, -1, 0, 1, 2]) K.poly(c, [[k * 10 + 1, -170], [k * 20 + 8, -70], [k * 20 - 1, -70]], s.d + '88', null); K.bend(c, [-60, -96], [0, -84], [60, -96], s.trim, 5); }); K.shape(c, body, null);
    K.box(c, -29, -180, 58, 12, 4, s.l); K.oval(c, 0, -174, 3.4, 3.4, '#f7d25a', INK, 1.6);
  },
  trousers: (c, s) => {
    const body = () => { c.moveTo(-29, -178); c.lineTo(29, -178); c.quadraticCurveTo(33, -120, 31, -18); c.lineTo(5, -18); c.quadraticCurveTo(5, -90, 0, -136); c.quadraticCurveTo(-5, -90, -5, -18); c.lineTo(-31, -18); c.quadraticCurveTo(-33, -120, -29, -178); };
    K.shape(c, body, s.m); K.inside(c, body, () => { K.shape(c, () => { c.moveTo(22, -180); c.lineTo(40, -180); c.lineTo(40, -10); c.lineTo(22, -10); }, s.d + '66', null); K.shape(c, () => { c.moveTo(-14, -120); c.lineTo(-3, -130); c.lineTo(-3, -10); c.lineTo(-11, -10); }, s.d + '66', null); for (const k of [-1, 1]) K.bend(c, [k * 32, -150], [k * 18, -150], [k * 15, -170], s.d, 2.4); });
    K.line(c, [[0, -168], [0, -140]], s.d, 2.4); K.box(c, -30, -181, 60, 11, 3, s.d, INK, 2.2); K.box(c, -6, -183, 12, 14, 3, '#f7d25a', INK, 1.8); for (const k of [-1, 1]) K.box(c, k * 18 - 15, -26, 30, 11, 3, s.l, INK, 2.2);
  },
  dress: (c, s, P) => {
    for (const i of [0, 1]) { const k = i ? 1 : -1; sleeve(c, k, P[i], 0.3, 27, s, s.trim); }
    const body = () => { c.moveTo(-15, -246); c.quadraticCurveTo(-29, -243, -32, -231); c.quadraticCurveTo(-24, -205, -24, -182); c.quadraticCurveTo(-34, -124, -56, -80); for (let i = 0; i < 6; i++) c.quadraticCurveTo(-46.7 + i * 18.7, -64, -37.3 + i * 18.7, -76 - (i === 5 ? 4 : 0)); c.quadraticCurveTo(34, -124, 24, -182); c.quadraticCurveTo(24, -205, 32, -231); c.quadraticCurveTo(29, -243, 15, -246); c.quadraticCurveTo(0, -228, -15, -246); };
    K.shape(c, body, s.m); K.inside(c, body, () => { for (const k of [-1, 0, 1]) K.poly(c, [[k * 13 + 3, -178], [k * 30 + 10, -60], [k * 30 - 2, -60]], s.d + '80', null); K.bend(c, [-70, -94], [0, -82], [70, -94], s.trim, 6); for (const [x, y] of [[-27, -118], [27, -122], [-12, -142], [14, -146], [0, -112], [-14, -212], [13, -206]]) K.oval(c, x, y, 3, 3, s.trim, null); });
    K.shape(c, body, null); K.box(c, -25, -189, 50, 12, 4, s.d, INK, 2.2); for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(0, -183); c.quadraticCurveTo(k * 8, -194, k * 16, -190); c.quadraticCurveTo(k * 18, -183, k * 15, -176); c.quadraticCurveTo(k * 8, -174, 0, -183); }, s.l, INK, 2); K.oval(c, 0, -183, 4, 4, s.l, INK, 1.8);
    for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(k * 15, -248); c.quadraticCurveTo(k * 24, -238, k * 17, -228); c.quadraticCurveTo(k * 6, -226, 0, -236); c.quadraticCurveTo(k * 9, -240, k * 15, -248); }, s.trim, INK, 2);
  },
  shoes: (c, s) => { for (const k of [-1, 1]) K.at(c, k * 15, 0, { flip: k < 0 }, () => shoe(c, s)); },
  bag: (c, s, P, alone) => {
    const [, , h] = alone ? [0, 0, [0, -60]] : armOf(1, P[1][0], P[1][1]), x = h[0] + (alone ? 0 : 5), y = h[1] + 4;
    K.arc(c, x, y + 20, 15, Math.PI, 0, INK, 8.5); K.arc(c, x, y + 20, 15, Math.PI, 0, s.d, 4.6); K.shape(c, () => { c.moveTo(x - 24, y + 20); c.lineTo(x + 24, y + 20); c.quadraticCurveTo(x + 31, y + 48, x + 27, y + 56); c.quadraticCurveTo(x, y + 61, x - 27, y + 56); c.quadraticCurveTo(x - 31, y + 48, x - 24, y + 20); }, s.m);
    K.shape(c, () => { c.moveTo(x - 24, y + 19); c.lineTo(x + 24, y + 19); c.quadraticCurveTo(x + 24, y + 34, x, y + 40); c.quadraticCurveTo(x - 24, y + 34, x - 24, y + 19); }, s.l); K.box(c, x - 5, y + 33, 10, 10, 3, '#f7d25a', INK, 1.8);
  },
  glasses: (c, s) => { for (const k of [-1, 1]) { K.oval(c, k * 16, -286, 14.4, 13.4, 'rgba(214,240,255,.42)', INK, 7); K.oval(c, k * 16, -286, 14.4, 13.4, null, s.m, 4); K.line(c, [[k * 21, -293], [k * 16, -296]], 'rgba(255,255,255,.9)', 2.4); K.line(c, [[k * 31, -289], [k * 38, -291]], INK, 6); K.line(c, [[k * 31, -289], [k * 38, -291]], s.m, 3); } K.bend(c, [-3, -288], [0, -292], [3, -288], INK, 6.4); K.bend(c, [-3, -288], [0, -292], [3, -288], s.m, 3.4); },
  scarf: (c, s) => {
    const end = () => { c.moveTo(6, -238); c.lineTo(25, -240); c.lineTo(28, -182); c.lineTo(8, -181); }; for (const k of [10, 15, 20, 25]) K.line(c, [[k, -184], [k + 0.6, -173]], INK, 4.6); for (const k of [10, 15, 20, 25]) K.line(c, [[k, -184], [k + 0.6, -174]], s.m, 2.2);
    K.shape(c, end, s.m); K.inside(c, end, () => { for (const y of [-218, -200]) K.line(c, [[0, y], [34, y - 1]], s.trim, 6); }); K.shape(c, end, null);
    K.shape(c, () => { c.moveTo(-27, -254); c.quadraticCurveTo(-34, -240, -25, -233); c.quadraticCurveTo(0, -220, 25, -233); c.quadraticCurveTo(34, -240, 27, -254); c.quadraticCurveTo(0, -240, -27, -254); }, s.m); K.bend(c, [-24, -243], [0, -228], [24, -243], s.d, 2.4); for (const k of [-17, -3]) K.line(c, [[k, -243], [k + 1, -231]], s.trim, 5); K.box(c, 4, -245, 21, 17, 7, s.l, INK, 2.2);
  },
  hat: (c, s) => K.at(c, 0, -290, { s: 2.1 }, () => {
    K.oval(c, 0, -10, 29, 7.4, s.m, INK, 3); K.oval(c, 0, -9.4, 23, 4.8, s.d, null); K.shape(c, () => { c.moveTo(-17, -11); c.bezierCurveTo(-18, -35, 18, -35, 17, -11); c.quadraticCurveTo(0, -5.4, -17, -11); }, s.m, INK, 3); K.bend(c, [-11, -21], [-9, -27], [-2, -28], s.l, 3.4);
    K.shape(c, () => { c.moveTo(-17, -16.4); c.quadraticCurveTo(0, -11, 17, -16.4); c.lineTo(17, -11); c.quadraticCurveTo(0, -5.4, -17, -11); }, s.trim, INK, 2.2); for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(11, -11.4); c.quadraticCurveTo(11 + k * 4, -17.4, 11 + k * 7, -14.6); c.lineTo(11 + k * 7, -8.4); c.quadraticCurveTo(11 + k * 4, -6.4, 11, -11.4); }, s.trim, INK, 2); K.oval(c, 11, -11.4, 1.8, 1.8, s.d, INK, 1.4);
  }),
};
/** One sneaker that points right, its heel at x = -9, the ground at y = 0. */
function shoe(c, s) {
  K.shape(c, () => { c.moveTo(-11, -4); c.lineTo(-11, -20); c.quadraticCurveTo(-2, -16, 5, -20); c.quadraticCurveTo(9, -13, 19, -11); c.quadraticCurveTo(25, -9, 24, -3); }, s.m); K.shape(c, () => { c.moveTo(12, -12.6); c.quadraticCurveTo(24, -11, 24, -3); c.lineTo(13, -3); }, s.l, null); K.shape(c, () => { c.moveTo(-11, -4); c.lineTo(-11, -20); c.quadraticCurveTo(-2, -16, 5, -20); c.quadraticCurveTo(9, -13, 19, -11); c.quadraticCurveTo(25, -9, 24, -3); }, null);
  K.box(c, -12.5, -5, 38, 6, 3, '#ffffff', INK, 2.2); for (const k of [0, 5]) K.line(c, [[3 + k, -16 + k * 0.8], [8 + k, -19 + k * 0.9]], '#ffffff', 2.4);
}
/** Pictures of one piece alone: its middle and its bigger side in figure units. */
const BOX = { hat: [0, -329, 126], 'T-shirt': [0, -196, 112], skirt: [0, -128, 106], trousers: [0, -98, 172], dress: [0, -156, 184], shoes: [0, 0, 62], bag: [0, -20, 66], glasses: [0, -287, 86], scarf: [2, -214, 86] };
const SPREAD = [[0.95, 0], [0.95, 0]];
function alone(c, item, col, x, y, size) {
  const [bx, by, n] = BOX[item], s = shades(col);
  if (item === 'shoes') { K.at(c, x, y, { s: size / n }, () => { K.at(c, -16, 3, { s: 1.1 }, () => shoe(c, s)); K.at(c, 6, 13, { s: 1.1 }, () => shoe(c, s)); }); return; }
  K.at(c, x, y, { s: size / n }, () => { c.translate(-bx, -by); WEAR[item](c, s, SPREAD, true); });
}

// ---------------------------------------------------------------- the customer
const PLAIN = { m: '#fbfaf4', d: '#ded9cc', l: '#ffffff', trim: '#ded9cc' }, GREY = '#a4a9b6';
/** The body of the customer: the base outfit, over it what is worn ({ item: '#colour' }). lift: the poses of the two arms. */
function figure(c, look, worn, { t = 0, lift = [REST, REST], walk = 0 } = {}) {
  const skin = look.skin, put = (item) => worn[item] && WEAR[item](c, shades(worn[item]), lift), step = Math.sin(t * 13) * walk;
  // legs, socks (always), shoes
  for (const k of [-1, 1]) K.at(c, 0, -Math.max(0, step * k) * 12, {}, () => { K.limb(c, [[k * 14, -140], [k * 15, -18]], 17, skin); K.limb(c, [[k * 15, -44], [k * 15, -16]], 17.5, '#ffffff'); K.line(c, [[k * 15 - 8, -46], [k * 15 + 8, -46]], '#c4c9d6', 4); if (!worn.shoes) K.shape(c, () => { c.moveTo(k * 6, -2); c.quadraticCurveTo(k * 5, -16, k * 14, -17); c.quadraticCurveTo(k * 26, -16, k * 33, -8); c.quadraticCurveTo(k * 36, -1, k * 28, -1); }, '#ffffff'); });
  if (!worn.trousers && !worn.skirt && !worn.dress) {
    const pants = () => { c.moveTo(-28, -176); c.lineTo(28, -176); c.quadraticCurveTo(33, -130, 34, -82); c.lineTo(4, -82); c.lineTo(0, -128); c.lineTo(-4, -82); c.lineTo(-34, -82); c.quadraticCurveTo(-33, -130, -28, -176); }; K.shape(c, pants, GREY); for (const k of [-1, 1]) K.line(c, [[k * 32, -90], [k * 5, -90]], '#858b9a', 2.6); K.bend(c, [20, -140], [26, -120], [25, -96], '#858b9a', 2.4);
  }
  put('trousers'); if (worn.shoes) for (const k of [-1, 1]) K.at(c, k * 15, -Math.max(0, step * k) * 12, { flip: k < 0 }, () => shoe(c, shades(worn.shoes)));
  // arms, neck, body
  for (const i of [0, 1]) { const p = armOf(i ? 1 : -1, lift[i][0], lift[i][1]); K.limb(c, p, 13, skin); K.oval(c, p[2][0], p[2][1], 8.6, 8.6, skin); }
  K.limb(c, [[0, -238], [0, -262]], 18, K.darker(skin, 0.12));
  if (!worn['T-shirt'] && !worn.dress) { for (const i of [0, 1]) sleeve(c, i ? 1 : -1, lift[i], 0.46, 21, PLAIN, PLAIN.d); const body = shirt(0, -150); K.shape(c, body, PLAIN.m); K.inside(c, body, () => K.shape(c, () => { c.moveTo(15, -246); c.quadraticCurveTo(20, -200, 17, -130); c.lineTo(50, -130); c.lineTo(50, -250); }, 'rgba(150,140,120,.2)', null)); K.shape(c, body, null); }
  put('T-shirt'); put('dress'); K.shape(c, () => { c.moveTo(-13, -249); c.quadraticCurveTo(0, -232, 13, -249); }, K.darker(skin, 0.12), null); put('skirt');
  put('scarf'); put('bag');
}
/** The head with glasses and hat. */
function top(c, look, worn, mood, wink) { K.face(c, look, 0, -290, 42, { mood, wink }); for (const item of ['glasses', 'hat']) if (worn[item]) WEAR[item](c, shades(worn[item])); }

// ---------------------------------------------------------------- the room
function room(c) {
  const wall = c.createLinearGradient(0, 80, 0, 440); wall.addColorStop(0, '#ffe3ec'); wall.addColorStop(1, '#ffd3dd'); c.fillStyle = wall; c.fillRect(0, 0, 560, 560); for (let i = 0; i < 20; i += 2) { c.fillStyle = 'rgba(255,255,255,.34)'; c.fillRect(i * 28, 0, 28, 430); }
  // floor boards and the skirting board
  c.fillStyle = '#e2b283'; c.fillRect(0, 428, 560, 132); for (let i = 0; i < 6; i++) { const y = 428 + i * i * 3 + i * 8; K.line(c, [[0, y], [560, y]], '#c99565', 2); for (let j = 0; j < 7; j++) K.line(c, [[j * 90 + (i % 2) * 45, y], [j * 90 + (i % 2) * 45, y + 8 + i * 6]], '#c99565', 1.6); } K.box(c, -4, 416, 568, 13, 0, '#fff6f0', '#c08a70', 2);
  // a rail with clothes at the left end
  K.line(c, [[-4, 188], [48, 188]], INK, 8); K.line(c, [[-4, 188], [48, 188]], '#e0b04a', 4.4); for (const [x, item, col, y] of [[8, 'dress', '#b8a4e0', 238], [40, 'T-shirt', '#8fc8c0', 222]]) { K.line(c, [[x, 188], [x, 198]], INK, 2.4); K.line(c, [[x - 12, 206], [x, 197], [x + 12, 206]], INK, 2.4); alone(c, item, col, x, y, item === 'dress' ? 88 : 56); }
  // the tall mirror
  const glass = (r) => () => { c.moveTo(115 - r, 452); c.lineTo(115 - r, 184); c.bezierCurveTo(115 - r, 184 - r * 1.32, 115 + r, 184 - r * 1.32, 115 + r, 184); c.lineTo(115 + r, 452); }; K.shape(c, glass(84), '#f2c75c', INK, 2.8); K.shape(c, glass(75), '#cfe8f2', INK, 2.2);
  K.inside(c, glass(74), () => { const g = c.createLinearGradient(40, 100, 190, 452); g.addColorStop(0, '#eaf7fb'); g.addColorStop(1, '#bfdce9'); c.fillStyle = g; c.fillRect(30, 90, 170, 370); for (const [x, w] of [[52, 26], [92, 10], [170, 18]]) K.poly(c, [[x, 460], [x + w, 460], [x + w + 110, 90], [x + 110, 90]], 'rgba(255,255,255,.38)', null); c.fillStyle = 'rgba(190,140,110,.25)'; c.fillRect(30, 420, 170, 40); });
  for (let i = 0; i < 7; i++) { const a = Math.PI * (1 + (i + 0.5) / 7), x = 115 + Math.cos(a) * 79.5, y = 186 + Math.sin(a) * 80; K.oval(c, x, y, 11, 11, 'rgba(255,244,190,.5)', null); K.oval(c, x, y, 5.4, 5.4, '#fffbe2', INK, 1.8); }
  // a plant at the right of the mirror
  K.stamp(c, 'palm', 212, 408, 66); K.box(c, 200, 420, 26, 24, 4, '#e8835a');
  // the round stage with a carpet
  K.oval(c, 115, 474, 96, 20, '#b86a88'); K.box(c, 19, 462, 192, 12, 0, '#b86a88', null); K.line(c, [[19, 462], [19, 474]], INK, 2.4); K.line(c, [[211, 462], [211, 474]], INK, 2.4); K.oval(c, 115, 461, 96, 20, '#f29ab8'); K.oval(c, 115, 460, 80, 15, null, '#ffd3e0', 2.6);
  // boxes and a cat in front
  K.box(c, 14, 516, 50, 32, 4, '#9ad4cc'); K.box(c, 11, 508, 56, 11, 4, '#7ac0b8'); K.line(c, [[39, 510], [39, 547]], '#fff6e2', 6); K.oval(c, 88, 532, 21, 7, '#8a62c0'); K.box(c, 67, 508, 42, 24, 0, '#b48ae0', null); for (const x of [67, 109]) K.line(c, [[x, 508], [x, 532]]); K.oval(c, 88, 508, 23, 8, '#c8a4ee'); K.item(c, 'cat', 176, 518, 62, { look: {} });
  // behind the choice cards: a calm white wall unit
  K.box(c, 229, 88, 328, 320, 14, '#fff7f2', '#c58a92', 2.6); K.box(c, 233, 92, 320, 312, 11, null, 'rgba(230,170,180,.45)', 2);
}
const LINEN = '#d8c3a5';
/** g.draw of Style Studio. api: { COLORS, CLOTHES, text (the order as a sentence), total }. */
export function boutique(g, { COLORS, CLOTHES, total }) {
  const back = K.layer(560, 560, room), COLS = Object.keys(COLORS), hex = (w) => Object.fromEntries(Object.entries(w).map(([k, v]) => [k, COLORS[v]])), still = slot(196, 280), above = slot(190, 200, 1.1); let wornKey = '', worn = {};
  const right = halfBoard((c) => {
    CLOTHES.forEach((it, i) => { const x = 228 + i * 36, on = it === g.tab; tab(c, x, on ? 92 : 94, 33, 32, on, '#e26a9c'); alone(c, it, on ? '#fff3cf' : LINEN, x + 16.5, on ? 108.5 : 110.5, it === 'trousers' || it === 'dress' ? 27 : it === 'bag' ? 24 : 26); });
    K.label(c, g.tab, 393, 139.5, 17, '#8a2f5e');
    COLS.forEach((col, k) => { const x = 236 + (k % 3) * 108, y = 150 + Math.floor(k / 3) * 64; choice(c, x, y, 102, 56, g.worn[g.tab] === col); alone(c, g.tab, COLORS[col], x + 25, y + 28.5, g.tab === 'dress' || g.tab === 'trousers' ? 49 : 40); K.label(c, col, x + 49, y + 30, 14, K.TEXT, { align: 'left', max: 49 }); });
    // sewing things in the empty corner
    for (const [x, col] of [[368, '#e8705a'], [394, '#5aa8c8'], [420, '#f2c23a']]) { K.box(c, x - 9, 362, 18, 26, 2, col, INK, 2); for (const y of [368, 374, 380]) K.line(c, [[x - 8, y + 1.4], [x + 8, y - 1.4]], K.darker(col, 0.2), 1.5); K.box(c, x - 11, 357, 22, 6, 2, '#e6c08a', INK, 2); K.box(c, x - 11, 386, 22, 6, 2, '#e6c08a', INK, 2); }
  });
  return (c, t) => {
    const F = g.folk, v = F.view(), open = g.n < total; back.draw(c);
    const show = v.show ? v.show.worn : g.worn, key = JSON.stringify(show); if (key !== wornKey) { wornKey = key; worn = hex(show); }
    // the customer on the stage
    const glad = v.ok === 1, sad = v.ok !== null && v.ok < 1, up = glad ? K.ease(K.clamp(v.k / 0.25)) : 0, wave = Math.sin(t * 9) * 0.14 * up, hop = glad && !v.walk ? Math.abs(Math.sin(v.k * 7)) * 13 : 0, sway = Math.sin(t * 1.8) * 0.03;
    K.shadow(c, 115 + v.dx, 460, 46 - hop, 8, 0.24);
    K.at(c, 115 + v.dx + (sad ? K.shake(v.k / 0.5, 5) : 0), 458 - hop, { sy: 1 + Math.sin(t * 2) * 0.004 }, () => {
      const o = { t, walk: v.walk }, wink = !v.show && t % 3.9 < 0.13, mood = glad ? 'glad' : sad ? (v.ok < 0 ? 'sad' : 'think') : 'happy'; if (glad) o.lift = [[REST[0] + up * 2.05 + wave, REST[1] + up * 0.5], [REST[0] + up * (worn.bag ? 0.3 : 2.05) - wave * (worn.bag ? 0.4 : 1), REST[1] + up * (worn.bag ? 0.1 : 0.5)]];
      if (glad || v.walk) figure(c, v.who, worn, o); else still(c, v.who.skin + key, -98, -272, (d) => K.at(d, 98, 272, {}, () => figure(d, v.who, worn))); K.at(c, 0, -254, { r: sad ? 0.08 : sway * 0.8 }, () => above(c, `${v.who.skin}|${v.who.cut}|${v.who.hair}|${worn.glasses}|${worn.hat}|${mood}|${wink}`, -95, -120, (d) => K.at(d, 95, 374, {}, () => top(d, v.who, worn, mood, wink))));
    });
    right(c, `${g.tab}|${JSON.stringify(g.worn)}`); waiting(c, F, F.line(), OWNER, t, glad);
    orderCard(c, open ? `Customer ${g.n + 1}:` : 'All done!', open ? g.orderText() : 'Thank you! The boutique is closed for today.', TONE, (d, x, y, r) => K.stampPortrait(d, open ? F.now : OWNER, x, y, r, { t, mood: open ? 'happy' : 'glad', back: '#ffe0ea', edge: '#a8487a' }));
    buttons(c, 'DONE', 'pink', F.down, !open); if (g.msgT > 0) reply(c, g.msg, glad || g.msgOk, 115, 456, g.msgT, v.show ? null : (d, x, y, r) => K.stampPortrait(d, F.last.who, x, y, r, { back: '#ffe0ea' })); F.fx.draw(c);
  };
}
/** The middle of a piece on the board, for the sparkle when it is put on. */
export const spot = (item) => { const [x, y] = { hat: [0, -325], 'T-shirt': [0, -196], skirt: [0, -125], trousers: [0, -100], dress: [0, -150], shoes: [0, -10], bag: [50, -130], glasses: [0, -287], scarf: [8, -225] }[item] || [0, -200]; return [115 + x, 458 + y]; };
