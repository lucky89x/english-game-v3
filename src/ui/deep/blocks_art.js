// (22/12, turn 141) The pictures of Max the Builder (rules of play: ui/deep/blocks.js, sentences: core/deep/blocks.js). boardArt(g) gives draw(c, t): it only
// looks at the game and keeps the motion. The bricks have the colours and signs of the old board (ui/art/classic.js). The well at the left, the building
// that grows at the right: a course of bricks for every row, a part for every order. ruins: the same yard among the old temples (Rune Blocks).
import * as K from '../art/kit.js';
import { HOST_FACES } from '../art/hosts.js';
import * as BL from '../../core/blocks.js';
import * as S from '../../core/deep/blocks.js';
import { sayCard, hearAt, levelEnd, levelMask, richText } from '../levels.js';
import { goOn } from '../art/shroom.js';
import * as A2 from './blocks_art2.js';
import * as A3 from './blocks_art3.js';

const { C, INK } = K, CS = 22, W = BL.W, H = BL.H;
export const WELL = { x: 26, y: 105, w: W * CS, h: H * CS, cs: CS };
export const BOX = { x: 448, y: 98, w: 102, h: 72 };
const NEXT = { x: 270, y: 98, w: 172, h: 72 }, YARD = { x: 270, y: 212, w: 280, h: 232 }, GROUND = 432, SITE = 442, SHELF = { x: 270, y: 446, w: 280, h: 46 };
/** The four buttons for a finger or the mouse. */
export const PADS = [['ArrowLeft', '←'], ['ArrowRight', '→'], ['ArrowUp', '↑'], ['Space', 'Space']].map(([code], i) => ({ code, x: 270 + i * 71, y: 498, w: 67, h: 52 }));
export const ANSWERS = [0, 1, 2].map((i) => ({ x: 278, y: 222 + i * 71, w: 264, h: 60 }));
export const CHOICES = [0, 1, 2].map((i) => ({ x: 277 + i * 90, y: 238, w: 86, h: 174 }));

// ---------------------------------------------------------------- the bricks
const BCOL = ['#f0f0f0', '#38b6dc', '#f5bd2a', '#a873e2', '#56b146', '#e4483a', '#3f74d2', '#f0852c', '#a7a49c', '#8f8c86', A2.OLDC, '#a8602a', A2.GOLD, A2.EARTHC];
/** The sign carved into each colour, so that the bricks can be told apart without seeing the colour. */
const SIGN = [null,
  (c) => { c.moveTo(13, 6.4); c.bezierCurveTo(16, 10.6, 18.4, 12.8, 18.4, 15.4); c.arc(13, 15.2, 5.3, 0, Math.PI); c.bezierCurveTo(7.6, 12.8, 10, 10.6, 13, 6.4); },
  (c) => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.4 : 7; c[i ? 'lineTo' : 'moveTo'](13 + Math.cos(a) * r, 13.6 + Math.sin(a) * r); } },
  (c) => { c.moveTo(13, 6.4); c.lineTo(19, 13); c.lineTo(13, 19.6); c.lineTo(7, 13); },
  (c) => { c.moveTo(7.2, 19); c.bezierCurveTo(5.6, 11, 11, 6.6, 19.2, 7); c.bezierCurveTo(19.6, 15.4, 14.6, 20.4, 7.2, 19); },
  (c) => { c.moveTo(13, 19.4); c.bezierCurveTo(4.6, 13.6, 6.4, 7, 10, 7); c.bezierCurveTo(11.6, 7, 12.6, 8, 13, 9.4); c.bezierCurveTo(13.4, 8, 14.4, 7, 16, 7); c.bezierCurveTo(19.6, 7, 21.4, 13.6, 13, 19.4); },
  (c) => { c.moveTo(16.6, 7.4); c.bezierCurveTo(4.6, 4.6, 4.6, 21.4, 16.6, 18.8); c.bezierCurveTo(10.8, 16.4, 10.8, 9.8, 16.6, 7.4); },
  (c) => { c.moveTo(13, 6.8); c.lineTo(19.8, 18.6); c.lineTo(6.2, 18.6); },
];
function brick(c, k) {
  if (A3.brick(c, k)) return;      // (turn 150) made in Blender: tools/boards/b_blocks.py
  if (A2.LATE[k]) { A2.LATE[k](c); return; }
  if (k >= S.STONE) { stoneBrick(c, k === S.CRACKED); return; }
  const col = BCOL[k], hi = K.lighter(col, 0.42), lo = K.darker(col, 0.3); K.box(c, 0.9, 0.9, 24.2, 24.2, 5, col, null);
  K.poly(c, [[3, 2], [23, 2], [19.6, 5.4], [6.4, 5.4]], hi, null); K.poly(c, [[2, 3], [5.4, 6.4], [5.4, 19.6], [2, 23]], K.lighter(col, 0.2), null); K.poly(c, [[24, 3], [24, 23], [20.6, 19.6], [20.6, 6.4]], K.darker(col, 0.16), null); K.poly(c, [[3, 24], [23, 24], [19.6, 20.6], [6.4, 20.6]], lo, null);
  K.box(c, 5, 5, 16, 16, 3, K.lighter(col, 0.08), null); K.at(c, 0.5, 0.9, null, () => { c.beginPath(); SIGN[k](c); c.closePath(); c.fillStyle = K.darker(col, 0.34); c.fill(); }); c.beginPath(); SIGN[k](c); c.closePath(); c.fillStyle = K.lighter(col, 0.62); c.fill();
  K.box(c, 0.9, 0.9, 24.2, 24.2, 5, null, K.darker(col, 0.55), 1.5); K.oval(c, 6.4, 5, 2.6, 1.2, 'rgba(255,255,255,.75)', null, 1, -0.5);
}
/** A stone: grey, rough, not square; a cracked one has a dark split and has lost a corner. */
function stoneBrick(c, cracked) {
  const col = cracked ? '#b9b2a4' : '#a7a9ae', pts = cracked ? [[4, 1.4], [19, 1.6], [21, 6], [24.6, 7], [24.4, 22], [21, 24.6], [4, 24.4], [1.4, 20], [1.6, 5]] : [[5, 1.2], [21, 1.4], [24.8, 5], [24.6, 21], [21, 24.8], [5, 24.6], [1.2, 21], [1.4, 5]];
  K.box(c, 1, 1, 24, 24, 4, '#4a4540', null); K.poly(c, pts, col, null); K.poly(c, [pts[0], pts[1], [19, 7], [7, 6.4]], K.lighter(col, 0.5), null); K.poly(c, [[24.4, 8], [24.4, 21], [21, 24.6], [5, 24.6], [8, 19.4], [19, 19]], K.darker(col, 0.2), null);
  for (const [x, y, r] of [[9, 11, 1.7], [16, 14, 1.3], [12, 17.4, 1.1], [17.4, 9.4, 1]]) K.oval(c, x, y, r, r * 0.8, K.darker(col, 0.3), null);
  if (cracked) { K.line(c, [[13, 1.6], [10.6, 7.6], [15, 11.6], [10, 16], [13, 24.4]], '#2c2622', 2.8); K.line(c, [[15, 11.6], [20.4, 14]], '#2c2622', 2.2); K.line(c, [[10, 16], [5, 14.4]], '#2c2622', 1.9); }
  K.poly(c, pts, null, '#38322e', 1.6);
}
const BRICKS = BCOL.map((_, k) => (k ? K.layer(26, 26, (c) => brick(c, k), 1.2) : null));
/** One brick with its upper left corner at (x, y), `size` wide. */
const put = (c, k, x, y, size = CS, s = 1, a = 1) => { const q = size / 26; if (s >= 0.999 && a >= 1) BRICKS[k].draw(c, x, y, q); else K.at(c, x + size / 2, y + size / 2, { s: Math.max(0.01, s), a }, () => BRICKS[k].draw(c, -size / 2, -size / 2, q)); };
const kindOf = (p, i) => (p.gold ? S.GOLD : i === p.stone ? S.STONE : p.k + 1);
/** A piece as it waits, in the middle of (x, y). */
function small(c, p, x, y, size) { const cs = BL.SHAPES[p.k], xs = cs.map((q) => q[0]), ys = cs.map((q) => q[1]), w = Math.max(...xs) + 1, y0 = Math.min(...ys), h = Math.max(...ys) + 1 - y0; cs.forEach(([u, v], i) => put(c, kindOf(p, i), x + (u - w / 2) * size, y + (v - y0 - h / 2) * size, size)); }

