// (22/12, turn 142) The pictures of the deeper Gem Mine: three caves with their own colours, the wall of rocks, the things that stand in it, the
// big stones, the notes and the diary. painter(g, place) only reads the game (ui/deep/mine.js) and keeps the motion. The rocks and the cut gems
// follow the old board (ui/art/works.js), whose parts are not exported. What only levels 4 and 5 need is in mine_art2.js (late: latePainter of that file).
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import * as M from '../../core/deep/mine.js';
import { sayCard, richText, hearAt, levelEnd, levelMask } from '../levels.js';
import { readTime } from '../speech.js';

const { TAU, chance } = K, N = M.N; export const DEEP = '#1d1638', SPARK = '#ffe27a', W = 560;
export const FLINT = { ...K.LOOKS.grandpa, hat: 'miner', beard: 'short', cut: 'short', top: '#7a6a4a' }, GARNET = { ...K.LOOKS.grandpa, glasses: false, beard: 'full', cut: 'side', hat: 'miner', kind: 'apron', apron: '#8a4f2a', top: '#f1e6d2', legs: '#6a5a3a' };
/** The colours of a cave: [wall behind, lighter, floor, rocks]. */
const TINTS = [['#3a2c66', '#54428c', '#6b4d5e', ['#9d8fc4', '#8c8cc0', '#a893b8', '#8595c4', '#9488b4']], ['#1f4a5c', '#2f6a78', '#5a5a52', ['#83b0b4', '#78a4b8', '#92b0a8', '#7c9cb4', '#8aa8ac']], ['#5a2744', '#84405a', '#6e4238', ['#cc9a94', '#bc8a98', '#d0a488', '#b48aa8', '#c49488']], ['#2c4a34', '#466c48', '#5e5a40', ['#a0b48a', '#94aa94', '#b0b088', '#8ca89c', '#a4ac88']]];
export const tintOf = (g) => (!g.step || g.step.trial ? 0 : g.step.extra ? 3 : g.step.no - 1);

// ---------------------------------------------------------------- cut gems
const ring = (n, r, turn = 0, sy = 1) => Array.from({ length: n }, (_, i) => [Math.cos(turn + i / n * TAU) * r, Math.sin(turn + i / n * TAU) * r * sy]);
/** A stone with a flat top (inner) and facets around it (outer): the light comes from the upper left. */
function facets(c, outer, inner, col) {
  const n = outer.length;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, mx = (outer[i][0] + outer[j][0]) / 2, my = (outer[i][1] + outer[j][1]) / 2, light = -(mx * 0.6 + my * 0.8) / 44; K.poly(c, [outer[i], outer[j], inner[j], inner[i]], light > 0 ? K.lighter(col, light * 0.75) : K.darker(col, -light * 0.42), null); }
  K.poly(c, inner, K.lighter(col, 0.3), 'rgba(255,255,255,.6)', 1.6); K.inside(c, () => inner.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))), () => K.poly(c, [[-50, -14], [20, -50], [34, -50], [-50, 12]], 'rgba(255,255,255,.55)', null)); K.poly(c, outer, null, K.INK, 3);
}
const CUT = {
  ruby: ['#ee3a55', (c, col) => facets(c, ring(10, 43, 0.31), ring(10, 24, 0.31), col)], emerald: ['#2fc07a', (c, col) => facets(c, [[-22, -40], [22, -40], [36, -26], [36, 26], [22, 40], [-22, 40], [-36, 26], [-36, -26]], [[-13, -26], [13, -26], [21, -17], [21, 17], [13, 26], [-13, 26], [-21, 17], [-21, -17]], col)],
  sapphire: ['#3a7cf0', (c, col) => { const o = [[0, -46], [17, -20], [31, 2], [30, 22], [15, 38], [-15, 38], [-30, 22], [-31, 2], [-17, -20]]; facets(c, o, o.map(([x, y]) => [x * 0.52, y * 0.52 + 5]), col); }], diamond: ['#c4ecfa', (c, col) => K.item(c, 'gem', 0, 0, 100, { col })],
  small0: ['#ffb53a', (c, col) => facets(c, ring(6, 42, -Math.PI / 2), ring(6, 22, -Math.PI / 2), col)], small1: ['#c78af8', (c, col) => facets(c, ring(6, 42, 0), ring(6, 22, 0), col)], small2: ['#ff86b8', (c, col) => facets(c, ring(6, 42, -Math.PI / 2), ring(6, 22, -Math.PI / 2), col)],
};
const kept = new Map();
/** A gem by its name, about size wide, from a kept picture. */
export function jewel(c, name, x, y, size, o = {}) {
  const id = `${name}|${size}`, half = size * 0.6; let l = kept.get(id); if (!l) { if (kept.size > 60) kept.clear(); kept.set(id, l = K.layer(half * 2, half * 2, (d) => K.at(d, half, half, { s: size / 92 }, () => { if (!P.pic(d, 'mi_' + name)) CUT[name][1](d, CUT[name][0]); }), 1.4)); }
  K.at(c, x, y, o, () => l.draw(c, -half, -half));
}
const littleOf = (i) => `small${i % 3}`;

