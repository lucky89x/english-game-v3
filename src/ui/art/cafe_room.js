// (22/12) Seaside Café: the kitchen with its window to the sea, the customers at the counter, the foods, the drinks and the dishes that build
// up layer by layer. Food units: a food is about 60 across, its middle at (0, 0); a layer of a sandwich lies on the line y with its width w.
import * as K from './kit.js';
import * as P from './pics.js';
import { choice, tab, orderCard, reply, buttons, halfBoard, slot, pic } from './shops.js';

const { INK, TAU } = K, TONE = ['#f7fdff', '#22708a'], GREEN = '#4fae4a';
export const GUESTS = ['nam', 'lily', 'grandpa', 'zoe', 'captain', 'mum', 'ben', 'amina', 'fisher', 'vy', 'dad', 'grandma', 'explorer', 'tom', 'painter', 'mia'];
const blob = (c, pts, fill, edge = INK, lw = 2.4) => K.shape(c, () => { const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pts[n - 1], pts[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); c.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } }, fill, edge, lw);
const shine = (c, x, y, rx, ry, r = 0, a = 0.6) => K.oval(c, x, y, rx, ry, `rgba(255,255,255,${a})`, null, 1, r);

// ---------------------------------------------------------------- foods to choose
/** A round slice: skin, flesh and what is in the middle. */
const slice = (c, x, y, r, skin, flesh, mid) => { K.oval(c, x, y, r, r, skin); K.oval(c, x, y, r * 0.82, r * 0.82, flesh, null); mid && mid(x, y, r); };
const tomatoMid = (c) => (x, y, r) => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.5; K.oval(c, x + Math.cos(a) * r * 0.46, y + Math.sin(a) * r * 0.46, r * 0.24, r * 0.17, '#ffb27a', null, 1, a); K.oval(c, x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.07, r * 0.05, '#fff0b8', null, 1, a); } };
const cucumberMid = (c) => (x, y, r) => { K.oval(c, x, y, r * 0.5, r * 0.5, '#e9f7cc', null); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; K.oval(c, x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36, r * 0.12, r * 0.07, '#a8cc7c', null, 1, a); } };
export const FOOD = {
  cheese: (c) => { K.poly(c, [[-29, 2], [26, -20], [30, -6], [30, 17], [-29, 19]], '#f5b92e'); K.poly(c, [[-29, 2], [26, -20], [30, -4]], '#ffe07a'); for (const [x, y, r] of [[-14, 11, 4.6], [4, 6, 3.6], [18, 11, 4.8], [22, -0.6, 2.6]]) { K.oval(c, x, y, r, r * 0.9, '#d8931c', null); K.oval(c, x + 0.8, y + 1, r * 0.7, r * 0.6, '#e8a824', null); } K.oval(c, 8, -8.6, 4.4, 1.7, '#edc04c', null, 1, -0.35); },
  tomato: (c) => { blob(c, [[-32, -6], [-24, -22], [0, -18], [16, -22], [22, -4], [16, 20], [-6, 24], [-28, 18]], '#e8432e'); shine(c, -18, -7, 6, 3.4, -0.7); blob(c, [[-20, -19], [-8, -17], [-14, -8], [-4, -14], [4, -9], [2, -17], [13, -19], [2, -21], [-4, -26], [-6, -21]], GREEN, INK, 1.9); slice(c, 17, 11, 14, '#e8432e', '#ff7a5a', tomatoMid(c)); },
  lettuce: (c) => { const a = []; for (let i = 0; i < 13; i++) { const q = i * TAU / 13; a.push([Math.cos(q) * 25, Math.sin(q) * 21 + 1, 7.4]); } K.puffs(c, [...a, [0, 0, 22]], '#56b548'); for (let i = 0; i < 10; i++) { const q = i * TAU / 10 + 0.2; a[i] = [Math.cos(q) * 15, Math.sin(q) * 12 + 3, 7]; } K.puffs(c, [...a.slice(0, 10), [0, 3, 13]], '#8bd45e', '#3c8a3a', 1.7); K.puffs(c, [[-5, 3, 6.4], [5, 1, 6.6], [0, 7, 6.4]], '#c6ee8c', '#5aa646', 1.5); for (const k of [-1, 0, 1]) K.bend(c, [k * 3, 21], [k * 8, 14], [k * 17, 8 - Math.abs(k) * 3], '#dff5b4', 2.2); },
  ham: (c) => { for (const [x, y, r] of [[-9, -5, -0.16], [7, 5, 0.12]]) K.at(c, x, y, { r }, () => { K.oval(c, 0, 0, 23, 17.5, '#ffe6e2'); K.oval(c, 0, 0, 19, 13.6, '#f596a6', null); K.bend(c, [-12, -4], [-2, -9], [9, -5], '#ffc6cc', 2.6); K.bend(c, [-10, 4], [0, 0], [12, 4], '#ffc6cc', 2.6); K.bend(c, [-3, 9.6], [3, 7.4], [8, 9], '#ffc6cc', 2); }); },
  egg: (c) => { blob(c, [[-30, -4], [-20, -22], [-2, -17], [14, -25], [29, -11], [24, 4], [31, 17], [10, 23], [-4, 17], [-22, 22]], '#ffffff'); blob(c, [[-24, 0], [-16, 15], [8, 17], [24, 13], [18, 20], [-4, 15], [-20, 19]], '#e3e6ee', null); K.oval(c, 0, -1, 12.6, 12, '#ffb71e', '#c97d14', 2); K.oval(c, -1, -3, 9.6, 8.6, '#ffd046', null); shine(c, -4, -6, 3.6, 2.4, -0.5, 0.9); },
  cucumber: (c) => { K.at(c, -5, -6, { r: -0.42 }, () => { K.box(c, -25, -10.5, 48, 21, 10.5, '#3f9a44'); for (const y of [-4, 2]) K.line(c, [[-17, y], [14, y]], '#7cc46a', 2.2); }); slice(c, 14, 7, 15, '#3f9a44', '#c4e89a', cucumberMid(c)); slice(c, -10, 13, 12, '#3f9a44', '#c4e89a', cucumberMid(c)); },
  beef: (c) => { K.oval(c, 0, 5, 30, 17, '#5e2f1a'); K.oval(c, 0, 0, 30, 17, '#8f4c2a'); for (const x of [-15, -3, 9]) K.line(c, [[x - 4, 9 - Math.abs(x + 3) * 0.2], [x + 10, -10 + Math.abs(x + 3) * 0.2]], '#562a16', 3.4); for (const [x, y] of [[-20, 1], [-8, -8], [3, 10], [18, 4], [16, -7]]) K.oval(c, x, y, 2, 1.4, '#b8703e', null); shine(c, -14, -8, 5, 2, -0.3, 0.4); },
  onion: (c) => { K.line(c, [[-13, -18], [-15, -27]], INK, 5); K.line(c, [[-13, -18], [-15, -27]], '#d8b06a', 2.6); blob(c, [[-32, 2], [-25, -14], [-13, -22], [0, -14], [8, 2], [0, 19], [-13, 23], [-26, 18]], '#b05aa8'); for (const [a, b] of [[-26, -21], [-13, -13], [0, -5]]) K.bend(c, [-13, -19], [a - (b + 13) * 0.3, 0], [-13, 20], '#d490cc', 1.8); for (const r of [16, 10, 4.6]) { K.oval(c, 14, 9, r, r * 0.94, r > 12 ? '#b05aa8' : null, INK, r > 12 ? 2.4 : 1); if (r > 12) K.oval(c, 14, 9, 13.6, 12.6, '#fbeefa', null); else K.oval(c, 14, 9, r, r * 0.94, null, '#cc92c8', 2.4); } },
  mushroom: (c) => { K.shape(c, () => { c.moveTo(-11, 2); c.quadraticCurveTo(-7, 12, -11, 22); c.quadraticCurveTo(-1, 27, 8, 22); c.quadraticCurveTo(4, 12, 8, 2); }, '#fff2d8'); K.shape(c, () => { c.moveTo(-29, 5); c.bezierCurveTo(-28, -28, 26, -28, 27, 5); c.quadraticCurveTo(-1, 13, -29, 5); }, '#c98e5c'); K.bend(c, [-20, -5], [-12, -17], [0, -17], '#eec294', 3.4); K.at(c, 18, 13, { s: 0.62 }, () => mushroomCut(c)); },
  pepper: (c) => { K.limb(c, [[1, -15], [4, -25]], 5, '#3c7a34'); blob(c, [[-24, -12], [-12, -19], [0, -14], [12, -19], [25, -12], [24, 10], [14, 26], [4, 20], [-6, 26], [-18, 20], [-27, 6]], '#46b23e'); K.bend(c, [-7, -13], [-11, 4], [-7, 20], '#2c7f30', 2.4); K.bend(c, [9, -13], [13, 4], [7, 19], '#2c7f30', 2.4); shine(c, -17, -3, 3.4, 8, 0.12, 0.5); shine(c, 2, -5, 2.4, 6, 0, 0.35); },
  olives: (c) => { K.bend(c, [-24, -20], [-4, -26], [20, -12], '#6a7a3a', 3); for (const [x, y, r] of [[-15, -24, -0.5], [6, -25, 0.5]]) K.oval(c, x, y, 9, 3.8, '#7aa24a', INK, 1.9, r); for (const [x, y, r, col, lt] of [[-15, 0, 0.5, '#9ab23e', '#dcea9a'], [15, -3, -0.35, '#3a3448', '#8a84a4'], [2, 15, 0.12, '#3a3448', '#8a84a4']]) K.at(c, x, y, { r }, () => { K.oval(c, 0, 0, 15, 10.6, col); K.bend(c, [-9, -3], [-4, -7.4], [2, -6.6], lt, 2.6); K.oval(c, 9.4, 0, 3.4, 4.2, col[1] === '9' ? '#e0503c' : '#f0d9a0', INK, 1.7); }); },
  carrot: (c) => { for (const [r, l] of [[-0.75, 15], [-0.25, 18], [0.2, 15]]) K.at(c, 15, -14, { r: r + 0.75 }, () => K.shape(c, () => { c.moveTo(0, 0); c.quadraticCurveTo(-7, -l * 0.6, 0, -l); c.quadraticCurveTo(7, -l * 0.6, 0, 0); }, GREEN, INK, 2)); blob(c, [[22, -16], [22, -3], [2, 16], [-26, 27], [-27, 23], [-12, 0], [6, -17]], '#f5862a'); for (const [x, y] of [[9, -6], [-2, 3], [-12, 13]]) K.bend(c, [x - 5, y - 4], [x, y - 1], [x + 1, y + 4], '#c85c12', 2.2); shine(c, 7, -11, 6, 2, -0.8, 0.45); slice(c, 17, 16, 10.5, '#e8701a', '#ffa64a', (x, y) => K.oval(c, x, y, 4, 4, '#ffc97a', null)); },
  corn: (c) => K.at(c, 0, 1, { r: 0.5 }, () => { const cob = () => { c.moveTo(-12, 18); c.bezierCurveTo(-16, -12, -8, -29, 0, -29); c.bezierCurveTo(8, -29, 16, -12, 12, 18); }; K.shape(c, cob, '#ffd23c'); K.inside(c, cob, () => { for (let r = 0; r < 9; r++) for (let q = -2; q <= 2; q++) K.oval(c, q * 5.4 + (r % 2) * 2.7 - 1.3, -26 + r * 5, 2.5, 2.3, '#ffe88a', '#dba01e', 1); }); K.shape(c, cob, null); for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(0, 27); c.quadraticCurveTo(k * 21, 20, k * 17, -10); c.quadraticCurveTo(k * 7, 4, 0, 27); }, k < 0 ? '#5cb84e' : '#7ccb5e'); }),
};
const mushroomCut = (c) => { K.shape(c, () => { c.moveTo(-6, 2); c.lineTo(-7, 18); c.quadraticCurveTo(0, 22, 7, 18); c.lineTo(6, 2); c.quadraticCurveTo(20, 6, 21, -2); c.bezierCurveTo(18, -24, -18, -24, -21, -2); c.quadraticCurveTo(-20, 6, -6, 2); }, '#fff4dc', INK, 3); K.arc(c, 0, -1, 16, Math.PI * 1.12, Math.PI * 1.88, '#c98e5c', 5); };
/** The modelled foods (b_cafe; three of them are in the atlas of all boards): the picture and how big it is beside the old drawing. */
const MODEL = { cheese: ['cheese', 0.62], tomato: ['tomato', 0.66], carrot: ['carrot', 0.62], beef: ['cf_m_beef_right', 1.08], chicken: ['cf_m_chicken_right', 1.08], fish: ['cf_m_fish_right', 1.08] }, modelled = (d, id) => { P.want('b_cafe'); const [n, s] = MODEL[id] || ['cf_f_' + id, 0.94]; return P.pic(d, n, 0, 0, s); };
export const food = (c, id, x, y, size) => pic(`food|${id}|${size}`, size * 1.3, size * 1.3, (d) => K.at(d, size * 0.65, size * 0.65, { s: size / 62 }, () => modelled(d, id) || FOOD[id](d))).draw(c, x - size * 0.65, y - size * 0.65);

