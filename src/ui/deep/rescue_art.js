// (22/12, turn 142) The map of the deeper Rescue Run (ui/deep/rescue.js): the land seen from above, its places and roads, what each danger does to a
// place, the red truck with its two seats, the helicopter. Only drawing; the rules are in core/deep/rescue.js. Everything is made of ui/art/kit.js.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { burn, stone, dust } from '../art/rescue.js';
import { PLACES, COLS, N, edge, stepTo, warning } from '../../core/deep/rescue.js';

const { C, INK } = K, up = (s) => s[0].toUpperCase() + s.slice(1);
/** (23/12, turn 150) A picture of the atlas b_rescue (tools/boards/b_rescue.py). False while it is not there: then the old flat drawing is made. */
export const art = (c, name, x = 0, y = 0, s = 1, tints = {}) => { P.want('b_rescue'); return P.pic(c, 're_' + name, x, y, s, tints); };
/** A soft round light. rgb: '255,180,70'. */
export function lamp(c, x, y, r, rgb, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.5, `rgba(${rgb},${a * 0.4})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, K.TAU); c.fill(); }
/** The land of each danger seen from above (tools/boards/scenes_rescue.py): its picture, the light that lies on it, and the colour of its top edge. */
const GROUND = {
  lava: ['dry', '#ffeedd', '#d2b358'], quake: ['dry', '', '#d2c066'], fire: ['dry', '#fff0dc', '#d2b558'], storm: ['green', '#a4bcc8', '#6fa457'], flood: ['green', '#d4eaf2', '#8fcc69'], rocks: ['green', '#f4e2c4', '#a5c555'], wave: ['green', '#f6fbe8', '#a6db64'],
  snow: ['snow', '', '#caddf7'], night: ['night', '', '#386579'], ash: ['night', '', '#386579'],
};
function groundOf(c, kind) { const [name, light] = GROUND[kind]; if (!P.scene(c, 'rescue_map_' + name)) return false; if (light) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = light; c.fillRect(0, 0, 560, 560); c.restore(); } return true; }
/** The middle of place i on the board (without the shift of the map). */
export const cell = (i) => ({ x: 76 + (i % COLS) * 136, y: 152 + Math.floor(i / COLS) * 99 });
/** The colours of the land and of each danger. */
const LAND = {
  lava: { land: '#a9b062', dark: '#8a9450', goo: '#e8501e', rim: '#8e2412', top: '#ff9a34' }, storm: { land: '#7ea873', dark: '#668f60', goo: '#5b6a86', rim: '#333f58', top: '#8494b0' }, flood: { land: '#8fc06a', dark: '#76a856', goo: '#4a94c8', rim: '#235c8a', top: '#86c6ea' },
  quake: { land: '#c2b36e', dark: '#a89a58', goo: '#7a5a36', rim: '#3e2814', top: '#9c7a4c' }, fire: { land: '#b3ad5a', dark: '#97924a', goo: '#5a3a2a', rim: '#321c14', top: '#8a4a2a' }, rocks: { land: '#9db368', dark: '#849a56', goo: '#a08a6e', rim: '#5a4a38', top: '#bfa988' },
  wave: { land: '#9ecb76', dark: '#84b462', goo: '#3f9ec4', rim: '#1d5f80', top: '#8fdcea' }, snow: { land: '#dbe8ee', dark: '#bfd2de', goo: '#f7fbff', rim: '#8aa8c0', top: '#ffffff' },
  night: { land: '#5f8478', dark: '#4e7067', goo: '#e8501e', rim: '#8e2412', top: '#ff9a34' }, ash: { land: '#5f8478', dark: '#4e7067', goo: '#827d88', rim: '#4a4552', top: '#b4afba' },
};
const isle = (c, col = '#8fcb62') => { K.oval(c, 0, 38, 47, 9, K.darker(col, 0.16), null); K.oval(c, 0, 36.4, 47, 8, col, null); };
const pane = (c, x, y, w = 11, h = 12, col = '#9fd8ee') => { K.box(c, x - w / 2, y - h / 2, w, h, 1.5, col, INK, 2); K.line(c, [[x, y - h / 2], [x, y + h / 2]], INK, 1.3); };
/** The places the kit has no picture of, in a box of 100 (the ground at y = 38). */
const OWN = {
  farm(c) { isle(c, '#c9c06a'); K.box(c, 24, -22, 17, 60, 2, '#cfd4dc'); K.shape(c, () => { c.moveTo(24, -22); c.quadraticCurveTo(32, -40, 41, -22); }, '#8a94a8'); for (const y of [-6, 10, 24]) K.line(c, [[25, y], [40, y]], '#98a2b4', 2); K.shape(c, () => { c.moveTo(-40, 38); c.lineTo(-40, -2); c.lineTo(-31, -24); c.lineTo(-9, -36); c.lineTo(13, -24); c.lineTo(22, -2); c.lineTo(22, 38); }, '#d2452f'); K.line(c, [[-43, -1], [-32, -25], [-9, -38], [14, -25], [25, -1]], INK, 7); K.line(c, [[-43, -1], [-32, -25], [-9, -38], [14, -25], [25, -1]], '#fff3dc', 3); K.box(c, -22, 8, 26, 30, 1, '#fff3dc'); K.line(c, [[-22, 8], [4, 38]], '#d2452f', 3.4); K.line(c, [[4, 8], [-22, 38]], '#d2452f', 3.4); K.box(c, -22, 8, 26, 30, 1, null); K.box(c, -15, -20, 12, 12, 1, '#6a2a1c', INK, 2); },
  mill(c) { isle(c, '#a8c878'); K.shape(c, () => { c.moveTo(-19, 38); c.lineTo(-12, -16); c.lineTo(12, -16); c.lineTo(19, 38); }, '#f4e2c0'); K.shape(c, () => { c.moveTo(-15, -14); c.quadraticCurveTo(0, -42, 15, -14); }, '#b5532f'); K.box(c, -6.5, 17, 13, 21, 5, '#8a5630'); pane(c, 0, 4, 9, 10); K.at(c, 0, -17, { r: 0.42 }, () => { for (let i = 0; i < 4; i++) K.at(c, 0, 0, { r: i * Math.PI / 2 }, () => { K.line(c, [[0, 0], [0, -34]], INK, 4.6); K.box(c, 0.5, -34, 11, 25, 1, '#fffaf0', INK, 2); K.line(c, [[1, -26], [11, -26]], '#c9a46a', 1.6); K.line(c, [[1, -18], [11, -18]], '#c9a46a', 1.6); K.line(c, [[0, 0], [0, -34]], C.bark, 2.4); }); K.oval(c, 0, 0, 4.4, 4.4, C.yellow); }); },
  camp(c) { isle(c); K.pine(c, 32, 30, 56); for (const [x, y, s, a, b] of [[-17, 38, 1, '#f0a03a', '#c8742a'], [15, 41, 0.72, '#4a97dc', '#2f6aa8']]) K.at(c, x, y, { s }, () => { K.poly(c, [[-28, 0], [0, -42], [28, 0]], a); K.poly(c, [[-11, 0], [0, -30], [11, 0]], '#4a2a16', INK, 2); K.poly(c, [[-11, 0], [0, -30], [-3, 0]], b, INK, 1.6); K.line(c, [[0, -42], [0, -50]], INK, 2.4); K.poly(c, [[0, -50], [10, -46], [0, -43]], C.red, INK, 1.6); }); },
  harbour(c) { const b = () => c.ellipse(0, 0, 47, 41, 0, 0, K.TAU); K.shape(c, b, '#c4e8f6', null); K.inside(c, b, () => { c.fillStyle = '#4a9ed0'; c.fillRect(-50, 0, 100, 50); for (const [x, y] of [[-38, 10], [20, 8], [-8, 34], [26, 30]]) K.line(c, [[x, y], [x + 14, y]], '#d8f2ff', 2.4); }); K.shape(c, b, null); K.box(c, -46, 14, 40, 8, 1, C.wood); for (const x of [-40, -26, -12]) K.box(c, x - 2, 20, 5, 16, 1, C.bark, INK, 2); K.box(c, -40, -8, 20, 22, 1, '#ffe9bf'); K.poly(c, [[-44, -7], [-30, -21], [-16, -7]], '#d8563e'); K.shape(c, () => { c.moveTo(-2, 14); c.lineTo(40, 14); c.quadraticCurveTo(36, 30, 28, 31); c.lineTo(8, 31); c.quadraticCurveTo(0, 28, -2, 14); }, '#e5482f'); K.line(c, [[2, 20], [38, 20]], '#fff6e2', 3); K.line(c, [[18, 14], [18, -32]], INK, 4); K.poly(c, [[21, -30], [21, 8], [40, 8]], '#fffaf0'); K.poly(c, [[15, -22], [15, 8], [2, 8]], '#ffe7a8'); },
  market(c) { isle(c, '#c8b27a'); for (const x of [-34, 34]) K.box(c, x - 2.5, -14, 5, 52, 1, C.bark, INK, 2); K.box(c, -39, 12, 78, 24, 2, C.wood); K.line(c, [[-36, 24], [36, 24]], C.bark, 2); for (const [x, col] of [[-27, C.red], [-17, C.red], [-22, C.orange]]) K.oval(c, x, x === -22 ? 3 : 9, 5.4, 5.4, col, INK, 2); for (const [x, col] of [[-3, C.lime], [7, C.lime], [2, C.yellow]]) K.oval(c, x, x === 2 ? 3 : 9, 5.4, 5.4, col, INK, 2); for (const [x, col] of [[21, C.purple], [31, C.purple], [26, C.pink]]) K.oval(c, x, x === 26 ? 3 : 9, 5.4, 5.4, col, INK, 2); K.awning(c, -42, -30, 84, 26, { n: 7 }); },
  library(c) { isle(c, '#a8c878'); K.box(c, -40, 30, 80, 8, 1, '#d9d2c0'); K.box(c, -36, -8, 72, 38, 1, '#f3e8d2'); K.poly(c, [[-43, -7], [0, -36], [43, -7]], '#8aa0c0'); for (const x of [-29, -13, 13, 29]) K.box(c, x - 4, -7, 8, 37, 1.5, '#fffdf4', INK, 2); K.box(c, -7, 6, 14, 24, 1, '#7a4a28'); K.at(c, 0, -17, { s: 0.3 }, () => K.item(c, 'book', 0, 0, 90)); },
  station(c) { isle(c, '#b9b48a'); K.box(c, -42, -6, 60, 40, 1, '#f0c890'); K.poly(c, [[-47, -5], [-38, -20], [14, -20], [23, -5]], '#4a7aa8'); pane(c, -30, 10); pane(c, 6, 10); K.box(c, -18, 8, 13, 26, 1, '#7a4a28'); K.box(c, 20, -34, 17, 68, 1, '#f7dcae'); K.poly(c, [[16, -33], [28.5, -48], [41, -33]], '#4a7aa8'); K.oval(c, 28.5, -20, 7.4, 7.4, '#ffffff', INK, 2.2); K.line(c, [[28.5, -25], [28.5, -20], [32, -18]], INK, 1.9); K.line(c, [[-46, 40], [46, 40]], '#5c6478', 3); for (let i = 0; i < 9; i++) K.line(c, [[-42 + i * 10.4, 36], [-42 + i * 10.4, 44]], C.bark, 3); },
  park(c) { isle(c, '#86cf5c'); K.tree(c, -28, 34, 62); K.tree(c, 30, 32, 54, { fruit: C.red }); K.at(c, 0, 20, { s: 0.46 }, () => K.item(c, 'fountain', 0, 0, 100)); for (const [x, y] of [[-14, 42], [16, 43], [36, 40]]) K.oval(c, x, y, 2.8, 2.8, x > 0 ? C.pink : C.yellow, INK, 1.4); },
  lighthouse(c) { K.shape(c, () => { c.moveTo(-44, 42); c.lineTo(-34, 14); c.lineTo(-12, 8); c.lineTo(16, 10); c.lineTo(36, 18); c.lineTo(45, 42); }, '#a89a88'); K.line(c, [[-30, 26], [-20, 40]], '#7c6e5e', 2.4); K.line(c, [[24, 22], [30, 40]], '#7c6e5e', 2.4); const b = () => { c.moveTo(-14, 12); c.lineTo(-9, -24); c.lineTo(9, -24); c.lineTo(14, 12); }; K.shape(c, b, '#fffaf0'); K.inside(c, b, () => { c.fillStyle = C.red; c.fillRect(-20, -14, 40, 9); c.fillRect(-20, 3, 40, 9); }); K.shape(c, b, null); K.box(c, -12, -27, 24, 5, 1, '#5c6478'); K.box(c, -7, -39, 14, 12, 1, '#ffe27a'); K.poly(c, [[-10, -38], [0, -48], [10, -38]], C.red); for (const k of [-1, 1]) K.poly(c, [[k * 9, -34], [k * 42, -44], [k * 42, -26]], 'rgba(255,236,140,.6)', null); },
};
/** The picture of a place, about `size` wide. */
export function place(c, id, x, y, size = 62) { if (OWN[id]) K.at(c, x, y, { s: size / 100 }, () => art(c, id) || OWN[id](c)); else K.item(c, id === 'hill' ? 'hill' : id, x, y, size); }

/** What the danger looks like where it has arrived. */
function puddle(c, kind, x, y, seed = 0, s = 1) {
  if (art(c, 'on_' + kind, x, y + 8, s)) return;
  const L = LAND[kind], balls = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * K.TAU, r = 1 + (K.chance(seed * 13 + i) - 0.5) * 0.3; return [x + Math.cos(a) * 40 * r * s, y + 8 + Math.sin(a) * 25 * r * s, (15 + K.chance(seed + i * 7) * 6) * s]; }); balls.push([x, y + 8, 33 * s]);
  K.puffs(c, balls, L.goo, L.rim, 2.6); K.puffs(c, balls.map(([a, b, r]) => [x + (a - x) * 0.74, y + 6 + (b - y - 8) * 0.68, r * 0.8]), K.mix(L.goo, L.top, 0.45), null);
}
/** The things of a danger that stand still. */
function debris(c, kind, x, y, seed) {
  if (P.has('re_on_' + kind)) return;
  const q = (i) => K.chance(seed * 31 + i);
  if (kind === 'rocks') for (let i = 0; i < 7; i++) K.stamp(c, 'rock', x - 40 + i * 13, y + 26 + (q(i) - 0.5) * 16, 17 + q(i + 9) * 13 > 24 ? 28 : 19, { r: i });
  if (kind === 'quake') for (const [a, b, d] of [[-52, 6, -1], [44, 20, 1], [-14, 32, 1]]) { const p = [[x + a, y + b], [x + a + d * 12, y + b + 8], [x + a + d * 6, y + b + 14], [x + a + d * 22, y + b + 22]]; K.line(c, p, '#2c1a0c', 6); K.line(c, p, '#5e3a1c', 2); }
  if (kind === 'fire') for (const [a, b] of [[-42, 24], [38, 28], [2, 36]]) K.stamp(c, 'log', x + a, y + b, 22, { r: a, a: 0.9 });
}
/** The things of a danger that move. */
function stir(c, kind, x, y, t, seed) {
  const q = (i) => K.chance(seed * 17 + i);
  if (kind === 'lava') for (let i = 0; i < 4; i++) { const k = (t * 0.45 + q(i)) % 1, a = x - 36 + q(i + 5) * 72, b = y + 4 + q(i + 11) * 26; c.globalAlpha = 1 - k * k; lamp(c, a, b - k * 7, 6 + k * 7, '255,190,70', 0.9); K.oval(c, a, b - k * 7, 2 + k * 3, 2 + k * 2.4, '#ffe48a', null); c.globalAlpha = 1; }
  else if (kind === 'ash') { for (let i = 0; i < 7; i++) { const k = (t * 0.22 + q(i)) % 1; c.globalAlpha = Math.min(1, (1 - k) * 3); K.oval(c, x - 42 + q(i + 3) * 84 + Math.sin(t * 1.3 + i * 2) * 5, y - 34 + k * 66, 2.6, 2.2, i % 2 ? '#f2eff6' : '#827c8c', null); } c.globalAlpha = 1; }
  else if (kind === 'fire') for (let i = 0; i < 5; i++) burn(c, x - 40 + i * 20, y + 29 + (i % 2) * 7, 24 + q(i) * 14, t, i + seed);
  else if (kind === 'flood' || kind === 'wave') { for (let i = 0; i < 4; i++) { const a = x - 40 + ((t * 9 + q(i) * 80) % 74), b = y + 6 + i * 8; K.bend(c, [a - 8, b], [a, b - 4], [a + 8, b], '#eafaff', 2.4); } if (kind === 'wave') for (let i = 0; i < 5; i++) K.oval(c, x - 42 + i * 21, y + 34 + Math.sin(t * 2 + i) * 2, 9, 5, '#ffffff', null); }
  else if (kind === 'snow') { c.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { const k = (t * 0.35 + q(i)) % 1; c.beginPath(); c.arc(x - 44 + q(i + 3) * 88 + Math.sin(t + i) * 5, y - 36 + k * 74, 2.4, 0, K.TAU); c.fill(); } }
  else if (kind === 'storm') { const d = Math.sin(t * 0.8 + seed) * 4; K.cloud(c, x + d, y - 24, 1.05, '#5a6884', '#465470'); c.strokeStyle = '#dcecff'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 8; i++) { const k = (t * 1.5 + q(i)) % 1; c.moveTo(x - 32 + i * 9 + d, y - 12 + k * 44); c.lineTo(x - 35 + i * 9 + d, y - 3 + k * 44); } c.stroke(); if ((t * 0.5 + seed * 0.37) % 1 < 0.08) { lamp(c, x - 2, y + 8, 42, '255,246,190', 0.7); K.poly(c, [[x - 4, y - 10], [x - 13, y + 10], [x - 5, y + 9], [x - 12, y + 30], [x + 9, y + 3], [x, y + 4], [x + 7, y - 10]], '#fff6b8', '#e0a02c', 1.2); } }
  else if (kind === 'rocks') { const k = (t * 0.5 + seed * 0.29) % 1; stone(c, x + 34 - k * 40, y - 30 + k * 52 - Math.abs(Math.sin(k * 9)) * 9 * (1 - k), 19, -k * 7, K.clamp((1 - k) * 4)); }
  else if (kind === 'quake') { const k = (t * 0.4 + seed * 0.4) % 1; dust(c, x - 20 + seed % 3 * 18, y + 20 - k * 20, 13 + k * 18, 0.8 * (1 - k)); }
}
const strip = (c, a, b, col, w) => { c.beginPath(); c.moveTo(a.x, a.y + 14); c.lineTo(b.x, b.y + 14); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
/** Asks only whether a picture is there. */
const NOWHERE = { drawImage() {} };
/** The colour of the land at the top edge. */
export const landOf = (kind) => (P.scene(NOWHERE, 'rescue_map_' + GROUND[kind][0]) ? GROUND[kind][2] : K.lighter(LAND[kind].land, 0.12));
/** Everything of the map that stands still: the land, the roads, the places with their names, the dangers that have arrived. */
export function paintMap(c, M, kind, under) {
  const T = M.town, has = (i) => (M.kinds ? M.kinds[i] || 'lava' : kind), night = kind === 'night', L = LAND[kind], snow = kind === 'snow', g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, K.lighter(L.land, 0.12)); g.addColorStop(1, K.darker(L.land, 0.1)); const real = groundOf(c, kind); if (!real) { c.fillStyle = g; c.fillRect(0, 0, 560, 560); }
  if (!real) for (let i = 0; i < 9; i++) K.oval(c, K.chance(i + 3) * 560, 110 + K.chance(i + 40) * 420, 70 + K.chance(i) * 60, 26 + K.chance(i + 8) * 18, i % 2 ? L.dark : K.lighter(L.land, 0.16), null);
  if (!real) for (let i = 0; i < 44; i++) { const x = K.chance(i + 70) * 560, y = 108 + K.chance(i + 160) * 440; if (snow) K.oval(c, x, y, 3, 1.6, '#ffffff', null); else K.grass(c, x, y, 0.8, K.darker(L.land, 0.24)); }
  const pairs = [...T.roads].map((e) => e.split('-').map(Number)), way = { col: snow ? '#efe4d0' : night ? '#c8b484' : '#f2d9a0', edge: snow ? '#b8a48a' : night ? '#7a6644' : '#b98a4c' };
  P.want('b_rescue'); if (P.has('re_way_h')) for (const [a, b] of pairs) { const p = cell(a), q = cell(b); strip(c, { x: p.x, y: p.y + 2 }, { x: q.x, y: q.y + 2 }, 'rgba(60,34,10,.16)', 20); art(c, p.y === q.y ? 'way_h' : 'way_v', (p.x + q.x) / 2, (p.y + q.y) / 2 + 14, 1, way); }
  else for (const [w, col] of [[21, 'rgba(60,34,10,.2)'], [18, '#a8763c'], [13.4, snow ? '#e9dcc4' : night ? '#d8c496' : '#f2d9a0']]) for (const [a, b] of pairs) strip(c, cell(a), cell(b), col, w);
  if (!P.has('re_way_h')) for (const [a, b] of pairs) { const p = cell(a), q = cell(b); c.setLineDash?.([5, 8]); strip(c, p, q, '#cfa869', 1.8); c.setLineDash?.([]); }
  // trees, rocks and bushes in the corners between the places
  for (let r = 0; r < 2; r++) for (let k = 0; k < COLS - 1; k++) { if (!r && k === 2) continue; const i = r * COLS + k, x = 144 + k * 136, y = 206 + r * 99, q = K.chance(i * 7 + T.origin + 1); if (snow) K.pine(c, x, y + 12, 38, { snow: true }); else if (kind === 'lava' || kind === 'fire') { if (q < 0.6) K.bush(c, x, y + 8, 28, { col: '#8a8a3c' }); else K.stamp(c, 'rock', x, y, 22); } else if (kind === 'rocks' && q < 0.5) K.stamp(c, 'rock', x, y, 26); else if (q < 0.4) K.tree(c, x, y + 14, 38); else if (q < 0.75) K.bush(c, x, y + 6, 30, { dots: q < 0.6 ? C.pink : null }); else K.pine(c, x, y + 12, 36); }
  // the night lies on the land and the trees; the places keep their light
  if (night && real) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#b0bee6'; c.fillRect(0, 0, 560, 560); c.restore(); }
  for (const [a, b] of pairs) if (under.includes(a) && under.includes(b) && has(a) === has(b)) { const p = cell(a), q = cell(b); art(c, 'on_' + has(a), (p.x + q.x) / 2, (p.y + q.y) / 2 + 12, 0.66); }
  for (const [w, col] of P.has('re_on_lava') ? [] : [[36, 'rim'], [31, 'goo']]) for (const [a, b] of pairs) if (under.includes(a) && under.includes(b) && has(a) === has(b)) strip(c, cell(a), cell(b), LAND[has(a)][col], w); for (const i of under) puddle(c, has(i), cell(i).x, cell(i).y, i + 1);
  T.at.forEach((id, i) => { const p = cell(i), off = under.includes(i); if (!off) { if (night) glow(c, p.x, p.y + 4); K.oval(c, p.x, p.y + 23, 41, 13, 'rgba(60,40,10,.16)', null); } K.at(c, 0, 0, { a: off ? 0.5 : 1 }, () => place(c, id, p.x, p.y, 62)); if (off) debris(c, has(i), p.x, p.y, i + 1); nameAt(c, id, i, off); });
}
/** The name under place i. The messages use the names of all twelve places, so nothing may cover them. */
export const nameAt = (c, id, i, off = false) => K.label(c, up(PLACES[id][0].slice(4)), cell(i).x, cell(i).y + 38, 16, off ? '#5c4a3a' : K.TEXT, { halo: off ? '#efe4cf' : '#fffdf0' });
/** Light in the windows at night. */
const glow = (c, x, y) => { const g = c.createRadialGradient(x, y, 6, x, y, 52); g.addColorStop(0, 'rgba(255,232,150,.7)'); g.addColorStop(1, 'rgba(255,232,150,0)'); c.fillStyle = g; c.fillRect(x - 54, y - 54, 108, 108); };
/** The moving parts of the places the danger has. kinds: what is where in the long night (level 6). */
export const stirAll = (c, kind, under, t, kinds = null) => { for (const i of under) stir(c, kinds ? kinds[i] || 'lava' : kind, cell(i).x, cell(i).y, t, i + 1); };
/** A place the danger will take: a dashed ring and the moves that are left. */
export function warnRing(c, i, left, t, kind) { const p = cell(i), hot = left <= 1, k = hot ? 1 + Math.sin(t * 7) * 0.05 : 1, col = left <= 3 ? '#d6321a' : '#c8641e'; c.setLineDash?.([9, 6]); K.oval(c, p.x, p.y + 8, 52 * k, 36 * k, left <= 3 ? 'rgba(226,60,24,.2)' : null, col, left <= 3 ? 4 : 2.6); c.setLineDash?.([]); K.at(c, p.x + 36, p.y - 21, { s: left <= 3 ? k : 0.84 }, () => { if (!art(c, 'warn', 0, 0, 1, { col: left <= 3 ? '#ffd23a' : '#ffeeb0' })) K.poly(c, [[0, -16], [16, 12], [-16, 12]], left <= 3 ? '#ffd84a' : '#ffeeb0', INK, 2.6); K.label(c, String(left), 0, 4.5, 16, hot ? '#b81c08' : K.TEXT); }); }
/** A flag on a place: the shelter (s: its size, 0-1), or a number to choose. */
export function flag(c, x, y, { s = 1, num = '', t = 0, col = C.good } = {}) { if (s <= 0.02) return; K.at(c, x, y, { s }, () => { const w = Math.sin(t * 4) * 2.4; if (!art(c, 'flag~' + (Math.floor(t * 5) % 4), 0, 0, 1, { col })) { K.line(c, [[0, 0], [0, -44]], INK, 5.4); K.line(c, [[0, 0], [0, -44]], '#fff3dc', 2.4); K.shape(c, () => { c.moveTo(1, -44); c.quadraticCurveTo(14, -49 + w, 28, -43 - w); c.lineTo(27, -23 - w); c.quadraticCurveTo(14, -28 + w, 1, -23); }, col); } if (num) K.label(c, num, 14, -34, 17, '#ffffff'); else K.at(c, 14, -34, { s: 0.68 }, () => K.poly(c, [[-9, 0], [0, -9], [9, 0], [6, 0], [6, 8], [-6, 8], [-6, 0]], '#ffffff', null)); }); }
/** A face on a pin: here the child thinks they are. */
export function pin(c, look, x, y, { s = 1, sure = true } = {}) { if (s <= 0.02) return; K.at(c, x, y, { s, a: sure ? 1 : 0.6 }, () => { K.shape(c, () => { c.moveTo(-9, -12); c.lineTo(0, 3); c.lineTo(9, -12); }, C.blue); K.stampPortrait(c, look, 0, -21, 14, { back: '#dff2ff', edge: C.blue }); }); }
/** A red and white bar across a road: the child's own (soft), or a road that is really closed. */
export function bar(c, a, b, { found = false, sel = false } = {}) { const p = cell(a), q = cell(b), x = (p.x + q.x) / 2, y = (p.y + q.y) / 2 + 12; if (sel) K.oval(c, x, y, 27, 21, 'rgba(255,255,255,.5)', C.orange, 4); K.shadow(c, x, y + 11, 20); if (!art(c, 'bar', x, y)) { for (const k of [-13, 13]) K.line(c, [[x + k, y - 3], [x + k, y + 11]], INK, 4.4); K.box(c, x - 20, y - 11, 40, 12, 2.5, '#ffffff'); for (let i = 0; i < 4; i++) K.poly(c, [[x - 18 + i * 10, y - 0.5], [x - 13 + i * 10, y - 9.5], [x - 8 + i * 10, y - 9.5], [x - 13 + i * 10, y - 0.5]], C.red, null); K.box(c, x - 20, y - 11, 40, 12, 2.5, null); } if (found) K.cross(c, x + 18, y - 13, 9); }
export const roadMiddle = (a, b) => ({ x: (cell(a).x + cell(b).x) / 2, y: (cell(a).y + cell(b).y) / 2 + 12 });
export const ALL_EDGES = Array.from({ length: N }, (_, i) => [stepTo(i, 'east'), stepTo(i, 'south')].filter((j) => j >= 0).map((j) => edge(i, j))).flat();
/** The rose of the winds between four places: north is up. */
export function compass(c, x = 416, y = 208) { if (!art(c, 'compass', x, y)) { K.oval(c, x, y, 17, 17, '#fff8e2', INK, 2.4); for (const [r, col] of [[0, C.red], [Math.PI / 2, '#9a8a6a'], [Math.PI, '#9a8a6a'], [Math.PI * 1.5, '#9a8a6a']]) K.at(c, x, y, { r }, () => K.poly(c, [[-3.6, 0], [0, -12], [3.6, 0]], col, INK, 1.2)); } for (const [s, a, b] of [['N', 0, -25], ['E', 24, 0], ['S', 0, 25], ['W', -24, 0]]) K.label(c, s, x + a, y + b, 15, s === 'N' ? '#b81c08' : K.TEXT, { halo: '#fffdf0' }); }

/** The rescue truck, wheels at (x, y), about 58 wide, driving to the right. seats: up to two pairs of faces. */
export function truck(c, x, y, t, { flip = false, seats = [], hop = 0, s = 1, honk = 0, pet = '', roll = 0 } = {}) {
  K.shadow(c, x, y + 1, 30 * s, 5 * s); K.at(c, x, y - hop, { s, flip }, () => {
    if (pet) K.at(c, -10, -34, {}, () => K.animal(c, pet, 0, 0, 24, { t, shade: false }));
    if (art(c, 'truck')) { if (Math.sin(t * 9) > 0) lamp(c, 18.5, -36, 17, '120,205,255', 0.8); for (const k of [-19, 18]) K.at(c, k, -1.6, { r: roll }, () => art(c, 'wheel')); } else {
    K.box(c, -31, -15, 42, 11, 3, C.red); K.box(c, -31, -20, 42, 6, 2, '#fff3dc'); K.box(c, 8, -31, 22, 27, 5, C.red); K.box(c, 13, -27, 14, 12, 2.5, '#bfe8f6'); K.label(c, '+', -21, -9.4, 15, '#ffffff', { weight: 900 }); K.oval(c, 28.5, -9, 3, 3, C.yellow, INK, 1.6);
    const on = Math.sin(t * 9) > 0; K.shape(c, () => { c.moveTo(13, -31); c.quadraticCurveTo(14, -39, 18.5, -39); c.quadraticCurveTo(23, -39, 24, -31); }, on ? '#7cc8ff' : '#2f6ad0'); if (on) K.oval(c, 18.5, -35, 13, 11, 'rgba(140,210,255,.35)', null);
    for (const k of [-19, 18]) { K.oval(c, k, -2, 7.4, 7.4, '#3a3440'); K.oval(c, k, -2, 3, 3, '#d8dce6', null); const a = roll + k; K.line(c, [[k, -2], [k + Math.cos(a) * 5, -2 + Math.sin(a) * 5]], '#ffffff', 1.6); } }
    if (honk > 0 && honk < 1) for (let i = 0; i < 3; i++) { const r = 8 + i * 7 + honk * 8; K.arc(c, 34, -18, r, -0.7, 0.7, `rgba(255,255,255,${1 - honk})`, 5); K.arc(c, 34, -18, r, -0.7, 0.7, `rgba(226,120,20,${1 - honk})`, 2.8); }
  });
  // the faces are drawn upright, also when the truck looks to the left
  seats.forEach((look, i) => { const k = (-22 + i * 19) * (flip ? -1 : 1) * s; K.stampPortrait(c, look, x + k, y - hop - 29 * s, 10.5, { mood: 'happy', t: t + i, back: '#fff3cf' }); }); K.stampPortrait(c, 'nam', x + (flip ? -1 : 1) * 20 * s, y - hop - 21 * s, 6.6, { t, back: '#bfe8f6', edge: '#4a2a16' });
}
/** The helicopter that fetches the people the truck does not reach. */
export function helicopter(c, x, y, t, looks = []) { K.at(c, x, y + Math.sin(t * 5) * 1.6, {}, () => { if (art(c, 'heli')) { c.globalAlpha *= 0.3; K.oval(c, 0, -24, 40, 4.4, '#5a5668', null); c.globalAlpha /= 0.3; K.at(c, 0, -24, { sx: 0.35 + 0.65 * Math.abs(Math.cos(t * 13)) }, () => art(c, 'rotor')); return; } K.line(c, [[14, 0], [40, -7]], INK, 8); K.line(c, [[14, 0], [40, -7]], C.yellow, 4); K.at(c, 41, -8, { r: t * 20 }, () => K.line(c, [[-8, 0], [8, 0]], INK, 3)); K.shape(c, () => { c.moveTo(-26, 3); c.bezierCurveTo(-26, -20, 12, -22, 20, -5); c.quadraticCurveTo(20, 14, -4, 14); c.quadraticCurveTo(-24, 14, -26, 3); }, C.yellow); K.shape(c, () => { c.moveTo(-25, 1); c.bezierCurveTo(-24, -14, -8, -16, -6, -15); c.lineTo(-6, 1); }, '#bfe8f6', INK, 2); K.line(c, [[-16, 20], [14, 20]], INK, 3); K.line(c, [[-10, 13], [-10, 20]], INK, 2.4); K.line(c, [[8, 13], [8, 20]], INK, 2.4); K.line(c, [[0, -16], [0, -22]], INK, 3); const w = 38 * Math.cos(t * 30); K.oval(c, 0, -23, Math.abs(w) + 6, 2.6, 'rgba(70,60,80,.75)', null); }); looks.slice(0, 1).forEach((l) => K.stampPortrait(c, l, x + 5, y - 2 + Math.sin(t * 5) * 1.6, 8.5, { t, back: '#fff3cf' })); }
/** The horn on its button. */
export function hornSign(c, x, y, s = 1, on = false) { K.at(c, x, y, { s, r: on ? 0.06 : 0 }, () => { if (art(c, 'horn')) return; K.shape(c, () => { c.moveTo(-8, -5); c.lineTo(6, -6); c.quadraticCurveTo(14, -8, 17, -14); c.lineTo(17, 14); c.quadraticCurveTo(14, 8, 6, 6); c.lineTo(-8, 5); }, C.yellow); K.oval(c, -13, 0, 8, 8, '#c8442e'); K.oval(c, 17, 0, 3.4, 14, '#fff0a8'); }); }
export const kindOf = (id) => warning(id).id;
