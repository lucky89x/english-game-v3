// The pictures of Fairy Games (ui/landgames.js fairyGame): one fairy island, four places on it: the race track, the ring toss, the lily pond
// with the mushrooms, and the picnic under the blossom tree where the story is told again.
// Only drawing: the rules, the hit zones and the clock stay in the game. The painter keeps its own small state (where Bluebell is) and reads
// the rest from the game: g.q, g.got, g.at, g.fly, g.landed, g.shown, g.pause, g.over.
import * as K from './kit.js';
import * as P from './pics.js';
import { mushroom, topOf, spring, goOn, glow, starsFor, stepOf } from './shroom.js';

const PLUM = '#7a3aa0', LILAC = ['#fffaff', '#8a4cb4'];
const L = K.LOOKS.fairy;

// ---------------------------------------------------------------- Bluebell seen from behind (she runs into the picture)
function wingsOf(c, t, a = 0.9, fold = 1) { const f = Math.sin(t * 9) * 0.14; for (const k of [-1, 1]) K.at(c, k * 4, -40, { r: k * (0.1 + f), sx: fold, a }, () => { K.oval(c, k * 21, -17, 20, 12, L.wings, '#6a9cc8', 2, k * -0.7); K.oval(c, k * 16, 7, 13.5, 8.4, '#e6f7ff', '#6a9cc8', 2, k * 0.5); K.line(c, [[k * 7, -7], [k * 27, -25]], '#ffffff', 2); K.line(c, [[k * 6, 3], [k * 20, 10]], '#ffffff', 1.6); }); }
function headBack(c) {
  for (const k of [-1, 1]) K.poly(c, [[k * 17, -7], [k * 32, -11], [k * 19, 8]], L.skin, K.INK, 2.2);
  K.oval(c, 0, -25, 11.5, 10, L.hair); K.arc(c, -1, -25, 6, 3.3, 5, K.lighter(L.hair, 0.4), 2); K.oval(c, 0, 0, 21, 21.5, L.hair);
  const lo = K.darker(L.hair, 0.2); for (const [a, b] of [[-13, -8], [-5, -2], [5, 2], [13, 8]]) K.bend(c, [a, 16], [a * 1.1, 2], [b, -14], lo, 1.8); K.bend(c, [-14, -4], [-9, -13], [-1, -16], K.lighter(L.hair, 0.45), 2.4);
  for (let i = 0; i < 5; i++) { const a = -0.95 + i * 0.475, x = Math.sin(a) * 21, y = -Math.cos(a) * 17 + 0.5, col = i % 2 ? '#ffffff' : '#f48ab0'; for (let p = 0; p < 5; p++) K.oval(c, x + Math.cos(p * 1.257) * 3.4, y + Math.sin(p * 1.257) * 3.4, 2.7, 2.7, col, null); K.oval(c, x, y, 2, 2, K.C.yellow, null); }
}
/** From behind, feet at (x, y), h tall. o: t, walk 0-1, arms 'run' | 'up' | 'throw', crawl 0-1 (down on hands and knees), lean, flip. */
export function bluebellBack(c, x, y, h, { t = 0, walk = 0, arms = 'run', crawl = 0, lean = 0, shade = true } = {}) {
  if (shade) K.shadow(c, x, y, h * 0.24, h * 0.05, 0.22); const s = Math.sin(t * 12) * walk, bob = Math.abs(Math.cos(t * 12)) * walk * 3;
  if (crawl > 0.5) { K.at(c, x, y - bob * 0.3, { s: h / 86, r: lean + s * 0.05 }, () => {
    for (const k of [-1, 1]) { K.limb(c, [[k * 14, -26], [k * 20, -8 - Math.max(0, k * s) * 4]], 7, L.top); K.oval(c, k * 20, -4 - Math.max(0, k * s) * 4, 5, 4, L.skin, K.INK, 2); }
    K.at(c, 0, -33, { s: 0.86 }, () => headBack(c)); K.at(c, 0, 12, { s: 0.66 }, () => wingsOf(c, t * 0.6, 0.95)); K.shape(c, () => { c.moveTo(-17, -8); c.bezierCurveTo(-22, -34, 22, -34, 17, -8); c.quadraticCurveTo(0, -2, -17, -8); }, L.top); K.bend(c, [-17, -12], [0, -6], [17, -12], K.lighter(L.top, 0.45), 3);
    for (const k of [-1, 1]) K.oval(c, k * 9, -4 - Math.max(0, -k * s) * 5, 6.4, 5, L.shoe, K.INK, 2.2); }); return; }
  K.at(c, x, y - bob * h / 100, { s: h / 100, r: lean }, () => {
    for (const k of [-1, 1]) { const up = Math.max(0, s * k) * 11; K.limb(c, [[k * 6.4, -22], [k * 6.8, -7 - up]], 6.4, L.skin); K.oval(c, k * 7.4, -4 - up, 6.4, up > 3 ? 6 : 4.4, L.shoe, K.INK, 2.2); }
    for (const k of [-1, 1]) { const p = arms === 'up' ? [[k * 24, -58], [k * 28, -72]] : arms === 'throw' && k > 0 ? [[24, -56], [30, -74]] : [[k * 20, -35], [k * (18 + s * k * 2), -26 - Math.max(0, -s * k) * 9]]; K.limb(c, [[k * 12.5, -45], ...p], 7, L.top); K.oval(c, p[1][0], p[1][1], 4.6, 4.6, L.skin, K.INK, 2.1); }
    K.shape(c, () => { c.moveTo(-11, -51); c.lineTo(11, -51); c.quadraticCurveTo(16, -46, 14, -36); c.quadraticCurveTo(16, -28, 20 + s, -15); c.quadraticCurveTo(0, -9, -20 + s, -15); c.quadraticCurveTo(-16, -28, -14, -36); c.quadraticCurveTo(-16, -46, -11, -51); }, L.top); K.bend(c, [-19 + s, -19], [0, -13], [19 + s, -19], K.lighter(L.top, 0.45), 3);
    wingsOf(c, t); for (const k of [-1, 1]) K.poly(c, [[0, -35], [k * 9, -40], [k * 9, -29]], '#f48ab0', K.INK, 1.8); K.oval(c, 0, -35, 3, 3, '#f48ab0', K.INK, 1.8);
    K.at(c, 0, -72, { s: 1.08 }, () => headBack(c)); });
}