// ---------------------------------------------------------------- the place
/** Village: a building yard on a sunny day. Ruins: old temples in the evening. y: where the ground begins. */
function place(c, ruins, y = GROUND, late = 0) {
  if (A3.yard(c, ruins, y, late)) return;
  const night = () => { K.sky(c, 560, y + 30, '#1f2a58', '#3c4a86', '#8a78a8'); K.stars(c, 560, y - 60, 60); K.moon(c, late > 2 ? 104 : 306, y - (late > 2 ? 150 : 184), 17); }; if (ruins) {
    if (late > 1) night(); else { K.sky(c, 560, y + 30, late ? '#e07a52' : '#f2a45e', late ? '#f2ac70' : '#f8cf8e', '#fdeccb'); K.sun(c, 520, y - (late ? 110 : 190), 30); }
    for (const [x, w, h] of [[330, 120, 92], [540, 104, 70], [120, 110, 80]]) { K.poly(c, [[x - w, y + 6], [x, y - h], [x + w, y + 6]], '#e2a868', null); K.poly(c, [[x, y - h], [x + w, y + 6], [x + w * 0.18, y + 6]], '#cb8c52', null); for (let i = 1; i < 5; i++) K.line(c, [[x - w * i / 5, y - h * (1 - i / 5)], [x + w * i / 5, y - h * (1 - i / 5)]], 'rgba(120,70,30,.2)', 2); }
    c.fillStyle = '#e8bd7c'; c.fillRect(0, y, 560, 570 - y); K.hills(c, 560, y + 12, 9, '#dcab66', { deep: 560 - y, seed: 2 }); for (let i = 0; i < 26; i++) K.oval(c, K.chance(i) * 560, y + 20 + K.chance(i + 50) * (530 - y), 4 + K.chance(i + 9) * 8, 1.4, 'rgba(150,95,45,.3)', null); K.palm(c, 290, y + 8, 92);
  } else { if (late > 1) night(); else { K.sky(c, 560, y + 30, ...(late ? ['#f08a6a', '#f8bc84', '#fff0c8'] : ['#74c2ec', '#c4e9f4', '#fff6dc'])); if (late) K.sun(c, 528, y - 60, 24); K.cloud(c, 330, y - 176, 0.7, late ? '#ffe2d0' : '#ffffff', late ? '#f4b8a0' : '#dcecf6'); K.cloud(c, 500, y - 206, 0.56, late ? '#ffe2d0' : '#ffffff', late ? '#f4b8a0' : '#dcecf6'); } const dim = (col) => (late > 1 ? K.mix(col, '#28386a', 0.52) : late ? K.mix(col, '#e09a5a', 0.24) : col); K.hills(c, 560, y - 18, 24, dim('#b4dc90'), { seed: 1, deep: 60 }); K.hills(c, 560, y - 2, 12, dim('#9ed078'), { seed: 5, deep: 40 }); K.meadow(c, 560, y + 6, 560 - y, dim('#86c65e'), 16); K.tree(c, 284, y + 4, 66); }
}
/** The wooden (or stone) frame of the well, the dark inside and the thin line in the middle. */
function frame(c, ruins) {
  const x = WELL.x - 13, y = WELL.y - 11, w = WELL.w + 26, h = WELL.h + 22, wood = ruins ? '#cdb48c' : '#b87a40', deep = K.darker(wood, 0.28), light = K.lighter(wood, 0.3), R = WELL.x + WELL.w, B = WELL.y + WELL.h;
  K.box(c, x + 3, y + 5, w, h, 12, 'rgba(50,24,8,.28)', null); const solid = A3.frame(c, WELL.x + WELL.w / 2, WELL.y + WELL.h / 2, 1, wood); if (!solid) { K.box(c, x, y, w, h, 12, wood, INK, 3); K.box(c, x + 3, y + 3, w - 6, h - 6, 10, null, light, 1.8); }
  if (!solid) for (let i = 1; i < 20; i++) for (const cx of [x + 6.8, x + w - 6.8]) if (i % 2) K.poly(c, [[cx, WELL.y + i * CS - 6], [cx + 3.2, WELL.y + i * CS], [cx, WELL.y + i * CS + 6], [cx - 3.2, WELL.y + i * CS]], deep, null); else K.oval(c, cx, WELL.y + i * CS, 1.6, 1.6, deep, null);
  const g = c.createLinearGradient(0, WELL.y, 0, B); g.addColorStop(0, ruins ? '#4a3a34' : '#46342a'); g.addColorStop(1, ruins ? '#2f2526' : '#2c1f1a'); c.fillStyle = g; c.fillRect(WELL.x, WELL.y, WELL.w, WELL.h);
  for (let r = 0; r < H; r++) for (let k = 0; k < W; k++) if ((r + k) % 2) { c.fillStyle = 'rgba(255,226,180,.05)'; c.fillRect(WELL.x + k * CS, WELL.y + r * CS, CS, CS); }
  const m = WELL.x + WELL.w / 2; c.fillStyle = 'rgba(255,232,170,.16)'; c.fillRect(m - 3, WELL.y, 6, WELL.h); for (let v = WELL.y + 3; v < B - 8; v += 15) K.line(c, [[m, v], [m, v + 8]], '#ffe39a', 2); K.poly(c, [[m - 7, WELL.y - 8], [m + 7, WELL.y - 8], [m, WELL.y + 3]], '#ffd84a', INK, 1.8);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(WELL.x, WELL.y, WELL.w, 5); c.fillRect(WELL.x, WELL.y, 4, WELL.h); K.box(c, WELL.x - 1.5, WELL.y - 1.5, WELL.w + 3, WELL.h + 3, 3, null, INK, solid ? 1.6 : 2.8); K.box(c, R, B, 0, 0, 0, null, null);
}
/** The signs that never change: where the next pieces wait, and the box. */
function signs(c, ruins, box) {
  const col = ruins ? '#dcc49a' : '#cf9552', n = box ? NEXT : { ...NEXT, w: 280 }; K.box(c, n.x + 2, n.y + 5, n.w, n.h, 10, 'rgba(50,24,8,.25)', null); if (!A3.sign(c, n.x, n.y, n.w, n.h, col)) { K.box(c, n.x, n.y, n.w, n.h, 10, col, INK, 2.6); K.line(c, [[n.x + 8, n.y + 4.5], [n.x + n.w - 8, n.y + 4.5]], K.lighter(col, 0.35), 2.4); K.box(c, n.x + 8, n.y + 23, n.w - 16, n.h - 31, 7, '#3a2a22', INK, 2.2); } K.label(c, 'Next', n.x + 32, n.y + 13, 17, K.TEXT); K.arrow(c, n.x + n.w - 22, n.y + 13, 9, 'left', '#ffd84a');
  if (!box) return; const b = BOX; K.box(c, b.x + 2, b.y + 6, b.w, b.h - 2, 8, 'rgba(50,24,8,.25)', null); const solid = A3.sign(c, b.x, b.y, b.w, b.h, '#d9a35e'); if (!solid) { K.box(c, b.x, b.y, b.w, b.h, 8, '#d9a35e', INK, 2.8); for (const y of [b.y + 24, b.y + 47]) K.line(c, [[b.x + 3, y], [b.x + b.w - 3, y]], '#a8713c', 2); K.box(c, b.x + 8, b.y + 23, b.w - 16, b.h - 31, 6, '#4a3220', INK, 2.2); }
  if (!solid) for (const [x, y] of [[5, 5], [b.w - 5, 5], [5, b.h - 5], [b.w - 5, b.h - 5]]) K.oval(c, b.x + x, b.y + y, 2, 2, '#6a4420', null); K.label(c, 'Box', b.x + 34, b.y + 13, 17, K.TEXT); K.keycap(c, 'C', b.x + b.w - 20, b.y + 12, 9.5);
}

