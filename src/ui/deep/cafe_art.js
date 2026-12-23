// (22/12, turn 142) The pictures of the deeper Seaside Café (ui/deep/cafe.js): the window to the sea with one or two guests, their plates, the menu of the
// house, the shelf, the grill, the plate check (levels 1 to 3, and 5; the family table and the party are in cafe_art2.js). 560 × 560. Everything that stands still is a kept layer; a frame draws two people, two plates and the grill.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { food } from '../art/cafe_room.js';
import { goOn, spring, stepOf } from '../art/shroom.js';
import { choice, tab, slot, pic } from '../art/shops.js';
import { sayCard, hearAt, levelEnd, levelMask, richText } from '../levels.js';
import { gullNews } from './cafe_art2.js';
import { DISHES, SHELF, HOT, GRILL, COOKED, PLATES, cookedAt, helpMarks } from '../../core/deep/cafe.js';

/** A picture of the atlas b_cafe (its names start with cf_), and whether the atlas is there. */
export const cf = (c, name, ...a) => P.pic(c, 'cf_' + name, ...a), got = () => P.has('cf_plate');
/** A soft round spot (shadow, steam, light) with no edge: col is 'r,g,b'. */
const SPOTS = {}, spotOf = (col) => SPOTS[col] || (SPOTS[col] = K.layer(32, 32, (d) => { const q = d.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, `rgba(${col},1)`); q.addColorStop(0.45, `rgba(${col},.62)`); q.addColorStop(1, `rgba(${col},0)`); d.fillStyle = q; d.fillRect(0, 0, 32, 32); }, 2));
export function soft(c, col, x, y, rx, ry, a = 1) { if (a <= 0) return; K.at(c, x, y, { sx: rx / 16, sy: ry / 16, a }, () => spotOf(col).draw(c, -16, -16)); }
/** The shadow under a plate or a cake. */
export const under = (c, x, y, rx, ry, a = 0.5) => soft(c, '58,28,10', x, y, rx, ry, a);
/** Steam (or black smoke) over a food on the grill, drawn from the time alone. */
export function steam(c, x, y, t, dark) { for (let i = 0; i < 3; i++) { const k = (t * (dark ? 0.8 : 0.45) + i / 3) % 1; soft(c, dark ? '58,54,58' : '255,255,255', x + (i - 1) * 9 + Math.sin(t * 2 + i * 2.1) * 4, y - k * 24, 8 + k * 7, 7 + k * 6, Math.sin(Math.PI * k) * (dark ? 0.85 : 0.6)); } }
/** The small fire under a food (or the last red glow, when the place is empty). */
export function flames(c, x, y, n, step, t, on) { for (let k = 0; k < n; k++) { const u = x + k * step; if (!on) { soft(c, '255,110,50', u, y, 6, 3.4, 0.45 + Math.sin(t * 2 + k * 1.7) * 0.15); continue; } const s = 0.5 + Math.abs(Math.sin(t * 5 + k * 1.7)) * 0.22; if (!cf(c, 'flame', u, y - 11 * s + 3, s)) K.oval(c, u, y - 3, 3.2, 5, '#ff9a3a', null); } }
const { C, INK, TEXT, TAU } = K, GREEN = '#4fae4a', SEA = '#2f8fa8', DEEP = '#174f62', PIC = { mushrooms: 'mushroom', peppers: 'pepper' };
/** Every place a finger can press. Level 1 has big foods; from level 2 the lower part is the grill. */
export function atOf(level) {
  const one = level < 2, h = one ? 152 : 92, y0 = 168, gap = one ? 4 : 3, X = 232;
  return {
    guest: (i) => (one ? { x: 0, y: 116, w: 226, h: 240 } : { x: i * 113, y: 116, w: 113, h: 240 }), tab: (i) => ({ x: X + i * 81, y: 118, w: 79, h: 45 }), food: (i) => ({ x: X + (i % 3) * 108, y: y0 + Math.floor(i / 3) * (h + gap), w: 106, h }), dish: (i) => ({ x: X + (i % 2) * 162, y: y0 + Math.floor(i / 2) * (h + gap), w: 160, h }),
    raw: (i) => ({ x: X + i * 108, y: 360, w: 106, h: 46 }), fire: (i) => ({ x: X + 4 + i * 159, y: 410, w: 155, h: 68 }), bin: { x: X, y: 487, w: 102, h: 62 }, serve: { x: 340, y: 487, w: 214, h: 62 },
  };
}