// ---------------------------------------------------------------- the island (still pictures)
function island(c) {
  const s = c.createLinearGradient(0, 0, 0, 215); s.addColorStop(0, '#8fc8f4'); s.addColorStop(0.55, '#cfd4fb'); s.addColorStop(1, '#ffe6f0'); c.fillStyle = s; c.fillRect(0, 0, 560, 560);
  ['#f7a6b8', '#fbd08c', '#fbf0a4', '#b4e4b0', '#a8d4f4', '#c8b4ee'].forEach((col, i) => { c.globalAlpha = 0.5; K.arc(c, 300, 226, 214 - i * 7, Math.PI, 0, col, 7.4); c.globalAlpha = 1; });
  K.cloud(c, 60, 150, 1.1); K.cloud(c, 520, 142, 1.2); K.cloud(c, 250, 158, 0.7);
  // the sea and two small islands far away, one with a castle
  c.fillStyle = '#8fd2ea'; c.fillRect(0, 184, 560, 40); for (let i = 0; i < 16; i++) K.line(c, [[K.chance(i) * 540, 190 + (i % 4) * 5], [K.chance(i) * 540 + 16, 190 + (i % 4) * 5]], '#d2f0fa', 2);
  K.shape(c, () => { c.moveTo(346, 194); c.quadraticCurveTo(402, 170, 462, 194); }, '#a2d69a', null); K.item(c, 'castle', 404, 159, 58); K.shape(c, () => { c.moveTo(56, 192); c.quadraticCurveTo(96, 176, 140, 192); }, '#a2d69a', null); K.tree(c, 98, 186, 30, { leaf: 'pink' });
  K.hills(c, 560, 206, 9, '#bfe6a2', { seed: 0.4, deep: 40, n: 3 });
  const g = c.createLinearGradient(0, 214, 0, 560); g.addColorStop(0, '#abe08c'); g.addColorStop(1, '#74bf66'); c.fillStyle = g; c.fillRect(0, 214, 560, 346);
  for (const [x, y, rx, ry] of [[110, 262, 130, 14], [470, 320, 120, 17], [80, 400, 120, 20], [500, 470, 130, 22]]) K.oval(c, x, y, rx, ry, 'rgba(255,255,200,.22)', null);
  for (let i = 0; i < 44; i++) { const x = K.chance(i * 5 + 2) * 560, y = 232 + K.chance(i * 5 + 3) * 322; K.grass(c, x, y, 0.6 + (y - 230) / 330 * 0.7, i % 3 ? '#5fae52' : '#8fd072'); }
}
const blossoms = (c, list) => { for (const [x, y, h] of list) K.tree(c, x, y, h, { leaf: 'pink' }); };
const flowers = (c, list) => { const cols = ['#ffffff', '#f48ab0', '#c49af0']; list.forEach(([x, y, s], i) => K.flower(c, x, y, s, cols[i % 3])); };
/** Half the width of the track at the height y of the board. */
const wide = (y) => 8 + (y - 200) * 0.46;
function track(c) {
  blossoms(c, [[166, 234, 50], [438, 236, 52], [64, 264, 86], [500, 266, 92]]);
  const big = (y) => 0.32 + (y - 200) / 270, edge = (k, d) => { const a = []; for (let y = 206; y <= 570; y += 28) a.push([280 + k * (wide(y) + d * big(y)), y]); return a; };
  K.oval(c, 280, 207, 11, 4.4, '#d8ae68', null); K.poly(c, [...edge(-1, 7), ...edge(1, 7).reverse()], '#d8ae68', null); K.oval(c, 280, 207, 9, 3.4, '#f7e2b4', null); K.poly(c, [...edge(-1, 0), ...edge(1, 0).reverse()], '#f7e2b4', null); K.poly(c, [...edge(-1, -26), ...edge(1, -26).reverse()], '#fbecc8', null);
  for (let i = 0; i < 34; i++) { const y = 216 + K.chance(i) * 330, w = wide(y) * 0.8; K.oval(c, 280 + (K.chance(i + 50) * 2 - 1) * w, y, 5 * big(y), 2 * big(y), '#e6c78c', null); }
  for (let y = 214, i = 0; y < 566; i++) { const s = big(y); for (const k of [-1, 1]) { const x = 280 + k * (wide(y) + 5 * s); K.oval(c, x, y, 8.4 * s, 5.4 * s, i % 2 ? '#fff6fb' : '#e9d9f6', '#8a6a9a', 1.8); K.oval(c, x - 2 * s, y - 1.6 * s, 3 * s, 1.4 * s, '#ffffff', null); } y += 11 + 14 * s; }
  flowers(c, [[118, 372, 0.8], [96, 384, 0.7], [462, 372, 0.8], [28, 436, 0.9], [34, 520, 1], [486, 404, 0.7], [530, 436, 0.9], [532, 526, 1], [150, 350, 0.6], [412, 346, 0.6]]); K.bush(c, 26, 352, 66, { col: '#66b858', dots: '#f48ab0' }); K.bush(c, 540, 356, 62, { col: '#66b858', dots: '#f48ab0' });
}
/** The cross-roads for the places where one turns: a path to the left and one to the right, both the same. */
function crossing(c) {
  const rim = (d, col) => K.shape(c, () => { c.moveTo(-10, 282 - d); c.lineTo(570, 282 - d); c.lineTo(570, 324 + d); c.lineTo(-10, 324 + d); }, col, null); rim(5, '#d8ae68'); rim(0, '#f7e2b4'); K.oval(c, 280, 304, 92, 32, '#d8ae68', null); K.oval(c, 280, 303, 88, 29, '#f7e2b4', null);
  for (let i = 0; i < 18; i++) K.oval(c, K.chance(i + 9) * 560, 287 + K.chance(i + 31) * 34, 4.4, 1.8, '#e6c78c', null);
  for (let x = 10; x < 560; x += 26) if (Math.abs(x - 280) > 74) for (const y of [279, 327]) if (y < 300 || Math.abs(x - 280) > 84) K.oval(c, x, y, 5.4, 3.6, (x / 26 | 0) % 2 ? '#fff6fb' : '#e9d9f6', '#8a6a9a', 1.6);
  for (const k of [-1, 1]) { const x = 280 + k * 150; K.shadow(c, x, 277, 13, 3); K.box(c, x - 3, 238, 6, 39, 2, K.C.bark, K.INK, 2); K.poly(c, [[x - k * 20, 224], [x + k * 12, 224], [x + k * 25, 234], [x + k * 12, 244], [x - k * 20, 244]], '#ffe9b0', K.INK, 2.2); K.arrow(c, x + k * 1, 234, 8, k < 0 ? 'left' : 'right', PLUM, null); }
}
function fair(c) {
  blossoms(c, [[46, 268, 92], [516, 268, 96]]);
  // the tent roofs of a small fair, far behind the pegs
  for (const [x, col] of [[168, '#f7b6cc'], [392, '#bfa6ea']]) { K.poly(c, [[x - 34, 238], [x + 34, 238], [x + 30, 262], [x - 30, 262]], '#fffaf4', '#b89aa8', 1.8); K.poly(c, [[x, 206], [x + 44, 240], [x - 44, 240]], col, '#b89aa8', 1.8); K.poly(c, [[x, 206], [x + 14, 240], [x - 14, 240]], '#ffffff', null); K.poly(c, [[x, 196], [x + 12, 200], [x, 205]], '#f6cc34', '#b89aa8', 1.4); K.poly(c, [[x - 8, 262], [x, 242], [x + 8, 262]], '#c89ab0', null); }
  K.oval(c, 280, 444, 232, 20, 'rgba(50,90,50,.2)', null);
  // the stage: seen from the front and a little from above
  K.poly(c, [[112, 372], [448, 372], [474, 414], [86, 414]], '#eec48c'); for (let i = 1; i < 8; i++) K.line(c, [[112 + i * 42, 373], [86 + i * 48.5, 413]], '#cf9c5e', 1.8); K.box(c, 84, 413, 392, 26, 4, '#c8884a'); K.line(c, [[92, 419], [468, 419]], '#e6b27a', 2.4);
  for (let i = 0; i < 9; i++) { const x = 104 + i * 44; K.shape(c, () => { c.moveTo(x - 22, 426); c.quadraticCurveTo(x, 446, x + 22, 426); }, i % 2 ? '#ffffff' : '#c49af0', K.INK, 1.8); }
  flowers(c, [[56, 440, 0.9], [36, 456, 0.8], [504, 446, 0.9], [528, 462, 0.8], [132, 480, 0.8], [430, 484, 0.8]]); K.bush(c, 20, 420, 60, { col: '#66b858', dots: '#ffffff' }); K.bush(c, 546, 424, 60, { col: '#66b858', dots: '#ffffff' });
}
const SHOP = { r: 43, up: 35, stem: 58 };
function pond(c) {
  blossoms(c, [[36, 262, 92], [528, 258, 88], [452, 236, 50], [122, 238, 52]]);
  K.oval(c, 280, 386, 318, 98, '#d9c088', null); K.oval(c, 280, 384, 306, 90, '#5ab8d8', null); K.oval(c, 280, 380, 292, 80, '#7ccee6', null); K.oval(c, 280, 372, 250, 58, '#96dcee', null);
  for (let i = 0; i < 20; i++) { const x = 40 + K.chance(i) * 480, y = 322 + K.chance(i + 60) * 122; K.bend(c, [x, y], [x + 9, y - 3], [x + 20, y], 'rgba(255,255,255,.7)', 2.2); }
  for (const [x, y, s, f] of [[40, 372, 1, 1], [160, 440, 1.1, 0], [282, 334, 0.7, 1], [404, 444, 1, 1], [522, 376, 1, 0], [166, 330, 0.7, 0], [398, 330, 0.7, 0]]) { K.shape(c, () => { c.moveTo(x, y); c.ellipse(x, y, 19 * s, 7.4 * s, 0, 0.5, 6.0); }, '#6cc070', '#2f7a4a', 2); if (f) { for (const a of [-0.9, 0.9, -0.4, 0.4, 0]) K.at(c, x - 3 * s, y - 2, { r: a, s }, () => K.oval(c, 0, -6, 3.4, 7, a ? '#ffd6e8' : '#fff0f6', '#b8527e', 1.4)); } }
  for (let i = 0; i < 4; i++) { const x = 100 + i * 120; K.oval(c, x, 402, 47, 15, 'rgba(255,255,255,.55)', null); K.oval(c, x, 398, 43, 13.5, '#b98a52', K.INK, 2.2); K.oval(c, x, 394, 43, 13, '#8fd06c', K.INK, 2.2); K.grass(c, x - 32, 398, 0.8); K.grass(c, x + 33, 399, 0.8); }
  K.oval(c, 280, 566, 360, 96, '#86cc70', null); K.oval(c, 280, 572, 360, 96, '#9ad880', null);
  for (const [x, h] of [[18, 40], [30, 54], [44, 38], [516, 42], [532, 56], [546, 40]]) { K.bend(c, [x, 478], [x + 1, 478 - h * 0.5], [x + 3, 478 - h], '#3f8a4a', 3.4); K.oval(c, x + 3, 478 - h, 3.8, 9, '#9a6236', K.INK, 1.8, 0.1); }
  flowers(c, [[96, 506, 0.9], [78, 520, 0.8], [470, 508, 0.9], [494, 522, 0.8]]);
}
function picnic(c) {
  K.tree(c, 66, 292, 178, { leaf: 'pink' }); blossoms(c, [[534, 258, 70]]);
  flowers(c, [[40, 536, 1], [74, 548, 0.8], [500, 540, 1], [530, 550, 0.8], [466, 552, 0.7]]); for (let i = 0; i < 22; i++) K.oval(c, 10 + K.chance(i) * 540, 258 + K.chance(i + 30) * 296, 3.6, 2.2, '#f7a8c6', null, 1, K.chance(i + 9) * 3);
  K.poly(c, [[88, 262], [540, 262], [566, 300], [58, 300]], '#f7c4d6', null); K.inside(c, () => { c.moveTo(88, 262); c.lineTo(540, 262); c.lineTo(566, 300); c.lineTo(58, 300); }, () => { for (let i = 0; i < 12; i++) K.poly(c, [[88 + i * 38, 262], [107 + i * 38, 262], [80 + i * 43, 300], [58 + i * 43, 300]], i % 2 ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.35)', null); });
}

// ---------------------------------------------------------------- the things on the track
/** The rope, the log and the branch hang or lie at one height that fits both a jump and a crawl: only the order tells which. */
function hurdle(c, kind, t) {
  const post = (x, h) => { K.shadow(c, x, 0, 11, 3); K.box(c, x - 4.5, -h, 9, h, 3, K.C.wood); };
  if (kind === 'rope') { for (const k of [-1, 1]) { post(k * 58, 60); K.oval(c, k * 58, -62, 6.6, 6.6, '#c49af0'); } const sag = -34 + Math.sin(t * 2) * 1.2; for (const [q, w] of [[K.INK, 9.4], ['#f0cf90', 5.6]]) K.bend(c, [-54, -48], [0, sag], [54, -48], q, w); for (let i = 1; i < 12; i++) { const u = i / 12, x = -54 + 108 * u, y = -48 + 2 * (sag + 48) * u * (1 - u); K.line(c, [[x - 2, y - 2.2], [x + 2, y + 2.2]], '#b88a44', 1.8); } for (const u of [0.3, 0.7]) { const x = -54 + 108 * u, y = -46 + 2 * (sag + 48) * u * (1 - u); K.poly(c, [[x - 5, y], [x + 5, y], [x, y + 14]], u < 0.5 ? '#f48ab0' : '#8ac8f4', K.INK, 1.8); } return; }
  const fork = (x) => { K.shadow(c, x, 0, 12, 3); K.limb(c, [[x, -1], [x, -26]], 8, K.C.bark); K.limb(c, [[x - 9, -44], [x, -26], [x + 9, -44]], 6.5, K.C.bark); };
  if (kind === 'log') { fork(-46); fork(46); K.at(c, 0, -46, { s: 1, sx: 1.42, sy: 0.72 }, () => K.item(c, 'log', 0, -7, 92)); return; }
  fork(-50); fork(50); K.at(c, 0, -42, { sx: 1.45, sy: 1.02 }, () => K.item(c, 'branch', 0, -5, 88));
}
function littleBridge(c) {
  K.oval(c, 0, -6, 70, 15, '#4ea4dc', K.INK, 2.4); for (const [a, b, w] of [[-52, -8, 14], [30, -4, 18], [-8, 2, 12]]) K.line(c, [[a, b], [a + w, b]], '#d8f2ff', 2.2);
  K.shape(c, () => { c.moveTo(-60, -4); c.quadraticCurveTo(0, -62, 60, -4); c.lineTo(38, -4); c.quadraticCurveTo(0, -36, -38, -4); }, '#d8a466'); for (let i = -4; i <= 4; i++) { const x = i * 12, y = -4 - 29 * (1 - (x / 60) ** 2); K.line(c, [[x, y - 1], [x * 0.88, y + 8]], '#a06c34', 1.8); }
  for (const x of [-50, -26, 0, 26, 50]) { const y = -4 - 29 * (1 - (x / 60) ** 2); K.box(c, x - 3, y - 26, 6, 27, 2, '#c8884a', K.INK, 2); } for (const [q, w] of [[K.INK, 9], ['#e6b27a', 5]]) K.bend(c, [-54, -34], [0, -86], [54, -34], q, w);
}
/** A thing of an order with its foot at (x, y), s = its size (1 near, 0.5 far). */
function thing(c, word, x, y, s, t, a = 1, dx = 0) {
  if (a <= 0.02) return; K.at(c, x + dx, y, { s, a }, () => {
    if (word === 'puddle') K.at(c, 0, -4, { sy: 0.62 }, () => K.item(c, 'puddle', 0, 0, 128, { t })); else if (word === 'table') { K.shadow(c, 0, 0, 54, 8); K.item(c, 'table', 0, -46, 104); } else if (word === 'fountain') { K.shadow(c, 0, 1, 60, 9); K.item(c, 'fountain', 0, -48, 118, { t }); } else if (word === 'big tree') K.stamp(c, 'tree', 0, -52, 118); else if (word === 'bridge') littleBridge(c); else hurdle(c, word, t); });
}

// ---------------------------------------------------------------- pegs and rings
/** A pattern for each colour, so a colour-blind child can tell the pegs apart too (red: dots, blue: bands, yellow: a zigzag, green: slanting stripes). */
const PEG = { red: '#e5402e', blue: '#5ab0ff', yellow: '#f6cc34', green: '#3aa850' }, PEGS = new Map();
function paintPeg(c, colour, h) {
  const W = 13, body = () => { c.moveTo(-W, 0); c.lineTo(-W, -h + W); c.arc(0, -h + W, W, Math.PI, 0); c.lineTo(W, 0); c.quadraticCurveTo(0, 6, -W, 0); }, col = PEG[colour]; K.shape(c, body, col);
  K.inside(c, body, () => { c.fillStyle = 'rgba(60,20,10,.16)'; c.fillRect(5, -h, 12, h + 8);
    for (let y = -h + 12, k = 0; y < 4; y += colour === 'red' ? 15 : 17, k++) { if (colour === 'red') K.oval(c, k % 2 ? 5 : -5, y, 4, 4, '#ffffff', null); else if (colour === 'blue') { c.fillStyle = '#ffffff'; c.fillRect(-W, y - 3, W * 2, 6.4); } else if (colour === 'yellow') K.line(c, [[-W - 1, y + 5], [0, y - 5], [W + 1, y + 5]], '#8a5210', 4); else K.line(c, [[-W - 2, y + 8], [W + 2, y - 8]], '#ffffff', 4.4); }
    K.line(c, [[-8.5, -h + 14], [-8.5, -4]], 'rgba(255,255,255,.4)', 3); });
  K.shape(c, body, null, K.INK, 2.6);
}
function peg(c, colour, x, y, h) { const id = colour + h; let l = PEGS.get(id); if (!l) { l = K.layer(36, h + 16, (d) => K.at(d, 18, h + 6, {}, () => paintPeg(d, colour, h)), 1.3); PEGS.set(id, l); } l.draw(c, x - 18, y - h - 6); }
/** A gold ring, or only its far or near half (the peg stands between them). */
function ring(c, x, y, r, part = 'all', flat = 0.36) { const [a, b] = part === 'far' ? [Math.PI, K.TAU] : part === 'near' ? [0, Math.PI] : [0, K.TAU]; for (const [q, w] of [[K.INK, 9.6], ['#f7bf2e', 5.8], ['#fff0a8', 1.6]]) { c.beginPath(); c.ellipse(x, y - (w < 3 ? 1.2 : 0), r, r * flat, 0, a, b); c.strokeStyle = q; c.lineWidth = w * Math.min(1, r / 24); c.lineCap = part === 'all' ? 'butt' : 'round'; c.stroke(); } }

// ---------------------------------------------------------------- the board
const SCENES = ['fairy_track', 'fairy_fair', 'fairy_pond', 'fairy_picnic'];      // the same places made with Blender; the flat ones below are drawn while they are not there
const PLACE = [track, fair, pond, picnic], HOP_CAPS = ['red', 'blue', 'yellow', 'purple'], BASE = { x: 280, y: 424, s: 1 }, GIRL = 88, BANK = { x: 280, y: 512 };
const NEAR = 306, FAR = 209, plain = (s) => s.replace(/^\S+\s+/, ''), DIR = { left: 'left', jump: 'up', crawl: 'down', right: 'right' };
/** The painter of one game. v: move(i), shroom(i), opt(i) → the hit zones, order: the four moves of the buttons, moves: FAIRY_MOVES, pegX, pegW, phases, hear, off() → no English voice,
 *  total, win: the points for the medal, guest: the game is a guest in the village. */
export function fairyArt(v) {
  const base = K.layer(560, 560, island), stage = PLACE.map((f, i) => K.layer(560, 560, (c) => { if (P.scene(c, SCENES[i])) return; base.draw(c); f(c); })), roads = K.layer(560, 560, (c) => { P.want('b_dreamland'); if (!P.pic(c, 'dl_cross', 280, 262)) crossing(c); }), fx = new K.Fx();
  const A = { last: 0, q: null, sh: null, qT: 0, shT: 9, ph: -1, phT: 0, done: 0, cur: null, adv: 0, girl: { x: 280, y: 424, s: 1 }, hopAt: -1, from: null, hopT: 9, hopN: 0, tosses: [], told: [], endT: 0, thrown: 9 };
  const cheer = (x, y) => { fx.sparkle(x, y, 12, 52); fx.confetti(x, y, 14, 0.85); };

  function follow(g, dt) {
    if (g.ph !== A.ph) { A.ph = g.ph; A.phT = 0; }
    if (g.q !== A.q) { A.q = g.q; A.qT = 0; A.done = 0; A.cur = null; A.adv = 0; A.hopAt = -1; A.hopN = 0; A.hopT = 9; A.from = null; A.thrown = 9; }
    if (g.shown !== A.sh) { A.sh = g.shown; A.shT = 0; if (A.sh && g.ph === 1) A.tosses.push(A.sh.ok); if (A.sh && g.ph === 3) A.told.push(A.sh.ok ? 'right' : 'wrong'); if (A.sh && A.sh.ok) { if (g.ph === 1) cheer(v.pegX + (g.landed + 0.5) * v.pegW, 360 - g.q.pegs[g.landed].h * 20); if (g.ph === 3) cheer(112, 190); } }
    A.phT += dt; A.qT += dt; A.shT += dt; A.thrown += dt; if (g.fly && A.thrown > 0.9) A.thrown = 0; fx.update(dt);
  }
  const speak = (c, g, t, s, name = 'Bluebell says…') => { const sh = g.shown; K.speech(c, 16, 12, 528, 112, s, { look: 'fairy', name, t, talk: !sh && A.qT < 2.6, mood: sh ? (sh.ok ? 'glad' : 'calm') : 'happy', tone: LILAC, right: 58, max: s.length > 62 ? 19 : 22, min: 14, col: '#2a1040' }); K.hearButton(c, v.hear, v.off()); };
  /** The right answer in words, at the bottom edge. */
  const answerCard = (c, s, y, max = 390) => { c.font = '800 17px sans-serif'; const w = Math.min(max, c.measureText(s).width + 30), k = Math.max(0.05, K.pop(A.shT / 0.25)); K.at(c, 210, y, { s: k }, () => { K.card(c, -w / 2, -15, w, 30, { tone: 'good', r: 12, lw: 2.4, lift: 3 }); K.label(c, s, 0, 1, 17, '#145a28', { max: w - 20 }); }); };
  const tooSlow = (c, y) => K.at(c, 280, y, { s: Math.max(0.05, K.pop(A.shT / 0.25)) }, () => { K.card(c, -82, -19, 164, 38, { tone: 'bad', r: 14, lw: 2.6 }); K.stamp(c, 'clock', -58, 0, 30, { r: Math.sin(A.shT * 14) * 0.12 * Math.max(0, 1 - A.shT) }); K.label(c, 'Too slow!', 16, 1, 19, '#8a2a14'); });

  // ---- the race
  /** Where Bluebell is while she does the move m, k = 0-1; ok: she gets past the thing. behind: she is on the far side of it. */
  function pose(m, k, ok) {
    const e = K.ease(k), at = (x, y, up = 0) => ({ x, y: y - up, floor: y, s: 1 - (BASE.y - y) * 0.0023 });
    if (m === 'left' || m === 'right') { const d = m === 'left' ? -1 : 1, a = K.clamp(k / 0.35), b = K.ease(K.clamp((k - 0.3) / 0.7)); return { ...at(280 + d * 172 * b, BASE.y - 92 * K.ease(a)), lean: d * 0.13 * Math.sin(k * Math.PI), front: true }; }
    if (m === 'jump') { if (ok) return { ...at(280, BASE.y - 176 * e, Math.sin(Math.PI * K.clamp((k - 0.16) / 0.78)) * 74), behind: k > 0.7, air: true }; const b = Math.sin(Math.PI * k); return { ...at(280, BASE.y - 84 * b, b * 22), air: true }; }
    if (ok) return { ...at(280, BASE.y - 176 * e), crawl: k > 0.12 && k < 0.9 ? 1 : 0, behind: k > 0.5 }; return { ...at(280, BASE.y - 84 * Math.sin(Math.PI * k)), crawl: k > 0.1 && k < 0.9 ? 1 : 0 };
  }
  /** Two friends beside the track, who jump for joy with her. */
  const watchers = (c, t, won) => { const j = (d) => (won ? Math.abs(Math.sin(t * 7 + d)) * 0.5 : 0); K.animal(c, 'rabbit', 70, 412, 52, { t, hop: j(0) }); K.animal(c, 'bird', 494, 410, 42, { t, hop: j(1), flip: true, col: '#f2a2c0' }); };
  function race(c, g, dt, t) {
    const sh = g.shown, q = g.q, n = q.things.length;
    if (!A.cur && A.done < g.got.length) A.cur = { m: g.got[A.done], ok: g.got[A.done] === q.moves[A.done], t: 0, last: false };
    const cur = A.cur; if (cur) { cur.t += dt / (cur.ok ? (g.got.length > A.done + 1 ? 0.5 : 0.8) : 0.9); cur.last = A.done === q.moves.length - 1; if (cur.t >= 1) { A.done += 1; if (cur.ok) A.adv = A.done; A.cur = null; if (cur.ok && cur.last) cheer(BASE.x, BASE.y - 60); } }
    // a right move: 0-0.68 she does it, then the island glides on until the next thing is near
    let p = { ...BASE, floor: BASE.y }, adv = A.adv, side = 0, k = 0; const won = sh && sh.ok && A.done >= q.moves.length, lost = sh && !sh.ok && !A.cur;
    if (A.cur) { const m = A.cur; k = K.clamp(m.t / (m.ok ? 0.68 : 1)); p = pose(m.m, k, m.ok); if (m.ok && m.t > 0.68) { const w = K.ease((m.t - 0.68) / 0.32); p = { ...p, x: p.x + (BASE.x - p.x) * w, y: p.y + (BASE.y - p.y) * w, floor: p.floor + (BASE.y - p.floor) * w, s: p.s + (1 - p.s) * w, crawl: 0, behind: p.behind && w < 0.5 }; adv += w; side = m.m === 'left' ? w : m.m === 'right' ? -w : 0; } }
    const come = 1 - K.ease(K.clamp(A.qT / 0.4)), turn = (i) => ['left', 'right'].includes(q.moves[i]), depth = (i) => i - adv + (i ? 0 : come * 0.5);
    const cross = q.things.findIndex((_, i) => turn(i)); if (cross >= 0) { const a = K.clamp(1 - Math.abs(depth(cross)) * 1.6); if (a > 0.02) K.at(c, side * 150, -depth(cross) * 60, { a }, () => roads.draw(c)); }
    const draws = []; for (let i = n - 1; i >= 0; i--) { const d = depth(i), y = d >= 0 ? NEAR - (NEAR - FAR) * K.clamp(d) : NEAR - d * 150, s = d >= 0 ? 1 - 0.46 * K.clamp(d) : 1 - d * 0.7, a = d < 0 ? K.clamp(1 + d * 1.5) : d > 1 ? K.clamp(2 - d) : 1; draws.push([y, () => thing(c, q.things[i][1], 280 + (d < 0 ? side * 260 * -d : 0), y, s, t, a, i === A.done && A.cur && !A.cur.ok ? K.shake(K.clamp((k - 0.4) / 0.5), 6) : 0), i]); }
    const girl = () => { const h = GIRL * p.s; if (won || lost || (A.cur && A.cur.ok && A.cur.last && A.cur.t > 0.68 && sh)) { K.person(c, 'fairy', p.x, p.y, h, { t, mood: sh.ok ? 'glad' : 'sorry', arm: sh.ok ? 'up' : 'cover', hop: sh.ok ? Math.abs(Math.sin(A.shT * 7)) * 0.3 : 0 }); return; } K.shadow(c, p.x, p.floor, h * 0.22, h * 0.05, 0.2); bluebellBack(c, p.x, p.y, h, { t, shade: false, walk: p.air ? 0.35 : A.cur ? 1 : 0.4, arms: p.air ? 'up' : 'run', crawl: p.crawl || 0, lean: p.lean || 0 }); };
    const here = A.cur ? A.done : -1; for (const [, f, i] of draws) { if (i === here && p.behind) { girl(); f(); } else f(); } fx.draw(c); if (!p.behind) girl(); watchers(c, t, won);
    v.order.forEach((m, i) => { const b = v.move(i), good = sh && !sh.ok && q.moves.includes(m), bad = sh && !sh.ok && !sh.slow && m === g.got[g.got.length - 1], hit = A.cur && A.cur.m === m && A.cur.t < 0.4; K.button(c, b, v.moves[m][1], { tone: 'cream', px: 19, state: bad ? 'wrong' : good ? 'right' : hit ? 'pressed' : 'normal', k: sh ? K.clamp(A.shT / 0.5) : 1, iconW: 30, icon: (d, x, y) => K.arrow(d, x, y, 14, DIR[m], bad ? K.C.bad : good ? K.C.good : '#9a5ad0') }); });
    if (q.moves.length > 1 && !(sh && !sh.ok)) K.steps(c, 262, 522, q.moves.map((_, i) => (i < g.got.length ? 'right' : i === g.got.length ? 'now' : '')), 36, 8);
    if (sh && !sh.ok) { answerCard(c, '✔ ' + q.moves.map((m) => v.moves[m][1]).join(' → '), 536); if (sh.slow) tooSlow(c, 154); }
  }

  // ---- the ring toss
  function rings(c, g, t) {
    const sh = g.shown, foot = 398, px = (i) => v.pegX + (i + 0.5) * v.pegW, high = (i) => g.q.pegs[i].h * 45 - 6;
    // the string of lights where the arrow runs
    for (const x of [96, 464]) { K.shadow(c, x, 372, 12, 3); K.box(c, x - 4, 150, 8, 222, 3, K.C.wood); K.oval(c, x, 148, 6.5, 6.5, '#f48ab0'); } K.line(c, [[96, 154], [464, 154]], K.INK, 5.4); K.line(c, [[96, 154], [464, 154]], '#fff0c4', 2.6);
    g.q.pegs.forEach((q, i) => { const x = px(i), here = sh && g.landed === i, right = sh && !sh.ok && i === g.q.a, u = A.shT, top = foot - high(i); if (right) glow(c, x - 36, top - 16, 72, high(i) + 36, t);
      K.oval(c, x, foot + 1, 27, 8, '#a86c34', K.INK, 2.4); K.oval(c, x, foot - 2, 27, 8, '#d8a05e', K.INK, 2.2); const drop = K.ease(K.clamp(u / 0.3)), y = top + 8 + (foot - 10 - top - 8) * drop - Math.max(0, Math.sin(K.clamp((u - 0.3) / 0.2) * Math.PI)) * 7;
      if (here) ring(c, x, y, 25, 'far'); peg(c, q.colour, x, foot, high(i)); if (here) ring(c, x, y, 25, 'near'); if (right) K.tick(c, x + 28, top - 8, 13, true, K.clamp((u - 0.2) / 0.3)); if (here) (sh.ok ? K.tick : K.cross)(c, x + (sh.ok ? 0 : 28), sh.ok ? top - 24 : top + 10, 14, true, K.clamp((u - 0.2) / 0.3)); });
    const ax = v.pegX + g.aim * v.pegW * 4; if (!g.fly && !sh) K.at(c, ax, 155, {}, () => { K.poly(c, [[-7, 12], [7, 12], [16, 52], [-16, 52]], 'rgba(255,250,180,.42)', null); K.oval(c, 0, 0, 10, 10, '#f48ab0'); K.poly(c, [[-13, 8], [13, 8], [0, 34]], '#9a5ad0', K.INK, 2.6); K.poly(c, [[-6.5, 11], [1, 11], [-1, 23]], '#d0a4f2', null); });
    // Bluebell throws from the grass
    const lift = A.thrown < 0.45, y0 = 472, x0 = 336; if (sh && A.shT > 0.12) K.person(c, 'fairy', 280, 552, 84, { t, mood: sh.ok ? 'glad' : 'sorry', arm: sh.ok ? 'up' : 'cover', hop: sh.ok ? Math.abs(Math.sin(A.shT * 7)) * 0.24 : 0 }); else bluebellBack(c, 280, 552, 88, { t, arms: lift || !g.fly ? 'throw' : 'run', walk: 0 });
    if (g.fly) { const i = g.fly.to, k = K.clamp(g.fly.t), ty = foot - high(i) + 6, x = x0 + (px(i) - x0) * k, y = y0 + (ty - y0) * k - Math.sin(k * Math.PI) * 120; K.at(c, x, y, { r: Math.sin(k * 9) * 0.25 }, () => ring(c, 0, 0, 25, 'all', 0.42)); } else if (!sh) ring(c, x0, y0 + Math.sin(t * 3) * 1.5, 24, 'all', 0.5);
    // the key, and one ring for each throw
    K.button(c, { x: 24, y: 506, w: 120, h: 40 }, 'Space', { tone: 'cream', px: 19, state: g.fly ? 'pressed' : sh ? 'off' : 'normal' }); K.card(c, 398, sh ? 482 : 502, 146, 40, { tone: LILAC, r: 14, lw: 2.4 }); for (let i = 0; i < 4; i++) { const x = 418 + i * 35, y = sh ? 502 : 522, r = A.tosses[i]; if (r === undefined) { K.oval(c, x, y, 12, 6, null, '#cdbadb', 3.4); } else if (r) ring(c, x, y, 12, 'all', 0.5); else { K.oval(c, x, y, 12, 6, null, '#cdbadb', 3.4); K.cross(c, x, y, 7, false); } }
    fx.draw(c);
  }

  // ---- the mushroom hop
  function hops(c, g, dt, t) {
    const sh = g.shown, ground = 393, spot = (i) => { const b = v.shroom(i); return { x: b.x + b.w / 2, y: ground - topOf(SHOP) + 5 }; };
    A.hopT += dt; if (A.hopN < g.got.length && A.hopT > (g.got.length - A.hopN > 1 ? 0.2 : 0.34)) { A.from = { x: A.girl.x, y: A.girl.y }; A.hopAt = g.got[A.hopN]; A.hopN += 1; A.hopT = 0; A.landed = false; }
    const k = K.clamp(A.hopT / 0.34), on = A.hopAt, air = on >= 0 && k < 1, bad = sh && !sh.ok && !sh.slow && A.hopN === g.got.length;
    if (on >= 0 && k >= 1 && !A.landed) { A.landed = true; const s = spot(on); if (bad) fx.splash(s.x, ground + 6, 14, '#7ccee6', 1.1); else fx.sparkle(s.x, s.y, 7, 34); if (sh && sh.ok && A.hopN === g.got.length) cheer(s.x, s.y - 40); }
    let gx = BANK.x, gy = BANK.y; if (on >= 0) { const s = spot(on), f = A.from || BANK, e = K.ease(k); gx = f.x + (s.x - f.x) * e; gy = f.y + (s.y - f.y) * e - Math.sin(Math.PI * k) * 58; if (!air) gy += topOf(SHOP) * spring(A.hopT - 0.34, bad ? 0.26 : 0.17); } A.girl.x = gx; A.girl.y = gy;
    for (let i = 0; i < 4; i++) { const s = spot(i), here = on === i && !air, wrong = here && bad; mushroom(c, HOP_CAPS[i], SHOP, s.x, ground, { t: t + i, id: i, mood: wrong ? 'oh' : here ? 'glad' : 'happy', sq: here ? spring(A.hopT - 0.34, wrong ? 0.26 : 0.17) : Math.max(0, Math.sin(t * 6)) * 0.025, dx: wrong ? K.shake((A.hopT - 0.34) / 0.6, 6) : 0 }); K.keycap(c, String(i + 1), s.x, ground + 20, 12); if (wrong) K.cross(c, s.x + 34, ground - topOf(SHOP) + 16, 15, true, K.clamp((A.hopT - 0.4) / 0.3)); }
    fx.draw(c); const h = on < 0 ? 84 : 78; if (on < 0) K.shadow(c, gx, gy, 19, 4); K.person(c, 'fairy', gx, gy, h, { t, shade: false, mood: sh ? (sh.ok ? 'glad' : air ? 'happy' : 'sorry') : 'happy', arm: air || (sh && sh.ok) ? 'up' : bad || (sh && !sh.ok) ? 'cover' : 'down', hop: sh && sh.ok && !air ? Math.abs(Math.sin(A.hopT * 8)) * 0.24 : 0 });
    const n = g.q.seq.length; K.card(c, 536 - n * 32, 474, n * 32 + 8, 32, { tone: LILAC, r: 14, lw: 2.4 }); K.steps(c, 556 - n * 32, 490, g.q.seq.map((_, i) => (i < g.got.length ? (sh && !sh.ok && !sh.slow && i === g.got.length - 1 ? 'wrong' : 'right') : i === g.got.length && !sh ? 'now' : '')), 32, 9);
    if (sh && !sh.ok) { answerCard(c, '✔ ' + g.q.seq.map((i) => HOP_CAPS[i]).join(' → '), 536); if (sh.slow) tooSlow(c, 154); }
  }

  // ---- the story told again
  /** Three photos of the day on a string. They only show what was played: a question mark stands where the answer would be. */
  function photos(c, g, t) {
    K.bend(c, [166, 158], [350, 184], [556, 152], '#b88a5a', 2.6); [252, 372, 492].forEach((x, i) => { const now = i === g.k && !A.told[i], y = i === 1 ? 168 : 163;
      K.at(c, x, y, { r: Math.sin(t * 1.6 + i * 2) * (now ? 0.05 : 0.02) + (i - 1) * 0.02, s: now ? 1.06 : 0.94 }, () => { K.card(c, -43, 4, 86, 94, { tone: now ? ['#ffffff', '#8a4cb4'] : ['#ffffff', '#a89ab4'], r: 5, lw: now ? 3.4 : 2 }); K.box(c, -35, 12, 70, 62, 3, i === 0 ? '#c8ecb0' : i === 1 ? '#dcd8fb' : '#a8e0ee', '#6a4a80', 1.8);
        if (i === 0) { K.poly(c, [[-8, 13], [8, 13], [26, 73], [-26, 73]], '#f7e2b4', null); K.at(c, 0, 72, { s: 0.42 }, () => bluebellBack(c, 0, 0, 92, { shade: false, arms: 'run' })); } else if (i === 1) { K.box(c, -28, 64, 56, 8, 2, '#d8a05e', K.INK, 1.8); K.box(c, -5, 28, 10, 36, 5, '#cfc6dc', K.INK, 1.8); ring(c, 20, 26, 8, 'all', 0.45); } else { K.shape(c, () => { c.moveTo(-7, 44); c.lineTo(7, 44); c.lineTo(9, 70); c.lineTo(-9, 70); }, '#fff3dd', K.INK, 1.8); K.shape(c, () => { c.moveTo(-23, 47); c.bezierCurveTo(-23, 17, 23, 17, 23, 47); c.quadraticCurveTo(0, 53, -23, 47); }, '#cfc6dc', K.INK, 2); }
        K.label(c, '?', i === 0 ? 22 : i === 1 ? -19 : 0, i === 0 ? 30 : i === 1 ? 32 : 38, 22, PLUM, { halo: '#ffffff' }); K.box(c, -4, -5, 8, 15, 2, '#f0b46a', K.INK, 1.6); if (A.told[i]) (A.told[i] === 'right' ? K.tick : K.cross)(c, 32, 86, 13, true, i === A.told.length - 1 && g.shown ? K.clamp(A.shT / 0.3) : 1); }); });
  }
  function retell(c, g, t) {
    const sh = g.shown; photos(c, g, t); fx.draw(c); K.person(c, 'fairy', 112, 286, 112, { t, mood: sh ? (sh.ok ? 'glad' : 'calm') : A.qT < 2.4 ? 'talk' : 'happy', arm: sh && sh.ok ? 'up' : 'give', item: sh && sh.ok ? null : 'book', itemSize: 38 });
    for (let i = 0; i < 3; i++) { const b = v.opt(i), ok = sh && i === g.q.a, bad = sh && !sh.ok && g.pick === i; K.button(c, b, g.q.options[i], { key: String(i + 1), tone: 'cream', px: 20, align: 'left', state: ok ? 'right' : bad ? 'wrong' : 'normal', k: sh ? K.clamp(A.shT / 0.5) : 1 }); }
    if (sh && !sh.ok && sh.note) { K.card(c, 12, 497, 536, 58, { tone: 'sun', r: 12, lw: 2.4, lift: 2 }); bulb(c, 32, 524); K.para(c, sh.note, 52, 500, 352, 52, { max: 16, min: 13, align: 'left', col: '#3a1a5a' }); }
  }
  const bulb = (c, x, y) => { K.oval(c, x, y - 3, 14, 14, 'rgba(255,220,90,.4)', null); K.shape(c, () => { c.moveTo(x - 4, y + 7); c.quadraticCurveTo(x - 4, y + 3, x - 7, y); c.arc(x, y - 5, 8.6, 2.5, 0.64); c.quadraticCurveTo(x + 4, y + 3, x + 4, y + 7); }, '#ffd94a', K.INK, 2); K.box(c, x - 4, y + 7, 8, 6, 2, '#b9b4c8', K.INK, 1.8); };

  /** The card before a stage: its name, what to do, and Bluebell doing it. */
  function intro(c, g, t) {
    const [id, title, sub] = v.phases[g.ph], k = K.pop(A.phT / 0.35); K.at(c, 280, 286, { s: Math.max(0.05, k) }, () => { K.card(c, -200, -84, 400, 178, { tone: LILAC, r: 20, lw: 4 }); K.inside(c, () => c.rect(-192, -78, 384, 166), () => { for (let i = 0; i < 12; i++) K.star(c, -180 + i * 33, i % 2 ? 78 : 66, 6 + (i % 3) * 2, '#efe0fa', null, 1, 4, 0.3); });
      K.ribbon(c, plain(title), 0, -82, { px: 28, col: '#9a5ad0' }); const w = K.fit(c, sub, 214, 88, 24, 16); w.lines.forEach((l, i) => K.label(c, l, 62, 12 + (i - (w.lines.length - 1) / 2) * w.px * 1.25, w.px, '#4a2070'));
      if (id === 'race') bluebellBack(c, -122, 70, 100, { t, walk: 1 }); else K.person(c, 'fairy', -122, 72 - (id === 'hop' ? Math.abs(Math.sin(t * 5)) * 16 : 0), 100, { t, mood: 'glad', arm: id === 'toss' ? 'give' : id === 'hop' ? 'up' : 'give', item: id === 'toss' ? 'ring' : id === 'retell' ? 'book' : null, itemSize: 34 }); });
  }
  function sparks(c, t) { for (let i = 0; i < 10; i++) { const x = (i * 131 + t * 12) % 580 - 10, y = 146 + ((i * 47) % 130) + Math.sin(t + i) * 5, k = 0.5 + 0.5 * Math.sin(t * 2.4 + i); K.star(c, x, y, 3 + 3 * k, `rgba(255,255,235,${0.45 + 0.5 * k})`, null, 1, 4, 0.28); } }

  return function draw(c, g, t) {
    const dt = stepOf(A, t), ph = Math.min(g.ph, 3); follow(g, dt); stage[ph].draw(c); sparks(c, t);
    if (g.over) { A.endT += dt; const win = g.right >= v.win; if (A.endT <= dt && win) cheer(280, 420); fx.draw(c); K.endCard(c, `${g.right} / ${v.total}`, win ? (v.guest ? 'You played like a champion!' : 'You won the fairy medal!') : 'Play again!', { y: 128, h: 196, got: starsFor(g.right, v.win, v.total), k: A.endT / 0.4, t, tone: LILAC }); K.person(c, 'fairy', win && !v.guest ? 230 : 280, 494, 128, { t, mood: win ? 'glad' : 'happy', arm: win ? 'up' : 'wave' }); if (win && !v.guest) K.item(c, 'medal', 352, 438 + Math.sin(t * 2) * 3, 104 * Math.max(0.01, K.pop((A.endT - 0.3) / 0.4))); return; }
    if (g.pause > 0) { intro(c, g, t); return; } if (!g.q) return;
    if (ph < 3) speak(c, g, t, g.q.text);
    if (ph === 0) race(c, g, dt, t); else if (ph === 1) rings(c, g, t); else if (ph === 2) hops(c, g, dt, t); else { speak(c, g, t, g.q.ask, 'Tell the story'); retell(c, g, t); }
    if ((ph === 0 || ph === 2) && !g.shown) K.timeBar(c, 24, 545, 512, g.left / g.limit, { t, h: 11, col: '#b06ae0' });
    goOn(c, g, ph === 3 && !g.shown?.ok ? 515 : 531);
  };
}