// ---------------------------------------------------------------- the building
const look3 = (ruins) => (ruins ? { wall: ['#e0c090', '#d4b07c', '#e8cc9e'], roof: '#3a9a94', trim: '#fff0cc', door: '#7a4a28', flag: '#e8583e' } : { wall: ['#e58a58', '#dc7c4a', '#eb9c70'], roof: '#c8483a', trim: '#fff4dc', door: '#5a7a3a', flag: '#3f8ad0' });
const HIGH = [0, 88, 132, 84, A2.HIGH2[4], A2.HIGH2[5], A2.HIGH2[6]];
/** Half the width of the wall of building `lv` at height y. */
const half = (lv, y) => (lv > 3 ? A2.half2(lv, y) : lv === 2 ? 46 - y * 0.13 : lv === 3 ? 84 : 72);
/** Courses of bricks from the ground up: `done` of them. */
function courses(c, lv, n, done, cols, L) {
  if (A3.wall(c, lv, done / n * HIGH[lv], HIGH[lv], L)) return;
  const ch = HIGH[lv] / n; for (let i = 0; i < done; i++) { const y = -(i + 1) * ch, a = half(lv, -y), k = Math.round(a / 8.5), bw = a * 2 / k, band = lv === 2 && Math.floor(i / (n / 4)) % 2 ? ['#fff4e2', '#f4e6d0', '#fffaf0'] : lv === 6 ? A2.floors(i, n, cols) : cols; for (let q = -1; q < k; q++) { const x0 = Math.max(-a, -a + (q + (i % 2 ? 0.5 : 0)) * bw), x1 = Math.min(a, -a + (q + 1 + (i % 2 ? 0.5 : 0)) * bw); if (x1 - x0 < 1) continue; K.box(c, x0 + 0.5, y + 0.5, x1 - x0 - 1, ch - 1, 1.4, band[(i * 5 + q + 7) % 3], null); } }
  if (done > 0) { const y = -done * ch, a = half(lv, -y), b = half(lv, 0); K.poly(c, [[-b, 0], [-a, y], [a, y], [b, 0]], null, INK, 2.6); }
}
/** Where the five parts of each building stand, their size, and the silly thing that stands there after a wrong order. */
const PARTS = [null,
  [['door', 0, -22, 44, 'fish'], ['window', -46, -46, 30, 'melon'], ['window', 46, -46, 30, 'cake'], ['roof', 0, -88, 100, 'umbrella'], ['flag', 0, -138, 40, 'carrot']],
  [['door', 0, -22, 44, 'fish'], ['round', 0, -76, 26, 'melon'], ['deck', 0, -132, 60, 'cake'], ['lamp', 0, -152, 56, 'umbrella'], ['flag', 0, -186, 34, 'carrot']],
  [['gate', 0, -26, 52, 'fish'], ['tower', -84, 0, 60, 'cake'], ['tower', 84, 0, 60, 'toadstool'], ['clock', 0, -64, 30, 'melon'], ['flag', 0, -112, 44, 'carrot']],
  A2.PARTS2[4], A2.PARTS2[5], A2.PARTS2[6],
];
function part(c, name, x, y, s, L, t, lit) {
  if (A3.part(c, name, x, y, L, t, lit)) return;
  if (name === 'door' || name === 'gate') { const w = name === 'gate' ? 25 : 16, h = name === 'gate' ? 48 : 42; K.shape(c, () => { c.moveTo(x - w - 4, 0); c.lineTo(x - w - 4, -h + w); c.arc(x, -h + w, w + 4, Math.PI, 0); c.lineTo(x + w + 4, 0); }, L.trim); K.shape(c, () => { c.moveTo(x - w, 0); c.lineTo(x - w, -h + w); c.arc(x, -h + w, w, Math.PI, 0); c.lineTo(x + w, 0); }, name === 'gate' ? '#5a4030' : L.door); if (name === 'gate') { for (const q of [-14, -5, 5, 14]) K.line(c, [[x + q, -1], [x + q, -h + 8 + Math.abs(q) * 0.5]], '#c8a060', 2.6); for (const q of [-12, -26]) K.line(c, [[x - w + 2, q], [x + w - 2, q]], '#c8a060', 2.6); } else { K.oval(c, x + 9, -17, 2.4, 2.4, '#ffd84a', INK, 1.4); K.line(c, [[x, -3], [x, -h + 3]], K.darker(L.door, 0.3), 1.8); } }
  else if (name === 'window') { K.box(c, x - 14, y - 15, 28, 30, 3, L.trim); K.box(c, x - 10, y - 11, 20, 22, 2, lit ? '#ffe88a' : '#a8def2', INK, 2); K.line(c, [[x, y - 11], [x, y + 11]], INK, 2); K.line(c, [[x - 10, y], [x + 10, y]], INK, 2); K.box(c, x - 16, y + 13, 32, 7, 2, '#b8713c', INK, 1.8); for (const q of [-10, 0, 10]) K.oval(c, x + q, y + 11, 4, 4, q ? '#f07a9a' : '#ffd84a', INK, 1.3); }
  else if (name === 'round') { K.oval(c, x, y, 14, 14, L.trim); K.oval(c, x, y, 9.5, 9.5, lit ? '#ffe88a' : '#a8def2', INK, 2); K.line(c, [[x, y - 9], [x, y + 9]], INK, 1.8); K.line(c, [[x - 9, y], [x + 9, y]], INK, 1.8); }
  else if (name === 'clock') { K.oval(c, x, y, 16, 16, L.trim); K.oval(c, x, y, 12, 12, '#fffdf4', INK, 1.8); K.line(c, [[x, y], [x, y - 8]], INK, 2.4); K.line(c, [[x, y], [x + 6, y + 2]], C.red, 2.2); }
  else if (name === 'roof') { K.box(c, x + 24, y - 64, 15, 34, 2, '#b8644a'); K.box(c, x + 21, y - 69, 21, 8, 2, L.trim); K.poly(c, [[x - 86, y + 5], [x - 52, y - 44], [x + 52, y - 44], [x + 86, y + 5]], L.roof); K.inside(c, () => { c.moveTo(x - 86, y + 5); c.lineTo(x - 52, y - 44); c.lineTo(x + 52, y - 44); c.lineTo(x + 86, y + 5); }, () => { for (let r = 0; r < 4; r++) for (let q = -7; q < 8; q++) K.arc(c, x + q * 14 + (r % 2 ? 7 : 0), y - 40 + r * 12, 7, 0.1, Math.PI - 0.1, K.darker(L.roof, 0.28), 2); K.line(c, [[x - 48, y - 41], [x + 48, y - 41]], K.lighter(L.roof, 0.4), 3); }); if (lit) for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; K.oval(c, x + 32 + Math.sin(u * 5) * 5, y - 74 - u * 30, 5 + u * 7, 5 + u * 6, `rgba(255,255,255,${0.7 * (1 - u)})`, null); } }
  else if (name === 'deck') { K.box(c, x - 42, y - 5, 84, 10, 3, L.trim); for (let q = -36; q <= 36; q += 12) K.line(c, [[x + q, y - 5], [x + q, y - 18]], INK, 2.2); K.line(c, [[x - 40, y - 18], [x + 40, y - 18]], INK, 3.4); }
  else if (name === 'lamp') { if (lit) for (const q of [-1, 1]) K.poly(c, [[x, y], [x + q * 110, y - 26 + Math.sin(t * 1.4) * 8], [x + q * 110, y + 16 + Math.sin(t * 1.4) * 8]], 'rgba(255,240,150,.55)', null); K.box(c, x - 19, y - 14, 38, 29, 3, lit ? '#fff0a0' : '#cfeaf4'); for (const q of [-7, 7]) K.line(c, [[x + q, y - 13], [x + q, y + 14]], INK, 2); K.shape(c, () => { c.moveTo(x - 25, y - 13); c.quadraticCurveTo(x, y - 46, x + 25, y - 13); }, L.roof); }
  else if (name === 'tower') { K.box(c, x - 21, -122, 42, 122, 2, L.wall[2]); for (let i = 0; i < 7; i++) K.line(c, [[x - 18, -14 - i * 15], [x + 18, -14 - i * 15]], K.darker(L.wall[2], 0.16), 1.6); for (let i = 0; i < 7; i++) K.line(c, [[x - 6 + (i % 2) * 12, -14 - i * 15], [x - 6 + (i % 2) * 12, -29 - i * 15 < -120 ? -120 : -29 - i * 15]], K.darker(L.wall[2], 0.16), 1.6); K.box(c, x - 6, -84, 12, 22, 5, lit ? '#ffe88a' : '#4a5a7a', INK, 2); K.poly(c, [[x - 27, -120], [x, -172], [x + 27, -120]], L.roof); K.line(c, [[x - 16, -127], [x - 2, -156]], K.lighter(L.roof, 0.4), 3); }
  else if (name === 'flag') { const u = Math.sin(t * 4) * 3; K.line(c, [[x, y + 18], [x, y - 24]], INK, 5); K.line(c, [[x, y + 18], [x, y - 23]], '#fff0cc', 2); K.shape(c, () => { c.moveTo(x + 1, y - 22); c.quadraticCurveTo(x + 16, y - 28 + u, x + 32, y - 21 - u * 0.5); c.lineTo(x + 32, y - 3 - u * 0.5); c.quadraticCurveTo(x + 16, y - 9 + u, x + 1, y - 3); }, L.flag); K.star(c, x + 15, y - 14 + u * 0.4, 5.4, '#ffd84a', null, 1); }
}
/** The plan of a building: a pale shape with a broken line, so the child sees what is being built. */
function plan(c, lv) {
  const dash = (p, close = true) => { c.save(); c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); c.fillStyle = 'rgba(255,255,255,.3)'; if (close) c.fill(); c.setLineDash([6, 5]); c.lineCap = 'butt'; c.strokeStyle = '#3f78a8'; c.lineWidth = 2.2; c.stroke(); c.restore(); }, h = HIGH[lv], a = half(lv, h), b = half(lv, 0); if (lv > 3) { A2.plan2(dash, lv); return; }
  if (lv === 3) for (const q of [-1, 1]) dash([[q * 84 - 21, 0], [q * 84 - 21, -122], [q * 84, -172], [q * 84 + 21, -122], [q * 84 + 21, 0]]); dash([[-b, 0], [-a, -h], [a, -h], [b, 0]]); if (lv === 1) dash([[-86, -84], [-52, -132], [52, -132], [86, -84]]); if (lv === 2) { dash([[-42, -132], [-42, -146], [42, -146], [42, -132]]); dash([[-19, -146], [-19, -166], [0, -190], [19, -166], [19, -146]]); }
}
/** The building with its foot in the middle of (0, 0). grow: 0-1 of the wall; parts: 'right' | 'mended' | 'wrong' for each order; fresh: this one is just coming (0-1); only: just this part. */
/** The parts of the late buildings that move (the flag, the sails, the bell): the last picture keeps the rest as one still layer. */
const MOVING = { 4: [4], 5: [4], 6: [3, 4] };
function building(c, lv, ruins, { grow = 0, parts = [], t = 0, lit = false, glow = lit, fresh = -1, k = 1, only = null, still = false } = {}) {
  const L = look3(ruins), n = lv === 6 ? 20 : lv === 2 || lv === 5 ? 16 : 10; if (!lit) plan(c, lv); const list = PARTS[lv], one = (i) => { const p = list[i], v = parts[i], a = i === fresh ? K.clamp(k) : 1; if (!v || a <= 0) return; const drop = (1 - K.ease(Math.min(1, a * 1.25))) * -90;
    K.at(c, 0, drop, null, () => { if (drop) K.line(c, [[p[1], p[0] === 'tower' ? -170 : p[2] - 14], [p[1], -300]], INK, 2); if (v === 'wrong') { const y = /^(door|gate|shop)/.test(p[0]) ? -20 : p[0] === 'tower' ? -40 : p[2] - (p[0] === 'roof' ? 22 : 0), z = { roof: 104, tower: 74, lamp: 66, deck: 48, door: 50, gate: 58, column: 56, front: 88, spire: 78, sails: 74, cap: 66 }[p[0]] || (lv > 3 ? 50 : 40); K.item(c, p[4], p[1], y, z, { t }); } else (lv > 3 && p[0] !== 'flag' ? A2.part2 : part)(c, p[0], p[1], p[2], p[3], L, t, glow); }); };
  if (only !== null) { one(only); return; } const moves = still ? MOVING[lv] : [];
  if (lv === 3) for (const i of [1, 2]) if (parts[i] !== 'wrong') one(i); courses(c, lv, n, Math.round(K.clamp(grow) * n), L.wall, L); if (lv === 3 && grow >= 1 && !A3.merlons(c, L)) for (let q = -3; q < 4; q++) K.box(c, q * 24 - 8, -97, 16, 15, 2, L.wall[0], INK, 2.2);
  list.forEach((_, i) => { if (!moves.includes(i) && (lv !== 3 || (i !== 1 && i !== 2) || parts[i] === 'wrong')) one(i); });
}