// ---------------------------------------------------------------- foods on a plate (from art/cafe_room.js, whose painters are not exported)
const blob = (c, pts, fill, edge = INK, lw = 2.4) => K.shape(c, () => { const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pts[n - 1], pts[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); c.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } }, fill, edge, lw);
const shine = (c, x, y, rx, ry, r = 0, a = 0.6) => K.oval(c, x, y, rx, ry, `rgba(255,255,255,${a})`, null, 1, r);
const slice = (c, x, y, r, skin, flesh, mid) => { K.oval(c, x, y, r, r, skin); K.oval(c, x, y, r * 0.82, r * 0.82, flesh, null); mid && mid(x, y, r); };
const tomatoMid = (c) => (x, y, r) => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.5; K.oval(c, x + Math.cos(a) * r * 0.46, y + Math.sin(a) * r * 0.46, r * 0.24, r * 0.17, '#ffb27a', null, 1, a); K.oval(c, x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.07, r * 0.05, '#fff0b8', null, 1, a); } };
const cucumberMid = (c) => (x, y, r) => { K.oval(c, x, y, r * 0.5, r * 0.5, '#e9f7cc', null); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; K.oval(c, x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36, r * 0.12, r * 0.07, '#a8cc7c', null, 1, a); } };
const mushroomCut = (c) => { K.shape(c, () => { c.moveTo(-6, 2); c.lineTo(-7, 18); c.quadraticCurveTo(0, 22, 7, 18); c.lineTo(6, 2); c.quadraticCurveTo(20, 6, 21, -2); c.bezierCurveTo(18, -24, -18, -24, -21, -2); c.quadraticCurveTo(-20, 6, -6, 2); }, '#fff4dc', INK, 3); K.arc(c, 0, -1, 16, Math.PI * 1.12, Math.PI * 1.88, '#c98e5c', 5); };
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
const TALL = { chicken: 15, fish: 13, cheese: 7, tomato: 10, lettuce: 9, ham: 9, egg: 10, cucumber: 9, beef: 18, onion: 9 };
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
const spots = Array.from({ length: 30 }, (_, i) => { const r = Math.sqrt((i + 0.6) / 30), a = i * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r]; });
/** What the grill does to a food: its colour, the lines of the grill, a light side. */
const COL = { beef: { raw: ['#e27a80', '#c8545e', '#f4aab0'], right: ['#a2592f', '#6e3418', '#c98252'], well: ['#643018', '#34160a', '#8a4c2c'], burnt: ['#2f2622', '#14100e', '#4c423c'] }, chicken: { raw: ['#f8cdbb', '#e8a48e', '#fde6da'], right: ['#e6ac54', '#a8691e', '#fad692'], well: ['#96561f', '#5a2c0c', '#bf8040'], burnt: ['#2f2622', '#14100e', '#4c423c'] }, fish: { raw: ['#cfe0ea', '#8fb0c4', '#eef6fa'], right: ['#efcb82', '#b07c34', '#fdeabc'], well: ['#a3672c', '#643812', '#cc9250'], burnt: ['#2f2622', '#14100e', '#4c423c'] } };
/** Beef, chicken or fish as it lies on the grill: about 58 wide, the middle at (0, 0). */
function meat(c, what, done) {
  if (cf(c, `m_${what}_${done}`)) return;
  const [m, d, l] = COL[what][done], bars = done !== 'raw';
  if (what === 'beef') { K.oval(c, 0, 4, 27, 15, d); K.oval(c, 0, 0, 27, 15, m); if (bars) for (const x of [-15, -4, 7]) K.line(c, [[x - 2, 9 - Math.abs(x + 4) * 0.2], [x + 9, -9 + Math.abs(x + 4) * 0.2]], d, 3.2); K.oval(c, -12, -7, 6, 2, l, null, 1, -0.3); }
  else if (what === 'chicken') { K.limb(c, [[14, 6], [27, 13]], 5, '#fff6e2'); for (const [x, y] of [[29, 11], [27, 17]]) K.oval(c, x, y, 4.2, 4.2, '#fff6e2', INK, 2); K.shape(c, () => { c.moveTo(18, 9); c.bezierCurveTo(4, 22, -24, 18, -26, -2); c.bezierCurveTo(-26, -20, -4, -22, 6, -10); c.quadraticCurveTo(12, -2, 18, 2); }, m); if (bars) for (const x of [-16, -6, 4]) K.line(c, [[x - 4, 9], [x + 3, -8]], d, 3); K.oval(c, -14, -9, 6, 2.6, l, null, 1, -0.5); }
  else { K.poly(c, [[14, 0], [29, -13], [26, 0], [29, 13]], d); K.shape(c, () => { c.moveTo(18, 0); c.bezierCurveTo(6, -19, -18, -17, -28, 1); c.bezierCurveTo(-18, 17, 6, 17, 18, 0); }, m); K.bend(c, [-15, -10], [-10, 0], [-15, 11], d, 2.2); if (bars) for (const x of [-5, 4]) K.line(c, [[x - 3, 9], [x + 3, -9]], d, 3); else for (const [x, y] of [[-4, -4], [3, 2], [-3, 6]]) K.arc(c, x, y, 3.6, -1.4, 1.4, d, 1.7); K.oval(c, -20, -2, 2.6, 2.6, '#ffffff', INK, 1.6); K.oval(c, -7, -9, 6, 2, l, null, 1, 0.1); }
}
export const meatPic = (c, what, done, x, y, s = 1, zoom = 1.4) => K.at(c, x, y, { s }, () => pic(`meat|${what}|${done}`, 76, 56, (d) => K.at(d, 38, 28, {}, () => meat(d, what, done)), zoom).draw(c, -38, -28));
/** The same food as a layer in bread. */
function hotLayer(c, { what, done }, y, w) { const [m, d, l] = COL[what][done], h = TALL[what]; K.box(c, -w / 2 + 1, y - h, w - 2, h, what === 'beef' ? 9 : 6, m, INK, 2.2); K.line(c, [[-w / 2 + 10, y - h + 4], [w / 2 - 10, y - h + 4]], l, 2.8); for (let i = 0; i < 6; i++) K.line(c, [[-w / 2 + 14 + i * (w - 26) / 5, y - h + 7], [-w / 2 + 10 + i * (w - 26) / 5, y - 3]], d, 2.6); }
const hotBit = (c, { what, done }, x, y, r) => K.at(c, x, y, { r }, () => { const [m, d, l] = COL[what][done]; K.box(c, -11, -5.4, 22, 11, 4.4, m, INK, 2); for (const q of [-5, 1, 7]) K.line(c, [[q - 1.4, 3], [q + 1.4, -3]], d, 2); K.line(c, [[-7, -2.8], [-3, -2.8]], l, 1.8); });
/** (23/12, turn 150) The same plate from the pictures of tools/boards/b_food.py: every layer of bread is a picture that stands on the line `top`. */
function modelled(c, x, y, { dish, fill, hot }, { last, k, beef, s }) {
  const fall = K.ease(K.clamp(k)), put = (name, px, py, o = {}) => K.at(c, px, py, o, () => cf(c, name)); K.at(c, x, y, { s }, () => {
    under(c, 4, 9, 102, 19, 0.5); if (dish !== 'pizza') put('plate', 0, -3);
    if (!dish) { if (hot) K.at(c, 0, -14 - fall * 40, { s: 1.35 }, () => meat(c, hot.what, hot.done)); return; }
    const pile = [...fill.map((f) => ({ f })), ...(hot ? [{ hot }] : [])], isLast = (p) => (p.hot ? p.hot.what === last : p.f === last);
    if (dish === 'sandwich' || dish === 'burger') {
      const bun = dish === 'burger', sx = bun ? 1 : 1.12; let top = 2; put(bun ? 'bun_under' : 'bread_under', 0, top); top -= bun ? 14 : 13; if (bun && beef) { put('l_beef_right', 0, top); top -= TALL.beef - 1; }
      pile.sort((a, b) => !!b.hot - !!a.hot); for (const p of pile) { put(p.hot ? `l_${p.hot.what}_${p.hot.done}` : `l_${p.f}`, 0, top - (isLast(p) ? fall * 46 : 0), { sx }); top -= TALL[p.hot ? p.hot.what : p.f] - 1; } put(bun ? 'bun_over' : 'bread_over', 0, top - fall * 56); return;
    }
    const all = SHELF[dish], bits = [], pizza = dish === 'pizza'; put(pizza ? 'pizza' : 'bowl', 0, pizza ? -20 : -32);
    for (const p of pile) { const j = p.hot ? 5.5 : all.indexOf(p.f), drop = (i) => (isLast(p) ? fall * (34 + i * 7) : 0); for (let i = 0; i < 5; i++) { const q = spots[Math.floor(i * 6 + j) % 30], r = Math.hypot(q[0], q[1]), low = p.hot ? 1.2 : p.f === 'cheese' ? -99 : p.f === 'lettuce' && i < 3 ? q[1] - 1 : q[1]; bits.push(pizza ? [p, q[0] * 58, -26 + q[1] * 20 - drop(i), low, i] : [p, q[0] * 48, -37 + q[1] * 9 - (1 - r * r) * (6 + pile.length * 5) - drop(i), low, i]); } }
    bits.sort((a, b) => a[3] - b[3]); for (const [p, bx, by,, i] of bits) if (p.hot) put(`h_${p.hot.what}_${p.hot.done}`, bx, by, { r: Math.sin(bx) * 0.5 }); else { const f = PIC[p.f] || p.f; put(`b_${f}`, bx, by, pizza ? { s: f === 'cheese' ? 1.05 : 0.94, flip: i % 2 > 0 } : { s: f === 'lettuce' ? 1.2 : 1, r: Math.sin(bx) * 0.4 }); }
    if (!pizza) put('bowl_front', 0, -32);
  });
}
/** A plate with what is on it; (x, y) its middle on the counter. o: { dish, fill, hot }, beef: a burger that has its beef already (level 1), k: 1 → 0
 *  while the newest food (last) still falls. */