// ---------------------------------------------------------------- chopped foods: on a pizza, in a salad
const BIT = {
  cheese: (c) => { blob(c, [[-20, -4], [-8, -13], [8, -10], [21, -3], [14, 9], [-2, 8], [-14, 12]], '#ffdc6a', '#e0a63a', 2); shine(c, -5, -3, 5, 2, 0, 0.7); },
  tomato: (c) => slice(c, 0, 0, 12, '#e8432e', '#ff7a5a', tomatoMid(c)), mushroom: (c) => K.at(c, 0, 0, { s: 0.66 }, () => mushroomCut(c)),
  ham: (c) => K.at(c, 0, 0, { r: 0.2 }, () => { K.box(c, -11, -8, 22, 16, 3, '#f596a6', '#a84a5e', 2); K.bend(c, [-7, -2], [0, -5], [7, -1], '#ffd2d6', 2.4); }),
  pepper: (c) => { K.arc(c, 0, 0, 9, 0, TAU, INK, 7); K.arc(c, 0, 0, 9, 0, TAU, '#46b23e', 4); }, olives: (c) => { K.oval(c, 0, 0, 7.6, 7.2, '#3a3448'); K.oval(c, 0, 0, 2.8, 2.6, '#f0d9a0', null); },
  lettuce: (c) => { K.puffs(c, [[-10, 0, 7], [-4, -8, 7.6], [6, -8, 7.6], [11, 0, 7], [0, 2, 8]], '#74c653', '#3c8a3a', 2); K.bend(c, [0, 9], [1, 0], [-1, -9], '#d8f2ac', 2); K.line(c, [[0, 0], [7, -5]], '#d8f2ac', 1.6); }, cucumber: (c) => slice(c, 0, 0, 11, '#3f9a44', '#c4e89a', cucumberMid(c)),
  carrot: (c) => { slice(c, 0, 0, 8.6, '#e8701a', '#ffa64a', (x, y) => K.oval(c, x, y, 3.4, 3.4, '#ffc97a', null)); }, corn: (c) => { for (const [x, y] of [[-6, 2], [1, -4], [7, 3], [0, 5]]) K.oval(c, x, y, 4, 3.6, '#ffd83e', '#b98414', 1.7); },
  egg: (c) => { K.oval(c, 0, 0, 13.6, 10.6, '#ffffff'); K.oval(c, 0, 0.6, 6.4, 5.4, '#ffc02c', '#d08a18', 1.5); }, beef: (c) => K.oval(c, 0, 0, 9, 7, '#8f4c2a'), onion: (c) => K.arc(c, 0, 0, 8, 0, TAU, '#b05aa8', 3),
};
const bit = (c, id, x, y, o) => K.at(c, x, y, o, () => pic(`bit|${id}`, 48, 48, (d) => K.at(d, 24, 24, {}, () => BIT[id](d)), 1.2).draw(c, -24, -24));