// ---------------------------------------------------------------- the board
export function boardArt(g) {
  A3.want();
  const ruins = g.theme === 'ruins', L = g.rules, lv = g.level, fx = new K.Fx(), who = ruins ? HOST_FACES.Tobias : HOST_FACES.Max, A = { grow: 0, shT: 9 };
  const late = () => (lv === 6 ? (g.n > 3 ? 2 : g.n > 1 ? 1 : 0) : 0), scaleOf = () => A2.zoomOf(lv, A.grow);
  const back = K.layer(560, 560, (c) => { place(c, ruins, GROUND, late()); K.shadow(c, SITE, GROUND + 5, 116, 10, 0.24); if (!A3.deck(c, SITE, GROUND, ruins ? '#d8b27c' : '#cf9a5c')) K.poly(c, [[SITE - 112, GROUND + 9], [SITE - 100, GROUND - 1], [SITE + 104, GROUND - 1], [SITE + 112, GROUND + 9]], ruins ? '#cfa870' : '#c8a878', INK, 2.2); frame(c, ruins); signs(c, ruins, L.box); });
  const house = K.layer(YARD.w + 10, 230, (c) => { const sh = g.shown && !g.shown.gap && !g.shown.again && !g.shown.step.trial && !g.shown.step.extra, k = sh ? K.clamp((A.shT - 0.15) / 0.55) : 1; K.at(c, SITE - YARD.x, GROUND - YARD.y, { s: scaleOf() }, () => building(c, lv, ruins, { glow: late() > 1, grow: A.grow, parts: g.parts.map((v, i) => (i === 4 && k >= 1 ? '' : v)), fresh: sh ? g.parts.length - 1 : -1, k })); });
  const strip = K.layer(280, 34, (c) => { K.card(c, 0, 0, 280, 28, { r: 12, lw: 2.2, lift: 2 }); K.steps(c, 18, 14, Array.from({ length: S.ROUNDS }, (_, i) => (g.parts[i] === 'mended' ? 'right' : g.parts[i] || (i === g.parts.length ? 'now' : ''))), 21, 6.4); K.line(c, [[128, 5], [128, 23]], '#d8c49a', 2); const dig = L.ruin, n = dig ? g.dug() : Math.min(g.rows, g.need); K.label(c, `${dig ? 'Dig' : 'Rows'} ${n} / ${g.need}`, 138, 15, 16, K.TEXT, { align: 'left', max: 79 }); if (g.need > 6) { const w = 48 / g.need; for (let i = 0; i < g.need; i++) K.box(c, 224 + i * w, 8, w - 0.8, 13, 1, i < n ? (dig ? A2.GOLD : '#e58a58') : dig ? A2.OLDC : '#efe6cf', null); K.box(c, 223, 7, 49, 15, 3, null, INK, 1.8); } else for (let i = 0; i < g.need; i++) K.box(c, 224 + (i % 6) * 8.6, 9, 7, 11, 1.6, i < g.rows ? '#e58a58' : '#efe6cf', i < g.rows ? INK : '#c4b490', 1.4); });
  const shelf = K.layer(SHELF.w, SHELF.h + 4, (c) => { K.box(c, 2, 4, SHELF.w, SHELF.h - 4, 8, 'rgba(50,24,8,.22)', null); if (!A3.shelf(c, SHELF.w / 2, (SHELF.h - 4) / 2, ruins ? '#f2e2bf' : '#f8d9a6')) { K.box(c, 0, 0, SHELF.w, SHELF.h - 4, 8, ruins ? '#ead9b4' : '#f0cd96', INK, 2.6); K.line(c, [[8, 4.5], [SHELF.w - 8, 4.5]], 'rgba(255,255,255,.6)', 2.4); } if (g.phase === 'gap' && g.picked < 0) K.label(c, 'Từ trên kệ: con nhớ từ nào hợp?', SHELF.w / 2, 21, 15.5, '#5a3410', { weight: 700, max: 262 }); else if (g.word) { K.stamp(c, 'book', 22, 20, 26); K.para(c, g.word.word, 40, 2, 126, 38, { max: 20, min: 15, col: '#1f4f94', align: 'left' }); K.para(c, g.word.vi, 172, 3, 102, 36, { max: 15, min: 11, col: '#5a2f08', align: 'left' }); } else K.label(c, 'Xóa một hàng: được một từ mới', SHELF.w / 2, 21, 15.5, '#5a3410', { weight: 700, max: 262 }); });
  const pads = K.layer(560, 70, (c) => K.at(c, 0, -494, null, () => PADS.forEach((b, i) => { const drop = b.code === 'Space'; K.button(c, b, '', { tone: drop ? 'green' : 'cream', icon: (d) => { if (i < 2) K.arrow(d, 0, 0, 15, i ? 'right' : 'left', C.orange); else if (drop) { K.arrow(d, 0, -3, 14, 'down', '#ffffff'); K.line(d, [[-13, 15], [13, 15]], '#ffffff', 4); } else { K.arc(d, 0, 1, 12, -2.4, 2.4, INK, 7); K.arc(d, 0, 1, 12, -2.4, 2.4, C.blue, 4); K.poly(d, [[-14, -15], [0, -12], [-10, 0]], C.blue, INK, 1.8); } } }); })));
  Object.assign(A, { last: 0, land: 0, age: 9, sh: null, shT: 0, q: null, qT: 0, strip: '', shelf: '|false', held: 0, heldT: 9, grow: 0, joy: 0, over: 0, house: '', late: 0, scene: null, home: 9, cat: null, cellar: 0, mole: 0 });
  const cellAt = (x, y) => [WELL.x + x * CS, WELL.y + y * CS];
  function follow(t) {
    const dt = K.clamp(t - A.last, 0, 0.1); A.last = t; fx.update(dt); A.age += dt; A.shT += dt; A.qT += dt; A.heldT += dt; A.joy = Math.max(0, A.joy - dt); A.grow += (K.clamp((L.ruin ? g.dug() : g.rows) / g.need) - A.grow) * Math.min(1, dt * 5);
    if (g.landed && g.landed.id !== A.land) { A.land = g.landed.id; A.age = 0; const r = g.landed; for (const [x, y] of r.cells) if (y >= 0 && !r.cells.some((q) => q[0] === x && q[1] === y + 1)) fx.puff(...cellAt(x + 0.5, y + 1), 2, '#d8c4a4', 9); if (r.rows) { const ys = [...new Set(r.burst.map((i) => Math.floor(i / W)))]; for (const y of ys) for (let i = 0; i < 5; i++) fx.sparkle(...cellAt(i * 2 + 1, y + 0.5), 2, 24, i % 2 ? '#fff6c8' : '#ffd84a'); fx.word(r.rows > 1 ? `${r.rows} rows!` : '+1 row', WELL.x + WELL.w / 2, WELL.y + (ys[0] || 10) * CS - 6, '#b8480a', 26); if (r.cracked) fx.splash(...cellAt(5, ys[0] || 18), 12, '#c8c4ba'); A.joy = 1.2; } }
    if (g.held && g.held.id !== A.held) { A.held = g.held.id; A.heldT = 0; fx.puff(BOX.x + BOX.w / 2, BOX.y + 50, 6, '#f4e0b8', 20); }
    if (g.shown !== A.sh) { A.sh = g.shown; A.shT = 0; A.fired = false; } if (g.order !== A.q) { A.q = g.order; A.qT = 0; } if (A.sh && A.sh.ok && !A.sh.gap && A.shT > 0.5 && !A.fired) { A.fired = true; fx.confetti(SITE, 300, 18, 0.8); }
    if (g.over) { A.over += dt; if (A.over > 0.4 && !A.party && g.result && g.result.goal) { A.party = true; fx.confetti(280, 430, 40, 1.2); } }
    const lt = late(); if (lt !== A.late) { A.late = lt; back.redraw(); A.house = ''; } scenes(dt, t); const s = `${g.parts}|${g.rows}|${L.ruin ? g.dug() : ''}`; if (s !== A.strip) { A.strip = s; strip.redraw(); } const w = `${g.word ? g.word.id : ''}|${g.phase === 'gap' && g.picked < 0}`; if (w !== A.shelf) { A.shelf = w; shelf.redraw(); }
  }
  /** What happens beside the pieces (levels 4-6): dust, stars and small jumps when a scene begins or reaches its moment. */
  function scenes(dt) {
    const sc = g.scene; if (sc !== A.scene) { A.scene = sc; A.hit = false; if (sc && sc.kind === 'gold') for (const [x, y] of BL.cells(g.piece)) fx.sparkle(...cellAt(x + 0.5, y + 0.5), 5, 34); if (sc && sc.kind === 'rise') for (const x of sc.open ? [] : sc.cols) fx.puff(...cellAt(x + 0.5, H - 0.4), 8, '#c4a27a', 26); if (sc && sc.kind === 'chest') fx.confetti(SITE + 40, 330, 22, 0.8); }
    if (sc && !A.hit && ((sc.kind === 'hammer' && sc.t > hitAt(sc)) || (sc.kind === 'rise' && sc.t > 0.45))) { A.hit = true; if (sc.kind === 'hammer' && sc.hit) for (let i = 0; i < W; i += 2) fx.splash(...cellAt(i + 1, sc.hit.y + 0.5), 4, A2.OLDC, 0.8); if (sc.kind === 'rise') { for (const [x, y] of sc.out) fx.puff(...cellAt(x + 0.5, y + 0.5), 3, '#d8c4a4', 24); for (let i = 1; i < W; i += 2) fx.puff(...cellAt(i, H - 0.2), 3, '#a5743f', 22); } }
    if (g.cat) A.cat = g.cat; if (g.catHome) A.home += dt; else A.home = 0; if (g.sunk) A.cellar = Math.min(1, A.cellar + dt * 0.7); A.mole = g.mole ? Math.min(1, A.mole + dt * 1.6) : 0;
  }
  const hitAt = (s) => (s.by ? 0.72 : 0.12);
  /** How far each brick is from its place while the wall moves, and the bricks that are leaving. */
  function moving(c) {
    const sc = g.scene; if (!sc) return null;
    if (sc.kind === 'rise' && sc.out) { const u = K.ease(K.clamp((sc.t - 0.5) / 0.9)), q = K.clamp(sc.t / 0.45); if (q < 1) for (const [x, y, k] of sc.out) put(c, k, ...cellAt(x, y), CS, 1 - q); return { b: g.board, dy: () => (1 - u) * S.RISE * CS }; }
    if (sc.kind === 'sink' && sc.gone) { const u = K.ease(K.clamp((sc.t - 0.4) / 1.3)); sc.gone.forEach((k, i) => { if (k) put(c, k, WELL.x + i % W * CS, WELL.y + (H - S.SINK + Math.floor(i / W)) * CS + u * S.SINK * CS); }); return { b: g.board, dy: () => -(1 - u) * S.SINK * CS }; }
    if (sc.kind === 'hammer' && sc.hit) { const h = hitAt(sc); if (sc.t < h) return { b: sc.was, dy: () => 0 }; const q = K.clamp((sc.t - h) / 0.2), u = K.ease(K.clamp((sc.t - h - 0.16) / 0.2)); if (q < 1) sc.hit.cells.forEach((k, x) => { if (k) put(c, k, ...cellAt(x, sc.hit.y), CS, 1 - q * 0.9); }); return { b: g.board, dy: (y) => (y <= sc.hit.y ? -(1 - u) * CS : 0) }; }
    return null;
  }
  /** The cat on the wall, the lock of the chest, the light in the columns that an order spoke of (never before the piece is down). */
  function onWall(c, t) {
    const sh = g.shown && !g.shown.gap && !g.shown.again ? g.shown : null, cx = L.ruin ? S.chestAt(g.wall) : -1; if (cx >= 0) A2.lockAt(c, WELL.x + (cx + 1) * CS, WELL.y + (Math.floor(g.board.indexOf(S.CHEST) / W) + 0.5) * CS, CS, t);
    if (g.cat) { const top = Math.min(S.topOf(g.wall, g.cat.x), S.topOf(g.wall, g.cat.x + 1)), x = WELL.x + (g.cat.x + 1) * CS, y = WELL.y + top * CS; if (g.scene && g.scene.kind === 'cat') { K.star(c, x, y - 10, 38 + Math.sin(t * 5) * 4, 'rgba(255,236,150,.35)', null, 1, 10, 0.72, t * 0.5); K.arrow(c, x, y - 58 + Math.sin(t * 6) * 5, 15, 'down', '#ffd84a'); } if (g.cat.up) K.animal(c, 'cat', x, y + 2 - Math.abs(Math.sin(t * 7)) * 12, 44, { t, mood: 'sad', shade: false }); else A2.catNap(c, x, y + 1, t); }
    const cols = sh ? (sh.col >= 0 ? [sh.col] : sh.ok && sh.q.rise ? sh.q.rise : []) : g.scene && g.scene.kind === 'rise' ? g.scene.cols : [], good = sh ? sh.ok : g.scene && g.scene.open; for (const x of cols) { K.box(c, WELL.x + x * CS, WELL.y, CS, WELL.h, 4, good ? 'rgba(150,240,130,.2)' : 'rgba(255,120,90,.2)', good ? '#a8f08a' : '#ff8a6a', 2.4); K.arrow(c, WELL.x + (x + 0.5) * CS, WELL.y + 18 + Math.sin(t * 7) * 3, 10, 'down', good ? '#a8f08a' : '#ff8a6a'); }
  }
  function wallOf(c) {
    const mv = moving(c); if (mv) { for (let i = 0; i < W * H; i++) if (mv.b[i]) { const y = Math.floor(i / W), [px, py] = cellAt(i % W, y); put(c, mv.b[i], px, py + mv.dy(y)); } return; }
    const r = g.landed, busy = r && r.rows > 0, gone = busy && A.age < 0.24, down = busy && !gone && A.age < 0.42 ? 1 - K.ease((A.age - 0.24) / 0.18) : 0, lifting = g.lifting > 0 && g.took, u = lifting ? K.clamp((2 - g.lifting - 0.35) / 1.3) : 0, b = lifting ? g.took : gone ? r.full : g.board, set = gone ? new Set(r.burst) : null;
    for (let i = 0; i < W * H; i++) { const k = b[i]; if (!k) continue; const x = i % W, y = Math.floor(i / W), [px, py] = cellAt(x, y); if (set && set.has(i)) { const q = K.clamp((A.age - Math.abs(x - 4.5) * 0.014) / 0.17); put(c, k, px, py, CS, 1 - q * 0.9); K.box(c, px + 1, py + 1, CS - 2, CS - 2, 4, `rgba(255,250,220,${0.75 * (1 - q)})`, null); } else if (lifting && y < H / 2) put(c, k, px, py - K.ease(u) * 250); else put(c, k, px, py - (down && !lifting ? r.fell[i] * CS * down : 0)); }
    if (lifting) { const y = WELL.y + H / 2 * CS - K.ease(u) * 250; K.line(c, [[WELL.x + 6, y + 3], [WELL.x + WELL.w - 6, y + 3]], '#f0a030', 6); for (const q of [6, WELL.w - 6]) K.line(c, [[WELL.x + q, y + 3], [WELL.x + WELL.w / 2, WELL.y - 40]], '#fff0cc', 2.4); }
    if (r && !busy && A.age < 0.16) for (const [x, y] of r.cells) { const [px, py] = cellAt(x, y); K.box(c, px + 1, py + 1, CS - 2, CS - 2, 4, `rgba(255,255,255,${0.4 * (1 - A.age / 0.16)})`, null); }
  }
  function falling(c, t) {
    const p = g.piece; if (!p || g.over || g.lifting > 0 || (g.scene && g.scene.kind !== 'cat' && g.scene.kind !== 'gold')) return; const cs = BL.cells(p), hang = g.quiet > 0 || g.shown || g.phase !== 'play' || !!g.scene;
    if (!hang && p.gold) for (const y of new Set(BL.cells(BL.drop(g.board, p)).map((q) => q[1]))) if (y >= 0) K.box(c, WELL.x + 2, WELL.y + y * CS + 2, WELL.w - 4, CS - 4, 4, 'rgba(255,216,74,.16)', 'rgba(255,226,120,.5)', 1.4);
    if (!hang) for (const [x, y] of BL.cells(BL.drop(g.board, p))) if (y >= 0) { const [px, py] = cellAt(x, y); K.box(c, px + 2, py + 2, CS - 4, CS - 4, 4, 'rgba(255,255,255,.08)', K.lighter(BCOL[p.k + 1], 0.3), 1.6); }
    if (hang) { const xs = cs.map((q) => q[0]), top = Math.min(...cs.map((q) => q[1])), mx = WELL.x + (Math.min(...xs) + Math.max(...xs) + 1) / 2 * CS; if (top > 0) K.line(c, [[mx, WELL.y], [mx, WELL.y + top * CS]], '#fff0cc', 2.6); }
    cs.forEach(([x, y], i) => { if (y >= 0) { if (p.gold) { const [u, v] = cellAt(x, y); K.box(c, u - 4, v - 4, CS + 8, CS + 8, 8, `rgba(255,226,110,${0.3 + 0.15 * Math.sin(t * 6)})`, null); } } }); cs.forEach(([x, y], i) => { if (y >= 0) put(c, kindOf(p, i), ...cellAt(x, y)); }); if (p.gold) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1, [x, y] = cellAt(...cs[(i * 2 + Math.floor(t * 0.9 + i / 3)) % 4]); K.star(c, x + CS * K.chance(i + 3), y + CS * 0.3, 7 * Math.sin(u * Math.PI), '#ffffff', null, 1, 4, 0.3); } if (hang && !g.shown) { const xs = cs.map((q) => q[0]), ys = cs.map((q) => q[1]), a = 0.5 + 0.5 * Math.sin(t * 5), [x0, y0] = cellAt(Math.min(...xs), Math.max(0, Math.min(...ys))), [x1, y1] = cellAt(Math.max(...xs) + 1, Math.max(...ys) + 1); K.box(c, x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6, 7, null, `rgba(255,236,150,${0.45 + a * 0.45})`, 2.6); }
  }
  function waiting(c) {
    const n = L.box ? NEXT : { ...NEXT, w: 280 }, big = L.box ? 12 : 16, gap = (n.w - 20) / 3; g.queue.slice(0, 3).forEach((p, i) => { const s = i ? big - (L.box ? 1.5 : 3) : big; small(c, p, n.x + 10 + gap * (i + 0.5), n.y + 43, s); }); K.box(c, n.x + 11, n.y + 26, gap - 2, n.h - 37, 5, null, '#ffd84a', 2);
    if (L.box) { if (g.box) { const k = K.pop(K.clamp(A.heldT / 0.3)); K.at(c, BOX.x + BOX.w / 2, BOX.y + 43, { s: Math.max(0.05, k), a: g.swapped ? 0.6 : 1 }, () => small(c, g.box, 0, 0, 14)); } else K.label(c, 'empty', BOX.x + BOX.w / 2, BOX.y + 43, 15, '#c8a878', { weight: 700 }); }
  }
  const strong = (q) => (q ? q.hints : []);
  function card(c, t) {
    const sh = g.shown && !g.shown.gap ? g.shown : null, o = g.order, q = o ? o.q : null, talk = A.qT < 2.4 && !sh; let s = q ? q.text : g.lifting > 0 ? g.note : g.note, name = q ? (o.step.trial ? `${g.hostName}: just a try, no points` : o.step.extra ? `${g.hostName}: once more!` : `${g.hostName}: order ${Math.min(g.n + (sh && !sh.again ? 0 : 1), S.ROUNDS)} of ${S.ROUNDS}`) : `${g.hostName} says…`;
    if (g.phase === 'gap') { const done = g.picked >= 0, full = done ? g.gap.text.replace('___', g.gap.card.word) : g.gap.text; sayCard(c, 14, 8, 532, 82, full, { look: who, name: done ? 'The whole sentence:' : 'Which word fits?', t, right: 58, max: 20, min: 15, marks: done ? [g.gap.card.word] : [] }); return; }
    if (g.phase === 'choose') { s = S.CHOOSE; name = `${g.hostName} says…`; }
    const mo = q && q.who === 'mole'; if (mo) name = name.replace(g.hostName, 'The mole'); (mo ? A2.moleCard : sayCard)(c, 14, 8, 532, 82, s, { look: who, name, t, talk, mood: sh ? (sh.ok ? 'glad' : 'calm') : 'happy', tone: q ? 'sun' : 'paper', right: 58, max: 21, min: 15, marks: sh && !sh.ok ? [sh.mark] : g.helper && q && !sh ? strong(q) : [], style: sh ? 'glow' : 'line' });
    const bans = q && g.level === 6 && q.bans ? q.bans.length : 0;      // on level 6 what must not happen is one of the things to do; it is done when the rest is
    if (q && q.musts.length + bans > 1) { const n = Math.min(5, q.musts.length + bans), k = sh && sh.ok ? n : o.watch.count; for (let i = 0; i < n; i++) { const x = 466 - (n - i) * 17; if (i < k) K.tick(c, x, 25, 7); else K.oval(c, x, 25, 6, 6, '#fffdf4', '#a8662a', 2); } }
  }
  function yard(c, t) {
    const sh = g.shown && !g.shown.gap ? g.shown : null, scored = sh && !sh.again && !sh.step.trial && !sh.step.extra, silly = sh && !sh.ok && !sh.again, up = sh && sh.ok;
    const k = scored ? K.clamp((A.shT - 0.15) / 0.55) : 1, id = `${Math.round(A.grow * 16)}|${g.parts}|${k}`;      // drawn again only while something changes; the flag moves in the wind
    if (id !== A.house) { A.house = id; house.redraw(); } house.draw(c, YARD.x, YARD.y); if (g.parts[4] && k >= 1) K.at(c, SITE, GROUND, { s: scaleOf() }, () => building(c, lv, ruins, { grow: 1, parts: g.parts, t, only: 4, lit: true }));
    K.person(c, who, 304, GROUND + 14, 96, { t, mood: g.lifting > 0 ? 'oh' : silly ? 'calm' : up || A.joy ? 'glad' : g.order && A.qT < 2.4 ? 'talk' : 'happy', arm: g.lifting > 0 ? 'cover' : silly ? 'hips' : up || A.joy ? 'up' : g.order ? 'point' : 'down', hop: up || A.joy ? Math.abs(Math.sin(t * 8)) * 0.2 : 0 });
    friends(c, t);
    if (g.phase === 'gap' || g.phase === 'choose') { K.card(c, YARD.x, YARD.y, YARD.w, 226, { r: 16 }); }
    if (g.phase === 'gap') { g.gap.opts.forEach((o, i) => { const done = g.picked >= 0, ok = i === g.gap.a, bad = i === g.picked && !ok; K.button(c, ANSWERS[i], o.word, { key: String(i + 1), px: 22, tone: 'sun', state: done ? (ok ? 'right' : bad ? 'wrong' : 'off') : 'normal', k: K.clamp(A.shT / 0.5) }); }); return; }
    if (g.phase === 'choose') { g.choice.forEach((k, i) => { K.button(c, CHOICES[i], '', { tone: 'blue', icon: (d) => { small(d, { k, stone: -1 }, 0, -16, 19); K.keycap(d, String(i + 1), 0, 52, 13); } }); }); return; }
  }
  const DEN = [524, GROUND + 9], CAT = [352, GROUND + 18], HOARD = [528, GROUND + 14];
  /** The cat, the mole, the chest and the cellar in the yard; the hammer over the well. */
  function friends(c, t) {
    const sc = g.scene, q = g.order && !g.shown ? g.order.q : null; if (A.cellar > 0) A2.cellar(c, SITE, GROUND + 3, A.cellar);
    if (g.opened && L.ruin) { const k = sc && sc.kind === 'chest' ? K.ease(K.clamp((sc.t - 0.25) / 0.9)) : 1, x = K.clamp(1 - k), px = HOARD[0] - x * 330, py = HOARD[1] - x * 10 - Math.sin(k * Math.PI) * 150, s = 50 + Math.sin(k * Math.PI) * 44; if (k < 1 || (sc && sc.kind === 'chest')) K.star(c, px, py - s * 0.45, s * 0.9, 'rgba(255,236,150,.45)', null, 1, 10, 0.7, t * 0.5); K.item(c, 'chest', px, py - s * 0.45, s, { t }); }
    if (g.catHome && A.cat) { const k = K.ease(K.clamp(A.home / 0.8)), x0 = WELL.x + (A.cat.x + 1) * CS; if (k < 1) K.animal(c, 'cat', x0 + (CAT[0] - x0) * k, 330 + (CAT[1] - 330) * k - Math.sin(k * Math.PI) * 90, 42, { t, shade: false }); else K.animal(c, 'cat', ...CAT, 40, { t, hop: A.joy ? Math.abs(Math.sin(t * 8)) * 0.3 : 0 }); }
    if (g.mole) { const big = sc && sc.kind === 'mole', u = big ? K.ease(K.clamp((sc.t - 2.6) / 0.6)) : 1; A2.mole(c, 420 + (DEN[0] - 420) * u, DEN[1], 1.08 - 0.52 * u, { t, k: A.mole, talk: !!big || (!!q && q.who === 'mole' && A.qT < 2.4), wave: !!big, mood: g.shown && !g.shown.gap && !g.shown.ok ? 'calm' : 'happy' }); if (g.order && (g.order.q.rise || []).length > 1 && g.order.q.who === 'mole') A2.mole(c, DEN[0] - 48, DEN[1] + 6, 0.5, { t: t + 1, girl: true, k: K.clamp(A.qT * 2) }); }
  }
  /** What Max says about the piece: above the confetti, so that it can always be read. */
  function verdict(c) {
    const sh = g.shown && !g.shown.gap ? g.shown : null; if (g.lifting > 0) { K.bubble(c, YARD.x, YARD.y, YARD.w, 84, 318, 330); richText(c, g.craneLine, YARD.x + 12, YARD.y + 4, YARD.w - 24, 76, { max: 20, min: 15, align: 'center' }); }
    const sc = g.scene, big = sc && sc.kind === 'mole'; if (sc && !sc.quiet && !g.lifting) K.at(c, 330, 330, { s: Math.max(0.05, K.pop(sc.t / 0.25)) }, () => K.at(c, -330, -330, null, () => { K.bubble(c, YARD.x, YARD.y, YARD.w, 76, big ? 420 : 318, big ? 336 : 330, { tone: 'sun' }); richText(c, sc.line, YARD.x + 12, YARD.y + 4, YARD.w - 24, 68, { max: 20, min: 15, align: 'center' }); }));
    if (sc && sc.kind === 'hammer' && sc.by && sc.hit) A2.hammerAt(c, WELL.x + WELL.w - 6, WELL.y + (sc.hit.y + 0.5) * CS, K.clamp(sc.t / 0.85));
    const tip = sh && g.order && g.order.q.who === 'mole' ? [508, 396] : [318, 330]; if (sh) K.at(c, 330, 330, { s: Math.max(0.05, K.pop(A.shT / 0.25)) }, () => K.at(c, -330, -330, null, () => { K.bubble(c, YARD.x, YARD.y, YARD.w, 84, ...tip, { tone: sh.ok ? 'good' : 'paper' }); richText(c, sh.line, YARD.x + 12, YARD.y + 4, YARD.w - 24, 76, { max: 20, min: 15, align: 'center', col: sh.ok ? '#145a28' : K.TEXT }); }));
    if (sh && g.gain) K.at(c, YARD.x + YARD.w - 22, YARD.y + 88, { s: Math.max(0.05, K.pop(K.clamp((A.shT - 0.3) / 0.3))) }, () => { K.badge(c, '', 0, 0, 24, C.good); K.label(c, `+${g.gain}`, 0, 0.5, 18, '#ffffff'); });
  }
  const dusky = () => lv === 6 && !!(g.result && g.result.goal), site = (c, f) => K.at(c, 280, 526, { s: lv === 6 ? 0.57 : lv === 5 ? 0.9 : 0.88 }, f);
  const skies = K.layer(560, 560, (c) => { if (dusky()) { K.at(c, 0, 82, null, () => { place(c, ruins, GROUND, 3); }); return; } if (A3.yard(c, ruins, 520, 0)) return; K.sky(c, 560, 540, ruins ? '#f2a45e' : '#74c2ec', ruins ? '#f8cf8e' : '#c4e9f4', '#fff6dc'); K.hills(c, 560, 500, 14, ruins ? '#dcab66' : '#9ed078', { seed: 5, deep: 60 }); c.fillStyle = ruins ? '#e8bd7c' : '#86c65e'; c.fillRect(0, 520, 560, 40); });
  const ready = K.layer(560, 560, (c) => site(c, () => building(c, lv, ruins, { grow: 1, parts: g.parts, t: 0, lit: true, still: true })));
  function end(c, t) {
    const r = g.result || { goal: false }, win = r.goal, last = lv === 6, dusk = last && win ? 2 : 0; K.veil(c, 560, 560, 0.18 * K.clamp(A.over * 3)); K.card(c, 60, 306, 440, 244, { r: 20, tone: 'sky' }); K.inside(c, () => c.rect(66, 312, 428, 232), () => { skies.draw(c); if (dusk) A2.fireworks(c, A.over, [[170, 376, 42], [404, 366, 50], [214, 342, 34], [350, 340, 34], [456, 420, 34]]); if (lv > 3 && win) { ready.draw(c); for (const i of MOVING[lv]) site(c, () => building(c, lv, ruins, { grow: 1, parts: g.parts, t, lit: true, only: i })); } else site(c, () => building(c, lv, ruins, { grow: win ? 1 : A.grow, parts: g.parts, t, lit: win })); });
    if (lv === 4) { K.animal(c, 'cat', 366, 540, 44, { t }); if (g.opened) K.item(c, 'chest', 186, 518, 48, { t }); } if (lv === 5 || (last && win)) { A2.mole(c, 196, 536, 0.6, { t, wave: win }); A2.mole(c, 366, 536, 0.6, { t: t + 1.3, girl: true, wave: win }); } if (last && win) { K.animal(c, 'cat', 232, 542, 34, { t }); K.person(c, 'vy', 402, 540, 76, { t: t + 1, mood: 'glad', arm: 'up', flip: true }); }
    K.person(c, who, 126, 538, 98, { t, mood: win ? 'glad' : 'happy', arm: win ? 'up' : 'wave' }); K.person(c, 'nam', 436, 538, 88, { t, flip: true, mood: win ? 'glad' : 'happy', arm: win ? 'up' : 'wave', hop: win ? Math.abs(Math.sin(t * 5)) * 0.2 : 0 }); fx.draw(c);
    levelEnd(c, g.levelRow, { title: win ? 'Finished!' : `${g.right} / ${S.ROUNDS}`, line: win ? (g.helped ? (L.ruin ? S.DUG_FOR_YOU : S.HELPED) : S.READY[lv] || 'The building is ready. You are a real builder!') : g.tired ? S.FULL : 'Nearly! Read my orders to the very last word.', mask: g.result ? levelMask(r) : 0, pts: g.score + g.right * 100 + g.bonus + g.parts.filter((x) => x === 'mended').length * 50, k: A.over / 0.35, t, y: 36, h: 250 });
  }
  return (c, t) => {
    follow(t); back.draw(c); if (g.lifting > 0 || g.scene) K.inside(c, () => c.rect(WELL.x, WELL.y, WELL.w, WELL.h), () => wallOf(c)); else wallOf(c); if (g.over) { end(c, t); return; } onWall(c, t); falling(c, t); waiting(c); strip.draw(c, 270, 178); yard(c, t); shelf.draw(c, SHELF.x, SHELF.y); if (g.wordT > 3) K.box(c, SHELF.x, SHELF.y, SHELF.w, SHELF.h - 4, 8, null, `rgba(255,216,74,${g.wordT - 3})`, 5); pads.draw(c, 0, 494); fx.draw(c); verdict(c); card(c, t); hearAt(c); goOn(c, g, 473);
  };
}