// ---------------------------------------------------------------- the things in the wall and what sits behind the rocks (boxes of 100, standing on y = 40)
const wheel = (c, x, y, r) => { if (P.pic(c, 'mi_wheel', x, y, r / 9)) return; K.oval(c, x, y, r, r, '#6e788e'); K.line(c, [[x - r * 0.6, y], [x + r * 0.6, y]], '#c4ccda', 2); K.line(c, [[x, y - r * 0.6], [x, y + r * 0.6]], '#c4ccda', 2); };
const THING = {
  lamp: (c) => { K.oval(c, 0, -2, 40, 40, 'rgba(255,214,120,.34)', null); K.item(c, 'lantern', 0, -2, 92, { lit: true }); },
  ladder: (c) => { for (const x of [-22, 14]) K.box(c, x, -46, 9, 88, 3, '#c98a4c'); for (let y = -36; y < 36; y += 17) K.box(c, -26, y, 52, 7, 3, '#e6b070', K.INK, 2.4); },
  cart: (c) => { K.shape(c, () => { c.moveTo(-42, -18); c.lineTo(42, -18); c.lineTo(32, 24); c.lineTo(-32, 24); }, '#c8743c', K.INK, 3); for (const x of [-20, 0, 20]) K.line(c, [[x * 1.1, -12], [x * 0.9, 20]], '#8a4420', 2.6); K.box(c, -47, -25, 94, 11, 5, '#aab4c8', K.INK, 3); wheel(c, -19, 30, 12); wheel(c, 19, 30, 12); },
  bucket: (c) => { K.arc(c, 0, -14, 30, Math.PI + 0.12, -0.12, K.INK, 6); K.arc(c, 0, -14, 30, Math.PI + 0.12, -0.12, '#9aa6bc', 2.6); K.shape(c, () => { c.moveTo(-33, -14); c.lineTo(33, -14); c.lineTo(23, 38); c.quadraticCurveTo(0, 44, -23, 38); }, '#6aa6d8', K.INK, 3); K.oval(c, 0, -14, 33, 9, '#3a6a94', K.INK, 3); K.line(c, [[-29, 5], [29, 5]], '#3f79a8', 3); K.line(c, [[-20, -2], [-15, 32]], 'rgba(255,255,255,.6)', 4); },
  drum: (c) => { K.shape(c, () => { c.moveTo(-36, -16); c.lineTo(-36, 26); c.quadraticCurveTo(0, 46, 36, 26); c.lineTo(36, -16); }, '#d8443c', K.INK, 3); for (let k = 0; k < 4; k++) K.line(c, [[-36 + k * 18, k % 2 ? 0 : -4], [-27 + k * 18, 34 + (k % 3 ? 3 : 0)], [-18 + k * 18, k % 2 ? -4 : 0]], '#ffe9a8', 2.6); K.oval(c, 0, -16, 36, 12, '#fff6e2', K.INK, 3); K.line(c, [[-30, -46], [2, -18]], K.INK, 7); K.line(c, [[-30, -46], [2, -18]], '#e6b070', 3.4); K.line(c, [[30, -48], [6, -14]], K.INK, 7); K.line(c, [[30, -48], [6, -14]], '#e6b070', 3.4); for (const [x, y] of [[-30, -46], [30, -48]]) K.oval(c, x, y, 6, 6, '#fff6e2', K.INK, 2.4); },
  barrel: (c) => { const o = () => { c.moveTo(-24, -40); c.quadraticCurveTo(-42, 0, -24, 40); c.quadraticCurveTo(0, 46, 24, 40); c.quadraticCurveTo(42, 0, 24, -40); }; K.shape(c, o, '#c07a40', K.INK, 3); K.inside(c, o, () => { for (const x of [-18, -6, 7, 19]) K.line(c, [[x * 0.8, -40], [x * 1.25, 0], [x * 0.8, 44]], '#8a5226', 2.2); for (const y of [-24, 20]) { K.line(c, [[-44, y], [44, y]], K.INK, 11); K.line(c, [[-44, y], [44, y]], '#9aa6bc', 6); } }); K.oval(c, 0, -40, 24, 7, '#e0a060', K.INK, 3); K.shape(c, o, null, K.INK, 3); },
  shovel: (c) => K.at(c, 0, 0, { r: 0.42 }, () => { K.box(c, -4.5, -38, 9, 48, 3, '#d8a060', K.INK, 2.8); K.box(c, -15, -50, 30, 13, 6, '#c8443a', K.INK, 2.8); K.shape(c, () => { c.moveTo(-19, 6); c.lineTo(19, 6); c.quadraticCurveTo(21, 34, 0, 48); c.quadraticCurveTo(-21, 34, -19, 6); }, '#b4c0d4', K.INK, 3); K.line(c, [[-9, 13], [-7, 30]], '#ffffff', 3.4); K.line(c, [[0, 10], [0, 26]], '#7c88a0', 2.4); }),
  helmet: (c) => { K.shape(c, () => { c.moveTo(-38, 22); c.bezierCurveTo(-40, -44, 40, -44, 38, 22); }, '#ffc93a', K.INK, 3); K.box(c, -7, -30, 14, 34, 7, '#ffe184', K.INK, 2.4); K.box(c, -46, 16, 92, 14, 7, '#f0b020', K.INK, 3); K.oval(c, 0, 6, 13, 13, '#fffbe0', K.INK, 3); K.oval(c, 0, 6, 6.5, 6.5, SPARK, null); K.bend(c, [-28, 6], [-26, -14], [-14, -22], 'rgba(255,255,255,.8)', 4); },
};
const PIC = {
  boot: (c) => { if (P.pic(c, 'mi_boot')) return; K.shape(c, () => { c.moveTo(-20, -40); c.lineTo(8, -40); c.lineTo(10, 4); c.quadraticCurveTo(38, 6, 38, 28); c.lineTo(-22, 28); }, '#9a5a30', K.INK, 3); K.box(c, -25, 27, 66, 9, 4, '#5a3420', K.INK, 2.8); K.box(c, -24, -44, 36, 10, 4, '#c88a54', K.INK, 2.6); for (const y of [-22, -10, 2]) K.line(c, [[0, y], [12, y - 3]], '#ffe9c0', 3); K.poly(c, [[26, 14], [34, 8], [36, 18]], '#ffd9b0', K.INK, 2); },
  mole: (c, t) => { const b = Math.sin(t * 2.4) * 2; if (P.has('mi_mole')) K.at(c, 0, 40, { sy: 1 - b * 0.012 }, () => P.pic(c, 'mi_mole', 0, -40)); else { K.oval(c, 0, 10 + b * 0.4, 31, 31 - b * 0.4, '#5c4a5a', K.INK, 3); K.oval(c, 0, 20, 19, 17, '#8a7484', null); for (const k of [-1, 1]) { K.arc(c, k * 11, -2, 5, 0.3, Math.PI - 0.3, '#1c1016', 2.8); K.oval(c, k * 27, 26, 10, 7, '#f4b8b0', K.INK, 2.4, k * 0.5); } K.oval(c, 0, 8, 9, 6.4, '#ff9aa4', K.INK, 2.4); } for (let i = 0; i < 2; i++) { const u = (t * 0.45 + i / 2) % 1, e = 4 + u * 4; K.at(c, 22 + u * 14, -18 - u * 22, { a: Math.sin(Math.PI * u) }, () => K.line(c, [[-e, -e], [e, -e], [-e, e], [e, e]], '#ffffff', 3)); } },
  sandwich: (c) => { if (P.pic(c, 'mi_sandwich')) return; K.shape(c, () => { c.moveTo(-40, 26); c.lineTo(38, 26); c.lineTo(38, 12); c.lineTo(-40, 12); }, '#f0c888', K.INK, 3); K.shape(c, () => { c.moveTo(-44, 12); c.quadraticCurveTo(-30, 20, -20, 12); c.quadraticCurveTo(-8, 20, 4, 12); c.quadraticCurveTo(18, 20, 42, 11); c.lineTo(38, 4); c.lineTo(-40, 4); }, '#7cc450', K.INK, 2.4); K.box(c, -40, -3, 78, 8, 3, '#f26a5a', K.INK, 2.4); K.box(c, -39, -10, 76, 8, 2, '#ffd84a', K.INK, 2.4); K.shape(c, () => { c.moveTo(-40, -10); c.bezierCurveTo(-42, -34, 8, -36, 14, -30); c.quadraticCurveTo(14, -22, 22, -22); c.quadraticCurveTo(24, -14, 34, -15); c.lineTo(38, -10); }, '#e6b070', K.INK, 3); },
  snail: (c, t) => K.animal(c, 'snail', 0, 38, 84, { t, shade: false }), frog: (c, t) => K.animal(c, 'frog', 0, 38, 84, { t, shade: false, mood: 'oh' }), clock: (c, t) => K.item(c, 'clock', Math.sin(t * 40) * 1.6, 0, 80, { r: Math.sin(t * 34) * 0.08 }), teapot: (c) => K.item(c, 'teapot', 0, 0, 84), umbrella: (c) => K.item(c, 'umbrella', 0, 0, 84),
};
export const drawThing = (c, name, x, y, size, o = {}) => K.at(c, x, y, { s: size / 100, ...o }, () => { if (!P.pic(c, 'mi_' + name)) THING[name](c); });