export function dishOf(c, x, y, { dish, fill = [], hot = null }, { last = null, k = 0, beef = false, s = 1 } = {}) {
  P.want('b_cafe'); if (got()) { modelled(c, x, y, { dish, fill, hot }, { last, k, beef, s }); return; }
  const fall = K.ease(K.clamp(k)); K.at(c, x, y, { s }, () => {
    K.shadow(c, 2, 8, 90, 13, 0.24); K.oval(c, 0, 1, 86, 15, '#c6d6e0'); K.oval(c, 0, -2, 86, 15, '#ffffff'); K.oval(c, 0, -2, 62, 9.4, '#eaf2f6', '#c2d2dc', 1.6);
    if (!dish) { if (hot) K.at(c, 0, -14 - fall * 40, { s: 1.35 }, () => meat(c, hot.what, hot.done)); return; }
    const pile = [...fill.map((f) => ({ f })), ...(hot ? [{ hot }] : [])], isLast = (p) => (p.hot ? p.hot.what === last : p.f === last);
    if (dish === 'sandwich' || dish === 'burger') {
      const bun = dish === 'burger', w = bun ? 108 : 122; let top = -3 - breadUnder(c, -3, w, bun); if (bun && beef) { hotLayer(c, { what: 'beef', done: 'right' }, top, w - 6); top -= TALL.beef - 1; }
      pile.sort((a, b) => !!b.hot - !!a.hot); pile.forEach((p) => { const own = isLast(p), q = top - (own ? fall * 46 : 0); if (p.hot) hotLayer(c, p.hot, q, w - 6); else layerOf(c, p.f, q, w - 6); top -= TALL[p.hot ? p.hot.what : p.f] - 1; }); breadOver(c, top - fall * 56, w, bun); return;
    }
    const all = SHELF[dish], bits = [], pizza = dish === 'pizza';
    if (pizza) { K.oval(c, 0, -11, 80, 29, '#b8742c'); K.oval(c, 0, -16, 80, 29, '#e9ab52'); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.3; K.oval(c, Math.cos(a) * 73, -16 + Math.sin(a) * 25.4, 5.6, 2.6, '#f7cd84', null, 1, a * 0.4); } K.oval(c, 0, -17, 66, 22.6, '#c8382a', '#9c2a1c', 1.8); K.oval(c, -5, -19, 54, 17, '#de4c34', null); }
    else { K.oval(c, 0, -37, 66, 15, '#2f7f96'); K.oval(c, 0, -36, 59, 11.4, '#bfe4ec', null); }
    for (const p of pile) { const j = p.hot ? 5.5 : all.indexOf(p.f), drop = (i) => (isLast(p) ? fall * (34 + i * 7) : 0); for (let i = 0; i < 5; i++) { const q = spots[Math.floor(i * 6 + j) % 30], r = Math.hypot(q[0], q[1]), low = p.hot ? 1.2 : p.f === 'cheese' ? -99 : p.f === 'lettuce' && i < 3 ? q[1] - 1 : q[1]; bits.push(pizza ? [p, q[0] * 57, -18 + q[1] * 18.6 - drop(i), low] : [p, q[0] * 50, -39 + q[1] * 9 - (1 - r * r) * (6 + pile.length * 5) - drop(i), low]); } }
    bits.sort((a, b) => a[3] - b[3]); for (const [p, bx, by] of bits) if (p.hot) hotBit(c, p.hot, bx, by, Math.sin(bx) * 0.5); else if (pizza) bit(c, PIC[p.f] || p.f, bx, by, { s: p.f === 'cheese' ? 1.02 : 0.84, sy: 0.7, r: 0 }); else bit(c, p.f, bx, by, { s: p.f === 'lettuce' ? 1.16 : 0.96, r: Math.sin(bx) * 0.4 });
    if (!pizza) { const bowl = () => { c.moveTo(-66, -37); c.bezierCurveTo(-62, 1, -34, 5, -24, 5); c.lineTo(24, 5); c.bezierCurveTo(34, 5, 62, 1, 66, -37); c.quadraticCurveTo(60, -23, 0, -22); c.quadraticCurveTo(-60, -23, -66, -37); }; K.shape(c, bowl, '#3a9ab0'); K.inside(c, bowl, () => { K.bend(c, [-62, -21], [0, -1], [62, -21], '#ffffff', 4.6); K.bend(c, [-60, -13], [0, 7], [60, -13], '#8fd4e0', 2.6); }); K.shape(c, bowl, null); }
  });
}
export const foodPic = (c, f, x, y, size) => food(c, PIC[f] || f, x, y, size);
export const hotIn = (h) => (h ? h.what + h.done : '');

