// (22/12, turn 142) Style Studio, the deeper game: the pictures (the rules of play are in ui/deep/style.js). The shop with its mirror, the dressed
// customer, the place she goes to (sun, snow, rain …) and the photos at the end. The nine old pieces of clothing and the figure are the same drawings
// as in ui/art/boutique.js, which keeps them to itself; new here: coat, raincoat, shorts, boots, sandals. Everybody always has a T-shirt, shorts to the
// knee and socks on. Levels 4 and 5 use the same figure, places and clothes: ui/deep/style_art2.js. Figure units: the feet at (0, 0), the middle of the head at (0, -290), about 335 tall.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import * as R from './style_art3.js';
import { shades, choice, tab, slot, onDot } from '../art/shops.js';
import { SHOPPERS } from '../art/boutique.js';
import { sayCard, hearAt, levelEnd, levelMask } from '../levels.js';
import { COLOURS, ROUNDS } from '../../core/deep/style.js';

export { SHOPPERS };
export const HEX = { red: '#e8443a', blue: '#2f6fd0', yellow: '#f6c62e', green: '#3fae4a', pink: '#ff8fc0', purple: '#9a5ae0', black: '#2a2a30', white: '#f4f4f4', orange: '#ff8a1a', brown: '#8a5a30' };
/** Where everything stands; ui/deep/style.js uses the same boxes for the finger. */
export const AT = {
  tab: (i, n) => (n > 10 ? { x: 225 + (i % 7) * 47, y: 122 + Math.floor(i / 7) * 47, w: 45, h: 45 } : { x: 225 + (i % 5) * 66, y: 122 + Math.floor(i / 5) * 47, w: 63, h: 45 }),
  card: (k) => ({ x: 225 + (k % 5) * 66, y: 240 + Math.floor(k / 5) * 65, w: 63, h: 61 }), show: { x: 225, y: 500, w: 158, h: 53 }, sure: { x: 391, y: 500, w: 162, h: 53 }, ready: { x: 225, y: 500, w: 328, h: 53 }, body: { x: 22, y: 126, w: 190, h: 366 },
};
/** (26/12, turn 164) The same on a phone (g.small): the clothes and the colours share one place. A tap on a piece opens its ten colours (g.open), a colour goes on her and the clothes come back. */
const ROW_S = (n) => (n > 10 ? 82 : 100);
export const AT_S = { ...AT, tab: (i, n) => ({ x: 222 + (i % 5) * 67, y: (n > 10 ? 120 : 143) + Math.floor(i / 5) * ROW_S(n), w: 65, h: ROW_S(n) - 3 }), back: { x: 222, y: 120, w: 333, h: 66 }, card: (k) => ({ x: 222 + (k % 5) * 67, y: 191 + Math.floor(k / 5) * 87, w: 65, h: 84 }), show: { x: 222, y: 496, w: 163, h: 62 }, sure: { x: 390, y: 496, w: 165, h: 62 }, ready: { x: 222, y: 496, w: 333, h: 62 }, hear: { x: 466, y: 0, w: 94, h: 80 } };
/** The button over the ten colours: back to the clothes, with the piece that is being chosen. */
export function backTab(c, b, it, col, tall = false) {
  K.box(c, b.x, b.y + 4, b.w, b.h - 6, 12, '#8a2f5e', null); K.box(c, b.x, b.y, b.w, b.h - 6, 12, '#ffd9ea', INK, 2.6); const y = b.y + b.h / 2 - 3;
  if (tall) { K.arrow(c, b.x + b.w / 2, b.y + 32, 15, 'left', '#e26a9c'); alone(c, it, col, b.x + b.w / 2, y + 4, 62); K.label(c, it, b.x + b.w / 2, b.y + b.h - 28, 20, '#8a2f5e', { max: b.w - 10 }); } else { K.arrow(c, b.x + 30, y, 15, 'left', '#e26a9c'); alone(c, it, col, b.x + b.w - 44, y, 48); K.label(c, it, b.x + b.w / 2 - 6, y, 27, '#8a2f5e', { max: b.w - 150 }); }
}
export const colsOf = (n) => (n > 10 ? 7 : 5);
const { INK } = K, FEET = [116, 484], SIZE = 0.9, CARD_H = 104;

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
  if (R.shoe(c, 'shoe', s)) return;
  K.shape(c, () => { c.moveTo(-11, -4); c.lineTo(-11, -20); c.quadraticCurveTo(-2, -16, 5, -20); c.quadraticCurveTo(9, -13, 19, -11); c.quadraticCurveTo(25, -9, 24, -3); }, s.m); K.shape(c, () => { c.moveTo(12, -12.6); c.quadraticCurveTo(24, -11, 24, -3); c.lineTo(13, -3); }, s.l, null); K.shape(c, () => { c.moveTo(-11, -4); c.lineTo(-11, -20); c.quadraticCurveTo(-2, -16, 5, -20); c.quadraticCurveTo(9, -13, 19, -11); c.quadraticCurveTo(25, -9, 24, -3); }, null);
  K.box(c, -12.5, -5, 38, 6, 3, '#ffffff', INK, 2.2); for (const k of [0, 5]) K.line(c, [[3 + k, -16 + k * 0.8], [8 + k, -19 + k * 0.9]], '#ffffff', 2.4);
}
const FUR = '#fff4e2';
Object.assign(WEAR, {
  shorts: (c, s) => {
    const body = () => { c.moveTo(-29, -178); c.lineTo(29, -178); c.quadraticCurveTo(35, -140, 37, -100); c.lineTo(4, -98); c.lineTo(0, -134); c.lineTo(-4, -98); c.lineTo(-37, -100); c.quadraticCurveTo(-35, -140, -29, -178); };
    K.shape(c, body, s.m); K.inside(c, body, () => { K.poly(c, [[20, -180], [42, -180], [42, -96], [26, -96]], s.d + '66', null); for (const k of [-1, 1]) K.bend(c, [k * 34, -148], [k * 19, -150], [k * 16, -170], s.d, 2.4); for (const k of [-1, 1]) K.line(c, [[k * 38, -107], [k * 3, -105]], s.trim, 4); });
    K.line(c, [[0, -168], [0, -138]], s.d, 2.4); K.box(c, -30, -181, 60, 11, 3, s.d, INK, 2.2); for (const k of [-1, 1]) K.bend(c, [k * 3, -172], [k * 9, -166], [k * 7, -156], '#ffffff', 2.4);
  },
  coat: (c, s, P) => {
    for (const i of [0, 1]) { const p = armOf(i ? 1 : -1, P[i][0], P[i][1]), q = [p[2][0] * 0.94 + p[1][0] * 0.06, p[2][1] * 0.86 + p[1][1] * 0.14]; K.limb(c, [p[0], p[1], q], 21, s.m); K.oval(c, q[0], q[1], 12.6, 9, FUR); }
    const body = () => { c.moveTo(-15, -247); c.quadraticCurveTo(-31, -244, -36, -231); c.quadraticCurveTo(-31, -200, -32, -176); c.quadraticCurveTo(-38, -130, -44, -92); c.quadraticCurveTo(0, -82, 44, -92); c.quadraticCurveTo(38, -130, 32, -176); c.quadraticCurveTo(31, -200, 36, -231); c.quadraticCurveTo(31, -244, 15, -247); c.quadraticCurveTo(0, -236, -15, -247); };
    K.shape(c, body, s.m); K.inside(c, body, () => { K.poly(c, [[20, -250], [50, -250], [50, -84], [26, -84]], s.d + '66', null); K.bend(c, [-48, -92], [0, -82], [48, -92], FUR, 13); K.line(c, [[4, -240], [6, -80]], s.d, 2.6); for (const k of [-1, 1]) K.bend(c, [k * 34, -140], [k * 24, -134], [k * 16, -138], s.d, 3); }); K.shape(c, body, null);
    K.box(c, -33, -183, 66, 10, 3, s.d, INK, 2.2); K.box(c, -6, -185, 13, 14, 3, '#f7d25a', INK, 1.8); for (const y of [-214, -198, -158, -134]) K.oval(c, -5, y, 3.4, 3.4, '#f7d25a', INK, 1.6);
    K.shape(c, () => { c.moveTo(-19, -256); c.quadraticCurveTo(-34, -240, -22, -228); c.quadraticCurveTo(-8, -222, 1, -232); c.quadraticCurveTo(10, -222, 23, -228); c.quadraticCurveTo(34, -240, 19, -256); c.quadraticCurveTo(0, -238, -19, -256); }, FUR);
  },
  raincoat: (c, s, P, single) => {
    if (!single) K.shape(c, () => { c.moveTo(-24, -262); c.quadraticCurveTo(-40, -240, -22, -232); c.lineTo(22, -232); c.quadraticCurveTo(40, -240, 24, -262); }, s.d);
    for (const i of [0, 1]) { const p = armOf(i ? 1 : -1, P[i][0], P[i][1]), q = [p[2][0] * 0.9 + p[1][0] * 0.1, p[2][1] * 0.82 + p[1][1] * 0.18]; K.limb(c, [p[0], p[1], q], 23, s.m); K.line(c, [[p[0][0] + (i ? 5 : -5), p[0][1] + 6], [p[1][0] + (i ? 4 : -4), p[1][1] - 6]], 'rgba(255,255,255,.55)', 3); }
    const body = () => { c.moveTo(-15, -247); c.quadraticCurveTo(-31, -244, -36, -231); c.quadraticCurveTo(-40, -160, -55, -96); c.quadraticCurveTo(0, -84, 55, -96); c.quadraticCurveTo(40, -160, 36, -231); c.quadraticCurveTo(31, -244, 15, -247); c.quadraticCurveTo(0, -236, -15, -247); };
    K.shape(c, body, s.m); K.inside(c, body, () => { K.poly(c, [[22, -250], [60, -250], [60, -84], [32, -84]], s.d + '55', null); K.bend(c, [-28, -224], [-32, -160], [-44, -112], 'rgba(255,255,255,.6)', 5); K.bend(c, [-58, -101], [0, -90], [58, -101], s.d, 3.4); }); K.shape(c, body, null); K.line(c, [[2, -238], [2, -91]], INK, 2.2);
    for (const y of [-214, -180, -146]) { K.line(c, [[-6, y], [9, y]], INK, 6); K.line(c, [[-6, y], [9, y]], '#fff6e2', 3.2); K.oval(c, -6, y, 3.6, 3.6, '#b9824a', INK, 1.6); } for (const k of [-1, 1]) { K.box(c, k * 26 - 11, -136, 22, 20, 3, s.m, INK, 2); K.box(c, k * 26 - 12, -139, 24, 8, 3, s.l, INK, 2); }
    if (single) K.shape(c, () => { c.moveTo(-18, -243); c.bezierCurveTo(-34, -300, 34, -300, 18, -243); c.quadraticCurveTo(0, -232, -18, -243); }, s.m); else K.shape(c, () => { c.moveTo(-20, -252); c.quadraticCurveTo(-30, -240, -20, -232); c.quadraticCurveTo(0, -222, 20, -232); c.quadraticCurveTo(30, -240, 20, -252); c.quadraticCurveTo(0, -234, -20, -252); }, s.l); if (single) K.oval(c, 0, -258, 13, 16, s.d, INK, 2.2);
  },
  boots: (c, s) => { for (const k of [-1, 1]) K.at(c, k * 15, 0, { flip: k < 0 }, () => boot(c, s)); },
  sandals: (c, s) => { for (const k of [-1, 1]) K.at(c, k * 15, 0, { flip: k < 0 }, () => sandal(c, s)); },
});
function boot(c, s) {
  if (R.shoe(c, 'boot', s)) return;
  const b = () => { c.moveTo(-13, -4); c.lineTo(-14, -56); c.lineTo(12, -56); c.quadraticCurveTo(10, -34, 12, -23); c.quadraticCurveTo(27, -19, 27, -4); }; K.shape(c, b, s.m); K.inside(c, b, () => { K.line(c, [[-9, -52], [-8, -10]], 'rgba(255,255,255,.55)', 4); K.poly(c, [[4, -60], [14, -60], [14, -24], [6, -22]], s.d + '66', null); }); K.shape(c, b, null); K.box(c, -16, -61, 30, 11, 4, s.l, INK, 2.2); K.box(c, -15, -7, 44, 8, 3, s.d, INK, 2.2); for (const x of [-6, 4, 14]) K.line(c, [[x, -4], [x, 0]], INK, 2);
}
function sandal(c, s) {
  if (R.shoe(c, 'sandal', s)) return;
  K.box(c, -12, -5, 39, 7, 3.4, '#e9c48e', INK, 2.2); K.shape(c, () => { c.moveTo(8, -5); c.quadraticCurveTo(10, -17, 19, -15); c.quadraticCurveTo(25, -12, 25, -5); }, s.m); K.shape(c, () => { c.moveTo(-10, -6); c.lineTo(-11, -20); c.lineTo(9, -20); c.lineTo(9, -14); c.lineTo(-4, -14); c.lineTo(-4, -6); }, s.m, INK, 2.2); K.oval(c, 6, -17, 2.8, 2.8, '#f7d25a', INK, 1.4); K.star(c, 17, -10, 4.6, s.l, INK, 1.4);
}
// The pictures made in Blender go first; the flat shapes above stay for the time before they are there (and for node).
const arms = (lift) => [-1, 1].map((k, i) => armOf(k, lift[i][0], lift[i][1]));
for (const [it, flat] of Object.entries(WEAR)) WEAR[it] = (c, s, lift, alone) => { if (!R.wear(c, it, s, arms(lift || [REST, REST]), alone)) flat(c, s, lift, alone); };
/** Pictures of one piece alone: its middle and its bigger side in figure units. */
const BOX = { hat: [0, -329, 126], 'T-shirt': [0, -196, 112], skirt: [0, -128, 106], trousers: [0, -98, 172], shorts: [0, -139, 96], dress: [0, -156, 184], coat: [0, -170, 178], raincoat: [0, -184, 200], bag: [0, -20, 66], glasses: [0, -287, 86], scarf: [2, -214, 86] };
const SPREAD = [[0.95, 0], [0.95, 0]], PAIR = { shoes: [shoe, 62, 1.1], boots: [boot, 84, 1.05], sandals: [sandal, 62, 1.1] };
export function alone(c, it, col, x, y, size) {
  const s = shades(col); if (PAIR[it]) { const [f, n, z] = PAIR[it], low = it === 'boots' ? 24 : 4; K.at(c, x, y, { s: size / n }, () => { K.at(c, -18, low, { s: z }, () => f(c, s)); K.at(c, 8, low + 9, { s: z }, () => f(c, s)); }); return; }
  const [bx, by, n] = BOX[it]; K.at(c, x, y, { s: size / n }, () => { c.translate(-bx, -by); WEAR[it](c, s, SPREAD, true); });
}