// ---------------------------------------------------------------- layers of a sandwich and a burger
/** One layer on the line y, w wide: how high it is, and its picture. */
const TALL = { cheese: 7, tomato: 10, lettuce: 9, ham: 9, egg: 10, cucumber: 9, beef: 18, onion: 9 };
function layerOf(c, id, y, w) {
  const h = TALL[id], a = -w / 2, b = w / 2;
  if (id === 'cheese') { K.shape(c, () => { c.moveTo(a - 1, y - h); c.lineTo(b + 1, y - h); c.lineTo(b + 3, y); for (let i = 0; i < 4; i++) { const x = b + 3 - (i + 0.5) * (w + 6) / 4; c.lineTo(x + 8, y); c.quadraticCurveTo(x, y + (i % 2 ? 7 : 11), x - 8, y); } c.lineTo(a - 3, y); }, '#ffcf3e', INK, 2); K.line(c, [[a + 5, y - h + 2.4], [b - 5, y - h + 2.4]], '#fff0a4', 2.4); }
  else if (id === 'tomato') for (let i = 0; i < 3; i++) { const x = a + 4 + i * (w - 6) / 3, n = (w - 6) / 3 - 1; K.box(c, x, y - h, n, h, 5, '#e2402c', INK, 2); K.line(c, [[x + 6, y - h / 2], [x + n - 6, y - h / 2]], '#ff9c7c', 3); }
  else if (id === 'lettuce') { const n = 7, s = (w + 14) / n; K.shape(c, () => { c.moveTo(a - 7, y - h + 2); c.quadraticCurveTo(0, y - h - 3, b + 7, y - h + 2); for (let i = 0; i < n; i++) { const x = b + 7 - i * s; c.quadraticCurveTo(x - s * 0.2, y + 7, x - s * 0.55, y + 2); c.quadraticCurveTo(x - s * 0.8, y - 3, x - s, y + (i === n - 1 ? -3 : 2)); } }, '#66c24c', INK, 2); for (let i = 0; i < 6; i++) K.line(c, [[a + 10 + i * (w - 20) / 5, y - h + 2], [a + 8 + i * (w - 20) / 5, y]], '#b4e884', 2); }
  else if (id === 'ham') { K.shape(c, () => { c.moveTo(a, y - h + 2); c.quadraticCurveTo(0, y - h - 3, b, y - h + 2); c.quadraticCurveTo(b + 8, y - 2, b - 3, y + 1); for (let i = 0; i < 5; i++) { const x = b - 3 - i * (w - 6) / 5, s = (w - 6) / 5; c.quadraticCurveTo(x - s / 2, y + (i % 2 ? -3 : 5), x - s, y + 1); } c.quadraticCurveTo(a - 8, y - 2, a, y - h + 2); }, '#f58ba0', INK, 2); K.bend(c, [a + 6, y - 3.4], [0, y - 7], [b - 6, y - 3.4], '#ffd6da', 2.6); }
  else if (id === 'egg') { K.shape(c, () => { c.moveTo(a + 2, y); c.quadraticCurveTo(a - 5, y - h, a + 16, y - h + 2); c.quadraticCurveTo(0, y - h - 2, b - 16, y - h + 2); c.quadraticCurveTo(b + 5, y - h, b - 2, y); c.quadraticCurveTo(b - 14, y + 7, b - 26, y); }, '#ffffff', INK, 2); K.shape(c, () => { c.moveTo(-19, y - 1); c.bezierCurveTo(-17, y - h - 6, 17, y - h - 6, 19, y - 1); }, '#ffc02c', '#b97a14', 2); shine(c, -5, y - h + 1.6, 5, 1.8, -0.2, 0.8); }
  else if (id === 'cucumber') for (let i = 0; i < 4; i++) { const n = (w - 4) / 4, x = a + 2 + i * n; K.box(c, x, y - h, n - 1.4, h, 4.4, '#3f9a44', INK, 2); K.box(c, x + 3.4, y - h + 2.4, n - 8.2, h - 4.8, 2.4, '#d4f0aa', null); }
  else if (id === 'beef') { K.box(c, a + 1, y - h, w - 2, h, 9, '#84431f', INK, 2.2); K.line(c, [[a + 10, y - h + 4], [b - 10, y - h + 4]], '#b56a3a', 3); for (const [q, r] of [[-0.36, 9], [-0.2, 13], [0, 10], [0.17, 13], [0.35, 9]]) K.oval(c, q * w, y - h + r, 2.4, 1.5, '#5a2a14', null); }
  else if (id === 'onion') for (let i = 0; i < 4; i++) { const n = (w + 6) / 4, x = a - 3 + (i + 0.5) * n; K.oval(c, x, y - h / 2, n / 2 + 1, h / 2, '#b05aa8', INK, 1.8); K.oval(c, x, y - h / 2, n / 2 - 2.6, h / 2 - 2.6, '#fbeefa', null); }
}
function breadUnder(c, y, w, bun) { if (bun) { K.shape(c, () => { c.moveTo(-w / 2, y - 15); c.lineTo(w / 2, y - 15); c.quadraticCurveTo(w / 2 + 2, y, w / 2 - 16, y); c.lineTo(-w / 2 + 16, y); c.quadraticCurveTo(-w / 2 - 2, y, -w / 2, y - 15); }, '#dd9240'); K.line(c, [[-w / 2 + 5, y - 13], [w / 2 - 5, y - 13]], '#ffe2ae', 3.4); } else { K.box(c, -w / 2, y - 14, w, 14, 5, '#cf8a42'); K.box(c, -w / 2 + 4.5, y - 11.4, w - 9, 8.6, 3, '#fbe3b2', null); } return bun ? 15 : 14; }
function breadOver(c, y, w, bun) {
  if (bun) { const top = () => { c.moveTo(-w / 2 - 2, y); c.bezierCurveTo(-w / 2 - 2, y - 46, w / 2 + 2, y - 46, w / 2 + 2, y); c.quadraticCurveTo(0, y + 5, -w / 2 - 2, y); }; K.shape(c, top, '#e8a04c'); K.inside(c, top, () => { K.oval(c, 6, y + 8, w / 2 + 4, 15, '#cc7f34', null); K.oval(c, -16, y - 26, 27, 7, 'rgba(255,240,200,.5)', null, 1, -0.16); }); K.shape(c, top, null); for (const [x, q, r] of [[-34, 14, -0.7], [-20, 24, 0.3], [-4, 19, -0.3], [2, 29, 0.6], [18, 23, -0.5], [32, 14, 0.6], [14, 13, 0.2]]) K.oval(c, x, y - q, 3.6, 2, '#fff6dc', '#c98a4a', 1.2, r); }
  else { K.box(c, -w / 2, y - 16, w, 16, 7, '#cf8a42'); K.box(c, -w / 2 + 4.5, y - 7.6, w - 9, 5.4, 2.6, '#fbe3b2', null); K.box(c, -w / 2 + 6, y - 13.6, w - 12, 3.2, 1.6, 'rgba(255,236,196,.6)', null); K.oval(c, 0, y - 20, 4.6, 4.2, '#5a8a3a', INK, 1.8); K.oval(c, 0, y - 20, 1.6, 1.4, '#e0503c', null); K.line(c, [[0, y - 24], [0, y - 38]], INK, 2.6); K.oval(c, 0, y - 39, 3, 3, K.C.red, INK, 1.6); }
}
/** The golden spiral: spots spread evenly over a round dish. */
const spots = Array.from({ length: 30 }, (_, i) => { const r = Math.sqrt((i + 0.6) / 30), a = i * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r]; });
/** (turn 150) The same dish from the pictures of tools/boards/b_food.py, as ui/deep/cafe_art.js draws it. */
function modelledDish(c, x, y, { dish, fill, drink: glass }, all, last, k) {
  const fall = K.ease(K.clamp(k)), put = (name, px, py, o = {}) => K.at(c, px, py, o, () => P.pic(c, 'cf_' + name)); K.shadow(c, x + 3, y + 7, 90, 13, 0.24);
  K.at(c, x, y, {}, () => {
    if (dish !== 'pizza') put('plate', 0, -3);
    if (dish === 'sandwich' || dish === 'burger') {
      const bun = dish === 'burger', sx = bun ? 1 : 1.12; let top = 2; put(bun ? 'bun_under' : 'bread_under', 0, top); top -= bun ? 14 : 13;
      fill.forEach((f, i) => { put(f === 'beef' ? 'l_beef_right' : 'l_' + f, 0, top - (f === last && i === fill.length - 1 ? fall * 46 : 0), { sx }); top -= TALL[f] - 1; }); put(bun ? 'bun_over' : 'bread_over', 0, top - fall * 60); return;
    }
    const pizza = dish === 'pizza', bits = []; put(pizza ? 'pizza' : 'bowl', 0, pizza ? -20 : -32);
    for (const f of fill) { const j = all.indexOf(f); for (let i = 0; i < 5; i++) { const p = spots[(i * 6 + j) % 30], r2 = Math.hypot(p[0], p[1]), drop = f === last ? fall * (34 + i * 7) : 0; bits.push(pizza ? [f, p[0] * 58, -26 + p[1] * 20 - drop, f === 'cheese' ? -99 : p[1], i] : [f, p[0] * 48, -37 + p[1] * 9 - (1 - r2 * r2) * (6 + fill.length * 5) - drop, f === 'lettuce' && i < 3 ? p[1] - 1 : p[1], i]); } }
    bits.sort((a, b) => a[3] - b[3]); for (const [f, bx, by,, i] of bits) put('b_' + f, bx, by, pizza ? { s: f === 'cheese' ? 1.05 : 0.94, flip: i % 2 > 0 } : { s: f === 'lettuce' ? 1.2 : 1, r: Math.sin(bx) * 0.4 }); if (!pizza) put('bowl_front', 0, -32);
  });
  if (glass) { K.shadow(c, x + 109, y - 2, 20, 6, 0.24); K.at(c, 203, y - 28, { s: 0.98 }, () => drink(c, glass)); }
}
/** The dish on the counter; k: 1 → 0 while the newest food still falls, last: which one it is. all: the shelf of this dish (each food keeps its spots). */
function dishOf(c, x, y, { dish, fill, drink: glass }, all, last, k) {
  P.want('b_cafe'); if (P.has('cf_plate')) { modelledDish(c, x, y, { dish, fill, drink: glass }, all, last, k); return; }
  const fall = K.ease(K.clamp(k)); K.shadow(c, x + 2, y + 7, 92, 13, 0.24); K.oval(c, x, y + 1, 86, 15, '#c6d6e0'); K.oval(c, x, y - 2, 86, 15, '#ffffff'); K.oval(c, x, y - 2, 62, 9.4, '#eaf2f6', '#c2d2dc', 1.6);
  K.at(c, x, y - 3, {}, () => {
    if (dish === 'sandwich' || dish === 'burger') {
      const bun = dish === 'burger', w = bun ? 108 : 122; let top = -breadUnder(c, 0, w, bun); fill.forEach((f, i) => { const own = f === last && i === fill.length - 1; layerOf(c, f, top - (own ? fall * 46 : 0), w - 6); top -= TALL[f] - 1; }); breadOver(c, top - fall * 60, w, bun);
    } else if (dish === 'pizza') {
      K.oval(c, 0, -8, 80, 29, '#b8742c'); K.oval(c, 0, -13, 80, 29, '#e9ab52'); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.3; K.oval(c, Math.cos(a) * 73, -13 + Math.sin(a) * 25.4, 5.6, 2.6, '#f7cd84', null, 1, a * 0.4); } K.oval(c, 0, -14, 66, 22.6, '#c8382a', '#9c2a1c', 1.8); K.oval(c, -5, -16, 54, 17, '#de4c34', null);
      const bits = []; for (const f of fill) { const j = all.indexOf(f); for (let i = 0; i < 5; i++) { const p = spots[(i * 6 + j) % 30]; bits.push([f, p[0] * 57, -15 + p[1] * 18.6 - (f === last ? fall * (34 + i * 7) : 0), f === 'cheese' ? -99 : p[1]]); } } bits.sort((a, b) => a[3] - b[3]); for (const [f, bx, by] of bits) bit(c, f, bx, by, { s: f === 'cheese' ? 1.02 : 0.84, sy: 0.7, r: 0 });
    } else {
      K.oval(c, 0, -34, 66, 15, '#2f7f96'); K.oval(c, 0, -33, 59, 11.4, '#bfe4ec', null);
      const bits = []; for (const f of fill) { const j = all.indexOf(f); for (let i = 0; i < 5; i++) { const p = spots[(i * 6 + j) % 30], r = Math.hypot(p[0], p[1]); bits.push([f, p[0] * 50, -36 + p[1] * 9 - (1 - r * r) * (6 + fill.length * 5) - (f === last ? fall * (34 + i * 7) : 0), f === 'lettuce' && i < 3 ? p[1] - 1 : p[1]]); } } bits.sort((a, b) => a[3] - b[3]); for (const [f, bx, by] of bits) bit(c, f, bx, by, { s: f === 'lettuce' ? 1.16 : 0.96, r: Math.sin(bx) * 0.4 });
      const bowl = () => { c.moveTo(-66, -34); c.bezierCurveTo(-62, 4, -34, 8, -24, 8); c.lineTo(24, 8); c.bezierCurveTo(34, 8, 62, 4, 66, -34); c.quadraticCurveTo(60, -20, 0, -19); c.quadraticCurveTo(-60, -20, -66, -34); }; K.shape(c, bowl, '#3a9ab0'); K.inside(c, bowl, () => { K.bend(c, [-62, -18], [0, 2], [62, -18], '#ffffff', 4.6); K.bend(c, [-60, -10], [0, 10], [60, -10], '#8fd4e0', 2.6); }); K.shape(c, bowl, null);
    }
  });
  if (glass) K.at(c, 203, y - 28, { s: 0.98 }, () => drink(c, glass));
}