// ---------------------------------------------------------------- the room
/** The sea, the beach and the roof of the window; (0, y) its top. Also the picture of the level map. */
export function view(c, x, y, w, h) {
  const m = y + h * 0.58; const s = c.createLinearGradient(0, y, 0, m); s.addColorStop(0, '#7fcdf0'); s.addColorStop(1, '#e8f7f4'); c.fillStyle = s; c.fillRect(x, y, w, h); K.sun(c, x + w * 0.82, y + h * 0.26, 17); K.cloud(c, x + w * 0.2, y + h * 0.26, 0.8); K.cloud(c, x + w * 0.62, y + h * 0.42, 0.6);
  c.fillStyle = '#7fb8a8'; c.beginPath(); c.moveTo(x + w * 0.56, m); c.quadraticCurveTo(x + w * 0.75, m - 34, x + w + 6, m - 18); c.lineTo(x + w + 6, m + 4); c.lineTo(x + w * 0.56, m + 4); c.fill(); const u = x + w * 0.8; K.poly(c, [[u - 6, m - 16], [u - 4, m - 44], [u + 4, m - 44], [u + 6, m - 16]], '#ffffff', INK, 2); c.fillStyle = C.red; c.fillRect(u - 3.4, m - 36, 7, 6); c.fillRect(u - 4.4, m - 24, 9, 6); K.poly(c, [[u - 7, m - 44], [u, m - 53], [u + 7, m - 44]], C.red, INK, 1.8);
  const q = c.createLinearGradient(0, m, 0, m + h * 0.27); q.addColorStop(0, '#3f9fce'); q.addColorStop(1, '#7fd2de'); c.fillStyle = q; c.fillRect(x, m, w, h * 0.27); const b = m + h * 0.22; c.fillStyle = '#f5dca4'; c.beginPath(); c.moveTo(x, b); c.quadraticCurveTo(x + w * 0.3, b + 12, x + w * 0.58, b); c.quadraticCurveTo(x + w * 0.8, b - 8, x + w, b + 4); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill(); K.bend(c, [x, b], [x + w * 0.3, b + 12], [x + w * 0.58, b], '#ffffff', 4); K.bend(c, [x + w * 0.58, b], [x + w * 0.8, b - 8], [x + w, b + 4], '#ffffff', 4);
}
let DONE = false;
/** Says whether the last room was a whole picture: its posts and its counter need no second painting. */
export const pictured = () => DONE;
export const setPictured = (v) => { DONE = v; return v; };
function room(c, one, level = 1) {
  P.want('b_cafe'); if (setPictured(P.scene(c, level === 3 || level === 5 ? 'cafe_kitchen_gold' : 'cafe_kitchen'))) { cf(c, 'awning', 113, 130) || K.awning(c, 4, 120, 218, 24, { a: '#3a9ab0', b: '#fffaf0', n: 9 }); return; }
  c.fillStyle = '#d3ecea'; c.fillRect(0, 0, 560, 560); for (let y = 0; y < 480; y += 24) for (let x = 0; x < 576; x += 48) K.box(c, x - ((y / 24) % 2) * 24 + 1, y + 1, 46, 22, 3, (x + y) % 5 === 1 ? '#c4e5e2' : '#e9f7f4', null);
  c.save(); c.beginPath(); c.rect(0, 112, 224, 240); c.clip(); view(c, 0, 112, 224, 240); K.palm(c, 20, 342, 140); K.item(c, 'umbrella', 200, 318, 46, { col: '#f2a03a' }); c.restore();
  for (const x of [-6, 219]) K.box(c, x, 112, 13, 240, 2, '#c98a4a'); K.awning(c, 4, 120, 218, 24, { a: '#3a9ab0', b: '#fffaf0', n: 9 });
  c.fillStyle = '#b9743c'; c.fillRect(0, 352, 226, 210); for (let i = 0; i < 6; i++) K.box(c, i * 38 - 2, 352, 38, 214, 0, i % 2 ? '#c5804a' : '#bb7640', '#8a4f26', 1.8); c.fillStyle = 'rgba(60,24,6,.25)'; c.fillRect(0, 358, 226, 9); K.box(c, -6, 336, 236, 24, 6, '#f2cf9a'); K.line(c, [[4, 341], [220, 341]], '#ffeac4', 3);
  K.box(c, 226, 480, 340, 90, 0, '#e6bd86', '#8a4f26', 2.2); K.line(c, [[230, 484], [560, 484]], '#fbe3bb', 3); for (const [x, y, w] of [[250, 554, 70], [350, 553, 40], [440, 555, 90]]) K.line(c, [[x, y], [x + w, y]], '#cfa068', 1.8);
  if (one) return; K.box(c, 228, 356, 330, 126, 10, '#8c8f98', INK, 2.6); K.box(c, 233, 361, 320, 116, 7, '#a9adb6', '#7a7d88', 2);
}
/** The menu of the house on its black board: the house dish that belongs to the chosen one. */
export function board(c, g, dish) {
  if (!cf(c, 'menu', 113, 423)) { K.box(c, 10, 367, 206, 112, 9, '#7a4a24'); K.box(c, 16, 373, 194, 100, 6, '#34564e', '#23403a', 2); }
  if (g.level === 5) { if (g.gone) { foodPic(c, g.gone, 46, 420, 44); K.cross(c, 62, 434, 11); } else K.stampPortrait(c, 'chef', 46, 424, 24, { back: '#ffe9b8', edge: '#fff3cf' }); K.para(c, g.gone ? 'All gone! Tap the feather to ask me.' : 'Press R or tap the guest to read again.', 80, 380, 124, 86, { max: 18, min: 15, col: '#fff6d8', align: 'left' }); return; }
  if (!dish) { K.stampPortrait(c, 'chef', 46, 424, 24, { back: '#ffe9b8', edge: '#fff3cf' }); K.para(c, 'Choose a dish: its house menu is here.', 76, 380, 128, 86, { max: 17, min: 15, col: '#fff6d8', align: 'left' }); return; }
  K.label(c, `House ${dish}`, 113, 387, 18, '#ffe48a'); K.line(c, [[34, 399], [192, 399]], 'rgba(255,246,216,.45)', 1.8); g.menu[dish].forEach((f, i) => { foodPic(c, f, 48, 413 + i * 22, 24); K.label(c, f, 70, 414 + i * 22, 17, '#fff6d8', { align: 'left' }); });
}