// ---------------------------------------------------------------- the customer
const PLAIN = { m: '#fbfaf4', d: '#ded9cc', l: '#ffffff', trim: '#ded9cc' }, GREY = '#a4a9b6';
/** The body in the base outfit, over it what is worn ({ item: '#colour' }). lift: the poses of the two arms. look.bare: the colour of a body that needs
 *  no base outfit (the doll of the shop, a bird), look.belly, look.foot: its other colours, look.head(c, mood, wink): a head of its own. */
export function figure(c, look, worn, { t = 0, lift = [REST, REST], walk = 0 } = {}) {
  const skin = look.skin, put = (it) => worn[it] && WEAR[it](c, shades(worn[it]), lift), step = Math.sin(t * 13) * walk, up = (k) => -Math.max(0, step * k) * 12;
  if (R.body(c, look, worn, arms(lift), up, put, shades)) return;
  for (const k of [-1, 1]) K.at(c, 0, up(k), {}, () => { K.limb(c, [[k * 14, -140], [k * 15, -18]], 17, skin); if (!look.bare) { K.limb(c, [[k * 15, -44], [k * 15, -16]], 17.5, '#ffffff'); K.line(c, [[k * 15 - 8, -46], [k * 15 + 8, -46]], '#c4c9d6', 4); } if (!worn.shoes && !worn.boots) K.shape(c, () => { c.moveTo(k * 6, -2); c.quadraticCurveTo(k * 5, -16, k * 14, -17); c.quadraticCurveTo(k * 26, -16, k * 33, -8); c.quadraticCurveTo(k * 36, -1, k * 28, -1); }, look.foot || '#ffffff'); });
  if (!look.bare && !worn.trousers && !worn.skirt && !worn.dress && !worn.shorts) { const pants = () => { c.moveTo(-28, -176); c.lineTo(28, -176); c.quadraticCurveTo(33, -130, 34, -82); c.lineTo(4, -82); c.lineTo(0, -128); c.lineTo(-4, -82); c.lineTo(-34, -82); c.quadraticCurveTo(-33, -130, -28, -176); }; K.shape(c, pants, GREY); for (const k of [-1, 1]) K.line(c, [[k * 32, -90], [k * 5, -90]], '#858b9a', 2.6); K.bend(c, [20, -140], [26, -120], [25, -96], '#858b9a', 2.4); }
  put('trousers'); put('shorts'); for (const [it, f] of [['shoes', shoe], ['boots', boot], ['sandals', sandal]]) if (worn[it]) for (const k of [-1, 1]) K.at(c, k * 15, up(k), { flip: k < 0 }, () => f(c, shades(worn[it])));
  for (const i of [0, 1]) { const p = armOf(i ? 1 : -1, lift[i][0], lift[i][1]); K.limb(c, p, 13, skin); K.oval(c, p[2][0], p[2][1], 8.6, 8.6, skin); }
  K.limb(c, [[0, -238], [0, -262]], 18, K.darker(skin, 0.12));
  if (look.bare) { const b = () => { c.moveTo(-14, -248); c.bezierCurveTo(-40, -240, -34, -205, -27, -178); c.bezierCurveTo(-30, -160, -31, -146, -26, -134); c.quadraticCurveTo(0, -118, 26, -134); c.bezierCurveTo(31, -146, 30, -160, 27, -178); c.bezierCurveTo(34, -205, 40, -240, 14, -248); }; K.shape(c, b, look.bare); if (look.belly) K.inside(c, b, () => K.oval(c, 0, -176, 22, 52, look.belly, null)); } else if (!worn['T-shirt'] && !worn.dress) { for (const i of [0, 1]) sleeve(c, i ? 1 : -1, lift[i], 0.46, 21, PLAIN, PLAIN.d); const body = shirt(0, -150); K.shape(c, body, PLAIN.m); K.inside(c, body, () => K.shape(c, () => { c.moveTo(15, -246); c.quadraticCurveTo(20, -200, 17, -130); c.lineTo(50, -130); c.lineTo(50, -250); }, 'rgba(150,140,120,.2)', null)); K.shape(c, body, null); }
  put('T-shirt'); put('dress'); K.shape(c, () => { c.moveTo(-13, -249); c.quadraticCurveTo(0, -232, 13, -249); }, K.darker(skin, 0.12), null); put('skirt'); put('coat'); put('raincoat'); put('scarf'); put('bag');
}
export function top(c, look, worn, mood, wink) { if (look.head) look.head(c, mood, wink); else K.face(c, worn.hat && look.hat ? { ...look, hat: null } : look, 0, -290, 42, { mood, wink }); for (const it of ['glasses', 'hat']) if (worn[it]) WEAR[it](c, shades(worn[it])); }
export const hexOf = (w) => Object.fromEntries(Object.entries(w).map(([k, v]) => [k, HEX[v]]));
/** The whole customer, standing at (x, y). Two kept pictures (the body, the head) while the clothes stay the same. */
export function customer() {
  const low = slot(230, 290), high = slot(200, 210, 1.1); let key = '', worn = {};
  return (c, look, w, x, y, s, { t = 0, mood = 'happy', wink = false, lift = null, walk = 0, r = 0, dy = 0, nod = 0 } = {}) => {
    const k = JSON.stringify(w); if (k !== key) { key = k; worn = hexOf(w); }
    K.at(c, x, y + dy, { s, r }, () => { if (lift || walk) figure(c, look, worn, { t, lift: lift || [REST, REST], walk }); else low(c, (look.id || '') + look.skin + key, -115, -276, (d) => K.at(d, 115, 276, {}, () => figure(d, look, worn)));
      K.at(c, 0, -254, { r: nod }, () => high(c, `${look.id || ''}|${look.skin}|${look.cut}|${look.hair}|${worn.glasses}|${worn.hat}|${mood}|${wink}`, -100, -125, (d) => K.at(d, 100, 379, {}, () => top(d, look, worn, mood, wink)))); });
  };
}