// ---------------------------------------------------------------- the rock face, in cells of 78 (scaled to the wall)
/** There are eight rocks (mi_rock0 to mi_rock7, tools/boards/ruins_parts.py has the same outlines); neighbours are never the same. */
const shapeOf = (i) => (i * 3 + Math.floor(i / N)) % 8;
const outlineOf = (n) => { const i = shapeOf(n), j = (k, d) => (chance(i * 11 + k) - 0.5) * d; return [[-30 + j(1, 8), -38], [j(2, 14), -39], [29 + j(3, 8), -37], [38, -28 + j(4, 9)], [39, 3 + j(5, 14)], [37, 28 + j(6, 8)], [28 + j(7, 8), 38], [-4 + j(8, 14), 39], [-29 + j(9, 8), 37], [-38, 28 + j(10, 9)], [-39, -3 + j(11, 14)], [-37, -29 + j(12, 8)]]; };
const stoneOf = (i, tint) => { const x = i % N, y = Math.floor(i / N), near = (a, b, r) => K.clamp(1 - Math.hypot(x - a, y - b) / r), list = TINTS[tint][3]; return K.mix(list[Math.floor(chance(i * 7 + 3 + tint) * 5) % 5], '#f6c890', Math.max(near(4.9, 0, 3.2) * 0.5, near(-0.6, 3.6, 2.6) * 0.42)); };
/** The strong colour of the rocks of each cave. */
const RICH = ['#8a6ce0', '#3fa6c8', '#dc6a8c', '#7cba5c'];
export function block(c, i, tint) {
  const col = stoneOf(i, tint); if (P.pic(c, `mi_rock${shapeOf(i + tint * 25)}`, 0, 0, 1, { col: K.lighter(K.mix(col, RICH[tint], 0.38), 0.14) })) return; const pts = outlineOf(i + tint * 25), path = () => pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))), q = (k, d) => (chance(i * 13 + k + tint) - 0.5) * d, a = [-10 + q(1, 16), -10 + q(2, 12)], b = [13 + q(3, 14), 7 + q(4, 14)];
  K.poly(c, pts, col, null); K.inside(c, path, () => {
    for (const [p, h, l] of [[[[-44, -44], [44, -44], [22, -23 + q(5, 8)], a, [-24, 0]], 0.3, 1], [[[-44, -44], [-24, 0], [-22 + q(6, 8), 24], [-44, 44]], 0.14, 1], [[[44, -44], [22, -23 + q(5, 8)], b, [26, 25], [44, 44]], 0.13, 0], [[[-44, 44], [-22 + q(6, 8), 24], [2, 21], b, [26, 25], [44, 44]], 0.25, 0], [[a, [22, -23 + q(5, 8)], b, [2, 21]], 0.06, 1]]) K.poly(c, p, l ? K.lighter(col, h) : K.darker(col, h), null);
    K.line(c, [[a[0] + 5, a[1] + 11], [a[0] + 11, a[1] + 17], [a[0] + 9, a[1] + 25]], K.darker(col, 0.3), 1.8); for (let k = 0; k < 4; k++) K.oval(c, q(20 + k, 62), q(30 + k, 62), 1.7, 1.4, k % 2 ? K.lighter(col, 0.4) : K.darker(col, 0.3), null); K.line(c, pts.slice(-2).concat(pts.slice(0, 3)).map(([x, y]) => [x * 0.93, y * 0.93]), 'rgba(255,255,255,.42)', 2.4);
  }); K.poly(c, pts, null, '#2a1c3e', 3);
}
/** The hole that a broken rock leaves. lit: a thing stands in it, so there is light. */
export function hole(c, i, tint, lit = false) {
  const pts = outlineOf(i + tint * 25), path = () => pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))), base = TINTS[tint][0]; if (P.pic(c, lit ? 'mi_nook' : 'mi_hole', 0, 0, 1, { col: K.lighter(TINTS[tint][1], 0.2) })) return; K.poly(c, pts, lit ? '#b98a5a' : K.lighter(base, 0.16), null);
  K.inside(c, path, () => { K.poly(c, pts.map(([x, y]) => [x * 0.95 + 1, y * 0.93 + 3]), lit ? '#e9c890' : K.mix(base, '#120c22', 0.45), null); if (!lit) K.poly(c, pts.map(([x, y]) => [x * 0.84, y * 0.8 + 3]), K.mix(base, '#120c22', 0.6), null); else { K.oval(c, 0, -4, 34, 30, 'rgba(255,248,214,.75)', null); K.box(c, -44, 26, 88, 20, 0, '#c89a62', null); } for (let k = 0; k < 4; k++) if (!lit) K.oval(c, (chance(i * 5 + k) - 0.5) * 58, 31 + chance(i * 3 + k) * 4, 3 + chance(i + k) * 3.4, 2.6, K.lighter(base, 0.2), null); }); K.poly(c, pts, null, DEEP, 2.8);
}
/** How many small gems are around this rock. */
function clue(c, n, small) {
  if (small) { K.box(c, -2, -35, 36, 23, 9, DEEP, null); K.star(c, 8, -23.5, 6.8, SPARK, null, 1, 4, 0.3); K.label(c, String(n), 23, -23, 19, SPARK); return; }
  const col = n ? SPARK : '#b4a8dc'; K.star(c, -15, 0, 14, col, null, 1, 4, 0.28); K.star(c, -25, -13, 5, col, null, 1, 4, 0.28); K.star(c, -5, 13, 4, col, null, 1, 4, 0.28); K.label(c, String(n), 14, 1, 34, col);
}