// ---------------------------------------------------------------- the right side
/** The tabs and the shelf (or the four dishes, while none is chosen). */
export function shelf(c, g, p) {
  const { AT } = g, one = g.level < 2, small = AT.food(0).h < 90; DISHES.forEach((d, i) => { const b = AT.tab(i), on = d === p.dish; tab(c, b.x, on ? b.y : b.y + 3, b.w, b.h - (on ? 2 : 5), on, SEA); K.label(c, d, b.x + b.w / 2, b.y + 23, 15.5, on ? '#ffffff' : DEEP, { max: 73 }); });
  if (!p.dish) { DISHES.forEach((d, i) => { const b = AT.dish(i); choice(c, b.x, b.y, b.w, b.h - 4, false); dishOf(c, b.x + b.w / 2 + 6, b.y + (one ? 106 : small ? 46 : 52), { dish: d, fill: { sandwich: ['ham', 'cheese'], burger: ['tomato', 'cheese'], pizza: ['cheese', 'olives'], salad: ['lettuce', 'tomato'] }[d] }, { s: one ? 0.76 : 0.46, beef: one }); K.label(c, d, b.x + b.w / 2, b.y + b.h - 17, one ? 20 : 17); K.keycap(c, String(i + 1), b.x + 16, b.y + 15, 10); }); return; }
  SHELF[p.dish].forEach((f, i) => { const b = AT.food(i); if (f === g.gone) { K.box(c, b.x, b.y, b.w, b.h - 4, 12, '#e4dccb', '#a89a80', 2); K.at(c, b.x + 53, b.y + 36, { r: 0.5 }, () => { K.oval(c, 0, 0, 9, 24, '#ffffff', INK, 2.2); K.line(c, [[0, -20], [0, 30]], '#8c98a4', 2.4); }); K.label(c, `no ${f}`, b.x + 53, b.y + b.h - 16, 16, '#8a7a5c', { max: 98 }); K.keycap(c, String(i + 1), b.x + 14, b.y + 14, 8.5); return; } choice(c, b.x, b.y, b.w, b.h - 4, p.fill.includes(f)); foodPic(c, f, b.x + 53, b.y + (one ? 66 : small ? 33 : 38), one ? 84 : small ? 46 : 52); K.label(c, f, b.x + 53, b.y + b.h - (one ? 21 : 16), one ? 18 : 16, TEXT, { max: 98 }); K.keycap(c, String(i + 1), b.x + 14, b.y + 14, 8.5); });
}
/** The raw food over the grill and the two iron places. */
export function stove(c, g) { const made = cf(c, 'stove', 393, 419); HOT.forEach((h, i) => { const b = g.AT.raw(i); K.box(c, b.x + 2, b.y + 4, b.w - 4, b.h - 3, 10, 'rgba(40,40,50,.35)', null); K.box(c, b.x + 2, b.y + 1, b.w - 4, b.h - 4, 10, '#fffdf6', '#6a4c3c', 2); meatPic(c, h, 'raw', b.x + 24, b.y + 26, 0.55); K.label(c, h, b.x + 73, b.y + 22, 15.5, TEXT, { max: 58 }); K.keycap(c, String(i + 7), b.x + 11, b.y + 10, 7.5); }); if (!made) [0, 1].forEach((i) => { const b = g.AT.fire(i); K.box(c, b.x, b.y, b.w, b.h, 9, '#3f4048', INK, 2.4); for (let k = 0; k < 7; k++) K.line(c, [[b.x + 10 + k * 10, b.y + 7], [b.x + 10 + k * 10, b.y + b.h - 7]], '#6e707c', 3); }); }
export const ZONES = [['raw', '#ec9aa0', 0, GRILL.right], ['right', '#7cc65a', GRILL.right, GRILL.well], ['well', '#a3602c', GRILL.well, GRILL.burnt]], SAYS = { raw: '#ffd2d4', right: '#c8f2ac', well: '#ffd29a', burnt: '#ff9a80' };
/** One place of the grill with its food: how it is now, in words, and the bar that shows how it goes on. */
export function fire(c, g, i, t) {
  const b = g.AT.fire(i), x = g.grill[i], bx = b.x + 80, bw = b.w - 88; flames(c, b.x + 13, b.y + b.h - 6, 6, 11, t + i, !!x);
  if (!x) { K.label(c, 'empty', b.x + 114, b.y + 34, 16, '#c8cad6'); return; }
  const how = cookedAt(x.s), smoke = x.s > GRILL.smoke, sink = spring(x.age, 0.3); meatPic(c, x.what, how, b.x + 40 + (smoke ? Math.sin(t * 40) * 0.8 : 0), b.y + 30 - (1 - K.clamp(x.age / 0.2)) * 26, 1.12 + sink * 0.3);
  steam(c, b.x + 40, b.y + 16, t + i * 0.4, how === 'burnt' || smoke);
  K.label(c, COOKED[how], b.x + 111, b.y + 21, 16.5, SAYS[how], { max: 86 }); K.keycap(c, 'ZX'[i], b.x + 13, b.y + 13, 8.5, how === 'raw'); K.box(c, bx, b.y + 40, bw, 13, 5, '#1c1410', INK, 2); const px = (s) => bx + 1.5 + K.clamp(s / GRILL.burnt) * (bw - 3); for (const [, col, u, v] of ZONES) { c.fillStyle = col; c.fillRect(px(u), b.y + 42, px(v) - px(u) - 1, 9); }
  const q = px(x.s); K.poly(c, [[q - 6, b.y + 61], [q + 6, b.y + 61], [q, b.y + 48]], smoke && Math.sin(t * 14) > 0 ? '#ff5a3a' : '#ffffff', INK, 2);
}
/** Plate check: what the guest says and every food with a tick, a cross or a question mark. */
export function report(c, g, u, t) {
  const s = g.shown, q = g.seats[s.seat].q, made = s.made, right = (f) => q.fill.includes(f), wrongDish = made.dish !== q.dish, rows = [], X = 234, Y = 166, W = 320, H = 314;
  rows.push([q.dish, null, wrongDish ? 'no' : 'yes', 'dish', wrongDish ? made.dish : q.dish]); if (!wrongDish) { if (made.hot || q.hot) { const m = made.hot || q.hot, ok = made.hot && q.hot && m.what === q.hot.what && m.done === q.hot.done; rows.push([m.what, m, ok ? 'yes' : made.hot ? 'no' : 'gone']); } for (const f of [...made.fill, ...q.fill.filter((x) => !made.fill.includes(x))]) rows.push([f, f, right(f) ? (made.fill.includes(f) ? 'yes' : 'gone') : 'no']); }
  K.at(c, X + W / 2, Y + H / 2, { s: Math.max(0.05, K.pop(K.clamp(u / 0.22))) }, () => K.at(c, -X - W / 2, -Y - H / 2, {}, () => {
    K.card(c, X, Y, W, 92, { tone: s.ok ? 'good' : 'paper', r: 14 }); if (g.level < 2) { K.poly(c, [[X + 3, Y + 34], [X - 15, Y + 46], [X + 3, Y + 58]], s.ok ? '#e6f8de' : K.PAPER, s.ok ? '#2a8a3e' : '#6a4420', 2.6); c.fillStyle = s.ok ? '#e6f8de' : K.PAPER; c.fillRect(X + 2, Y + 33, 6, 26); } else K.stampPortrait(c, g.seats[s.seat].who, X + 36, Y + 45, 25, { mood: s.ok ? 'glad' : 'sad' }); K.para(c, s.line, X + (g.level < 2 ? 16 : 68), Y + 6, W - (g.level < 2 ? 32 : 80), 80, { max: 24, min: 17, col: s.ok ? '#145a28' : TEXT });
    K.card(c, X, Y + 104, W, H - 106, { tone: 'sun', r: 14 }); K.label(c, 'Plate check', X + 16, Y + 122, 17, '#8a5a24', { align: 'left' }); if (s.gain) K.at(c, X + W - 46, Y + 122, { s: K.pop(K.clamp((u - 0.5) / 0.3)) + 0.01 }, () => K.label(c, `+${s.gain}`, 0, 0, 22, '#1f7a34'));
    const two = rows.length > 3, step = rows.length > 6 ? 34 : 41; rows.forEach(([name, what, how, kind, had], i) => { const k = K.pop(K.clamp((u - 0.12 - i * 0.07) / 0.2)); if (k <= 0) return; const col = two ? i % 2 : 0, x = X + 14 + col * 152, y = Y + 154 + Math.floor(two ? i / 2 : i) * step; K.at(c, x + 16, y, { s: Math.max(0.02, k) }, () => { if (kind) dishOf(c, 0, 10, { dish: had, fill: [] }, { s: 0.22, beef: g.level < 2 }); else if (what && what.what) meatPic(c, what.what, what.done, 0, 0, 0.6); else foodPic(c, what, 0, 0, 34); if (how === 'yes') K.tick(c, 15, 10, 8); else if (how === 'no') K.cross(c, 15, 10, 8); else K.badge(c, '?', 15, 10, 8, C.orange); }); const cooked = what && what.what && how !== 'gone' ? COOKED[what.done] : ''; if (cooked) K.label(c, cooked, x + 42, y + 10, 15.5, how === 'no' ? '#a8321a' : TEXT, { align: 'left', max: 106 }); K.label(c, kind && how === 'no' ? had : name, x + 42, y - (cooked ? 8 : 0), 17, how === 'no' ? '#a8321a' : how === 'gone' ? '#a8601a' : TEXT, { align: 'left', max: two ? 106 : 250 }); if (how === 'no' && s.last && k >= 1) { const w = Math.min(two ? 106 : 250, String(kind ? had : name).length * 9.2), v = y - (cooked ? 8 : 0); K.line(c, [[x + 41, v + 1], [x + 43 + w, v - 1]], '#c8402a', 2.6); } });
    if (s.plan || s.mind) K.label(c, s.plan ? 'Good plan: the grill was working!' : 'You kept it in your head!', X + W / 2, Y + H - 17, 16.5, '#1f7a34'); else if (!s.ok) K.label(c, s.last ? 'The plate shows how it should be.' : s.forgot ? 'You forgot the change. Do it now!' : 'One thing is wrong. You can change it!', X + W / 2, Y + H - 17, 16.5, '#8a5a24');
  }));
}