// ---------------------------------------------------------------- the shop
export const wood = (c, y, h) => { c.fillStyle = '#e2b283'; c.fillRect(0, y, 560, h); for (let i = 0; i < 6; i++) { const q = y + i * i * 3 + i * 7; K.line(c, [[0, q], [560, q]], '#c99565', 2); for (let j = 0; j < 7; j++) K.line(c, [[j * 90 + (i % 2) * 45, q], [j * 90 + (i % 2) * 45, q + 7 + i * 6]], '#c99565', 1.6); } };
export function wallpaper(c) { const g = c.createLinearGradient(0, 80, 0, 450); g.addColorStop(0, '#ffe3ec'); g.addColorStop(1, '#ffd3dd'); c.fillStyle = g; c.fillRect(0, 0, 560, 560); for (let i = 0; i < 20; i += 2) { c.fillStyle = 'rgba(255,255,255,.34)'; c.fillRect(i * 28, 0, 28, 450); } }
function room(c) {
  if (P.scene(c, 'style_shop', 0, 0, 560, 600)) return;
  wallpaper(c); wood(c, 446, 114); K.box(c, -4, 434, 568, 13, 0, '#fff6f0', '#c08a70', 2);
  // a rail with clothes at the left end
  K.line(c, [[-4, 212], [40, 212]], INK, 8); K.line(c, [[-4, 212], [40, 212]], '#e0b04a', 4.4); for (const [x, it, col, y] of [[6, 'dress', '#b8a4e0', 260], [32, 'T-shirt', '#8fc8c0', 246]]) { K.line(c, [[x, 212], [x, 222]], INK, 2.4); K.line(c, [[x - 12, 230], [x, 221], [x + 12, 230]], INK, 2.4); alone(c, it, col, x, y, it === 'dress' ? 86 : 54); }
  // the tall mirror with its lamps
  const X = FEET[0], arch = (r) => () => { c.moveTo(X - r, 480); c.lineTo(X - r, 206); c.bezierCurveTo(X - r, 206 - r * 1.1, X + r, 206 - r * 1.1, X + r, 206); c.lineTo(X + r, 480); }; K.shape(c, arch(86), '#f2c75c', INK, 2.8); K.shape(c, arch(77), '#cfe8f2', INK, 2.2);
  K.inside(c, arch(76), () => { const g = c.createLinearGradient(40, 120, 190, 480); g.addColorStop(0, '#eaf7fb'); g.addColorStop(1, '#bfdce9'); c.fillStyle = g; c.fillRect(30, 110, 180, 380); for (const [x, w] of [[52, 26], [92, 10], [170, 18]]) K.poly(c, [[x, 484], [x + w, 484], [x + w + 110, 110], [x + 110, 110]], 'rgba(255,255,255,.38)', null); c.fillStyle = 'rgba(190,140,110,.25)'; c.fillRect(30, 440, 180, 50); });
  for (const y of [226, 270, 314, 358]) for (const k of [-1, 1]) { K.oval(c, X + k * 81.5, y, 10, 10, 'rgba(255,244,190,.5)', null); K.oval(c, X + k * 81.5, y, 5, 5, '#fffbe2', INK, 1.8); }
  // the round stage
  K.oval(c, X, 500, 98, 19, '#b86a88'); K.box(c, X - 98, 488, 196, 12, 0, '#b86a88', null); for (const k of [-1, 1]) K.line(c, [[X + k * 98, 488], [X + k * 98, 500]], INK, 2.4); K.oval(c, X, 487, 98, 19, '#f29ab8'); K.oval(c, X, 486, 82, 14, null, '#ffd3e0', 2.6);
  // behind the choice cards: a calm white wall unit
  K.box(c, 219, 116, 340, 254, 14, '#fff7f2', '#c58a92', 2.6); K.box(c, 223, 120, 332, 246, 11, null, 'rgba(230,170,180,.45)', 2);
}