// ---------------------------------------------------------------- drinks
const POUR = { 'orange juice': '#ff9a2a', 'apple juice': '#dcae34', milk: '#ffffff', tea: '#b0642a', lemonade: '#fbf08a', water: '#c4ebff' };
/** A drink, its middle at (0, 0), about 60 tall. Each has its own sign beside the colour: orange slice, apple, plain white, steam and tea bag, lemon and bubbles, ice. */
export function drink(c, id) {
  P.want('b_cafe'); if (P.pic(c, 'cf_d_' + id.split(' ')[0], 0, 0)) return;
  if (id === 'tea') { K.oval(c, 0, 22, 26, 6, '#ffffff'); K.arc(c, 19, 4, 8.6, -1.4, 1.5, INK, 7); K.arc(c, 19, 4, 8.6, -1.4, 1.5, '#ffffff', 3); K.shape(c, () => { c.moveTo(-20, -11); c.lineTo(20, -11); c.bezierCurveTo(20, 14, 12, 21, 0, 21); c.bezierCurveTo(-12, 21, -20, 14, -20, -11); }, '#ffffff'); K.bend(c, [-17, 0], [0, 6], [17, 0], '#6ab4c8', 3); K.oval(c, 0, -11, 20, 5, '#ffffff'); K.oval(c, 0, -10.6, 16, 3.4, POUR.tea, null); K.bend(c, [-9, -10], [-14, -4], [-12, 5], INK, 1.8); K.box(c, -17, 4, 9, 9, 1.5, '#f2c23a', INK, 1.7); for (const k of [-5, 6]) { K.bend(c, [k, -16], [k - 5, -22], [k, -27], 'rgba(160,140,130,.7)', 2.4); } return; }
  const milk = id === 'milk', glass = () => { c.moveTo(-15, -20); c.lineTo(15, -20); c.lineTo(11.6, 26); c.quadraticCurveTo(0, 29, -11.6, 26); };
  if (!milk) { K.line(c, [[3, 4], [10, -33], [18, -35]], INK, 5.6); K.line(c, [[3, 4], [10, -33], [18, -35]], id === 'water' ? '#6ab4e0' : K.C.red, 3); }
  K.shape(c, glass, '#eef8fc'); K.shape(c, () => { c.moveTo(-13.4, milk ? -14 : -10); c.quadraticCurveTo(0, milk ? -11 : -7, 13.4, milk ? -14 : -10); c.lineTo(11, 24.6); c.quadraticCurveTo(0, 27, -11, 24.6); }, POUR[id], null); K.oval(c, 0, milk ? -14 : -10, 13.2, 2.8, milk ? '#f2f4fa' : K.lighter(POUR[id], 0.45), null);
  if (id === 'water') for (const [x, y, r] of [[-5, -5, 0.2], [4, 3, -0.3], [-3, 11, 0.4]]) K.at(c, x, y, { r }, () => K.box(c, -4, -4, 8, 8, 2, 'rgba(255,255,255,.85)', '#7ab8d8', 1.5)); if (id === 'lemonade') for (const [x, y] of [[-6, 4], [2, 12], [-3, 18], [6, 0], [5, 20]]) K.oval(c, x, y, 1.8, 1.8, '#ffffff', null);
  K.shape(c, glass, null); K.line(c, [[-9, -14], [-7, 18]], 'rgba(255,255,255,.75)', 3);
  if (id === 'orange juice' || id === 'lemonade') { const o = id[0] === 'o'; K.oval(c, -13, -20, 10, 10, o ? '#ff8a1a' : '#ffd92e'); K.oval(c, -13, -20, 7.6, 7.6, o ? '#ffc070' : '#fff6a8', null); for (let i = 0; i < 6; i++) K.line(c, [[-13, -20], [-13 + Math.cos(i * TAU / 6) * 7, -20 + Math.sin(i * TAU / 6) * 7]], o ? '#ff8a1a' : '#f0c41e', 1.5); }
  if (id === 'apple juice') { blob(c, [[-24, -21], [-19, -29], [-13, -26], [-7, -29], [-2, -21], [-6, -10], [-13, -12], [-20, -10]], '#d8402e'); K.line(c, [[-13, -26], [-11, -33]], INK, 2.4); K.oval(c, -7, -32, 5, 2.4, GREEN, INK, 1.6, -0.4); shine(c, -18, -21, 2, 3, 0.3); }
  if (milk) { K.oval(c, 0, 8, 8, 8, '#6ab4e0', INK, 1.8); K.heart(c, 0, 8.4, 4.6); }
}