// ---------------------------------------------------------------- the painter
export function painter(g) {
  const one = g.level < 2, AT = g.AT, A = { last: 0, sh: null, shT: 0, fx: new K.Fx(), over: K.layer(560, 560, (c) => room(c, one, g.level)), bread: slot(240, 200), n: 0, end: 0, gull: null, bin: 0 }, plates = [slot(240, 200), slot(240, 200)], menuAt = slot(230, 122), right = slot(336, 372), still = slot(346, 332), says = slot(560, 116), row6 = slot(226, 56), feet = [0, 1].map(() => slot(110, 70)), stoveAt = one ? null : K.layer(336, 130, (c) => K.at(c, -226, -354, {}, () => stove(c, g))), btn = slot(340, 80), W1 = one ? 1 : 0.62, mid = (i) => (one ? 113 : 60 + i * 108);
  /** A guest behind the counter. */
  function guest(c, i, t) {
    const s = g.seats[i]; if (!s) return; const sh = g.shown && g.shown.seat === i ? g.shown : null, on = i === g.cur, inX = K.ease(K.clamp(s.age / 0.4)), x = mid(i), bad = sh && !sh.ok, f = bad ? sh.bad[0] : null, u = A.shT, tears = f && f.id === 'onion' && f.kind === 'extra';
    if (on && !one) soft(c, '255,240,170', x, 280, 74, 96, 0.8);
    const mood = s.yawn > 0 ? 'oh' : sh ? (sh.ok ? 'glad' : tears ? 'sad' : f.kind === 'dish' || f.kind === 'done' ? 'oh' : 'sorry') : on ? 'happy' : 'calm', arm = s.yawn > 0 ? 'cover' : sh ? (sh.ok ? 'up' : f.kind === 'missing' || f.kind === 'nohot' ? 'think' : 'stop') : on && !s.started && s.age < 3 ? 'wave' : 'down';
    K.stampPerson(c, s.who, x - (1 - inX) * 60 + (bad ? K.shake(u / 0.5, 5) : 0), (one ? 372 : 378) + (1 - inX) * 40, one ? 206 : 164, { mood, arm, hop: sh && sh.ok ? Math.abs(Math.sin(u * 7)) * 0.18 : 0, lean: s.yawn > 0 ? -0.06 : Math.sin(t * 1.3 + i * 2) * 0.012 });
    if (tears) for (const k of [-1, 1]) for (let q = 0; q < 2; q++) { const v = (u * 0.9 + q / 2 + (k > 0 ? 0.2 : 0)) % 1; K.item(c, 'drop', x + k * (13 + v * 12) * (one ? 1.3 : 1), (one ? 224 : 260) + v * 46, 15); }
  }
  /** Over the heads: who still waits with an order, a closed order, a yawn. */
  function signs(c, i, t) {
    const s = g.seats[i]; if (!s || g.shown) return; if (s.changed && s.turnT < 2.2 && i === g.cur) { K.at(c, mid(i), 168, { s: K.pop(K.clamp(s.turnT / 0.25)) + 0.01, r: Math.sin(t * 9) * 0.05 }, () => { K.poly(c, Array.from({ length: 16 }, (_, k) => { const q = k % 2 ? 24 : 36; return [Math.cos(k * Math.PI / 8) * q * 1.35, Math.sin(k * Math.PI / 8) * q * 0.8]; }), C.yellow, INK, 2.4); K.label(c, 'Wait!', 0, 1, 19); }); return; } const x = mid(i), y = one ? 150 : 166; if (s.yawn > 0) { K.at(c, x, y + 6, { s: 1 + Math.sin(t * 5) * 0.05 }, () => { K.card(c, -42, -15, 84, 30, { r: 14, lw: 2.4, lift: 2 }); K.label(c, 'Yawn…', 0, 1, 18); }); return; }
    if (!one && i !== g.cur && s.age > 0.4) K.at(c, x, y + Math.sin(t * 3) * 2, {}, () => { K.oval(c, 0, 0, 25, 15, '#fffbea', '#6a4420', 2.4); if (s.started) K.label(c, '?', 0, 1, 20, '#a8521a'); else for (const k of [-1, 0, 1]) K.oval(c, k * 11, Math.sin(t * 6 + k) * 2, 3.6, 3.6, '#a8521a', null); });
    else if (g.level > 2 && !s.open) { K.oval(c, x, y, 22, 14, '#fffbea', '#6a4420', 2.4); K.label(c, '?', x, y + 1, 19, '#a8521a'); }
  }
  /** A seagull comes through the window and carries away the food that nobody ordered. */
  function gull(c, t) { const s = g.shown; if (!s || s.ok || s.bad[0].kind !== 'extra' || A.shT < 0.7) return; const u = K.clamp((A.shT - 0.7) / 1.5); if (u >= 1) return; const px = mid(s.seat), x = u < 0.45 ? -40 + (px + 40) * K.ease(u / 0.45) : px + (260 - px) * K.ease((u - 0.45) / 0.55), y = 176 + Math.sin(Math.PI * Math.min(1, u / 0.9)) * (one ? 118 : 126); if (u > 0.42) foodPic(c, s.bad[0].id, x + 14, y + 20, 30); K.animal(c, 'bird', x, y + 14, 54, { t: t * 3, col: '#ffffff', shade: false }); }
  function order(c, t) {
    const s = g.seats[g.cur]; if (!s) return; const sh = g.shown, open = s.open || !!sh, five = s.changed, text = five ? g.wordsNow(s) : s.q.text, name = five && !(s.tries && !sh && s.kind !== 'once') ? (s.page ? (s.last && s.page < 2 ? 'The first change (tap again: the last one)' : 'What is different now?') : 'The first order (tap again: the change)') :  s.kind === 'trial' ? 'Try one first! No points.' : s.kind === 'once' ? 'One more guest, just for points:' : s.tries && !sh ? `Guest ${s.no}: one thing is wrong!` : `Guest ${s.no}${g.level > 2 && s.looks ? ` (asked again: ${s.looks})` : ''}`, bad = s.fault && (sh ? !sh.ok : s.tries) ? s.fault : null, talk = !sh && open && s.age < 2.6;
    const o = { look: s.who, name, t, talk, right: 68, max: 23, min: 15, marks: bad ? [bad.mark] : g.helper ? helpMarks(s.q) : [], style: bad ? 'glow' : 'line', mood: sh && sh.ok ? 'glad' : 'happy', tone: five ? (s.page ? 'sky' : 'stone') : 'paper' };
    if (open) sayCard(c, 8, 6, 544, 104, text, o); else { sayCard(c, 8, 6, 544, 104, 'The order is closed. Tap the guest (or press R) to ask again.', { ...o, marks: [], max: 19 }); K.item(c, 'lock', 508, 80, 28); }
    hearAt(c);
  }
  function line6(c) { for (let i = 0; i < PLATES; i++) { const x = 27 + i * 34.4, y = 518, q = g.marks[i], here = g.seats.some((s) => s && s.no === i + 1); if (here && !q) K.oval(c, x, y, 17, 17, '#ffe48a', '#a8521a', 2.2); K.stampPortrait(c, g.faces[i], x, y, 14, { back: q === 'right' ? '#c8ecb8' : q ? '#f6d8c8' : here ? '#ffffff' : '#d8eef4', mood: q === 'right' ? 'glad' : 'calm' }); if (q) (q === 'right' ? K.tick : K.cross)(c, x + 10, y + 11, 7); } }
  return (c, t) => {
    const dt = stepOf(A, t); if (g.shown !== A.sh) { A.sh = g.shown; A.shT = 0; if (A.sh && A.sh.ok) { const x = mid(A.sh.seat); A.fx.confetti(x, 300, 14, 0.6); A.fx.love(x - 30, 200, 2); A.fx.love(x + 30, 200, 2); } } A.shT += dt; A.fx.update(dt);
    if (g.over && !A.done) { A.done = true; if (g.result.goal) { A.fx.confetti(40, 330, 20, 0.7); A.fx.confetti(190, 330, 20, 0.7); } } if ((g.binned || 0) > A.bin) { A.bin = g.binned; A.fx.puff(284, 500, 12, '#4a4a52', 40); }
    A.over.draw(c); for (let i = 0; i < 4; i++) { const x = (i * 53 + t * 5) % 226 - 6, y = 258 + (i * 17) % 34; if (x > 8 && x < 208) K.bend(c, [x, y], [x + 6, y - 3 - Math.sin(t * 2 + i)], [x + 12, y], 'rgba(255,255,255,.75)', 2); } K.stamp(c, 'boat', 70 + Math.sin(t * 0.12) * 40, 246 + Math.sin(t * 1.6) * 1.2, 32, { r: Math.sin(t * 1.3) * 0.04 });
    c.save(); c.beginPath(); c.rect(7, 146, 212, 191); c.clip(); g.seats.forEach((_, i) => guest(c, i, t)); gull(c, t); c.restore(); if (!pictured()) for (const x of [-6, 219]) K.box(c, x, 146, 13, 192, 2, '#c98a4a');
    g.seats.forEach((s, i) => {
      if (!s) return; const sh = g.shown && g.shown.seat === i ? g.shown : null, q = sh && !sh.ok && sh.last && A.shT > 1.5 ? { dish: s.q.dish, fill: s.q.fill, hot: s.q.hot } : sh ? sh.made : s.plate, d = g.drop && g.drop.seat === i && !sh ? g.drop : null, y = i === g.cur || one ? 350 : 347, o = { beef: one, s: W1 };
      if (d) dishOf(c, mid(i), y, q, { ...o, last: d.id, k: d.t / 0.26 }); else plates[i](c, `${q.dish}|${q.fill.join()}|${hotIn(q.hot)}`, Math.round(mid(i) - 120), y - 190, (b) => dishOf(b, 120, 190, q, o));
      if (sh && !sh.ok && sh.last && A.shT > 1.5) K.star(c, mid(i) + 40 * W1, y - 70 * W1, 9, C.yellow);
    });
    g.seats.forEach((_, i) => signs(c, i, t)); A.fx.draw(c); const s = g.seats[g.cur], p = s ? s.plate : { dish: null, fill: [], hot: null };
    menuAt(c, `${s && s.plate.dish}|${g.gone || ''}`, 0, 362, (d) => K.at(d, 0, -362, {}, () => board(d, g, s && s.plate.dish)));
    if (g.tip) { K.card(c, 6, 488, 214, 58, { tone: g.tip.good ? 'good' : 'sun', r: 12, lw: 2.6, lift: 2 }); K.para(c, g.tip.line, 14, 490, 198, 54, { max: 19, min: 15 }); } else row6(c, `${g.marks.join()}|${g.seats.map((x) => x && x.no).join()}`, 0, 494, (d) => K.at(d, 0, -494, {}, () => line6(d)));
    if (g.shown && A.shT > 1.4) still(c, `${g.n}|${g.seats[g.shown.seat].no}|${g.shown.line}|${g.shown.made.fill.join()}`, 214, 156, (d) => K.at(d, -214, -156, {}, () => report(d, g, 9, 0))); else if (g.shown) report(c, g, A.shT, t);
    else if (!g.over) {
      right(c, `${p.dish}|${p.fill.join()}|${g.gone || ''}`, 226, 112, (d) => K.at(d, -226, -112, {}, () => shelf(d, g, p))); if (!one) { stoveAt.draw(c, 226, 354); for (const i of [0, 1]) fire(c, g, i, t); if (g.grill.some(Boolean)) A.fx.draw(c); }
      if (s && s.kind === 'trial') pointer(c, g, s, t);
    }
    const ready = p.dish && (p.fill.length || p.hot) && !g.shown && !g.over; btn(c, `${ready}`, 226, 482, (d) => K.at(d, -226, -482, {}, () => { K.button(d, AT.bin, 'Empty', { key: 'Backspace', tone: 'cream', px: 18, state: ready ? 'normal' : 'off' }); K.button(d, AT.serve, 'SERVE', { key: 'Enter', tone: 'orange', px: 26, state: ready ? 'normal' : 'off' }); }));
    if (g.over) { K.veil(c, 560, 560, 0.35 * K.clamp(g.endT * 2)); [g.faces[1], g.faces[3], 'chef', g.faces[4], g.faces[5]].forEach((l, i) => K.stampPerson(c, l, 72 + i * 104, 330, i === 2 ? 212 : 190, { mood: 'glad', arm: i === 2 ? (g.result.goal ? 'up' : 'wave') : g.result.goal && i % 2 ? 'up' : 'down', hop: Math.abs(Math.sin(g.endT * 5 + i * 1.3)) * 0.1 })); sayCard(c, 8, 6, 544, 104, g.result.goal ? 'What a day! The guests loved your food.' : 'Thank you for your help. See you again!', { look: 'chef', name: 'Leo', t, right: 14, mood: 'glad' }); levelEnd(c, g.levelRow, { title: g.result.goal ? 'Well done!' : 'Nice try!', line: `${g.right} of ${PLATES} plates right the first time`, mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.45, t, y: 268, x: 60, w: 440 }); }
    else if (s && (s.age < 2.8 || s.turnT < 2.2)) order(c, t); else if (s) says(c, `${g.cur}|${s.no}|${s.kind}|${s.q.text}|${s.changed}|${s.last}|${s.page}|${s.open}|${s.looks}|${s.tries}|${g.shown ? g.shown.ok : ''}|${s.fault ? s.fault.mark : ''}`, 0, 0, (d) => order(d, 9));
    if (g.news && !g.over) gullNews(c, g, t); goOn(c, g, 456); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.globalAlpha = 1;
  };
}
/** In the first try a hand shows the next thing to press. */
function pointer(c, g, s, t) {
  const { AT } = g, p = s.plate, q = s.q, at = (b, u = b.h < 50 ? 0.92 : 0.8, v = b.h < 50 ? 0.62 : 0.3) => { K.box(c, b.x - 1, b.y - 1, b.w + 2, b.h - 1, 12, null, C.orange, 3.6 + Math.sin(t * 6)); K.hand(c, b.x + b.w * u, b.y + b.h * v + Math.sin(t * 6) * 4, 0.9); }, extra = p.fill.find((f) => !q.fill.includes(f)), miss = q.fill.find((f) => !p.fill.includes(f)), x = g.grill.findIndex(Boolean);
  if (!p.dish) at(AT.dish(DISHES.indexOf(q.dish))); else if (p.dish !== q.dish) at(AT.tab(DISHES.indexOf(q.dish))); else if (q.hot && !p.hot && x < 0) at(AT.raw(HOT.indexOf(q.hot.what))); else if (q.hot && !p.hot && cookedAt(g.grill[x].s) !== 'raw') at(AT.fire(x), 0.32, 0.5); else if (extra || miss) at(AT.food(SHELF[p.dish].indexOf(extra || miss))); else if (!q.hot || p.hot) at(AT.serve);
}