// ---------------------------------------------------------------- the places. Every place is 560 x 444; still(c) stands still, move(c, t) moves
const PW = 560, PH = 444, GROUND = 392, tent = (c, x, y, s, col) => K.at(c, x, y, { s }, () => { K.poly(c, [[-62, 0], [0, -84], [62, 0]], col); K.poly(c, [[-16, 0], [0, -58], [16, 0]], K.darker(col, 0.45)); K.line(c, [[0, -84], [0, -96]], INK, 3); K.poly(c, [[0, -96], [18, -90], [0, -84]], K.C.yellow); });
const back = (c, name) => P.scene(c, 'place_' + name, 0, 0, PW, PH);
const lawn = (c, extra) => { if (back(c, 'lawn')) { if (extra) extra(); return; } K.sky(c, PW, 300); K.sun(c, 484, 60, 26); K.clouds(c, 4, { y: 46, n: 4 }); K.hills(c, PW, 238, 24, '#b4dc92', { seed: 3 }); K.hills(c, PW, 266, 16, '#98cc74', { seed: 8 }); K.meadow(c, PW, 288, 160, '#86c662'); if (extra) extra(); };
/** The soft shadow of a big thing on the ground; under it the sandy path of the park, with soft edges and no line round it. */
const ground = (c, x, y, a, b) => { if (R.ready()) for (const k of [1.12, 1, 0.88]) K.oval(c, x, y, a * k, b * k, 'rgba(40,50,30,.11)', null); };
const sandPath = (c) => {
  for (const [w, col] of [[7, 'rgba(96,140,60,.35)'], [3, '#cdb07a'], [-3, '#ecd8aa'], [-16, 'rgba(255,246,220,.5)']]) { c.beginPath(); c.moveTo(150 - w, 446); c.bezierCurveTo(206 - w, 372, 300 - w * 0.6, 356, 332 - w * 0.4, 303); c.quadraticCurveTo(346, 299 - w * 0.2, 358 + w * 0.4, 303); c.bezierCurveTo(352 + w * 0.6, 356, 296 + w, 380, 296 + w, 446); c.closePath(); c.fillStyle = col; c.fill(); }
  for (const [x, y, r] of [[190, 430, 5], [246, 412, 4], [284, 372, 3], [270, 432, 5], [216, 404, 3.4], [322, 340, 2.4], [336, 318, 2]]) { K.oval(c, x, y + 1.4, r * 1.3, r * 0.7, 'rgba(120,90,50,.3)', null); K.oval(c, x, y, r * 1.2, r * 0.7, '#f6ead0', null); }
};
const greySky = (c) => { const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#8fa3b8'); g.addColorStop(1, '#c9d6de'); c.fillStyle = g; c.fillRect(0, 0, PW, 300); K.clouds(c, 2, { y: 34, n: 5, s: 1.3, col: '#b4c0cc', low: '#94a4b4' }); };
const wetRoad = (c) => { c.fillStyle = '#8d97a6'; c.fillRect(0, 306, PW, PH - 306); c.fillStyle = '#a9b3c0'; c.fillRect(0, 300, PW, 12); for (const [x, y, r] of [[90, 420, 60], [330, 366, 46], [470, 416, 66], [250, 432, 40]]) { K.oval(c, x, y, r, r * 0.2, '#6fa6c8', '#5b8aa8', 2); K.oval(c, x - r * 0.2, y - 2, r * 0.5, r * 0.07, 'rgba(255,255,255,.6)', null); } };
const bunting = (c, y) => { K.bend(c, [0, y], [140, y + 44], [280, y + 4], INK, 2); K.bend(c, [280, y + 4], [420, y + 48], [560, y], INK, 2); for (let i = 0; i < 18; i++) { const u = (i % 9 + 0.5) / 9, a = i < 9 ? 0 : 280, x = a + u * 280, q = y + 4 * u * (1 - u) * 22 + 2; K.poly(c, [[x - 11, q], [x + 11, q], [x, q + 20]], [K.C.red, K.C.yellow, K.C.blue, K.C.green][i % 4], INK, 1.8); } };
export const PLACES = {
  park: { still: (c) => lawn(c, () => { K.tree(c, 60, 330, 150); K.tree(c, 510, 336, 170); K.tree(c, 420, 306, 96); for (const [x, y, q] of [[250, 330, 1], [300, 352, 0.9], [356, 336, 1], [40, 398, 1.2], [480, 402, 1.2], [230, 424, 1]]) K.flower(c, x, y, q, q > 0.95 ? K.C.pink : '#ffffff'); sandPath(c); K.item(c, 'dog', 400, 390, 74); }) },
  school: { still: (c) => lawn(c, () => { ground(c, 336, 326, 128, 12); if (!R.thing(c, 'school', 336, 322)) K.item(c, 'school', 330, 226, 250); K.tree(c, 40, 330, 150); K.tree(c, 526, 332, 140); K.fence(c, -6, 330, 150, 34); K.fence(c, 440, 330, 130, 34); K.stampPerson(c, 'lily', 420, 404, 82, { arm: 'wave', mood: 'glad' }); K.stampPerson(c, 'tom', 482, 412, 82, { mood: 'happy' }); }) },
  market: { still: (c) => { if (!back(c, 'market')) { K.sky(c, PW, 320); K.sun(c, 60, 56, 28); c.fillStyle = '#e8cf9c'; c.fillRect(0, 300, PW, 160); for (const [x, y] of [[60, 330], [300, 420], [470, 440], [180, 440]]) K.oval(c, x, y, 40, 5, '#d8bb82', null); for (const [x, a, list] of [[180, K.C.red, ['apple', 'orange', 'lemon']], [372, K.C.teal, ['carrot', 'tomato', 'melon']]]) { for (const k of [6, 164]) K.box(c, x + k, 176, 8, 160, 2, C2); K.box(c, x, 270, 178, 66, 4, '#c98a4a'); list.forEach((n, i) => { K.box(c, x + 8 + i * 56, 250, 50, 24, 4, '#e4b878'); for (const j of [0, 1, 2]) K.item(c, n, x + 19 + i * 56 + j * 14, 248, 21); }); K.awning(c, x - 8, 150, 194, 46, { a, n: 8 }); } } K.stampPerson(c, 'amina', 460, 412, 96, { mood: 'happy', arm: 'wave' }); } },
  museum: { still: (c) => lawn(c, () => { ground(c, 366, 316, 200, 9); if (!R.thing(c, 'museum', 360, 314)) { K.box(c, 170, 296, 380, 18, 2, '#ddd6e6'); K.box(c, 186, 280, 348, 18, 2, '#ebe5f2'); K.box(c, 206, 150, 308, 132, 2, '#d8d0e2'); K.box(c, 330, 196, 60, 86, 26, '#7a5a8c'); for (const x of [218, 268, 408, 458, 486]) { K.box(c, x, 156, 22, 126, 3, '#fbf8ff'); for (const k of [7, 14]) K.line(c, [[x + k, 164], [x + k, 276]], '#d5cce2', 2); K.box(c, x - 4, 150, 30, 9, 2, '#fbf8ff', INK, 2); } K.box(c, 196, 136, 328, 16, 2, '#ebe5f2'); K.poly(c, [[190, 136], [360, 78], [530, 136]], '#f6f1fb'); K.star(c, 360, 116, 14, K.C.gold); } K.tree(c, 40, 336, 150); K.stampPerson(c, 'grandma', 456, 410, 96, { mood: 'glad', arm: 'wave' }); }) },
  party: { still: (c) => { if (!back(c, 'party')) { c.fillStyle = '#ffe9c4'; c.fillRect(0, 0, PW, 320); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#ffe0ac' : '#ffeecf'; c.fillRect(i * 40, 0, 40, 320); } c.fillStyle = '#d99a6a'; c.fillRect(0, 316, PW, 130); K.line(c, [[0, 316], [PW, 316]], INK, 2.4); K.oval(c, 160, 404, 150, 28, '#c86a8a', null); bunting(c, 16); K.box(c, 330, 296, 190, 12, 3, '#ffffff'); K.box(c, 338, 306, 174, 66, 3, '#8ecbd8'); } K.item(c, 'cake', 424, 262, 84); K.item(c, 'gift', 356, 280, 40); K.item(c, 'gift', 494, 280, 40); K.stampPerson(c, 'zoe', 330, 414, 86, { arm: 'up', mood: 'glad' }); K.stampPerson(c, 'ben', 516, 418, 86, { arm: 'up', mood: 'glad' }); }, move: (c, t) => { [[36, 180, K.C.red], [70, 146, K.C.yellow], [282, 176, K.C.blue], [530, 160, K.C.green]].forEach(([x, y, col], i) => K.stamp(c, 'toyballoon', x + Math.sin(t * 0.9 + i) * 5, y + Math.sin(t * 1.3 + i * 2) * 6, 70, { look: { col } })); } },
  beach: { still: (c) => { if (back(c, 'beach')) return; K.sky(c, PW, 230); K.sun(c, 470, 62, 34); K.clouds(c, 2, { y: 50, n: 3 }); c.fillStyle = '#4fb4d8'; c.fillRect(0, 210, PW, 90); c.fillStyle = '#f7dfa4'; c.fillRect(0, 290, PW, 160); K.oval(c, 300, 294, 340, 16, '#f7dfa4', null); }, front: (c) => { K.palm(c, 40, 336, 210); if (R.ready()) K.oval(c, 500, 366, 74, 11, 'rgba(120,80,30,.2)', null); if (R.thing(c, 'parasol', 478, 366)) { ground(c, 422, 398, 76, 9); R.thing(c, 'towel', 420, 388); for (const [x, y] of [[290, 424], [330, 366], [528, 428]]) R.thing(c, 'starfish', x, y); return; } K.box(c, 384, 356, 120, 16, 6, '#ef7f6a'); for (const x of [404, 434, 464]) K.box(c, x, 357, 14, 14, 0, '#fff2dc', null); K.item(c, 'umbrella', 452, 292, 150); for (const [x, y] of [[280, 420], [300, 356], [520, 426]]) K.star(c, x, y, 9, '#f0a05a', INK, 1.8); }, move: (c, t) => K.waves(c, 0, PW, 252, 46, t) },
  picnic: { still: (c) => lawn(c, () => { K.tree(c, 510, 330, 180); K.tree(c, 40, 318, 130); ground(c, 422, 396, 132, 34); if (!R.thing(c, 'blanket', 420, 388)) K.poly(c, [[300, 420], [350, 350], [520, 350], [546, 420]], '#f2f2f2'); for (let i = 0; i < (R.ready() ? 0 : 4); i++) { K.poly(c, [[312 + i * 62, 420], [355 + i * 44, 350], [375 + i * 44, 350], [340 + i * 62, 420]], 'rgba(226,80,70,.65)', null); } K.item(c, 'basket', 400, 356, 70); K.item(c, 'bread', 470, 388, 36); K.item(c, 'apple', 440, 404, 24); K.item(c, 'cheese', 350, 402, 32); }), move: (c, t) => { for (let i = 0; i < 3; i++) bee(c, 270 + i * 88 + Math.sin(t * 1.4 + i * 2) * 34, 238 + Math.cos(t * 1.9 + i * 3) * 26, t); } },
  concert: { still: (c) => { if (!back(c, 'concert')) { const g = c.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, '#2b1f55'); g.addColorStop(1, '#6a3a86'); c.fillStyle = g; c.fillRect(0, 0, PW, 360); for (const [x, col] of [[70, 'rgba(255,220,120,.3)'], [290, 'rgba(140,220,255,.26)'], [490, 'rgba(255,150,200,.3)']]) K.poly(c, [[x - 10, 20], [x + 10, 20], [x + 100, 380], [x - 100, 380]], col, null); for (const x of [70, 290, 490]) { K.oval(c, x, 20, 15, 12, '#ffe9a0'); } c.fillStyle = '#a8683c'; c.fillRect(0, 344, PW, 110); for (let i = 0; i < 6; i++) K.line(c, [[0, 350 + i * 17], [PW, 350 + i * 17]], '#8a5230', 2); K.oval(c, 160, 398, 120, 20, 'rgba(255,240,180,.45)', null); K.box(c, 470, 270, 70, 92, 6, '#3a3444'); for (const y of [292, 334]) K.oval(c, 505, y, 21, 19, '#5d566e'); } K.stampPerson(c, 'hassan', 330, 392, 104, { mood: 'glad', arm: 'up' }); K.stampPerson(c, 'zoe', 412, 398, 98, { mood: 'glad', arm: 'wave' }); }, move: (c, t) => notes(c, t) },
  snow: { still: (c) => { if (back(c, 'snow')) { K.stamp(c, 'snowman', 416, 352, 128); return; } const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#8fb9dc'); g.addColorStop(1, '#dfeef8'); c.fillStyle = g; c.fillRect(0, 0, PW, 300); K.mountains(c, PW, 270, 170, '#9db4d2', { n: 4, seed: 0.4 }); K.hills(c, PW, 270, 20, '#e9f3fb', { seed: 4 }); K.hills(c, PW, 304, 14, '#f8fcff', { seed: 9, deep: 160 }); c.fillStyle = '#f8fcff'; c.fillRect(0, 318, PW, 140); K.pine(c, 40, 334, 160, { snow: true }); K.pine(c, 508, 328, 176, { snow: true }); K.pine(c, 330, 306, 96, { snow: true }); K.stamp(c, 'snowman', 416, 352, 128); for (const [x, y] of [[70, 420], [280, 410], [480, 424]]) K.oval(c, x, y, 60, 7, '#dcebf6', null); }, move: (c, t) => K.snowfall(c, PW, PH, t, 44), cold: true },
  mountain: { still: (c) => { if (back(c, 'mountain')) return; K.sky(c, PW, 300, '#86b8de', '#cfe4f0', '#eef5f6'); K.clouds(c, 3, { y: 40, n: 4 }); K.mountains(c, PW, 306, 230, '#8fa6c8', { n: 3, seed: 0.2 }); K.hills(c, PW, 306, 20, '#a8c884', { seed: 5 }); K.meadow(c, PW, 326, 130, '#90b866', 30); K.shape(c, () => { c.moveTo(130, 444); c.quadraticCurveTo(300, 390, 360, 326); c.lineTo(386, 326); c.quadraticCurveTo(360, 400, 300, 444); }, '#dcc79a', '#b09a68', 2); K.pine(c, 504, 352, 150); K.pine(c, 40, 344, 124); K.item(c, 'stone', 436, 384, 52); for (const x of [250, 268, 460, 482, 500]) K.grass(c, x, 420, 2.4); }, cold: true },
  boat: { still: (c) => { if (back(c, 'sea')) return; K.sky(c, PW, 270); K.sun(c, 474, 60, 30); K.clouds(c, 7, { y: 60, n: 4 }); c.fillStyle = '#3f9ac6'; c.fillRect(0, 240, PW, PH - 240); K.item(c, 'boat', 440, 236, 74); }, move: (c, t) => { K.waves(c, 0, PW, 264, 182, t * 1.6); K.at(c, 160, 420, { r: Math.sin(t * 1.5) * 0.012 }, () => { if (R.thing(c, 'boat')) return; K.shape(c, () => { c.moveTo(-190, -46); c.lineTo(220, -46); c.quadraticCurveTo(210, 20, 170, 40); c.lineTo(-190, 40); }, '#c98a4a', INK, 3); K.box(c, -190, -60, 414, 18, 5, '#e8b878'); K.line(c, [[-190, -20], [214, -20]], '#8a5630', 3); K.line(c, [[-190, 4], [204, 4]], '#8a5630', 3); }); for (let i = 0; i < 4; i++) { const x = (t * 190 + i * 170) % 720 - 80, y = 90 + i * 34; K.bend(c, [x, y], [x + 30, y - 8], [x + 62, y + 2], 'rgba(255,255,255,.8)', 3.4); } }, on: 366 },
  lake: { still: (c) => { if (!back(c, 'lake')) { const g = c.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, '#5b7cae'); g.addColorStop(1, '#f3cfae'); c.fillStyle = g; c.fillRect(0, 0, PW, 300); K.stars(c, PW, 120, 16); K.hills(c, PW, 236, 24, '#7a94a4', { seed: 2 }); c.fillStyle = '#79a8c4'; c.fillRect(0, 262, PW, 90); for (const [x, y] of [[300, 284], [420, 300], [90, 290]]) K.oval(c, x, y, 70, 3, 'rgba(255,240,220,.6)', null); K.meadow(c, PW, 344, 110, '#7ea070', 24); K.box(c, 300, 330, 200, 14, 3, '#b98654'); for (const x of [316, 400, 486]) K.box(c, x, 342, 10, 40, 2, '#9a6a3c'); } K.stampPerson(c, 'grandpa', 430, 340, 100, { mood: 'happy', arm: 'hold' }); K.line(c, [[446, 296], [520, 236], [534, 300]], INK, 2.4); }, cold: true },
  camp: { still: (c) => lawn(c, () => { K.pine(c, 40, 330, 170); K.pine(c, 520, 326, 190); K.pine(c, 300, 300, 110); ground(c, 408, 360, 116, 11); if (!R.thing(c, 'tent', 404, 358)) tent(c, 404, 356, 1.5, '#e8883a'); if (R.thing(c, 'campfire', 300, 400)) return; for (const r of [-0.4, 0.4]) K.at(c, 300, 398, { r }, () => K.box(c, -26, -5, 52, 10, 4, '#a4683a')); K.shape(c, () => { c.moveTo(284, 394); c.quadraticCurveTo(280, 370, 298, 350); c.quadraticCurveTo(322, 372, 314, 394); }, '#ff9a3a'); K.oval(c, 299, 384, 7, 10, '#ffe06a', null); }) },
  rain: { still: (c) => { if (back(c, 'town')) return; greySky(c); for (const [x, w, r] of [[250, '#f0dcb4', '#a86a5a'], [350, '#cfe0d4', '#6a7a9a'], [452, '#f2d2c4', '#8a6a90']]) K.item(c, 'house', x, 244, 140, { wall: w, roof: r }); K.tree(c, 40, 318, 150, { leaf: 'green' }); wetRoad(c); K.box(c, 516, 180, 8, 150, 2, '#5c6478'); K.box(c, 498, 172, 44, 34, 6, '#3f8ad0'); }, wet: true },
  film: { still: (c) => { const drawn = back(c, 'town'); if (!drawn) greySky(c); ground(c, 392, 332, 124, 13); if (!R.thing(c, 'castle', 392, 330)) K.item(c, 'castle', 430, 226, 190); if (!drawn) wetRoad(c); if (!R.thing(c, 'camera', 466, 402)) { for (const [x, y] of [[470, 330], [470, 330], [470, 330]]) K.line(c, [[x, y], [x - 26, y + 70]], INK, 5); K.line(c, [[470, 330], [498, 400]], INK, 5); K.box(c, 440, 288, 66, 44, 6, '#3a3444'); K.box(c, 424, 298, 20, 24, 3, '#5d566e'); for (const x of [458, 488]) K.oval(c, x, 280, 14, 14, '#5d566e'); } K.stampPerson(c, 'racer', 520, 410, 96, { mood: 'happy', arm: 'point', flip: true }); }, wet: true },
  zoo: { still: (c) => { if (back(c, 'zoo')) return; greySky(c); K.hills(c, PW, 260, 18, '#8fb48a', { seed: 6, deep: 140 }); K.oval(c, 400, 330, 190, 60, '#e4eef4'); K.oval(c, 420, 356, 130, 26, '#6fb0d4'); wetRoadLow(c); K.fence(c, 230, 392, 330, 34, '#c8b48c'); }, move: (c, t) => { [[320, 330], [372, 314], [452, 322], [508, 340]].forEach(([x, y], i) => penguin(c, x, y, 0.9, t, i)); }, wet: true },
};
const C2 = '#a06a3a', wetRoadLow = (c) => { c.fillStyle = '#9aa4b0'; c.fillRect(0, 384, PW, 70); for (const [x, y, r] of [[60, 424, 50], [300, 432, 60], [480, 420, 50]]) K.oval(c, x, y, r, r * 0.18, '#6fa6c8', '#5b8aa8', 2); };
function bee(c, x, y, t) { K.at(c, x, y, { s: 1.1 }, () => { for (const k of [-1, 1]) K.oval(c, k * 3, -9 - Math.abs(Math.sin(t * 30)) * 2, 4.4, 7, 'rgba(255,255,255,.85)', INK, 1.4, k * 0.5); K.oval(c, 0, 0, 10, 7, '#ffd84a', INK, 2); for (const k of [-3, 3]) K.line(c, [[k, -6], [k, 6]], INK, 2.6); }); }
function penguin(c, x, y, s, t, i) { const r = Math.sin(t * 2.4 + i * 1.7) * 0.1; K.shadow(c, x, y + 2, 17 * s, 4, 0.2); K.at(c, x, y, { s, r }, () => { if (R.thing(c, 'penguin')) return; for (const k of [-1, 1]) K.oval(c, k * 7, -1, 7, 4, '#f29a3a', INK, 2); K.oval(c, 0, -28, 18, 28, '#2f3344'); K.oval(c, 0, -22, 11.5, 20, '#ffffff', null); for (const k of [-1, 1]) K.oval(c, k * 18, -28, 5, 14, '#2f3344', INK, 2, k * -0.3); for (const k of [-1, 1]) { K.oval(c, k * 6, -43, 4.4, 5, '#ffffff', null); K.oval(c, k * 5.6, -42, 1.9, 2.4, INK, null); } K.poly(c, [[-4, -37], [4, -37], [0, -31]], '#f29a3a', INK, 1.6); }); }
function notes(c, t) { for (let i = 0; i < 4; i++) { const u = (t * 0.32 + i / 4) % 1; K.at(c, 250 + i * 72 + Math.sin(u * 7 + i) * 12, 270 - u * 180, { a: Math.sin(Math.PI * u), s: 1.2 }, () => { const col = ['#ffd84a', '#8fe0ff', '#ffa4cc', '#b8f09a'][i]; K.oval(c, -5, 8, 7, 5, col, INK, 2, -0.3); K.line(c, [[1, 7], [1, -14]], INK, 3); K.bend(c, [1, -14], [11, -11], [10, -2], INK, 3); }); } }
export const placeOf = (name) => PLACES[name] || PLACES.park, STILL = new Map();
export function still(name, part = 'still') { let l = STILL.get(name + part); if (!l) { if (STILL.size > 7) STILL.clear(); l = K.layer(PW, PH, (c) => placeOf(name)[part](c)); STILL.set(name + part, l); } return l; }

// ---------------------------------------------------------------- the board
const UP = (k, wave) => [[REST[0] + k * 2.05 + wave, REST[1] + k * 0.5], [REST[0] + k * 2.05 - wave, REST[1] + k * 0.5]], TILT = [[0.75, 0.9], [0.75, 0.9]];
export function painter(g) {
  R.want();
  const back = K.layer(560, 560, room), fx = new K.Fx(), body = customer(), n = g.items.length, A = { key: null, t: 0, who: null, whoT: 0, trip: null, tripT: 0, worn: {}, notes: null, notesT: 0, puffed: false, album: null, tip: '' };
  const right = (() => { let was = null; const l = K.layer(342, 256, (c) => K.at(c, -218, -115, {}, () => shelves(c))); return (c, key) => { if (key !== was) { was = key; l.redraw(); } l.draw(c, onDot(c, 218), onDot(c, 115)); }; })();
  const list = (() => { let was = null; const l = K.layer(342, 130, (c) => K.at(c, -218, -370, {}, () => wishes(c, 370, g.notes.lines))); return (c) => { if (was !== g.notes) { was = g.notes; l.redraw(); } l.draw(c, onDot(c, 218), onDot(c, 370)); }; })();
  const colourOf = (it) => (g.worn[it] ? HEX[g.worn[it]] : '#ecd3ab');
  function shelvesS(c) {
    if (g.open) { backTab(c, AT_S.back, g.sel, colourOf(g.sel)); COLOURS.forEach((col, k) => { const b = AT_S.card(k), x = b.x + b.w / 2; choice(c, b.x, b.y, b.w, b.h - 4, g.worn[g.sel] === col); alone(c, g.sel, HEX[col], g.money ? b.x + 23 : x, b.y + (g.money ? 38 : 32), g.money ? 38 : 46); K.label(c, col, x, b.y + 67, 18, K.TEXT, { max: b.w - 4 }); if (g.money) coin(c, b.x + b.w - 16, b.y + 18, 15, g.q.price(g.sel, col)); }); return; }
    g.items.forEach((it, i) => { const b = AT_S.tab(i, n), x = b.x + b.w / 2; tab(c, b.x, b.y, b.w, b.h - 4, false, '#e26a9c'); alone(c, it, colourOf(it), x, b.y + b.h / 2 - 2, it === 'bag' || it === 'glasses' ? 44 : /shoes|sandals/.test(it) ? 46 : 54); if (g.worn[it]) K.tick(c, b.x + b.w - 9, b.y + 9, 10); });
  }
  function shelves(c) {
    if (g.small) { shelvesS(c); return; }
    g.items.forEach((it, i) => { const b = AT.tab(i, n), on = it === g.sel, x = b.x + b.w / 2; tab(c, b.x, b.y, b.w, b.h - 3, on, '#e26a9c'); alone(c, it, g.worn[it] ? HEX[g.worn[it]] : on ? '#fff3cf' : '#ecd3ab', x, b.y + 21, it === 'bag' || it === 'glasses' ? 30 : /shoes|sandals/.test(it) ? 31 : 36); if (g.worn[it]) K.tick(c, b.x + b.w - 7, b.y + 7, 8); });
    K.label(c, g.sel, 389, 228, 19, '#8a2f5e');
    COLOURS.forEach((col, k) => { const b = AT.card(k), x = b.x + b.w / 2; choice(c, b.x, b.y, b.w, b.h - 3, g.worn[g.sel] === col); alone(c, g.sel, HEX[col], g.money ? b.x + 21 : x, b.y + 23, g.money ? 33 : 38); K.label(c, col, x, b.y + 48, 15, K.TEXT, { max: b.w - 4 }); if (g.money) coin(c, b.x + b.w - 15, b.y + (g.worn[g.sel] === col ? 26 : 18), 13, g.q.price(g.sel, col)); });
  }
  /** The wishes of the customer with a tick or a cross and what she says about them. */
  function wishes(c, y, lines) {
    const bad = lines.some((l) => !l.ok), h = 122, rows = lines.map((l) => ({ ...l, f: K.fit(c, l.line, 284, 40, 16, 15) })), need = rows.reduce((s, r) => s + r.f.lines.length * 19 + 8, 0); let q = y + (h - Math.min(h - 6, need)) / 2 + 1; K.card(c, 225, y + 3, 328, h - 2, { tone: bad ? 'paper' : 'good', r: 13, lift: 3 }); const gap = need > h - 6 ? (h - 6 - need) / rows.length : 0;
    for (const r of rows) { const z = r.f.lines.length * 19 + 8 + gap, m = q + z / 2; (r.ok ? K.tick : K.cross)(c, 242, m, 9.6); r.f.lines.forEach((l, i) => K.label(c, l, 260, m + (i - (r.f.lines.length - 1) / 2) * 18, r.f.px, r.ok ? '#1f5a30' : '#8a2a14', { align: 'left' })); q += z; }
  }
  const coin = (c, x, y, r, v) => { K.oval(c, x, y, r, r, '#ffd451', '#8a5a10', 2); K.oval(c, x, y, r - 3, r - 3, null, '#e8a82a', 1.4); K.label(c, String(v), x, y + 0.5, 15, '#4a2c08'); };
  function follow(t) {
    const dt = K.clamp(t - A.t, 0, 0.1); A.t = t; A.whoT += dt; A.tripT += dt; A.notesT += dt; fx.update(dt);
    if (g.q !== A.key) { A.key = g.q; A.whoT = 0; A.worn = {}; } if (g.trip !== A.trip) { A.trip = g.trip; A.tripT = 0; A.puffed = false; A.party = false; } if (g.notes !== A.notes) { A.notes = g.notes; A.notesT = 0; }
    if (g.phase === 'dress') for (const it of Object.keys(g.worn)) if (A.worn[it] !== g.worn[it]) { const [x, y] = spot(it); fx.sparkle(x, y, 8, 32); } if (g.phase === 'dress') A.worn = { ...g.worn };
  }
  const steps = (c, y) => { K.card(c, 26, y, 180, 32, { r: 15, lw: 2.4, lift: 3 }); K.steps(c, 54, y + 16, Array.from({ length: ROUNDS }, (_, i) => g.marks[i] || (i === g.marks.length && !g.extra ? 'now' : '')), 41, 9); };
  function shop(c, t) {
    back.draw(c); const a = K.clamp(A.whoT / 0.5), dx = -230 * (1 - a) * (1 - a), sad = g.notes && !g.notes.ok && A.notesT < 1.6, wink = t % 3.9 < 0.13, talk = A.whoT < 2.6;
    if (!g.notes) { [0, 1, 2].slice(0, ROUNDS - 1 - g.n).forEach((i) => K.stampPerson(c, g.queue[(g.n + i) % g.queue.length], 258 + i * 56, 490, 78, { lean: Math.sin(t * 1.3 + i * 1.9) * 0.025 })); K.stampPerson(c, 'tailor', 508, 490, 108, { mood: g.tip ? 'talk' : 'happy', arm: g.tip ? 'point' : 'hips', lean: Math.sin(t * 1.1) * 0.012, flip: !!g.tip }); }
    K.shadow(c, FEET[0] + dx, 486, 44, 8, 0.24); body(c, g.who, g.worn, FEET[0] + dx + (sad ? K.shake(A.notesT / 0.5, 5) : 0), FEET[1], SIZE, { t, walk: a < 1 ? 1 : 0, mood: sad ? 'think' : 'happy', wink, nod: sad ? 0.09 : Math.sin(t * 1.8) * 0.024 });
    if (g.extra || g.trial) K.ribbon(c, g.trial ? 'Just a try!' : 'Once more!', FEET[0], 134, { px: 17, col: K.C.orange });
    right(c, `${g.small ? `S${g.open}` : ''}${g.sel}|${JSON.stringify(g.worn)}|${g.money ? g.n + g.q.id + g.at : ''}`); if (g.notes) list(c);
    if (g.money) { K.card(c, 26, 514, 180, 40, { r: 15, lw: 2.6, lift: 3 }); purse(c, 50, 536, 0.62); K.label(c, 'Total:', 68, 535, 17, K.TEXT, { align: 'left' }); coin(c, 137, 534, 15, g.q.total(g.worn)); K.label(c, 'coins', 156, 535, 15, K.SOFT, { align: 'left' }); } else steps(c, 517);
    sayCard(c, 8, 6, 544, CARD_H, g.q.text, { look: g.who, t, talk, right: 58, max: 22, min: 15, marks: g.helper ? g.q.reqs.map((r) => r.mark) : [], style: 'line' }); hearAt(c);
    const press = g.press, B = g.small ? AT_S : AT, key = (s) => (g.small ? '' : s), px = g.small ? 25 : 21; if (g.notes) K.button(c, B.ready, g.tip ? g.tip.line : "That's it!", { key: key('Enter'), tone: 'green', px: px + 1, state: g.tip ? 'wrong' : press === 'ready' ? 'pressed' : 'normal', k: g.tip ? K.clamp((2.6 - g.tip.t) / 0.5) : 1 });
    else { K.button(c, B.show, 'Show me!', { key: key('Enter'), tone: 'pink', px, state: press === 'show' ? 'pressed' : 'normal' }); K.button(c, B.sure, g.trial ? "I'm sure!" : `I'm sure! x2`, { key: key('Space'), tone: 'orange', px, state: g.trial ? 'off' : press === 'sure' ? 'pressed' : 'normal' }); }
    fx.draw(c); if (g.tip && !g.notes) { K.at(c, 0, 0, { a: K.clamp(g.tip.t * 4) }, () => { K.bubble(c, 226, 378, 232, 48, 486, 430); K.para(c, g.tip.line, 234, 380, 216, 44, { max: 18, min: 15 }); }); }
    if (g.guide) { const b = g.guide(); if (b) K.hand(c, b.x + b.w / 2 + 6, b.y + b.h * 0.62 + Math.abs(Math.sin(t * 4)) * 8, 0.9); }
  }
  function trip(c, t) {
    const o = g.trip, P = placeOf(o.place), u = A.tripT, open = K.ease(K.clamp(u / 0.45)), after = !o.ok && u > 2.3, worn = after ? o.mended : o.worn, on = (P.on || GROUND) + 116, x = 142, gag = !o.ok && !after ? o.bad.gag : '';
    if (after && !A.puffed) { A.puffed = true; for (const y of [220, 320, 420]) fx.puff(x, y, 9, '#ffffff', 60); } if (o.ok && u > 0.5 && !A.party) { A.party = true; fx.confetti(70, 330, 12, 0.6); fx.confetti(216, 330, 12, 0.6); fx.love(x, 200, 4); }
    K.at(c, 0, onDot(c, 116), {}, () => { still(o.place).draw(c); if (P.move) P.move(c, t); if (P.front) still(o.place, 'front').draw(c); });
    const run = K.clamp(u / 0.7), dx = -240 * (1 - run) * (1 - run), glad = o.ok && run >= 1, cheer = glad ? K.ease(K.clamp((u - 0.7) / 0.25)) : 0, wave = Math.sin(t * 9) * 0.14 * cheer, hop = glad ? Math.abs(Math.sin((u - 0.7) * 6)) * 15 : 0, cold = gag === 'cold' ? Math.sin(t * 46) * 2.2 : 0, r = P.on ? Math.sin(t * 1.5) * 0.012 : 0;
    K.shadow(c, x + dx, on + 2, 50 - hop, 9, 0.24); body(c, g.who, worn, x + dx + cold, on, 0.92, { t, dy: -hop, r, walk: run < 1 ? 1 : 0, mood: glad ? 'glad' : after ? 'happy' : gag === 'cold' ? 'oh' : gag ? 'sorry' : 'happy', lift: glad ? (worn.bag ? [UP(cheer, wave)[0], REST] : UP(cheer, wave)) : gag && gag !== 'purse' && run >= 1 ? TILT : null, nod: gag === 'huh' ? 0.12 : 0 });
    if (gag && run >= 1) GAGS[gag](c, x, on, t, u - 0.7); if (P.wet) K.at(c, 0, 116, {}, () => K.inside(c, () => c.rect(0, 0, PW, PH), () => K.rain(c, PW, PH, t, 46)));
    fx.draw(c);
    // what is said: beside the head, never over the figure
    const k = K.pop(K.clamp((u - 0.5) / 0.3)), h = o.line.length > 62 ? 96 : o.line.length > 34 ? 78 : 60; if (k > 0.02) K.at(c, 262, 196, { s: Math.max(0.05, k) }, () => K.at(c, -262, -196, {}, () => { K.bubble(c, 252, 134, 298, h, 232, 134 + h + 22, { tone: o.ok ? 'good' : 'paper' }); K.para(c, o.line, 264, 138, 274, h - 8, { max: 21, min: 15, col: o.ok ? '#145a28' : K.TEXT }); }));
    if (o.ok && o.points && u > 0.9) K.at(c, 480, 252, { s: K.pop(K.clamp((u - 0.9) / 0.3)) }, () => K.ribbon(c, `+${o.points}`, 0, 0, { px: 26, col: o.sure ? K.C.orange : K.C.good }));
    if (after) K.ribbon(c, 'Like this!', x, 134, { px: 18, col: K.C.good });
    if (open < 1) for (const q of [-1, 1]) { const w = 290 * (1 - open), X = q < 0 ? 0 : 560 - w; K.box(c, X, 114, w, 446, 0, '#d85a8c', INK, 2.6); for (let i = 1; i < 7; i++) K.line(c, [[X + i * w / 7, 116], [X + i * w / 7, 560]], '#b8406f', 3); }
    sayCard(c, 8, 6, 544, CARD_H, g.q.text, { look: g.who, t, mood: o.ok ? 'glad' : 'happy', right: 58, max: 22, min: 15, marks: o.ok ? [] : [o.bad.mark], style: 'glow' }); hearAt(c);
  }
  const photo = K.layer(560, 190, (c) => g.album.slice(0, 4).forEach((p, i) => K.at(c, 72 + i * 139, 92, { r: [-0.045, 0.03, -0.02, 0.05][i] }, () => { K.box(c, -63, -77, 126, 162, 5, 'rgba(60,30,10,.28)', null); K.box(c, -64, -81, 128, 162, 5, '#fffdf6', '#8a6a4c', 2); K.inside(c, () => c.rect(-57, -74, 114, 128), () => K.at(c, -57, -74, {}, () => { K.at(c, -14, 0, { s: 0.289 }, () => { c.fillStyle = '#ffffff'; still(p.place).draw(c); if (placeOf(p.place).move) placeOf(p.place).move(c, 1); if (placeOf(p.place).front) still(p.place, 'front').draw(c); }); K.at(c, 57, (placeOf(p.place).on || GROUND) * 0.289 + 8, { s: 0.33 }, () => { figure(c, p.who, hexOf(p.worn), { lift: p.ok ? UP(1, 0) : [REST, REST] }); top(c, p.who, hexOf(p.worn), p.ok ? 'glad' : 'happy', false); }); })); (p.ok ? K.tick : K.cross)(c, 0, 67, 10); })));
  function end(c, t) {
    back.draw(c); K.veil(c, 560, 560, 0.18); photo.draw(c, 0, onDot(c, 352)); const m = levelMask(g.result), k = g.endT / 0.35; if (!A.album && m & 1) { A.album = 1; fx.confetti(40, 90, 12, 0.5); fx.confetti(520, 90, 12, 0.5); }
    fx.draw(c); levelEnd(c, g.levelRow, { title: m & 1 ? 'What a show!' : 'Nearly there!', line: m & 1 ? 'Your customers look great. Look at the photos!' : 'Listen to every wish. You can do it next time!', mask: m, pts: g.pts, k, t, x: 60, y: 46, w: 440, h: 262 });
  }
  return (c, t) => { follow(t); if (g.phase === 'over') end(c, t); else if (g.phase === 'trip') trip(c, t); else if (g.q) shop(c, t); else back.draw(c); };
}
const purse = (c, x, y, s) => K.at(c, x, y, { s }, () => { if (R.thing(c, 'purse')) return; K.shape(c, () => { c.moveTo(-14, -10); c.quadraticCurveTo(-30, 8, -20, 20); c.quadraticCurveTo(0, 28, 20, 20); c.quadraticCurveTo(30, 8, 14, -10); }, '#c85a7e', INK, 3); K.box(c, -17, -16, 34, 9, 4, '#f2c75c', INK, 2.6); for (const k of [-4, 4]) K.oval(c, k, -20, 4.4, 4.4, '#ffe08a', INK, 2.2); });
/** What happens on the way when a wish was missed: (x, y) the feet, u the seconds since then. */
export const GAGS = {
  cold: (c, x, y, t) => { K.oval(c, x, y - 342, 34, 12, '#ffffff', '#a8c4dc', 2.4); K.oval(c, x - 6, y - 350, 20, 10, '#ffffff', null); for (const k of [-1, 1]) for (const i of [0, 1]) K.bend(c, [x + k * (62 + i * 12), y - 250], [x + k * (70 + i * 12), y - 230], [x + k * (62 + i * 12), y - 210], '#6fa6d8', 3.4); for (const k of [-0.5, 0.5]) K.poly(c, [[x + k * 40 - 5, y - 332], [x + k * 40 + 5, y - 332], [x + k * 40, y - 314 + Math.sin(t * 3) * 2]], '#cfeaf8', '#7ab0d0', 1.8); },
  hot: (c, x, y, t) => { for (let i = 0; i < 5; i++) { const v = (t * 0.9 + i / 5) % 1, k = i % 2 ? 1 : -1; K.stamp(c, 'drop', x + k * (40 + v * 34), y - 290 - Math.sin(v * Math.PI) * 26 + v * 40, 24, { a: Math.sin(Math.PI * v) }); } for (const k of [-34, 0, 34]) K.bend(c, [x + k, y - 336], [x + k + 9 * Math.sin(t * 5), y - 352], [x + k, y - 368], '#ff8a4a', 4); },
  wet: (c, x, y, t) => { K.cloud(c, x, y - 376, 1.9, '#8d9bb0', '#6f7f96'); for (let i = 0; i < 9; i++) { const v = (t * 1.6 + i * 0.37) % 1; K.line(c, [[x - 48 + i * 12, y - 352 + v * 330], [x - 50 + i * 12, y - 336 + v * 330]], '#4f9ad0', 3); } K.oval(c, x, y + 4, 62, 11, '#6fb4dc', '#4a86ac', 2.4); K.arc(c, x, y + 2, 30 + (t * 30) % 26, 3.3, 6.1, 'rgba(255,255,255,.7)', 2.4); },
  purse: (c, x, y, t, u) => { purse(c, x + 78, y - 120, 1.5); const v = K.clamp(u / 1.6); K.animal(c, 'butterfly', x + 78 + Math.sin(u * 5) * 16, y - 140 - v * 90, 38, { t, shade: false }); },
  huh: (c, x, y, t) => { [[-62, -330, 0], [60, -346, 1], [84, -296, 2]].forEach(([dx, dy, i]) => K.label(c, '?', x + dx, y + dy + Math.sin(t * 5 + i) * 5, 34 - i * 4, K.C.orange, { halo: '#ffffff' })); },
};
/** The middle of a piece on the board, for the sparkle when it is put on. */
const spot = (it) => { const [x, y] = { hat: [0, -325], 'T-shirt': [0, -196], coat: [0, -190], raincoat: [0, -190], skirt: [0, -125], shorts: [0, -140], trousers: [0, -100], dress: [0, -150], bag: [50, -130], glasses: [0, -287], scarf: [8, -225] }[it] || [0, -14]; return [FEET[0] + x * SIZE, FEET[1] + y * SIZE]; };
/** Which piece of the outfit lies under a finger at (x, y)? */
const ZONE = [['hat', -372, -312], ['glasses', -312, -262], ['scarf', -262, -205], ['bag', -150, -96, 34], ['coat', -262, -88], ['raincoat', -262, -88], ['T-shirt', -262, -178], ['dress', -262, -70], ['skirt', -180, -70], ['shorts', -180, -96], ['boots', -60, 14], ['shoes', -24, 14], ['sandals', -24, 14], ['trousers', -180, -14]];
export function pieceAt(worn, x, y, [fx, fy, s] = [FEET[0], FEET[1], SIZE]) { const u = (x - fx) / s, v = (y - fy) / s, z = ZONE.find(([it, a, b, side]) => worn[it] && v >= a && v <= b && (!side || u > side)); return z ? z[0] : ''; }

// ---------------------------------------------------------------- the idea cards and the map
const small = (c, look, w, x, y, s, o = {}) => K.at(c, x, y, { s }, () => { figure(c, look, hexOf(w), o); top(c, look, hexOf(w), o.mood || 'happy', false); });
const box = (c, col, low) => { c.fillStyle = col; c.fillRect(0, 0, 420, 168); c.fillStyle = low; c.fillRect(0, 138, 420, 30); };
export const IDEAS = [
  (c, t) => { box(c, '#ffe3ec', '#e2b283'); [{ 'T-shirt': 'yellow', trousers: 'blue' }, { skirt: 'yellow', shoes: 'red' }, { scarf: 'yellow', bag: 'yellow' }].forEach((w, i) => { const hop = Math.max(0, Math.sin(t * 4 - i)) * 5; small(c, SHOPPERS[[1, 0, 2][i]], w, 54 + i * 88, 158 - hop, 0.42, { mood: 'glad' }); K.tick(c, 82 + i * 88, 30, 11); }); small(c, SHOPPERS[1], { hat: 'yellow' }, 350, 162, 0.42, { mood: 'sad' }); K.cross(c, 386, 30, 12); K.line(c, [[298, 18], [298, 134]], 'rgba(120,60,80,.35)', 3); },
  (c, t) => { [['#9fd8f2', '#f7dfa4', { hat: 'red', shorts: 'blue', sandals: 'yellow' }, 3], ['#b9d3e8', '#f8fcff', { coat: 'purple', trousers: 'brown', boots: 'red', scarf: 'yellow' }, 1], ['#9dafc0', '#8d97a6', { raincoat: 'yellow', boots: 'green' }, 6]].forEach(([a, b, w, l], i) => { K.at(c, i * 140, 0, {}, () => { c.fillStyle = a; c.fillRect(0, 0, 140, 168); c.fillStyle = b; c.fillRect(0, 132, 140, 36); K.inside(c, () => c.rect(0, 0, 140, 168), () => { if (!i) K.sun(c, 112, 30, 15, t); if (i === 1) K.snowfall(c, 140, 168, t, 16); small(c, SHOPPERS[l], w, 66, 162, 0.42, { mood: 'glad' }); if (i === 2) K.rain(c, 140, 168, t, 14); }); if (i) K.line(c, [[0, 0], [0, 168]], '#ffffff', 4); }); }); },
  (c, t) => { box(c, '#ffe9c4', '#d99a6a'); [['pink', 9], ['blue', 4], ['green', 7]].forEach(([col, p], i) => { const x = 58 + i * 92, on = i === 1 && t % 2 > 0.7; choice(c, x - 38, 18, 76, 90, on); alone(c, 'hat', HEX[col], x, 50, 58); K.oval(c, x, 88, 14, 14, '#ffd451', '#8a5a10', 2.2); K.label(c, String(p), x, 88.5, 17, '#4a2c08'); }); purse(c, 344, 66, 1.9); for (let i = 0; i < 5; i++) { K.oval(c, 316 + i * 15, 132 - (i % 2) * 7, 11, 11, '#ffd451', '#8a5a10', 2.2); } K.label(c, '5 coins', 344, 156, 17, K.TEXT); },
];
const street = K.layer(560, 560, (c) => {
  R.want(); if (P.scene(c, 'style_street')) return;
  K.sky(c, 560, 260); K.clouds(c, 3, { y: 104, n: 4 }); c.fillStyle = '#4fb4d8'; c.fillRect(0, 196, 560, 40); K.line(c, [[0, 212], [560, 212]], '#8fd6ec', 2); K.item(c, 'boat', 280, 178, 56);
  for (const [x, wall, aw, it, col] of [[-30, '#ffe3ec', '#e26a9c', 'dress', 'purple'], [430, '#e6f1f6', '#3f8ad0', 'coat', 'red']]) { K.box(c, x, 92, 160, 158, 2, wall); K.box(c, x + 34, 140, 92, 84, 4, '#cfe8f2'); alone(c, it, HEX[col], x + 60, 184, 74); alone(c, 'hat', HEX.yellow, x + 102, 196, 36); K.awning(c, x + 22, 122, 116, 30, { a: aw, n: 7 }); }
  c.fillStyle = '#f0d9b0'; c.fillRect(0, 236, 560, 330); for (let j = 0; j < 7; j++) { const y = 236 + j * 26 + j * j * 2; K.line(c, [[0, y], [560, y]], '#dcbf8c', 2); for (let i = 0; i < 10; i++) K.line(c, [[i * 64 + (j % 2) * 32, y], [i * 64 + (j % 2) * 32, y + 26 + j * 4]], '#dcbf8c', 1.6); }
  for (const x of [170, 390]) { K.box(c, x - 13, 312, 26, 21, 4, '#e8835a'); K.bush(c, x, 315, 38, { dots: K.C.pink }); }
});
export const scene = (c) => street.draw(c);