// ---------------------------------------------------------------- the room
let WHOLE = false;
/** (turn 150) The kitchen of the levels stands 7 units higher here. */
function modelledRoom(c) {
  P.want('b_cafe'); WHOLE = P.scene(c, 'cafe_kitchen', 0, -7, 560, 588); if (!WHOLE) return false; P.scene(c, 'cafe_kitchen', 0, -7); if (!P.pic(c, 'cf_awning', 113, 103)) K.awning(c, 4, 92, 218, 27, { a: '#3a9ab0', b: '#fffaf0', n: 9 });
  K.at(c, 113, 404, { sy: 0.7 }, () => P.pic(c, 'cf_menu')); K.stampPortrait(c, 'chef', 45, 404, 21, { back: '#ffe9b8', edge: '#fff3cf' }); K.label(c, 'Chef Leo’s Kitchen', 138, 387, 14, '#fff6d8', { max: 128 });
  for (const [x, name] of [[18, 'lemon'], [118, 'orange']]) { for (let i = 0; i < 4; i++) K.item(c, name, x + 14 + i * 21, 492 + (i % 2) * 3, 27); K.box(c, x + 1, 501, 90, 38, 4, '#7a4a26', null); for (const y of [498, 519]) { K.box(c, x, y, 92, 18, 4, '#c98a4c', null); K.box(c, x, y, 92, 15, 4, '#e6b274', null); } for (const q of [x + 4, x + 80]) K.box(c, q, 495, 8, 44, 3, '#b87a40', null); } return true;
}
function room(c) {
  if (modelledRoom(c)) return;
  // the kitchen wall with small tiles
  c.fillStyle = '#d3ecea'; c.fillRect(0, 0, 560, 560); for (let y = 0; y < 480; y += 24) for (let x = 0; x < 576; x += 48) K.box(c, x - ((y / 24) % 2) * 24 + 1, y + 1, 46, 22, 3, (x + y) % 5 === 1 ? '#c4e5e2' : '#e9f7f4', null);
  // the open window: sky, sea, sand
  c.save(); c.beginPath(); c.rect(0, 84, 224, 260); c.clip(); const s = c.createLinearGradient(0, 84, 0, 250); s.addColorStop(0, '#7fcdf0'); s.addColorStop(1, '#e8f7f4'); c.fillStyle = s; c.fillRect(0, 84, 224, 170); K.sun(c, 184, 142, 17); K.cloud(c, 40, 142, 0.8); K.cloud(c, 160, 190, 0.6);
  c.fillStyle = '#7fb8a8'; c.beginPath(); c.moveTo(128, 236); c.quadraticCurveTo(170, 206, 230, 220); c.lineTo(230, 240); c.lineTo(128, 240); c.fill(); K.poly(c, [[178, 220], [180, 192], [188, 192], [190, 220]], '#ffffff', INK, 2); c.fillStyle = K.C.red; c.fillRect(180.6, 200, 7, 6); c.fillRect(179.6, 212, 9, 6); K.poly(c, [[177, 192], [184, 183], [191, 192]], K.C.red, INK, 1.8);
  const m = c.createLinearGradient(0, 236, 0, 300); m.addColorStop(0, '#3f9fce'); m.addColorStop(1, '#7fd2de'); c.fillStyle = m; c.fillRect(0, 236, 224, 70); c.fillStyle = '#f5dca4'; c.beginPath(); c.moveTo(0, 292); c.quadraticCurveTo(70, 304, 130, 292); c.quadraticCurveTo(180, 284, 224, 296); c.lineTo(224, 344); c.lineTo(0, 344); c.fill(); K.bend(c, [0, 292], [70, 304], [130, 292], '#ffffff', 4); K.bend(c, [130, 292], [180, 284], [224, 296], '#ffffff', 4); K.palm(c, 24, 326, 150); K.item(c, 'umbrella', 196, 300, 50, { col: '#f2a03a' }); c.restore();
  // the frame and the striped roof
  for (const x of [-6, 219]) K.box(c, x, 84, 13, 260, 2, '#c98a4a'); K.awning(c, 4, 92, 218, 27, { a: '#3a9ab0', b: '#fffaf0', n: 9 });
  // the counter: a light top, boards below, the sign
  c.fillStyle = '#b9743c'; c.fillRect(0, 352, 226, 210); for (let i = 0; i < 6; i++) { K.box(c, i * 38 - 2, 352, 38, 214, 0, i % 2 ? '#c5804a' : '#bb7640', '#8a4f26', 1.8); } c.fillStyle = 'rgba(60,24,6,.25)'; c.fillRect(0, 352, 226, 9); K.box(c, -6, 330, 236, 24, 6, '#f2cf9a'); K.line(c, [[4, 335], [220, 335]], '#ffeac4', 3);
  // the work top under the buttons
  K.box(c, 226, 480, 340, 90, 0, '#e6bd86', '#8a4f26', 2.2); K.line(c, [[230, 484], [560, 484]], '#fbe3bb', 3); for (const [x, y, w] of [[250, 552, 70], [350, 547, 40], [430, 553, 90]]) K.line(c, [[x, y], [x + w, y]], '#cfa068', 1.8);
  // the board of the chef (the hint line is written over it)
  K.box(c, 13, 368, 200, 72, 8, '#7a4a24'); K.box(c, 18, 373, 190, 62, 5, '#34564e', '#23403a', 2); K.stampPortrait(c, 'chef', 45, 404, 21, { back: '#ffe9b8', edge: '#fff3cf' }); K.label(c, 'Chef Leo’s Kitchen', 138, 387, 14, '#fff6d8', { max: 128 });
  // fruit crates below
  for (const [x, name, k] of [[18, 'lemon', 4], [118, 'orange', 4]]) { for (let i = 0; i < k; i++) K.item(c, name, x + 14 + i * 21, 492 + (i % 2) * 3, 27); K.box(c, x, 498, 92, 17, 3, '#e2ab68'); K.box(c, x, 518, 92, 17, 3, '#e2ab68'); for (const q of [x + 5, x + 79]) K.box(c, q, 496, 8, 42, 2, '#c98a4a', INK, 2); }
}
/** g.draw of the café. api: { DISHES, DISH_IDS, DRINKS, total, big }. */
export function cafe(g, { DISHES, DISH_IDS, DRINKS, total, big }) {
  const back = K.layer(560, 560, room), plate = slot(240, 190), th = big ? 148 : 72, row = th + 8;
  const right = halfBoard((c) => {
    DISH_IDS.forEach((d, i) => { const x = 236 + i * 79, on = d === g.dish; tab(c, x, on ? 92 : 94, 76, 34, on, '#2f8fa8'); K.label(c, d, x + 38, on ? 110 : 112, 15, on ? '#ffffff' : '#174f62', { max: 70 }); });
    DISHES[g.dish].fill.forEach((f, k) => { const x = 236 + (k % 3) * 108, y = 146 + Math.floor(k / 3) * row; choice(c, x, y, 102, th - 2, g.fill.includes(f)); food(c, f, x + 51, y + (big ? 62 : 27), big ? 84 : 42); K.label(c, f, x + 51, y + (big ? 128 : 58), big ? 17 : 14.5, K.TEXT, { max: 92 }); });
    if (!big) { K.box(c, 236, 305, 62, 15, 6, '#2f8fa8', null); K.label(c, 'Drinks', 267, 313, 13, '#ffffff'); DRINKS.forEach((d, k) => { const x = 236 + (k % 3) * 108, y = 322 + Math.floor(k / 3) * 62; choice(c, x, y, 102, 52, g.drink === d); K.at(c, x + 21, y + 28, { s: 0.68 }, () => drink(c, d)); K.para(c, d, x + 37, y + 3, 63, 48, { max: 14, min: 13 }); }); }
  });
  const hint = () => (g.dish === 'pizza' || g.dish === 'salad' ? 'Tap the foods to add them' : 'Tap foods: they pile up!');
  return (c, t) => {
    const F = g.folk, v = F.view(), open = g.n < total, glad = v.ok === 1, sad = v.ok !== null && v.ok < 1; back.draw(c);
    // glints on the sea, a boat that sails past, the customer behind the counter
    for (let i = 0; i < 5; i++) { const x = (i * 53 + t * 5) % 250 - 12, y = 246 + (i * 17) % 36; if (x > 10 && x < 206) K.bend(c, [x, y], [x + 6, y - 3 - Math.sin(t * 2 + i)], [x + 12, y], 'rgba(255,255,255,.75)', 2); } const bx = 70 + Math.sin(t * 0.12) * 40; K.stamp(c, 'boat', bx, 232 + Math.sin(t * 1.6) * 1.2, 34, { r: Math.sin(t * 1.3) * 0.04 });
    c.save(); c.beginPath(); c.rect(7, 119, 212, 214); c.clip(); K.person(c, v.who, 115 + v.dx + (sad ? K.shake(v.k / 0.5, 5) : 0), 368, 212, { t, walk: v.walk * 0.6, shade: false, mood: glad ? 'glad' : sad ? (v.ok < 0 ? 'sad' : 'sorry') : g.dropT > 0 ? 'oh' : 'happy', arm: glad ? 'up' : sad ? 'think' : 'down', hop: glad && !v.walk ? Math.abs(Math.sin(v.k * 7)) * 0.16 : 0 }); c.restore();
    if (!WHOLE) for (const x of [-6, 219]) K.box(c, x, 119, 13, 212, 2, '#c98a4a'); const made = v.show || g, all = DISHES[made.dish].fill;
    if (!v.show && g.dropT > 0) dishOf(c, 96, 342, made, all, g.dropF, g.dropT / 0.26); else plate(c, `${made.dish}|${made.fill.join()}|${made.drink}`, 0, 180, (d) => K.at(d, 0, -180, {}, () => dishOf(d, 96, 342, made, all, null, 0)));
    right(c, `${g.dish}|${g.fill.join()}|${g.drink}`); K.para(c, hint(), 74, 394, 128, 38, { max: 14, min: 13, col: '#dff2e6' });
    // the line of customers: those who were served carry a tick or a cross
    const line = F.line(), y = big ? 467 : 459, r = big ? 13 : 14; for (let i = 0; i < total; i++) { const x = 312 + i * 40, q = F.log[i]; if (q !== undefined) { K.stampPortrait(c, F.past[i], x, y, r, { back: q > 0 ? '#c8ecb8' : '#f6d8c8', mood: q > 0 ? 'glad' : 'calm' }); (q > 0 ? K.tick : K.cross)(c, x + 11, y + 8, 7); } else if (i === g.n) { K.oval(c, x, y, r + 3.4, r + 3.4, '#ffe48a', '#a8521a', 2.2); K.stampPortrait(c, F.now, x, y, r, { back: '#ffffff' }); } else if (line[i - g.n - 1]) K.stampPortrait(c, line[i - g.n - 1], x, y, r, { back: '#d8eef4' }); }
    orderCard(c, open ? `Customer ${g.n + 1}:` : 'All done!', open ? g.orderText() : 'Thank you! The café is closed for today.', TONE, (d, x, q, n) => K.stampPortrait(d, open ? F.now : 'chef', x, q, n, { t, mood: open ? 'happy' : 'glad', edge: '#22708a' }));
    buttons(c, 'SERVE', 'orange', F.down, !open); if (g.msgT > 0) reply(c, g.msg, g.msgOk, 115, 452, g.msgT, v.show ? null : (d, x, q, n) => K.stampPortrait(d, F.last.who, x, q, n, { back: '#d8eef4' })); F.fx.draw(c);
  };
}