// ---------------------------------------------------------------- the card of a new idea, and the map
/** The picture on the card of the idea: 420 × 168. */
export function idea(level, c, t) {
  P.want('b_cafe'); if (!P.scene(c, 'cafe_idea', 0, 0, 420, 168)) { c.fillStyle = '#e9f7f4'; c.fillRect(0, 0, 420, 168); for (let y = 0; y < 7; y++) for (let x = 0; x < 10; x++) K.box(c, x * 48 - (y % 2) * 24 + 1, y * 24 + 1, 46, 22, 3, (x + y) % 5 ? '#e9f7f4' : '#c4e5e2', null); K.box(c, -6, 138, 432, 40, 4, '#f2cf9a', INK, 3); } const u = t % 4;
  if (level === 1) { K.stampPortrait(c, 'lily', 40, 60, 28, { t, mood: 'talk' }); K.bubble(c, 78, 18, 176, 66, 66, 62, {}); K.para(c, 'with cheese, but no onion!', 86, 20, 160, 62, { max: 21, min: 17 }); dishOf(c, 324, 140, { dish: 'burger', fill: u > 1 ? ['cheese'] : [] }, { s: 0.84, last: 'cheese', k: K.clamp(1 - (u - 1) * 3), beef: true }); foodPic(c, 'onion', 142, 118, 42); K.cross(c, 162, 132, 11); foodPic(c, 'cheese', 74, 118, 42); K.tick(c, 94, 132, 11); return; }
  if (level === 2) { const iron = cf(c, 'griddle', 210, 100); if (!iron) K.box(c, 18, 58, 384, 84, 10, '#3f4048', INK, 2.6); ['raw', 'right', 'well', 'burnt'].forEach((h, i) => { const x = 66 + i * 96, on = Math.floor(u) === i; if (!iron) for (let k = 0; k < 6; k++) K.line(c, [[x - 28 + k * 11, 66], [x - 28 + k * 11, 134]], '#6e707c', 3); meatPic(c, 'beef', h, x, 98, on ? 1.3 : 1.1); K.label(c, COOKED[h], x, 38, 19, TEXT); if (i === 1 || i === 2) K.tick(c, x + 28, 116, 9); else K.cross(c, x + 28, 116, 9); }); return; }
  const shut = u > 1.6; K.stampPortrait(c, 'zoe', 44, 72, 32, { t, mood: shut ? 'happy' : 'talk' }); K.bubble(c, 92, 26, 176, 72, 76, 74, {}); if (shut) K.label(c, '?', 180, 64, 44, '#a8521a'); else K.para(c, 'a pizza with ham and olives', 100, 28, 160, 68, { max: 21, min: 17 }); K.stampPortrait(c, 'nam', 356, 78, 34, { t, mood: 'happy' }); if (shut) { K.bubble(c, 278, 6, 136, 34, 350, 52, {}); foodPic(c, 'ham', 318, 23, 26); foodPic(c, 'olives', 366, 23, 26); } dishOf(c, 190, 142, { dish: 'pizza', fill: shut ? ['ham', 'olives'] : [] }, { s: 0.5 });
}
let MAPPED = null;
/** The ground of the level map: the terrace over the sea. */
export function scene(c, t = 0) {
  if (!MAPPED) MAPPED = K.layer(560, 560, (d) => { if (P.scene(d, 'cafe_map')) return; view(d, 0, 0, 560, 340); d.fillStyle = '#f5dca4'; d.fillRect(0, 300, 560, 260); K.palm(d, 36, 350, 170); K.palm(d, 532, 356, 150); for (const [x, y, col] of [[120, 338, '#e5482f'], [430, 336, '#3a9ab0']]) { K.item(d, 'umbrella', x, y - 24, 64, { col }); } for (let i = 0; i < 7; i++) K.box(d, -6, 470 + i * 15, 572, 16, 0, i % 2 ? '#d99e64' : '#e2ab72', '#a8683a', 1.6); for (const x of [90, 470]) { K.box(d, x - 5, 470, 10, 56, 3, '#8a4f26', INK, 2.4); K.oval(d, x, 526, 24, 6, '#8a4f26', INK, 2.4); K.oval(d, x, 470, 56, 13, '#fffaf0', INK, 2.6); } dishOf(d, 90, 466, { dish: 'pizza', fill: ['cheese', 'olives'] }, { s: 0.42 }); dishOf(d, 470, 466, { dish: 'burger', fill: ['tomato', 'cheese'] }, { s: 0.42, beef: true }); K.awning(d, 0, 96, 560, 22, { a: '#3a9ab0', b: '#fffaf0', n: 16 }); });
  MAPPED.draw(c); for (let i = 0; i < 6; i++) { const x = (i * 97 + t * 8) % 560, y = 208 + (i * 17) % 40; K.bend(c, [x, y], [x + 8, y - 3 - Math.sin(t * 2 + i)], [x + 16, y], 'rgba(255,255,255,.75)', 2); } K.stamp(c, 'boat', 200 + Math.sin(t * 0.12) * 80, 214 + Math.sin(t * 1.6) * 1.4, 44, { r: Math.sin(t * 1.3) * 0.04 });
}