// ---------------------------------------------------------------- the cave
function beam(c, x, y, w, h) { K.box(c, x, y, w, h, 5, '#8f5a34', K.INK, 2.6); const up = h > w; for (let k = 0; k < 3; k++) { const a = (k + 1) / 4; if (up) K.line(c, [[x + w * a, y + 12 + k * 17], [x + w * a, y + h * (0.5 + k * 0.14)]], '#6e4224', 1.8); else K.line(c, [[x + 14 + k * 40, y + h * a], [x + w * (0.5 + k * 0.16), y + h * a]], '#6e4224', 1.8); } K.line(c, up ? [[x + 3.6, y + 6], [x + 3.6, y + h - 6]] : [[x + 6, y + 3.6], [x + w - 6, y + 3.6]], '#b87a4a', 2); }
export const glow = (c, x, y, r, a, col = '255,206,110') => { const q = c.createRadialGradient(x, y, 4, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); };
function cave(c, tint, place) {
  P.want('b_mine'); if (P.scene(c, `mine_${tint + 1}`, 0, 0, W, W)) return;
  const [dark, light, floor] = TINTS[tint], g = c.createLinearGradient(0, 0, 0, W); g.addColorStop(0, dark); g.addColorStop(0.6, light); g.addColorStop(1, dark); c.fillStyle = g; c.fillRect(0, 0, W, W);
  for (let i = 0; i < 34; i++) { const x = chance(i * 3 + tint) * W, y = chance(i * 3 + 1) * W, r = 22 + chance(i * 3 + 2) * 34; K.poly(c, ring(6, r, chance(i) * 3, 0.7).map(([a, b]) => [x + a, y + b]), i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(10,6,26,.16)', null); }
  glow(c, 503, 176, 120, 0.42); glow(c, 48, 440, 120, 0.34);
  K.shape(c, () => { c.moveTo(-6, 498); c.quadraticCurveTo(140, 488, 280, 496); c.quadraticCurveTo(430, 502, 566, 490); c.lineTo(566, 566); c.lineTo(-6, 566); }, floor, DEEP, 2.4); for (let i = 0; i < 26; i++) K.oval(c, chance(i + 90) * W, 506 + chance(i + 120) * 50, 3 + chance(i) * 4, 2, i % 2 ? K.lighter(floor, 0.16) : K.darker(floor, 0.2), null);
  for (let x = 4; x < 130; x += 22) K.box(c, x, 543, 13, 12, 2, '#8f5a34', K.INK, 1.8); K.line(c, [[-4, 545], [132, 545]], K.INK, 6); K.line(c, [[-4, 545], [132, 545]], '#b9c2d4', 2.8);
  // the lift: two posts and a wheel
  K.box(c, 14, 146, 66, 346, 6, 'rgba(14,8,32,.5)', null); beam(c, 9, 140, 9, 356); beam(c, 76, 140, 9, 356); beam(c, 4, 132, 86, 12); for (let y = 186; y < 480; y += 44) K.line(c, [[19, y], [75, y]], 'rgba(143,90,52,.42)', 3);
  const { X0, Y0, S } = place, side = S * N; K.box(c, X0 - 6, Y0 - 6, side + 12, side + 12, 15, K.mix(dark, '#120c22', 0.4), DEEP, 3);
  for (const [x, y, z, col, r] of [[W - 14, 316, 38, '#6fd0ee', -1.4], [450, 512, 34, '#ff8fc0', 0.1]]) K.item(c, 'crystals', x, y, z, { col, r });
}
/** A cart on the rails; its heap is the number of gems so far. */
const HEAP = [[0, 0], [-17, 1], [17, 1], [-8, -9], [9, -9], [-26, 3], [26, 3], [0, -16], [-16, -11], [17, -11], [-9, -20], [9, -19], [0, -25], [-22, -8], [22, -8]];
function cart(c, x, y, gems, bump, turn) {
  K.at(c, x, y, { sy: 1 - bump * 0.12, sx: 1 + bump * 0.05 }, () => { for (let k = Math.min(gems, HEAP.length) - 1; k >= 0; k--) jewel(c, k % 4 === 2 ? 'ruby' : k % 4 === 3 ? 'emerald' : littleOf(k), HEAP[k][0], -42 + HEAP[k][1] * 0.58, 23, { r: (chance(k) - 0.5) * 1.1 });
    if (P.has('mi_tub')) { for (const k of [-21, 21]) K.at(c, k, -7, { r: turn }, () => wheel(c, 0, 0, 9)); P.pic(c, 'mi_tub'); return; }
    K.shape(c, () => { c.moveTo(-41, -35); c.lineTo(41, -35); c.lineTo(31, -8); c.lineTo(-31, -8); }, '#c8743c'); K.poly(c, [[-37, -20], [-33, -10], [33, -10], [37, -20]], '#a4562a', null); K.box(c, -45, -39, 90, 8, 4, '#aab4c8'); for (const k of [-22, 0, 22]) K.line(c, [[k * 1.1, -30], [k * 0.9, -10]], '#8a4420', 2); for (const k of [-19, 19]) K.at(c, k, -5, { r: turn }, () => wheel(c, 0, 0, 8)); });
}
/** Button, the bat of the diary: he sleeps at the ceiling and wakes up when a gem is found. */
export function bat(c, x, y, t, awake, s = 0.9) {
  const f = Math.sin(t * (awake ? 14 : 1.6)); K.at(c, x, y, { r: f * 0.03, s }, () => { if (P.has('mi_bat~sleep')) { for (const k of [-1, 1]) K.at(c, k * 5, 8, { flip: k < 0, r: awake ? -k * (0.5 + f * 0.3) : 0, sx: awake ? 1.35 : 0.72 }, () => P.pic(c, 'mi_bat~wing')); P.pic(c, awake ? 'mi_bat~awake' : 'mi_bat~sleep'); return; } K.line(c, [[-4, -2], [-4, -9]], K.INK, 2.4); K.line(c, [[4, -2], [4, -9]], K.INK, 2.4);
    for (const k of [-1, 1]) K.at(c, k * 5, 8, { flip: k < 0, r: awake ? -k * (0.5 + f * 0.3) : 0 }, () => K.shape(c, () => { c.moveTo(0, -9); c.quadraticCurveTo(awake ? 24 : 13, -8, awake ? 25 : 10, 17); c.quadraticCurveTo(awake ? 14 : 6, 8, 0, 14); }, '#8a5cae', K.INK, 2));
    K.oval(c, 0, 8, 9, 11.5, '#a878c8', K.INK, 2.2); for (const k of [-1, 1]) K.poly(c, [[k * 3, 30], [k * 10, 37], [k * 11, 26]], '#a878c8', K.INK, 2); K.oval(c, 0, 23, 11, 9.6, '#b98ad8', K.INK, 2.2); for (const k of [-1, 1]) if (awake) { K.oval(c, k * 4.4, 22, 3, 3.4, '#ffffff', null); K.oval(c, k * 4.4, 22, 1.8, 2.2, K.INK, null); } else K.bend(c, [k * 4.4 - 2.6, 22], [k * 4.4, 19.4], [k * 4.4 + 2.6, 22], K.INK, 1.7); K.bend(c, [-3, 17], [0, awake ? 12 : 15], [3, 17], K.INK, 1.7); });
}
/** A bat that flies the right way up: for the diary and the map. */
export function flying(c, x, y, t, s = 1) { const f = Math.sin(t * 12); K.at(c, x, y + f * 2, { s }, () => { if (P.has('mi_fly')) { for (const k of [-1, 1]) K.at(c, k * 6, 0, { flip: k < 0, r: k * f * 0.35 }, () => P.pic(c, 'mi_fly~wing')); P.pic(c, 'mi_fly'); return; } for (const k of [-1, 1]) K.at(c, k * 6, 0, { flip: k < 0, r: k * f * 0.35 }, () => K.shape(c, () => { c.moveTo(0, -4); c.quadraticCurveTo(16, -18, 32, -8); c.quadraticCurveTo(27, -2, 27, 6); c.quadraticCurveTo(20, 1, 15, 8); c.quadraticCurveTo(9, 2, 0, 8); }, '#8a5cae', K.INK, 2)); K.oval(c, 0, 2, 11, 12, '#b98ad8', K.INK, 2.2); for (const k of [-1, 1]) { K.poly(c, [[k * 2, -8], [k * 9, -18], [k * 10, -5]], '#a878c8', K.INK, 2); K.oval(c, k * 4.4, 0, 3, 3.4, '#ffffff', null); K.oval(c, k * 4.4, 0.4, 1.8, 2.2, K.INK, null); } K.bend(c, [-3.4, 6], [0, 9.5], [3.4, 6], K.INK, 1.8); }); }
/** Lines that open over the rock while the pickaxe hits it. */
function cracks(c, k) { const m = K.clamp(k) * 37; for (let a = 0; a < 5; a++) { const r = a * 1.26 + 0.5 + chance(a) * 0.4, x = Math.cos(r), y = Math.sin(r), f = (d, s) => [x * m * d - y * s, y * m * d + x * s], e = [f(0, 0), f(0.3, 4), f(0.55, -3), f(0.8, 3), f(1, 0)]; K.line(c, e.slice(0, 3), '#2a1c3e', 4); K.line(c, e.slice(2), '#2a1c3e', 2.4); } }
export const PAPER = ['#fff1c9', '#a5742f'];

// ---------------------------------------------------------------- the painter
export function painter(g, place, late = null) {
  const { X0, Y0, S, chalk, lift, tabs, opt } = place, Z = S / 82, HIT = 0.17, mid = (i) => [X0 + (i % N + 0.5) * S, Y0 + (Math.floor(i / N) + 0.5) * S], fx = new K.Fx(), CART = { x: 58, y: 547 };
  const A = { last: 0, cave: null, tint: -1, seen: [], digs: [], fly: [], heap: 0, joy: 0, bump: 0, shake: 9, msg: 0, msgT: 0, sh: null, shT: 0, seat: 320, from: 320, wake: 0, qT: 0 }, T = { now: 0 };
  const back = K.layer(W, W, (c) => cave(c, Math.max(0, A.tint), place)), bigs = () => g.cave.big || g.cave.notes;
  const wall = K.layer(W, W, (c) => { if (!g.cave) return; for (let i = 0; i < M.CELLS; i++) { const [x, y] = mid(i), o = g.open[i], kind = g.cave.wall[i]; K.at(c, x, y, { s: Z }, () => {
    if (kind === 'thing') { const name = Object.keys(g.cave.things).find((s) => g.cave.things[s] === i); hole(c, i, A.tint, true); if (M.WHO[name]) { late.lamp(c, name); return; } drawThing(c, name, 0, -9, 56); K.label(c, name, 0, 29, 18, '#3a2008', { halo: '#fff3d0' }); return; }
    if (!o) { block(c, i, A.tint); return; } hole(c, i, A.tint); if (g.cave.start >= 0) clue(c, M.sparkles(g.cave.wall, i), o !== 'none' || (g.pic && g.pic.i === i)); }); } });
  const send = (i, names) => { const [x, y] = mid(i); names.forEach((s, k) => A.fly.push({ x: x + k * 12 - 6, y, t: -k * 0.12, s })); };
  function follow(dt) {
    if (g.cave !== A.cave) { A.cave = g.cave; A.seen = [...g.open]; A.digs = []; const tint = tintOf(g); if (tint !== A.tint) { A.tint = tint; back.redraw(); } wall.redraw(); A.pic = null; }
    let dirty = false; for (let i = 0; i < M.CELLS; i++) if (g.open[i] !== A.seen[i]) { const was = A.seen[i]; dirty = true; A.seen[i] = g.open[i]; if (!was) A.digs.push({ i, t: 0, kind: g.open[i] }); if (g.open[i] === 'gem2') { send(i, [littleOf(i), littleOf(i + 1)]); const [x, y] = mid(i); fx.sparkle(x, y, 9, 46); A.joy = 1.4; } }
    if ((g.pic && g.pic.i) !== A.pic) { A.pic = g.pic && g.pic.i; dirty = true; } if (dirty) wall.redraw();
    for (const d of A.digs) { const was = d.t; d.t += dt; if (was < HIT && d.t >= HIT) { const [x, y] = mid(d.i); fx.puff(x, y, 7, K.lighter(stoneOf(d.i, A.tint), 0.3), 40); if (d.kind === 'gem') { fx.sparkle(x, y, 9, 42, '#fff2a8'); if (g.step && !g.step.trial) fx.word('+1', x - 8, y - 22, '#d9540e', 27); send(d.i, [littleOf(d.i)]); A.joy = 1.3; } else if (d.kind === 'big') { fx.sparkle(x, y, 16, 90, '#fff2a8'); fx.sparkle(x, y, 10, 50, '#ffffff'); A.joy = 2.2; if (g.cave.start >= 0 || (g.step && g.step.no)) send(d.i, Array(g.worthOf || 1).fill(g.found[g.found.length - 1])); } else if ((d.kind === 'none' || d.kind === 'joke') && g.shakes && g.why && g.why.i === d.i) { A.shake = 0; for (let k = 0; k < 5; k++) fx.puff(X0 + 40 + k * 68, Y0 + 4, 2, '#d8cce8', 16); } } }
    A.digs = A.digs.filter((d) => d.t < 0.8); for (const f of A.fly) { const was = f.t; f.t += dt / 0.8; if (was < 1 && f.t >= 1) { A.bump = 1; fx.sparkle(CART.x, CART.y - 40, 4, 22); } } A.fly = A.fly.filter((f) => f.t < 1); A.heap = Math.max(0, g.gems - A.fly.length);
    A.joy = Math.max(0, A.joy - dt); A.bump = Math.max(0, A.bump - dt * 3.4); A.shake += dt; A.wake = A.joy > 0 ? 2.4 : Math.max(0, A.wake - dt); if (g.msg && g.msg.no !== A.msg) { A.msg = g.msg.no; A.msgT = 0; } A.msgT += dt;
    const sh = g.shown || (g.lock ? 'lock' : null); if (sh !== A.sh) { A.sh = sh; A.shT = 0; } A.shT += dt; A.qT = g.phase === 'dig' ? A.qT + dt : g.phase === 'lift' ? 0 : A.qT; fx.update(dt);
    const to = g.phase === 'lift' ? 200 + (1 - g.liftT) * 90 : Math.max(236, Y0 + (Math.floor(g.sel / N) + 0.5) * S + 34); A.seat += (to - A.seat) * Math.min(1, dt * 8);
  }
  // ---- the note at the top
  function notes(c, t) {
    if (late) { late.notes(c, t, A); return; }
    const x = g.cave.notes[g.note], two = g.cave.notes.length > 1, hidden = !g.open[x.cell], talk = g.phase === 'dig' && A.qT < readTime(x.text), ps = g.cave.psText, why = g.why && g.why.note === g.note && g.phase === 'dig' ? g.why.mark : null, all = g.phase === 'reveal' && hidden, marks = all ? M.marksOf(x) : why || (g.helper ? M.marksOf(x) : []), style = all || why ? 'glow' : 'line', name = g.level < 3 ? (two ? `A note about the ${x.stone}` : "Flint's note") : '';
    K.card(c, 14, 6, 532, 124, { tone: PAPER }); K.line(c, [[534, 118], [524, 126]], '#d8b070', 2); const left = two ? 86 : 96, wd = 476 - left, h0 = ps ? 80 : 112, top = name ? 26 : 9;
    if (!two) K.stampPortrait(c, FLINT, 54, 66, 32, { mood: talk ? 'talk' : 'happy', t }); else tabs.forEach((b, k) => { const n = g.cave.notes[k], on = k === g.note; K.box(c, b.x, b.y, b.w, b.h, 11, on ? '#ffd873' : '#f3e2b4', on ? K.C.orange : '#b08a4a', on ? 3.4 : 2); jewel(c, n.stone, b.x + 26, b.y + 26, 34, { a: g.open[n.cell] ? 0.55 : 1 }); if (g.open[n.cell]) K.tick(c, b.x + 42, b.y + 42, 9); else if (!on) K.keycap(c, 'N', b.x + 42, b.y + 44, 8); });
    if (name) K.label(c, name, left, 23, 15, '#8a5a1c', { align: 'left' }); richText(c, x.text, left, top + 4, wd, h0 - top - 2, { max: g.level < 2 ? 24 : 21, min: 15, marks, style }); if (ps) { K.line(c, [[left, 89], [left + wd - 8, 89]], '#d8b070', 1.6); K.para(c, ps, left, 90, wd, 38, { max: 17, min: 15, align: 'left', col: '#6a3a86' }); }
    hearAt(c); const w = M.worth(g.shakes); if (hidden) { const p = A.shake < 0.7 ? 1 + Math.sin(A.shake * 22) * 0.12 * (0.7 - A.shake) : 1; jewel(c, x.stone, 496, 83, 30, { s: p }); K.label(c, `×${w}`, 526, 84, 21, w < 3 ? '#b02a10' : K.TEXT); if (w < 3) K.line(c, [[491, 72], [497, 80], [493, 86], [499, 95]], K.INK, 2.4); } else K.tick(c, 508, 84, 13);
  }
  function holes(c, t) {
    for (let i = 0; i < M.CELLS; i++) { const o = g.open[i]; if (!o || g.cave.wall[i] === 'thing') continue; const d = A.digs.find((q) => q.i === i), k = d ? K.pop(K.clamp((d.t - HIT) / 0.32)) : 1, [x, y] = mid(i), up = Math.sin(t * 2.6 + i) * 1.4; if (k <= 0) continue;
      if (o === 'big') { const b = bigs().find((n) => n.cell === i), s = b.stone; if (d) { const r = 30 + d.t * 60; glow(c, x, y, r * 1.4, 0.9 * (1 - d.t / 0.8), '255,240,170'); } jewel(c, s, x - 1, y + 3 + up * 0.7, 54, { s: k }); } else if (o === 'gem') jewel(c, littleOf(i), x - 5, y + 7 + up, 32, { s: k }); else if (o === 'gem2') { jewel(c, littleOf(i + 1), x + 8, y + 12 - up * 0.6, 27); jewel(c, littleOf(i), x - 12, y + 5 + up, 30); } else if (o === 'lock' || o === 'shut') K.stamp(c, 'lock', x - 4, y + 5, 42, { s: k, r: o === 'lock' ? Math.sin(t * 6) * 0.06 : 0, a: o === 'shut' ? 0.75 : 1 }); else if (o === 'joke') late.jack(c, x - 3, y + 6, 0.5 * k, t); else if (o === 'none' && g.pic && g.pic.i === i) K.at(c, x - 5, y + 8, { s: 0.42 * k }, () => PIC[g.pic.id](c, t));
      if ((o === 'big' || o === 'gem' || o === 'gem2') && Math.sin(t * 1.7 + i * 2.1) > 0.55) K.star(c, x - 15, y - 10 + up, (Math.sin(t * 1.7 + i * 2.1) - 0.55) * 20, '#ffffff', null, 1, 4, 0.26); }
    for (const i of g.chalk) { const [x, y] = mid(i); for (const k of [-1, 1]) { K.line(c, [[x - 19, y - 18 * k], [x - 4, y - 3 * k], [x + 19, y + 18 * k]], 'rgba(60,40,70,.45)', 9); K.line(c, [[x - 19, y - 18 * k], [x - 4, y - 3 * k], [x + 19, y + 18 * k]], '#ffffff', 5); } }
    const show = (i, col, lw, fill) => { const [x, y] = mid(i); K.at(c, x, y, { s: Z }, () => K.poly(c, outlineOf(i + A.tint * 25).map(([a, b]) => [a * 1.03, b * 1.03]), fill, col, lw)); };
    if (g.phase === 'reveal') for (const n of bigs()) if (!g.open[n.cell]) { const [x, y] = mid(n.cell), p = 0.5 + 0.5 * Math.sin(t * 5); show(n.cell, '#ffffff', 9, `rgba(255,236,140,${0.35 + p * 0.25})`); show(n.cell, K.C.orange, 4, null); jewel(c, n.stone, x, y, 40, { s: 0.94 + p * 0.1 }); }
    if (g.phase === 'dig' && !g.over) { const h = !g.keys && g.mx !== undefined ? Math.floor((g.mx - X0) / S) + Math.floor((g.my - Y0) / S) * N : g.sel, inside = g.keys || g.mx === undefined || (g.mx >= X0 && g.mx < X0 + N * S && g.my >= Y0 && g.my < Y0 + N * S); if (inside && h >= 0 && h < M.CELLS) { const p = 1 + Math.sin(t * 5) * 0.4; show(h, '#ffffff', 7 + p, null); show(h, g.tool === 'chalk' ? K.C.blue : K.C.orange, 4, g.open[h] || g.cave.wall[h] === 'thing' ? null : 'rgba(255,240,190,.2)'); } }
    for (const d of A.digs) { const [x, y] = mid(d.i); if (d.t < HIT) K.at(c, x + Math.sin(d.t * 90) * 1.5, y, { s: Z }, () => { block(c, d.i, A.tint); cracks(c, d.t / HIT * 1.2); }); else { const q = (d.t - HIT) / 0.6, o = outlineOf(d.i + A.tint * 25), col = stoneOf(d.i, A.tint); if (q < 1) for (let k = 0; k < 6; k++) { const a = o[k * 2], b = o[(k * 2 + 1) % 12], e = o[(k * 2 + 2) % 12], mx = (a[0] + b[0] + e[0]) / 4, my = (a[1] + b[1] + e[1]) / 4; K.at(c, x + mx * (1 + q * 1.5), y + my * (1 + q * 0.9) + q * q * 74, { r: (k % 2 ? 1 : -1) * q * 2.4, s: 0.6 * (1 - q * 0.45), a: K.clamp((1 - q) * 2) }, () => K.poly(c, [[a[0] - mx, a[1] - my], [b[0] - mx, b[1] - my], [e[0] - mx, e[1] - my], [-mx * 0.6, -my * 0.6]], k % 2 ? col : K.lighter(col, 0.22), '#2a1c3e', 2.8)); } }
      if (d.t < 0.36) { const s = d.t < HIT ? -1.15 + K.ease(d.t / HIT) * 1.35 : 0.2 - (d.t - HIT) * 1.4; K.at(c, x - 36, y + 24, { r: s, a: d.t > 0.28 ? (0.36 - d.t) / 0.08 : 1 }, () => K.stamp(c, 'pickaxe', 22, -26, 62)); } }
  }
  function side(c, t) {
    // the lift and the miner
    const y = A.seat, swing = A.digs.length && A.digs[A.digs.length - 1].t < 0.32, sad = A.shake < 1.2 || g.phase === 'reveal'; K.line(c, [[47, 146], [47, y - 82]], K.INK, 4.4); K.line(c, [[47, 146], [47, y - 82]], '#c9a060', 2); K.at(c, 47, 142, { r: y * 0.06 }, () => { if (P.pic(c, 'mi_pulley')) return; K.oval(c, 0, 0, 11, 11, '#aab4c8'); K.line(c, [[-7, 0], [7, 0]], '#66708a', 2.4); K.line(c, [[0, -7], [0, 7]], '#66708a', 2.4); }); K.line(c, [[24, y], [47, y - 82], [70, y]], K.INK, 2.2);
    K.person(c, 'miner', 47, y, 62, { mood: A.joy > 0 ? 'glad' : sad ? 'sorry' : g.phase === 'lock' && !g.shown ? 'think' : 'happy', t, arm: A.joy > 0 ? 'up' : swing ? 'point' : g.phase === 'lock' ? 'think' : 'down', lean: swing ? 0.13 : 0, hop: A.joy > 0 ? Math.abs(Math.sin(t * 8)) * 0.3 : 0, shade: false }); if (!P.pic(c, 'mi_lift', 47, y)) K.box(c, 21, y, 52, 8, 3, '#c98a4c', K.INK, 2.4);
    // what is left to dig with, and where we are
    const n = g.step ? g.step.no : 0; K.plank(c, 456, 140, 94, 30, { col: '#e2b878', r: 8, nails: false }); K.box(c, 461, 148, 84, 18, 5, '#e2b878', null); K.label(c, g.step && g.step.trial ? 'Try' : g.step && g.step.extra ? 'One more' : `Cave ${n} of 3`, 503, 156, 15, K.TEXT, { max: 86 });
    K.plank(c, 456, 177, 94, 58, { col: '#f0cc90', r: 8, nails: false }); K.box(c, 461, 186, 84, 45, 5, '#f0cc90', null); K.label(c, 'pickaxes', 503, 189, 15, '#6a4420'); const many = Math.max(g.left, 1), gap = Math.min(24, 74 / many); for (let k = 0; k < g.left; k++) K.stamp(c, 'pickaxe', 503 + (k - (g.left - 1) / 2) * gap, 215, 28, { r: g.left === 1 ? Math.sin(t * 6) * 0.16 : 0 }); if (!g.left) K.label(c, '0', 503, 216, 22, '#a82410');
    if (g.level === 5) late.door(c, t, A.heap); else bat(c, 503, 252, t, A.wake > 0, 0.86); const can = g.phase === 'dig' && !g.pause, up = g.step && g.step.no === M.CAVES, none = can && (g.left > 0) && !bigs().some((x) => !g.open[x.cell]);
    if (g.level > 1) { const on = g.tool === 'chalk'; K.button(c, chalk, 'Chalk', { key: '', tone: on ? 'blue' : 'cream', px: 18, state: can ? 'normal' : 'off', iconW: 20, icon: (d, x, yy) => { for (const k of [-1, 1]) K.line(d, [[x - 7, yy - 7 * k], [x + 7, yy + 7 * k]], on ? '#ffffff' : '#5a8ac0', 4.4); } }); K.keycap(c, 'X', chalk.x + chalk.w - 12, chalk.y + 2, 9, !can); }
    K.at(c, lift.x + lift.w / 2, lift.y + lift.h / 2, { s: none ? 1 + Math.sin(t * 5) * 0.03 : 1 }, () => K.at(c, -lift.x - lift.w / 2, -lift.y - lift.h / 2, {}, () => { K.button(c, lift, '', { tone: g.sure ? 'orange' : 'green', state: can ? 'normal' : 'off' }); K.arrow(c, 480, lift.y + 24, 12, up ? 'up' : 'down', can ? '#ffffff' : '#cfc4a4', can ? K.INK : '#a89c80'); K.label(c, 'Lift', 518, lift.y + 24, 19, can ? '#ffffff' : '#8d8064'); K.label(c, g.sure ? 'Yes, go!' : up ? 'go up' : 'go down', 503, lift.y + 53, 16, can ? '#ffffff' : '#8d8064', { max: 84 }); })); K.keycap(c, 'L', lift.x + lift.w - 12, lift.y + 2, 9, !can);
  }
  function strip(c, t) {
    cart(c, CART.x, CART.y, A.heap, A.bump * Math.abs(Math.sin(A.bump * 6)), Math.sin(t * 0.8) * 0.2); for (const f of A.fly) if (f.t > 0) { const k = K.ease(K.clamp(f.t)); jewel(c, f.s, f.x + (CART.x - f.x) * k, f.y + (CART.y - 44 - f.y) * k - Math.sin(k * Math.PI) * 46, 26, { r: k * 5, s: 1 - k * 0.2 }); }
    if (!g.msg) return; const k = K.pop(K.clamp(A.msgT / 0.22)), good = g.msg.mood === 'glad'; K.at(c, 330, 524, { s: 0.94 + 0.06 * k }, () => K.at(c, -330, -524, {}, () => sayCard(c, 116, 495, 434, 59, g.msg.line, { look: GARNET, mood: g.msg.mood === 'talk' ? 'happy' : g.msg.mood, talk: A.msgT < 1.4, t, tone: good ? 'good' : 'paper', max: 19, min: 15 })));
  }
  // ---- cards in the middle
  function page(c, t) {
    if (g.page.kind) { late.page(c, t, A); return; }
    const p = g.page, k = K.clamp(A.shT / 0.28); K.veil(c, W, W, 0.5 * k); K.at(c, 280, 320, { s: 0.7 + 0.3 * K.pop(k), r: (1 - k) * -0.08 }, () => K.at(c, -280, -320, {}, () => {
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.3; K.poly(c, [[280, 212], [280 + Math.cos(a - 0.1) * 150, 212 + Math.sin(a - 0.1) * 150], [280 + Math.cos(a + 0.1) * 150, 212 + Math.sin(a + 0.1) * 150]], 'rgba(255,236,150,.32)', null); }
      K.card(c, 62, 262, 436, 214, { tone: PAPER, r: 16, lw: 4 }); jewel(c, p.stone, 280, 212, 104, { s: K.pop(K.clamp((A.shT - 0.1) / 0.35)) }); K.badge(c, `+${p.v}`, 340, 172, 22, K.C.good); K.ribbon(c, `The ${p.stone}!`, 280, 276, { px: 22, col: K.C.orange });
      K.label(c, `Flint's diary, page ${p.k + 1} of ${M.DIARY.length}`, 88, 312, 15, '#8a5a1c', { align: 'left' }); K.para(c, p.text, 88, 326, p.k ? 330 : 380, 100, { max: 23, min: 17, align: 'left' }); if (p.k) flying(c, 460, 350, t, 0.95); K.button(c, { x: 200, y: 432, w: 160, h: 54 }, 'Dig on!', { key: 'Enter', tone: 'green', px: 20 });
    }));
  }
  function lock(c, t) {
    const q = g.lock, sh = g.shown, k = sh ? 1 : K.clamp(A.shT / 0.25), full = sh ? q.text.replace('___', q.card.word) : q.text.replace('___', '_____'); K.veil(c, W, W, 0.42 * k);
    K.at(c, 280, 330, { s: 0.75 + 0.25 * K.pop(k) }, () => K.at(c, -280, -330, {}, () => { K.card(c, 30, 150, 500, 352, { tone: 'lilac', r: 20, lw: 4 }); const ok = sh && sh.ok;
      K.stamp(c, 'lock', 78, 188, 54, { look: { open: !!ok }, r: sh && !ok ? K.shake(A.shT / 0.6, 0.25) : Math.sin(t * 2) * 0.05 }); jewel(c, littleOf(q.i), 454, 190, 40, { s: ok ? 1 + Math.sin(K.clamp(A.shT / 0.4) * Math.PI) * 0.25 : 1 }); jewel(c, littleOf(q.i + 1), 488, 200, 34); K.label(c, sh ? (ok ? 'Click! It opens.' : 'The lock stays shut.') : 'Which word opens the lock?', 280, 184, 20, ok ? '#1f7a34' : '#5a3a8a', { max: 300 });
      richText(c, full, 60, 214, 440, 92, { max: 24, min: 16, marks: sh ? [q.card.word] : [], align: 'center' }); q.opts.forEach((o, i) => { const right = sh && i === q.a, bad = sh && sh.i === i && !sh.ok, b = opt(i); K.button(c, b, o.word, { key: String(i + 1), px: 22, state: right ? 'right' : bad ? 'wrong' : sh ? 'off' : g.mx >= b.x && g.mx <= b.x + b.w && g.my >= b.y && g.my <= b.y + b.h ? 'hover' : 'normal', k: right || bad ? K.clamp(A.shT / 0.4) : 1 }); });
    }));
  }
  function end(c, t) {
    if (g.level === 5) { late.end(c, t); return; }
    const win = g.result.goal, wide = g.level === 4 ? 58 : 0; K.person(c, 'miner', 118 - wide, 536, 100, { t, mood: win ? 'glad' : 'happy', arm: win ? 'up' : 'wave' }); K.person(c, GARNET, 442 + wide, 536, 110, { t, flip: true, mood: win ? 'glad' : 'happy', arm: win ? 'up' : 'wave' }); cart(c, 280, 546, g.gems, 0, 0);
    levelEnd(c, g.levelRow, { title: M.gemsOf(g.gems), line: win ? (g.stones === M.stonesOf(g.level) ? 'You read every word of the notes!' : 'A rich day in the mine!') : 'Good try! Read the note first, then dig.', mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t, y: 104 });
    if (g.endT > 0.9) { const n = g.pagesRead(); K.at(c, 280, 388, { s: K.pop(K.clamp((g.endT - 0.9) / 0.3)) + 0.01 }, () => { K.card(c, -168, -22, 336, 44, { tone: PAPER }); K.item(c, 'book', -142, 0, 32, { col: '#a5742f' }); K.label(c, `Nhật ký của ông Flint: ${n}/${M.DIARY.length} trang`, -118, 1, 16, K.TEXT, { align: 'left', max: 276 }); }); if (g.level === 4) { const [s, a, b] = g.book(); K.at(c, 280, 432, { s: K.pop(K.clamp((g.endT - 1.2) / 0.3)) + 0.01 }, () => { K.card(c, -168, -19, 336, 38, { tone: 'lilac' }); K.label(c, `${s}: ${a}/${b}`, 0, 1, 16, K.TEXT, { max: 316 }); }); } }
  }
  return (c, t) => {
    const dt = Math.min(0.1, Math.max(0, t - T.now)); T.now = t; follow(dt); if (g.over) { if (g.level < 5) mapScene(c, t); end(c, t); fx.draw(c); return; } if (g.phase === 'door') { late.doorScene(c, t, fx); fx.draw(c); return; } back.draw(c); if (g.phase === 'start' || !g.cave) return; 
    const down = g.phase === 'lift' ? K.ease(K.clamp(g.liftT)) : 0, dx = A.shake < 0.5 ? K.shake(A.shake / 0.5, 6) : 0; K.at(c, dx, 0, { a: 1 }, () => { K.inside(c, () => c.rect(X0 - 6, Y0 - 6, S * N + 12, S * N + 12), () => K.at(c, 0, down * S * N, {}, () => wall.draw(c))); if (!down) holes(c, t); }); side(c, t); if (!down && g.phase !== 'box') notes(c, t); strip(c, t); if (g.phase === 'box') late.box(c, t, A);
    if (g.page) page(c, t); else if (g.lock) lock(c, t); fx.draw(c); if (g.shown && !g.lock && !g.page && g.phase !== 'box' && g.shown.min <= 0) K.label(c, 'Enter', 520, 486, 13, '#fff3d0', { halo: DEEP });
  };
}

// ---------------------------------------------------------------- the cards of the ideas and the map
export const mini = (c, cells, x0, y0, s) => cells.forEach((k, i) => { const [cx, cy] = [x0 + (i % 5 + 0.5) * s, y0 + (Math.floor(i / 5) + 0.5) * s]; K.at(c, cx, cy, { s: s / 82 }, () => { if (THING[k]) { hole(c, i, 0, true); drawThing(c, k, 0, 0, 66); } else block(c, i, 0); }); });
export const frameAt = (c, x, y, w, h, col = K.C.orange) => { K.box(c, x, y, w, h, 9, null, '#ffffff', 6); K.box(c, x, y, w, h, 9, null, col, 3.4); };
const strike = (c, x, y, s) => { for (const k of [-1, 1]) K.line(c, [[x - s, y - s * k], [x + s, y + s * k]], 'rgba(40,24,50,.5)', 7), K.line(c, [[x - s, y - s * k], [x + s, y + s * k]], '#ffffff', 4); };
export const ground = K.layer(420, 168, (c) => { P.want('b_mine'); let made = false; K.inside(c, () => { c.rect(0, 0, 420, 168); }, () => { made = P.scene(c, 'mine_1', -120, 0, 740, 740); }); if (made) return; const g = c.createLinearGradient(0, 0, 0, 168); g.addColorStop(0, '#3a2c66'); g.addColorStop(1, '#5a4890'); c.fillStyle = g; c.fillRect(0, 0, 420, 168); }), CELL = 43, BX = 102, BY = 6;
const board = (cells) => K.layer(420, 168, (c) => mini(c, cells, BX, BY, CELL)), at = (i) => [BX + (i % 5 + 0.5) * CELL, BY + (Math.floor(i / 5) + 0.5) * CELL], B1 = board(['', '', 'lamp', '', '', '', '', '', '', '', '', '', '', '', '']), B2 = board(['', '', '', '', '', '', 'cart', '', '', 'lamp', '', '', '', '', '']), B3 = board(['', '', '', '', '', '', 'lamp', '', 'drum', '', '', '', '', '', '']);
export const tag = (c, s, x, y) => { c.font = '800 17px sans-serif'; const w = c.measureText(s).width + 20; K.box(c, x - w / 2, y - 13, w, 26, 9, '#fff6dc', '#6a4420', 2.2); K.label(c, s, x, y + 0.5, 17); };
export const IDEAS = [
  (c, t) => { ground.draw(c); B1.draw(c); const u = t % 4, [x, y] = at(7), k = K.clamp((u - 1) / 0.35); if (u > 0.4) frameAt(c, x - 21, y - 21, 42, 42); if (k <= 0) K.arrow(c, x, y - 17 + Math.sin(t * 6) * 3, 10, 'down', K.C.yellow); if (k > 0) jewel(c, 'ruby', x, y, 40, { s: K.pop(k) }); tag(c, 'just below the lamp', 210, 152); },
  (c, t) => { ground.draw(c); B2.draw(c); const u = t % 5; if (u > 0.5) for (const i of [1, 5, 7, 11]) { const [x, y] = at(i); frameAt(c, x - 21, y - 21, 42, 42, '#3a9ad8'); } if (u > 1.7) frameAt(c, BX + 1, BY + CELL + 1, CELL * 5 - 2, 42, K.C.orange); if (u > 2.9) { const [x, y] = at(7); jewel(c, 'emerald', x, y, 38, { s: K.pop(K.clamp((u - 2.9) / 0.35)) }); const [a, b] = at(5); strike(c, a, b, 11); } tag(c, u < 1.7 ? 'next to the cart' : 'in the same row as the lamp', 210, 152); },
  (c, t) => { ground.draw(c); B3.draw(c); const u = t % 6, may = [1, 5, 7, 11]; if (u > 0.5) for (const i of may) { const [x, y] = at(i); frameAt(c, x - 21, y - 21, 42, 42, '#3a9ad8'); if (u < 2.2) K.label(c, '?', x, y + 1, 28, '#ffffff', { halo: DEEP }); } if (u > 2.4) for (const [k, i] of [5, 7].entries()) if (u > 2.4 + k * 0.4) { const [x, y] = at(i); strike(c, x, y, 13); } if (u > 3.6) { const [x, y] = at(1), [a, b] = at(11); jewel(c, 'sapphire', x, y, 38, { s: K.pop(K.clamp((u - 3.6) / 0.35)) }); strike(c, a, b, 13); } tag(c, u < 2.3 ? 'might be next to the lamp' : "won't be in the middle or bottom row", 210, 152); },
];
const MAPS = {};
/** The ground of the level map: the mouth of the mine in a hill of crystals. */
export function mapScene(c, t) {
  if (!MAPS.l) MAPS.l = K.layer(W, W, (d) => { P.want('b_mine'); if (P.scene(d, 'mine_mouth', 0, 0, W, W)) return; const g = d.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, '#3a2c66'); g.addColorStop(1, '#6a549c'); d.fillStyle = g; d.fillRect(0, 0, W, W); for (let i = 0; i < 26; i++) { const x = chance(i * 3) * W, y = chance(i * 3 + 1) * 360, r = 22 + chance(i * 3 + 2) * 34; K.poly(d, ring(6, r, chance(i) * 3, 0.7).map(([a, b]) => [x + a, y + b]), i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(10,6,26,.16)', null); }
    K.shape(d, () => { d.moveTo(-6, -6); d.lineTo(566, -6); for (let i = 14; i >= 0; i--) { const x = i * 40 + chance(i + 40) * 16, h = 14 + chance(i + 60) * 30; d.lineTo(x + 19, 80 + chance(i) * 5); d.lineTo(x + 2, 84 + h); d.lineTo(x - 15, 80 + chance(i + 7) * 5); } d.lineTo(-6, 80); }, '#2a2050', DEEP, 2.4); glow(d, 90, 150, 150, 0.4); glow(d, 470, 150, 150, 0.4); K.shape(d, () => { d.moveTo(-6, 262); d.quadraticCurveTo(140, 236, 280, 246); d.quadraticCurveTo(430, 254, 566, 238); d.lineTo(566, 566); d.lineTo(-6, 566); }, '#8a7a9c', DEEP, 2.4); K.shape(d, () => { d.moveTo(-6, 292); d.quadraticCurveTo(200, 262, 566, 280); d.lineTo(566, 566); d.lineTo(-6, 566); }, '#9c8cae', null);
    for (const [x, y, z, col, r] of [[36, 252, 70, '#6fd0ee', -0.1], [78, 262, 44, '#ff8fc0', 0.14], [524, 246, 74, '#b98af8', 0.08], [482, 258, 44, '#5fd79a', -0.16], [300, 334, 34, '#ffb04e', 0.1]]) K.item(d, 'crystals', x, y, z, { col, r }); K.line(d, [[90, 78], [90, 112]], K.INK, 3.4); K.item(d, 'lantern', 90, 134, 46, { lit: true }); K.line(d, [[470, 78], [470, 112]], K.INK, 3.4); K.item(d, 'lantern', 470, 134, 46, { lit: true }); });
  MAPS.l.draw(c); bat(c, 280, 92, t, t % 7 < 1.6, 0.9);
}