// ---------------------------------------------------------------- the pictures of the idea cards, the map
const well = (c, x, y, n, m, s, line = true) => { A3.want(); K.box(c, x - 5, y - 5, n * s + 10, m * s + 10, 6, '#b87a40'); c.fillStyle = '#3a2a22'; c.fillRect(x, y, n * s, m * s); if (line) for (let v = y + 2; v < y + m * s - 5; v += 12) K.line(c, [[x + n * s / 2, v], [x + n * s / 2, v + 6]], '#ffe39a', 2); };
const lay = (c, k, cells, x, y, s) => cells.forEach(([u, v]) => put(c, k, x + u * s, y + v * s, s));
export const ideaArt = [
  (c, t, ruins) => { K.at(c, 0, -300, null, () => place(c, ruins)); well(c, 118, 12, 10, 8, 18); const u = t % 3.2, y = Math.min(4.9, u * 3.4), y2 = Math.min(4.9, Math.max(0, u - 1.3) * 3.4); lay(c, 7, [[0, 7], [1, 7], [2, 7], [2, 6]], 118, 12, 18); lay(c, 6, [[7, 7], [8, 7], [9, 7]], 118, 12, 18); lay(c, 5, [[0, 0], [1, 0], [1, 1], [2, 1]], 118 + 18, 12 + Math.floor(y) * 18, 18); if (u > 1.3) lay(c, 4, [[1, 0], [2, 0], [0, 1], [1, 1]], 118 + 7 * 18, 12 + Math.floor(y2) * 18 + 18, 18); K.label(c, 'left', 60, 84, 24, K.TEXT, { halo: '#fff8e0' }); K.label(c, 'right', 358, 84, 24, K.TEXT, { halo: '#fff8e0' }); K.arrow(c, 60, 114, 15, 'right'); K.arrow(c, 358, 114, 15, 'left'); },
  (c, t, ruins) => { K.at(c, 0, -300, null, () => place(c, ruins)); const u = t % 3, k = K.ease(K.clamp((u - 0.5) / 0.7)); well(c, 34, 14, 6, 8, 17, false); lay(c, 2, [[0, 7], [1, 7], [0, 6], [1, 6]], 34, 14, 17); lay(c, 3, [[4, 7], [5, 7], [5, 6]], 34, 14, 17); K.at(c, 262, 16, { s: 1.4 }, () => { K.box(c, 0, 0, 104, 92, 8, '#d9a35e', INK, 2.4); K.box(c, 9, 26, 86, 56, 6, '#4a3220', INK, 2); K.label(c, 'Box', 34, 14, 18); K.keycap(c, 'C', 82, 13, 10); }); K.at(c, 85 + k * 250, 48 + k * 44 - Math.sin(k * Math.PI) * 34, { r: k * 0.2 - 0.0 }, () => lay(c, 1, [[0, 0], [1, 0], [2, 0], [3, 0]], -34, -9, 18)); if (u < 0.9 || k >= 1) K.arrow(c, 212, 96, 22, 'right'); },
  (c, t, ruins) => { K.at(c, 0, -300, null, () => place(c, ruins)); const step = Math.floor(t / 1.1) % 4; [['a stone', S.STONE], ['one row', S.CRACKED], ['two rows', 0]].forEach(([s, k], i) => { const x = 24 + i * 134, on = step >= i; K.at(c, 0, 0, { a: on ? 1 : 0.35 }, () => { well(c, x, 34, 5, 3, 21, false); lay(c, 6, [[0, 2], [1, 2], [3, 2]], x, 34, 21); lay(c, 4, [[4, 2]], x, 34, 21); if (k) put(c, k, x + 42, 76, 21); else K.star(c, x + 52, 86, 13 + Math.sin(t * 6) * 1.5, '#ffe27a'); K.label(c, s, x + 52, 124, 18, K.TEXT, { halo: '#fff8e0' }); if (i) K.arrow(c, x - 19, 66, 11, 'right'); }); }); },
];
ideaArt.push(...A2.ideas({ ground: (c, ruins) => K.at(c, 0, -300, null, () => place(c, ruins)), well, lay, building }));
/** The ground of the level map. */
const GROUNDS = {};
export function mapScene(c, t, theme) { const ruins = theme === 'ruins', id = ruins ? 'r' : 'v'; A3.want(); if (!GROUNDS[id]) GROUNDS[id] = K.layer(560, 560, (d) => { if (!A3.map(d, ruins)) { K.at(d, 0, -230, null, () => { place(d, ruins); }); d.fillStyle = ruins ? '#dcab66' : '#86c65e'; d.fillRect(0, 320, 560, 240); } for (const [lv, x, y, s] of [[1, 236, 194, 0.4], [6, 443, 194, 0.24]]) K.at(d, x, y, { s }, () => building(d, lv, ruins, { grow: 1, parts: ['right', 'right', 'right', 'right', 'right'], lit: true })); }); GROUNDS[id].draw(c); }
