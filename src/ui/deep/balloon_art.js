// (22/12, turn 142) The pictures of Balloon Ride with levels. Only drawing: the rules and the clock are in ui/deep/balloon.js. The balloon, the basket and
// the soap bubbles come from ui/art/sky.js (turn 140); new are three skies (the fields, the evening sea, the windy hills), the fuel, the golden letters,
// the weather report with its wind, the cans, the flight plan and the visitors in the sky.
import * as K from '../art/kit.js';
import { HOST_FACES } from '../art/hosts.js';
import * as P from '../art/pics.js';
import { richText, hearAt, levelEnd, levelMask } from '../levels.js';
import { noEnglishVoice } from '../speech.js';

const { C, INK, TEXT, SOFT, clamp, ease, chance } = K, NAVY = '#1e3a5a';
/** The five columns: X0 is the first one, GAP the way to the next. */
export const X0 = 100, GAP = 90, PEEK_BOX = { x: 5, y: 494, w: 64, h: 60 }, BURN_BOX = { x: 491, y: 494, w: 64, h: 60 }, READY_BOX = { x: 180, y: 476, w: 200, h: 62 };
export const COL = (k) => X0 + k * GAP, TOP = 388, LAND = 372, PILOT = { ...K.LOOKS.vy, top: '#e8705a' };
const loop = (v, n) => ((v % n) + n) % n;
/** A kept picture copied pixel for pixel: the quickest way for the big ones. */
export const flat = (c, l, x = 0, y = 0) => { const k = c.canvas && c.canvas.width > 0 ? c.canvas.width / 560 : 1; c.imageSmoothingEnabled = false; l.draw(c, Math.round(x * k) / k, Math.round(y * k) / k); c.imageSmoothingEnabled = true; };

// ---------------------------------------------------------------- the ground and the skies
/** Far mountains with the blue land in front of them; it goes on far below, so there is never a hole between it and the fields. */
export function farLand(c) {
  if (P.scene(c, 'balloon_far', 0, 0, 560, 330)) return;      // (turn 150) made in Blender: tools/boards/scenes_sky.py
  K.mountains(c, 560, 132, 126, '#a3bfdf', { n: 4, seed: 0.6 }); K.mountains(c, 600, 136, 70, '#8fb0d6', { n: 5, seed: 0.2 }); c.fillStyle = '#9cc4cf'; c.fillRect(0, 131, 560, 200);
  for (const [y, amp, col, seed] of [[150, 20, '#9cc4cf', 1], [182, 22, '#a4cfb8', 3.1], [226, 26, '#a9d5a0', 5]]) K.hills(c, 560, y, amp, col, { seed, deep: 200, n: 3 });
  for (let i = 0; i < 26; i++) { const x = i * 22 + chance(i) * 12, y = 176 + chance(i + 5) * 12; K.puffs(c, [[x, y, 5], [x + 6, y + 1, 4], [x - 5, y + 2, 4]], '#7fb59a', null); }
}
export function fields(c) {
  if (P.scene(c, 'balloon_fields', 0, 0, 560, 250)) return;
  K.hills(c, 560, 62, 40, '#9fcf7c', { seed: 2.2, deep: 200, n: 3 });
  for (const [x, y, w, col] of [[60, 74, 74, '#e8cf6a'], [210, 66, 60, '#c6dc74'], [470, 70, 80, '#e8b85e'], [350, 82, 66, '#86c168']]) { K.oval(c, x, y, w, 14, col, null); for (let i = -3; i <= 3; i++) K.line(c, [[x + i * w * 0.2 - 6, y - 8 + Math.abs(i)], [x + i * w * 0.26 + 4, y + 9 - Math.abs(i)]], K.darker(col, 0.1), 1.6); }
  K.hills(c, 560, 126, 34, '#82c262', { seed: 0.4, deep: 160, n: 2 });
  K.shape(c, () => { c.moveTo(330, 98); c.bezierCurveTo(300, 124, 410, 134, 360, 164); c.bezierCurveTo(330, 190, 420, 206, 400, 250); c.lineTo(476, 250); c.bezierCurveTo(470, 200, 384, 188, 402, 164); c.bezierCurveTo(440, 134, 326, 124, 340, 98); }, '#6fc0e6', null);
  K.bend(c, [352, 128], [386, 140], [378, 156], '#c8ecfa', 2.4); K.bend(c, [386, 196], [414, 210], [424, 236], '#c8ecfa', 2.6);
  for (const [n, x, y, s] of [['house', 92, 120, 40], ['house', 136, 132, 46], ['tower', 498, 108, 48], ['house', 470, 134, 38]]) K.item(c, n, x, y, s, n === 'house' && x > 100 && x < 200 ? { roof: '#4a86b8' } : {});
  for (const [x, y, h] of [[24, 128, 40], [52, 142, 46], [184, 128, 36], [236, 120, 32], [254, 134, 40], [540, 146, 46], [438, 132, 30], [300, 118, 28]]) K.tree(c, x, y, h, { leaf: x % 3 ? 'green' : 'dark' });
  K.hills(c, 560, 196, 26, '#63ac50', { seed: 4, deep: 90, n: 3 });
  for (const [x, w] of [[30, 60], [200, 54], [286, 40], [520, 64]]) K.bush(c, x, 206, w, { edge: null, col: '#4f9a45' });
}
/** A bank of clouds that fills the lower edge high up in the sky. */
function cloudSea(c) {
  if (P.scene(c, 'balloon_clouds', 0, 0, 576, 210)) return;
  for (const [y, col, r, n] of [[52, '#e9d3ee', 34, 11], [82, '#f8e6f2', 40, 9], [116, '#ffffff', 46, 8]]) { const list = []; for (let i = 0; i <= n; i++) list.push([i * 576 / n + chance(i + y) * 16 - 8, y + chance(i * 3 + y) * 14, r * (0.75 + chance(i + 40 + y) * 0.45)]); K.puffs(c, list, col, null); c.fillStyle = col; c.fillRect(0, y + 10, 576, 200); }
}
const envelope = (c, k = 1) => { c.moveTo(-11 * k, 98); c.bezierCurveTo(-27 * k, 76, -52 * k, 64, -52 * k, 40); c.bezierCurveTo(-52 * k, 13, -29 * k, 0, 0, 0); c.bezierCurveTo(29 * k, 0, 52 * k, 13, 52 * k, 40); c.bezierCurveTo(52 * k, 64, 27 * k, 76, 11 * k, 98); };
/** The silk of the balloon: 116 × 112, its top in the middle at (58, 6). */
export function silk(c) {
  P.want('b_balloon'); if (P.pic(c, 'bl_silk', 58, 6)) return;
  K.at(c, 58, 6, {}, () => {
    K.shape(c, () => envelope(c), C.red, null);
    K.inside(c, () => envelope(c), () => {
      for (const [k, col] of [[0.8, '#ffd24a'], [0.52, C.red], [0.2, '#ffd24a']]) K.shape(c, () => envelope(c, k), col, null);
      K.shape(c, () => { c.moveTo(-56, 44); c.quadraticCurveTo(0, 62, 56, 44); c.lineTo(56, 56); c.quadraticCurveTo(0, 76, -56, 56); }, '#2f8fb8', '#1f6a90', 1.6);
      for (let i = -2; i <= 2; i++) K.star(c, i * 20, 60 - i * i * 1.7, 5.6 - Math.abs(i) * 0.7, '#fff6d8', null);
      c.fillStyle = 'rgba(90,20,10,.16)'; c.beginPath(); c.moveTo(22, -4); c.bezierCurveTo(46, 26, 36, 66, 8, 100); c.lineTo(60, 100); c.lineTo(60, -4); c.fill();
      K.oval(c, -26, 24, 6, 14, 'rgba(255,255,255,.6)', null, 0, 0.5); K.oval(c, -34, 44, 3, 5, 'rgba(255,255,255,.5)', null, 0, 0.3); });
    K.shape(c, () => envelope(c), null, INK, 2.8); K.box(c, -13, 95, 26, 7, 3, '#b3743a', INK, 2.2);
  });
}
/** The basket: 60 × 40, its rim in the middle at (30, 8). */
export function basket(c) {
  P.want('b_balloon'); if (P.pic(c, 'bl_basket', 30, 8)) return;
  K.at(c, 30, 8, {}, () => {
    const b = () => { c.moveTo(-20, 0); c.lineTo(20, 0); c.quadraticCurveTo(20, 24, 15, 27); c.lineTo(-15, 27); c.quadraticCurveTo(-20, 24, -20, 0); }; K.shape(c, b, '#dfa357', null);
    K.inside(c, b, () => { for (let r = 0; r < 4; r++) for (let i = -3; i <= 3; i++) K.box(c, i * 9 - 3.6 + (r % 2) * 4.5, 4 + r * 6, 7, 4, 2, r % 2 ? '#c9853c' : '#f0bd74', null); c.fillStyle = 'rgba(90,40,10,.16)'; c.fillRect(8, 0, 20, 30); }); K.shape(c, b, null, INK, 2.6);
    K.box(c, -23.5, -3.5, 47, 8, 4, '#edb96c', INK, 2.4);
    for (const k of [-1, 1]) K.oval(c, k * 22, 14, 5, 6.5, '#b98a52', INK, 2);
  });
}
/** A soap bubble for a letter: 76 × 76. state: '' | 'right' | 'wrong'. */
export function soap(c, state) {
  P.want('b_balloon'); if (P.pic(c, 'bl_bubble', 38, 38, 1, { col: state === 'right' ? '#b4ecbc' : state === 'wrong' ? '#ffc2ae' : '#eefaff' })) { P.pic(c, 'bl_shine', 38, 38); return; }
  const g = c.createRadialGradient(30, 26, 4, 38, 38, 32); const [a, b, e] = state === 'right' ? ['#f2fff2', '#a5e6ae', '#1f7a36'] : state === 'wrong' ? ['#fff4ee', '#ffb9a2', '#b03a20'] : ['#ffffff', '#d3ecfb', '#2f6fa8']; g.addColorStop(0, a); g.addColorStop(0.6, a); g.addColorStop(1, b);
  K.oval(c, 38, 38, 32, 32, g, e, 3);
  if (!state) { K.arc(c, 38, 38, 27.6, 0.25, 1.25, '#f7a8d0', 3); K.arc(c, 38, 38, 27.6, 1.35, 2.1, '#ffd98a', 3); K.arc(c, 38, 38, 27.6, -0.75, 0.12, '#9fe0c8', 3); }
  K.oval(c, 22, 20, 7, 3.6, 'rgba(255,255,255,.95)', null, 0, -0.8); K.oval(c, 38, 11.6, 3, 1.7, 'rgba(255,255,255,.95)', null);
}
/** A small bird with moving wings that flies to the right. */
export function gull(c, x, y, s, t, flip) { const f = Math.sin(t * 7); K.at(c, x, y, { s, flip }, () => { if (P.pic(c, f > 0.35 ? 'bl_gull~up' : f < -0.35 ? 'bl_gull~down' : 'bl_gull~mid')) return; K.bend(c, [-1, 0], [-7, -8 * f - 3], [-15, -3 * f], NAVY, 2.6); K.bend(c, [1, 0], [7, -8 * f - 3], [15, -3 * f], NAVY, 2.6); K.oval(c, 1, 0.6, 5, 2.6, '#ffffff', NAVY, 1.8); }); }


/** Level 2: the evening sea with its islands and a lighthouse. */
function seaLand(c) {
  if (P.scene(c, 'balloon_evening', 0, 0, 560, 250)) return;
  const g = c.createLinearGradient(0, 40, 0, 250); g.addColorStop(0, '#f6c79a'); g.addColorStop(0.16, '#6fb2c8'); g.addColorStop(1, '#2f6f9c'); c.fillStyle = g; c.fillRect(0, 44, 560, 210);
  for (let i = 0; i < 34; i++) { const y = 58 + i * 5.6, x = chance(i) * 560; K.line(c, [[x, y], [x + 16 + chance(i + 7) * 30, y]], i % 3 ? 'rgba(255,240,214,.5)' : 'rgba(20,70,110,.25)', 1.6 + i * 0.03); }
  for (const [x, y, w, h] of [[96, 96, 74, 26], [430, 118, 96, 32], [262, 166, 60, 18]]) { K.oval(c, x, y + 4, w * 1.12, h * 0.42, 'rgba(255,250,230,.7)', null); K.oval(c, x, y, w, h * 0.42, '#f2d79c', null); K.shape(c, () => { c.moveTo(x - w * 0.82, y); c.bezierCurveTo(x - w * 0.5, y - h * 1.6, x + w * 0.4, y - h * 1.5, x + w * 0.8, y); }, '#6fae5c', null); K.shape(c, () => { c.moveTo(x - w * 0.1, y); c.bezierCurveTo(x + w * 0.1, y - h * 1.3, x + w * 0.5, y - h * 1.1, x + w * 0.8, y); }, '#5a9a50', null); }
  K.palm(c, 62, 86, 44); K.palm(c, 126, 88, 36); K.palm(c, 262, 160, 34); K.tree(c, 462, 100, 34); K.tree(c, 484, 106, 28, { leaf: 'dark' });
  K.shape(c, () => { c.moveTo(392, 100); c.lineTo(397, 50); c.lineTo(411, 50); c.lineTo(416, 100); }, '#fff8ea', INK, 2.2); for (const y of [62, 82]) K.poly(c, [[395.5, y], [412.5, y], [413.6, y + 9], [394.4, y + 9]], '#e5482f', null); K.box(c, 396, 38, 16, 13, 2, '#ffe27a', INK, 2); K.poly(c, [[393, 39], [404, 28], [415, 39]], '#c8442c', INK, 2);
  for (const [x, y, s] of [[180, 124, 30], [332, 92, 22], [520, 178, 36]]) K.item(c, 'boat', x, y, s, { col: x > 300 ? '#3f8fd6' : '#e0583e' });
}
/** Level 3: windy hills with windmills (their sails turn, see mills). */
const MILLS = [[84, 92, 1], [214, 70, 0.72], [420, 84, 0.9], [512, 122, 1.15]];
function millLand(c) {
  if (P.scene(c, 'balloon_windy', 0, 0, 560, 250)) return;
  K.hills(c, 560, 60, 38, '#a8c68a', { seed: 1.4, deep: 200, n: 3 }); K.hills(c, 560, 96, 30, '#94bb74', { seed: 3.6, deep: 200, n: 2 });
  for (const [x, y, w, col] of [[150, 112, 60, '#e2cf74'], [330, 106, 70, '#cdd97c'], [300, 176, 84, '#e6c06a']]) { K.oval(c, x, y, w, 12, col, null); for (let i = -3; i <= 3; i++) K.line(c, [[x + i * w * 0.22 - 5, y - 7 + Math.abs(i)], [x + i * w * 0.27 + 4, y + 8 - Math.abs(i)]], K.darker(col, 0.1), 1.6); }
  for (const [x, y, s] of MILLS) K.at(c, x, y, { s }, () => { K.shadow(c, 0, 1, 17, 4, 0.18); K.shape(c, () => { c.moveTo(-11, 0); c.lineTo(-7, -40); c.lineTo(7, -40); c.lineTo(11, 0); }, '#fff4e0', INK, 2.2); K.shape(c, () => { c.moveTo(-9, -39); c.quadraticCurveTo(0, -56, 9, -39); }, '#c8543c', INK, 2.2); K.box(c, -3.6, -11, 7.2, 11, 3, '#8a5430', INK, 1.6); K.box(c, -2.6, -27, 5.2, 6, 1, '#8cc8e8', INK, 1.4); });
  K.hills(c, 560, 142, 26, '#7eae60', { seed: 0.7, deep: 120, n: 3 }); for (const [x, y, h] of [[30, 154, 42], [160, 142, 34], [186, 150, 40], [360, 146, 36], [462, 160, 42]]) K.tree(c, x, y, h, { leaf: x % 4 ? 'green' : 'dark', sway: 0.3 });
  K.hills(c, 560, 200, 24, '#649c4c', { seed: 4, deep: 90, n: 3 });
}
function mills(c, dy, t, wind) { for (const [x, y, s] of MILLS) K.at(c, x, y + dy - 41 * s, { s, r: wind }, () => { if (P.pic(c, 'bl_sails')) return; for (let k = 0; k < 4; k++) K.at(c, 0, 0, { r: k * Math.PI / 2 }, () => { K.line(c, [[0, 0], [0, -27]], INK, 2.4); K.box(c, 0.6, -27, 7, 18, 1, '#fffaf0', INK, 1.4); }); K.oval(c, 0, 0, 2.8, 2.8, '#c8543c', INK, 1.4); }); }
const SKIES = [
  { low: ['#5fb4ea', '#b4e0f5', '#fff2d4'], high: ['#3d5fb4', '#8f86cc', '#ffc6b0'], land: fields, sun: true },
  { low: ['#6a97d8', '#e2b6c4', '#ffb68a'], high: ['#26306e', '#5a55a0', '#d98fa8'], dusk: ['#4668bd', '#8d86cc', '#f0a4a4', '#ffbd84', '#ffdd9e'], land: seaLand, sun: true, night: true, puff: '#ffe1d6' },
  { low: ['#7fb2cf', '#c2dbe2', '#eef0d8'], high: ['#5678b0', '#a7bfe0', '#f0e8ee'], land: millLand, sun: false, puff: '#f3f6f8' },
];
/** The colours of an evening from the top down to the edge of the sea. */
export function dusk(c, w, h, list, at = [0, 0.3, 0.55, 0.74, 0.92]) { const s = c.createLinearGradient(0, 0, 0, h); list.forEach((x, i) => s.addColorStop(at[i], x)); c.fillStyle = s; c.fillRect(0, 0, w, h); }
const farMade = new Map();
/** The kept pictures of one sky; every flight of a level uses the same ones. */
function skyOf(level) {
  let o = farMade.get(level); if (o) return o; const s = SKIES[level - 1] || SKIES[0];
  o = { low: K.layer(560, 560, (c) => { if (s.dusk) dusk(c, 560, 560, s.dusk); else K.sky(c, 560, 560, ...s.low); if (s.night) { const q = c.createRadialGradient(474, 290, 0, 474, 290, 230); q.addColorStop(0, 'rgba(255,232,160,.75)'); q.addColorStop(0.4, 'rgba(255,214,140,.32)'); q.addColorStop(1, 'rgba(255,200,130,0)'); c.fillStyle = q; c.fillRect(230, 50, 330, 480); } if (s.sun) { if (!s.night) K.sun(c, 474, 226, 26); } else if (P.has('bl_cloud1')) for (const [n, x, y, z, col] of [[1, 330, 236, 0.62, '#dbe6ec'], [2, 196, 300, 0.5, '#dbe6ec'], [2, 96, 268, 1.12, '#e6edf1'], [3, 470, 292, 0.94, '#e6edf1']]) P.pic(c, 'bl_cloud' + n, x, y, z, { col }); else { K.puffs(c, [[80, 220, 40], [150, 206, 52], [230, 224, 40], [420, 214, 46], [500, 230, 40]], 'rgba(255,255,255,.4)', null); } }), high: K.layer(560, 560, (c) => { K.sky(c, 560, 560, ...s.high); K.stars(c, 560, 380, s.night ? 60 : 30, 0); K.moon(c, 474, 226, 24); if (level === 3) castle(c, 92, 330, 1); }), peaks: K.layer(560, 330, farLand), land: K.layer(560, 250, s.land), sea: K.layer(576, 210, cloudSea), sun: s.night ? K.layer(120, 120, (c) => K.sun(c, 60, 60, 26)) : null }; farMade.set(level, o); return o;
}
/** A castle on a cloud, far away. */
export function castle(c, x, y, s) { K.at(c, x, y, { s, a: 0.8 }, () => { P.want('b_balloon'); if (P.pic(c, 'bl_castle')) return; const w = '#e9e2f6', r = '#a890cc', e = '#8a7ab0'; for (const [dx, h, b] of [[-34, 46, 15], [34, 52, 15], [-14, 66, 17], [15, 74, 17]]) { K.box(c, dx - b / 2, -h, b, h, 2, w, e, 1.6); K.poly(c, [[dx - b * 0.7, -h], [dx, -h - 22], [dx + b * 0.7, -h]], r, e, 1.6); K.box(c, dx - 2.4, -h + 10, 4.8, 8, 2, e, null); } K.box(c, -40, -30, 80, 30, 2, w, e, 1.6); K.box(c, -8, -20, 16, 20, 7, e, null); K.puffs(c, [[-56, 4, 16], [-30, 8, 20], [0, 6, 24], [32, 8, 20], [58, 4, 15]], '#ffffff', null); }); }

// ---------------------------------------------------------------- small things
/** A tiny plane with a flag behind it. */
function plane(c, x, y, s, words) { K.at(c, x, y, { s }, () => { if (words) { K.line(c, [[-34, 0], [-50, 0]], INK, 1.8); K.box(c, -50 - words.length * 11.5, -13, words.length * 11.5, 26, 3, '#fffbea', INK, 2.2); K.label(c, words, -50 - words.length * 5.75, 0.5, 17, '#c23a28'); } if (P.pic(c, 'bl_plane')) return; K.shape(c, () => { c.moveTo(34, 1); c.quadraticCurveTo(28, -10, 6, -9); c.lineTo(-24, -6); c.lineTo(-34, -20); c.lineTo(-39, -19); c.lineTo(-34, 3); c.quadraticCurveTo(0, 14, 28, 9); c.quadraticCurveTo(34, 7, 34, 1); }, '#f2c23a', INK, 2.4); K.poly(c, [[2, 2], [-14, 18], [-4, 18], [16, 3]], '#e5482f', INK, 2.2); K.oval(c, 16, -3, 5, 3.6, '#bfe6f8', INK, 1.8); K.oval(c, 37, 0, 2.4, 11, 'rgba(255,255,255,.75)', INK, 1.4); }); }
/** A cloud that looks like a whale. */
export function whale(c, x, y, s, t) { K.at(c, x, y + Math.sin(t) * 4, { s, r: Math.sin(t * 0.8) * 0.05 }, () => { P.want('b_balloon'); if (P.pic(c, 'bl_whale')) return; K.shape(c, () => { c.moveTo(44, 2); c.bezierCurveTo(44, -28, 2, -32, -22, -12); c.bezierCurveTo(-34, -4, -44, -8, -50, -24); c.bezierCurveTo(-60, -18, -62, -10, -54, -2); c.bezierCurveTo(-44, 24, 38, 30, 44, 2); }, '#f3f8ff', '#9ab6d8', 2.4); K.shape(c, () => { c.moveTo(42, 8); c.bezierCurveTo(20, 22, -16, 20, -34, 8); c.bezierCurveTo(-10, 12, 24, 14, 42, 8); }, '#cfe0f2', null); K.oval(c, 26, -5, 2.6, 3.2, NAVY, null); K.arc(c, 34, 1, 6, 0.4, 1.9, NAVY, 2); for (const k of [-1, 1]) K.bend(c, [10, -26], [10 + k * 4, -38], [10 + k * 12, -38 + Math.sin(t * 4) * 2], '#8fc4ea', 2.8); }); }
/** What flies by after each word: a small thank-you, never in front of letters. */
const VISITORS = [
  (c, k, t) => { for (let i = 0; i < 5; i++) gull(c, -40 + k * 680 - Math.abs(i - 2) * 24, 226 + (i - 2) * 17, 1.05, t + i * 0.3); },
  (c, k, t) => K.item(c, 'balloon', 610 - k * 660, 250 + Math.sin(t) * 6, 84, { t, col: '#7a5ac8', col2: '#ffe08a', rider: 'cat' }),
  (c, k) => plane(c, -40 + k * 860, 232 + Math.sin(k * 7) * 8, 1.05, 'HELLO UP THERE'),
  (c, k, t) => whale(c, -80 + k * 720, 250, 1.25, t),
  (c, k, t) => { K.item(c, 'balloon', -60 + k * 680, 258 + Math.sin(t) * 6, 70, { t, col: '#3fa07a', col2: '#fff0c0', rider: 'dog' }); K.item(c, 'balloon', -170 + k * 680, 228 + Math.sin(t + 2) * 6, 56, { t: t + 2, col: '#e07a3a', col2: '#ffffff', rider: 'rabbit' }); },
];
/** A can of fuel; the word stands on its label. */
function can(c, x, y, s, { text = '', state = '', sel = false } = {}) {
  const px = 21; c.font = `800 ${px}px sans-serif`; const w = Math.max(70, Math.min(144, c.measureText(text).width + 18)); K.at(c, x, y, { s }, () => {
    const [f, d] = state === 'wrong' ? ['#7fb8d8', '#4a88ac'] : ['#e5533a', '#b8361f']; if (P.has('bl_can')) K.at(c, 0, 0, { sx: w / 110 }, () => P.pic(c, 'bl_can', 0, 0, 1, { col: f })); else { K.box(c, -w / 2, -26, w, 58, 9, f, INK, 2.8); K.box(c, -w / 2 + 3, 19, w - 6, 10, 5, d, null); K.box(c, -w / 2 + 14, -38, 22, 13, 4, '#5b5f70', INK, 2.4); K.line(c, [[-w / 2 + 46, -27], [-w / 2 + 50, -36], [w / 2 - 14, -36], [w / 2 - 10, -27]], INK, 6.4); K.line(c, [[-w / 2 + 46, -27], [-w / 2 + 50, -36], [w / 2 - 14, -36], [w / 2 - 10, -27]], f, 3); }
    K.box(c, -w / 2 + 5, -15, w - 10, 32, 5, '#fffbea', state === 'right' ? C.good : INK, state ? 3 : 1.8); K.label(c, text, 0, 1.5, px, TEXT, { max: w - 14 }); if (state) (state === 'right' ? K.tick : K.cross)(c, w / 2 - 2, -28, 13, true); });
}
/** The fuel: one drop-shaped cell for every row. The lower ones are needed for the letters that are missing, the upper ones are to spare. */
function gauge(c, g, A, t) {
  const n = Math.max(g.tank, g.fuel, 1), need = g.phase === 'secret' ? (g.row ? g.row.items.length : 0) : g.word ? g.word.word.length - g.i : 0, x = 9, y = 218, h = 246, step = Math.min(15, (h - 12) / n), low = g.fuel <= need + 1 && !g.step.trial, by = y + h - 6;
  K.box(c, x, y, 34, h, 12, 'rgba(255,252,240,.92)', low && Math.sin(t * 8) > 0 ? C.bad : INK, 2.8);
  for (let k = 0; k < n; k++) { const on = k < g.fuel, yy = by - (k + 1) * step; K.box(c, x + 6, yy + 1.4, 22, step - 2.8, 3.4, on ? (k < need ? '#f39a2e' : '#ffd95a') : 'rgba(120,90,50,.16)', on ? '#a8662a' : null, 1.4); }
  for (const q of A.lost) K.at(c, x + 17 + q.t * 26, by - (q.k + 0.5) * step - Math.sin(q.t * 3) * 20, { a: 1 - q.t, r: q.t * 3 }, () => K.box(c, -10, -4, 20, 8, 3, q.bad ? '#e5533a' : '#ffd95a', '#a8662a', 1.4));
  K.at(c, x + 17, y - 14, { s: 1 + A.beat * 0.2 }, () => { K.shape(c, () => { c.moveTo(0, -13); c.bezierCurveTo(12, -2, 11, 11, 0, 11); c.bezierCurveTo(-11, 11, -12, -2, 0, -13); }, '#ff9a2e', INK, 2.2); K.oval(c, 0, 4, 4, 5.4, '#fff0a0', null); }); K.label(c, g.step.trial ? 'free' : String(Math.max(0, g.fuel)), x + 17, y + h + 14, 17, '#ffffff', { halo: NAVY });
}
/** The five golden letters at the right edge. */
function tray(c, g, A, t) {
  if (!g.flight.secret) return; const x = 517, y0 = 222; K.star(c, x + 17, y0 - 17, 13, C.yellow, INK, 2.2);
  for (let k = 0; k < 5; k++) { const ch = g.tray[k], y = y0 + k * 40, now = g.step && g.step.w === k && g.gold && !ch, fresh = A.gold.k === k ? A.gold.t : 1; K.at(c, x + 17, y + 17, { s: fresh < 1 ? 1 + Math.sin(fresh * Math.PI) * 0.35 : 1 }, () => { K.box(c, -17, -17, 34, 34, 8, ch ? '#ffdf6a' : 'rgba(255,250,230,.82)', now ? C.orange : ch ? '#a8662a' : '#b9a67e', now ? 3.2 : 2.2); K.label(c, ch || '?', 0, 1, 23, ch ? TEXT : '#a89468'); }); }
}
/** A post with the name of a side of the sky. */
export function side(c, s, x, y, right) { K.at(c, x, y, {}, () => { const w = 52; if (P.has('bl_sign')) K.at(c, 0, 0, { flip: !right }, () => P.pic(c, 'bl_sign')); else K.poly(c, right ? [[-w / 2, -13], [w / 2 - 8, -13], [w / 2 + 6, 0], [w / 2 - 8, 13], [-w / 2, 13]] : [[w / 2, -13], [-w / 2 + 8, -13], [-w / 2 - 6, 0], [-w / 2 + 8, 13], [w / 2, 13]], '#f0c67e', INK, 2.4); K.label(c, s, 0, 0.5, 17, TEXT); }); }

/** The balloon of the idea cards: ropes, silk, a rider, the basket. */
export function small(c) { for (const q of [-1, 1]) K.line(c, [[q * 11, 98], [q * 20, 128]], '#6b4423', 2.6); K.at(c, -58, -6, {}, () => silk(c)); K.face(c, PILOT, 0, 115, 14.5, {}); K.at(c, -30, 122, {}, () => basket(c)); }
/** The picture of the idea card (420 x 168). */
export function ideaPic(c, level, t) {
  K.sky(c, 420, 168, ...(SKIES[level - 1].low)); const land = skyOf(level); if (level !== 2) land.peaks.draw(c, 0, 66, 0.75); land.land.draw(c, 0, level === 2 ? 92 : 98, 0.75); K.cloud(c, 60, 40, 1); K.cloud(c, 356, 30, 0.8); const u = t % 3.6, pearl = (ch, x, y, st) => { K.at(c, x - 38, y - 38, {}, () => soap(c, st || '')); K.label(c, ch, x, y + 1, 32, NAVY); };
  if (level === 1) { const k = clamp((u - 0.8) / 1.2), y = 30 + k * 26, got = u > 2; for (const [ch, x] of [['e', 120], ['k', 210], ['g', 300]]) if (!(got && ch === 'k')) pearl(ch, x, y); const bx = 120 + 90 * ease(clamp(u / 0.8)); K.at(c, bx, 86, { s: 0.52 }, () => small(c)); [...'sky'].forEach((ch, i) => { const on = i < 1 || (i === 1 && got); K.box(c, 322 + i * 30, 126, 27, 32, 6, on ? '#ffe9a8' : '#fffbea', on ? '#a8662a' : '#9fc0d8', 2.2); if (on) K.label(c, ch, 335.5 + i * 30, 143, 22); else K.line(c, [[329 + i * 30, 151], [342 + i * 30, 151]], C.orange, 2.6); }); }
  if (level === 2) { K.at(c, 22, 14, { r: -0.03 }, () => { K.box(c, 0, 0, 130, 136, 6, '#fff8e2', INK, 2.6); K.label(c, 'My five words', 65, 18, 16, '#c23a28'); ['cloud', 'pilot', 'storm'].forEach((s, i) => K.label(c, s, 65, 48 + i * 30, 21, TEXT, { alpha: 1 })); }); const st = u > 1.6; can(c, 230, 84, 1, { text: 'cloud', state: st ? 'right' : '' }); can(c, 346, 84, 1, { text: 'cluod', state: st ? 'wrong' : '' }); }
  if (level === 3) { side(c, 'West', 40, 148, false); side(c, 'East', 380, 148, true); const k = ease(clamp((u - 1.2) / 0.5)), x = 165 + 90 * k; pearl('g', 255, 34); if (u > 1 && u < 2.2) for (let i = 0; i < 5; i++) { const y = 62 + i * 17, a = (u - 1) * 330 + (i % 3) * 40 - 60; K.bend(c, [a, y], [a + 40, y - 8], [a + 84, y], '#ffffff', 3.4); } K.at(c, x, 68, { s: 0.6, r: Math.sin(clamp((u - 1.2) / 0.6) * Math.PI) * 0.16 }, () => small(c)); }
}
/** The ground of the level map. */
export function mapScene(c, t) { const o = skyOf(1); flat(c, o.low); flat(c, o.peaks, 0, 150); c.fillStyle = '#63ac50'; c.fillRect(0, 470, 560, 120); flat(c, o.land, 0, 310); for (const [x, y, s, k] of [[70, 120, 54, 0], [500, 130, 62, 1]]) K.item(c, 'balloon', x + Math.sin(t * 0.4 + k) * 8, y + Math.sin(t * 0.9 + k * 2) * 5, s, { t: t + k, col: k ? '#7a5ac8' : '#e8503a', col2: '#ffe08a', rider: k ? 'cat' : 'dog' }); }

// ---------------------------------------------------------------- the board
/** A cloud of its own size z in a layer 130 z wide and 80 z high; n: which one. */
export const puffCloud = (c, z, n, col) => { P.want('b_balloon'); if (!P.pic(c, 'bl_cloud' + n, 65 * z, 62 * z, 0.9 * z, { col: col || '#ffffff' })) K.cloud(c, 66 * z, 50 * z, 1.7 * z, col, col ? K.darker(col, 0.12) : undefined); };
export function painter(g) {
  const S = skyOf(g.level), fx = new K.Fx(), puff = (z, n) => K.layer(130 * z, 88 * z, (c) => puffCloud(c, z, n, (SKIES[g.level - 1] || SKIES[0]).puff)), clouds = [puff(0.42, 1), puff(0.72, 2), puff(1.05, 3)], silkL = K.layer(116, 112, silk, 1.2), basketL = K.layer(60, 40, basket, 1.3);
  const pearl = { '': K.layer(76, 76, (c) => soap(c, ''), 1.1), right: K.layer(76, 76, (c) => soap(c, 'right'), 1.1), wrong: K.layer(76, 76, (c) => soap(c, 'wrong'), 1.1), gold: K.layer(76, 76, (c) => { soap(c, ''); K.oval(c, 38, 38, 32, 32, 'rgba(255,222,90,.45)', '#c98a1c', 3.4); }, 1.1) };
  const A = { last: null, x: COL(2), up: 0, lean: 0, glow: 0, beat: 0, age: 0, row: null, hit: null, fly: null, landed: null, sh: null, shT: 0, fuel: null, lost: [], gold: { k: -1, t: 1 }, visit: null, mill: 0, wind: 0, gust: null, word: null, tray: '' };
  const three = g.level === 3, cardH = three ? 72 : 84, boxY = () => (three ? (g.report ? 170 : 110) : 122), START = () => (three && g.report ? 252 : 188), rowY = (y) => START() + clamp(y) * (LAND - START());
  const legend = K.layer(236, 28, (c) => { K.box(c, 2, 2, 232, 23, 11, 'rgba(255,252,240,.94)', '#8a6a3a', 1.8); K.label(c, 'light: 1 place · strong: 2 places', 118, 14.5, 15, TEXT, { max: 220 }); });
  const slot = (n, i) => { const w = Math.min(48, 420 / n); return [280 + (i - (n - 1) / 2) * w, w - 5]; };
  function watch(dt) {
    const wd = g.word; A.shT += dt; A.age += dt; if (g.row !== A.row) { A.row = g.row; A.age = 0; } if (wd !== A.word) { A.word = wd; A.fuel = null; }
    if (g.last && g.last !== A.hit) { const q = A.hit = g.last; A.fly = { ...q, x: COL(q.col), y: LAND, t: 0, n: wd.word.length }; fx.sparkle(COL(q.col), LAND, 9, 44, q.gold ? '#ffd23c' : '#fff2a8'); if (q.p > 0 && !g.shown) fx.word('+' + q.p, COL(q.col) + (q.col > 3 ? -44 : 44), LAND - 6, C.good, 20); A.glow = 1; }
    if (g.shown !== A.sh) { A.sh = g.shown; A.shT = 0; const s = A.sh; if (s && s.bad) fx.splash(COL(g.col), LAND + 20, 14, '#ffffff', 0.6); if (s && s.ok && s.end) for (const k of [-1, 1]) { fx.confetti(COL(g.col) + k * 70, 420, 13, 0.55); } if (s && s.can && !s.ok) fx.splash(COL(s.can.col), LAND + 10, 24, '#6fc0ee', 1); if (s && s.ok && s.end && g.phase === 'fly' && !g.step.trial) A.visit = { n: (g.n - 1 + 5) % 5, t: 0 }; }
    if (A.fuel !== null && g.fuel < A.fuel) { for (let k = g.fuel; k < A.fuel; k++) A.lost.push({ k, t: 0, bad: A.fuel - g.fuel > 1 }); A.beat = 1; } A.fuel = g.fuel; A.lost = A.lost.filter((q) => (q.t += dt / 0.8) < 1); A.beat = Math.max(0, A.beat - dt * 2.5);
    if (A.fly && (A.fly.t += dt / 0.34) >= 1) { A.landed = { i: A.fly.i, t: 0 }; if (A.fly.gold) fx.sparkle(slot(A.fly.n, A.fly.i)[0], boxY(), 10, 40, '#ffd23c'); A.fly = null; } if (A.landed && (A.landed.t += dt / 0.35) >= 1) A.landed = null; const tr = g.tray.join('|'); if (tr !== A.tray) { const k = g.tray.findIndex((x, i) => x && !A.tray.split('|')[i]); if (k >= 0 && A.tray) { A.gold = { k, t: 0 }; fx.sparkle(534, 239 + k * 40, 12, 44, '#ffd23c'); } A.tray = tr; } A.gold.t = Math.min(1, A.gold.t + dt / 0.5);
    if (g.row && g.row.blew && g.row.gust !== A.gust) { A.gust = g.row.gust; A.wind = Math.sign(g.row.gust.push); A.windK = 1; } if (!(g.row && g.row.blew)) A.gust = null; A.windK = Math.max(0, (A.windK || 0) - dt / 1.1); A.mill += dt * (0.7 + (A.windK || 0) * 9) * (A.wind || 1); if (A.visit && (A.visit.t += dt / 3.6) >= 1) A.visit = null;
    const goal = g.over ? (g.result && g.result.goal ? 1 : 0.62) : clamp((g.n + (g.phase === 'fly' && g.word ? g.i / g.word.word.length : 0)) / 5) * 0.94; A.up += (goal - A.up) * Math.min(1, dt * 0.9); A.glow = Math.max(0, A.glow - dt * 1.4); const to = COL(g.col); A.lean += (clamp((to - A.x) * 0.0034, -0.24, 0.24) - A.lean) * Math.min(1, dt * 9); A.x += (to - A.x) * Math.min(1, dt * (A.windK > 0.4 ? 7 : 13)); fx.update(dt);
  }
  const bubble = (c, ch, x, y, st, o = {}) => K.at(c, x, y, o, () => { pearl[st].draw(c, -38, -38); K.label(c, ch, 0, 1, 35, st === 'right' ? '#12491f' : st === 'wrong' ? '#6e1c0e' : NAVY); });
  function world(c, t) {
    const up = A.up, far = ease(clamp((up - 0.3) / 0.6)); if (far < 1) flat(c, S.low); if (S.sun && far < 0.6) K.at(c, 0, 0, { a: clamp((0.6 - far) * 3) }, () => S.sun.draw(c, 414, 208 + up * 190)); if (far > 0) K.at(c, 0, 0, { a: far }, () => flat(c, S.high)); if (up < 0.98 && g.level !== 2) flat(c, S.peaks, 0, 262 + up * 230);
    for (let i = 0; i < 4; i++) K.at(c, 0, 0, { a: 0.75 }, () => clouds[0].draw(c, loop(i * 157 + 60 + t * (g.level === 3 ? 12 : 3), 640) - 67, loop(i * 131 + 120 + t * 7, 620) - 57)); if (up < 0.9) { const y = 362 + up * 330; flat(c, S.land, 0, y); if (g.level === 3) mills(c, y, t, A.mill); }
    if (up > 0.45) flat(c, S.sea, Math.sin(t * 0.3) * 6 - 8, 566 - 128 * ease(clamp((up - 0.45) / 0.45))); for (let i = 0; i < 3; i++) { const z = i < 1 ? 1.05 : 0.72; clouds[i < 1 ? 2 : 1].draw(c, [36, 500, 260][i] + Math.sin(t * 0.2 + i) * 10 - 65 * z, loop(i * 223 + 90 + t * 17, 690) - 60 - 40 * z); }
    if (A.visit) K.at(c, 0, 84, {}, () => VISITORS[A.visit.n](c, A.visit.t, t));
    if (A.windK > 0) for (let i = 0; i < 9; i++) { const q = loop((1 - A.windK) * 900 + i * 143, 720) - 90, x = A.wind > 0 ? q : 560 - q, y = 206 + i * 34 + Math.sin(i * 3) * 8; K.at(c, x, y, { a: Math.min(1, A.windK * 2) * 0.9, flip: A.wind < 0 }, () => { K.bend(c, [-40, 0], [0, -9], [36, 0], '#ffffff', 3.6); K.arc(c, 36, -7, 7, 1.5, 5, '#ffffff', 3.2); }); }
  }
  function ride(c, t) {
    const s = A.sh, bad = s && !s.ok, dryUp = s && s.dry, joy = (s && s.ok && s.end) || (g.over && g.result.goal), k = bad ? clamp(A.shT / 0.9) : 1, x = A.x + (bad ? K.shake(clamp(A.shT / 0.6), 8) : 0), y = TOP + Math.sin(t * 1.7) * 3 + (bad ? Math.sin(k * Math.PI) * 12 : 0) + (dryUp ? 22 * ease(clamp(A.shT)) : 0) - (joy ? Math.abs(Math.sin(t * 5)) * 5 : 0) - A.glow * 4, mood = joy ? 'glad' : bad ? 'sorry' : A.windK > 0.3 ? 'oh' : 'happy';
    if (dryUp) K.at(c, x, 548, { a: clamp(A.shT * 2) }, () => K.puffs(c, [[-58, 6, 20], [-30, 0, 24], [0, 2, 26], [32, 0, 24], [58, 6, 19]], '#ffffff', '#b8cfe6', 2));
    K.at(c, x, y + 98, { r: A.lean + Math.sin(t * 1.2) * 0.02 + (A.windK || 0) * A.wind * 0.12 }, () => {
      for (const q of [-1, 1]) { K.line(c, [[q * 11, 0], [q * 20, 30]], '#6b4423', 2.2); K.line(c, [[q * 34, -28], [q * 21, 30]], 'rgba(107,68,35,.75)', 1.6); } K.at(c, 0, 0, { sx: 1 + Math.sin(t * 2.1) * 0.012 + A.glow * 0.05 - (bad ? 0.04 : 0), sy: dryUp ? 0.93 : 1 }, () => silkL.draw(c, -58, -104));
      const f = dryUp ? 0 : 6 + Math.sin(t * 23) * 1.6 + A.glow * 7 + (g.burn ? 13 : 0); if (f) { K.oval(c, 0, 1 - f * 0.6, 4.6 + (g.burn ? 2 : 0), f, '#ff9a2e', null); K.oval(c, 0, 2 - f * 0.4, 2.4, f * 0.6, '#fff0a0', null); }
      K.at(c, 0, 0, { r: -A.lean * 0.8 }, () => { K.shape(c, () => { c.moveTo(-9, 27); c.quadraticCurveTo(0, 22, 9, 27); c.lineTo(12, 40); c.lineTo(-12, 40); }, PILOT.top, INK, 2.2); K.face(c, PILOT, 0, 17, 14.5, { mood, t, tilt: A.lean * 0.6 }); const at = (q) => [joy ? q * 25 : q * 13, joy ? 8 + Math.sin(t * 13 + q) * 3 : 31]; for (const q of [-1, 1]) K.limb(c, joy ? [[q * 9, 30], [q * 19, 24], at(q)] : [[q * 9, 29], at(q)], 5, PILOT.top, INK, 2); if (joy) for (const q of [-1, 1]) K.oval(c, ...at(q), 3.8, 3.8, PILOT.skin, INK, 1.9); basketL.draw(c, -30, 24); if (!joy) for (const q of [-1, 1]) K.oval(c, q * 12, 31, 4, 3.4, PILOT.skin, INK, 1.9); }); });
  }
  function theRow(c, t) {
    const r = g.row, s = A.sh; if (!r) return; const born = K.pop(clamp(A.age / 0.28)), y0 = rowY(r.y), low = s ? clamp(A.shT / 0.35) : 0;
    if (r.kind === 'cans') { for (const x of r.items) { const mine = s && s.can === x; if (s && !mine) continue; can(c, COL(x.col) - (x.col > 3 && x.text.length > 9 ? 10 : 0), y0 - 4 + Math.sin(t * 2 + x.col) * 3, Math.max(0.01, born) * 0.94, { text: x.text, state: mine ? (s.ok ? 'right' : 'wrong') : '' }); } return; }
    if (s && s.end && s.ok) return; for (const x of r.grey) if (!s) K.at(c, COL(x.col), y0, { a: 0.8, s: Math.max(0.01, born) }, () => { K.oval(c, 0, 0, 24, 24, '#cfd7de', '#8492a0', 2.4); K.label(c, x.ch, 0, 1, 27, '#5a6673'); K.cross(c, 17, -17, 9, true); });
    for (const x of r.items) { const bad = s && s.bad === x, k = COL(x.col) + Math.sin(t * 1.9 + x.col * 2) * 3 + (bad ? K.shake(clamp(A.shT / 0.6), 9) : 0), a = s && !bad ? 1 - low * 0.75 : 1; if (s && s.dry && !bad) continue; bubble(c, x.hid ? '?' : x.ch, k, y0 + Math.sin(t * 2.6 + x.col * 1.7) * 2.4, bad ? 'wrong' : r.kind === 'secret' ? 'gold' : '', { s: Math.max(0.01, born), a, sx: 1 + Math.sin(t * 3.1 + x.col) * 0.015, sy: 1 - Math.sin(t * 3.1 + x.col) * 0.015 }); if (bad) K.cross(c, k + 25, y0 - 25, 13, true, clamp(A.shT / 0.25)); }
  }
  function boxes(c, t) {
    const w = g.word.word, n = w.length, s = A.sh, full = g.phase === 'show' || g.peekT > 0 || (s && s.end) || g.over, trial = g.step && g.step.trial && g.phase !== 'cans', gold = g.gold ? g.gold.at : -1, H = 42;
    if (g.phase === 'cans') return; for (let i = 0; i < n; i++) { const [x, b] = slot(n, i), got = i < g.i && !(A.fly && A.fly.i === i), here = got || full, next = !full && i === g.i, hop = s && s.ok && s.end ? Math.max(0, Math.sin(t * 9 - i * 0.7)) * 4 : 0, big = A.landed && A.landed.i === i ? Math.sin(A.landed.t * Math.PI) * 4 : 0, au = i === gold, miss = full && !got && s && !s.ok;
      K.box(c, x - b / 2 - big * 0.6, boxY() - H / 2 - hop - big * 0.6, b + big * 1.2, H + big * 1.2, 8, au ? (here ? '#ffdf5a' : '#fff0b0') : here ? (miss ? '#ffe0c8' : s && s.ok ? '#c9f2cc' : '#ffe9a8') : '#f4f9fd', next ? C.orange : au ? '#c98a1c' : here ? '#a8662a' : '#7fa6c4', next ? 3.4 : au ? 3 : 2.2); if (au) K.star(c, x + b / 2 - 4, boxY() - H / 2 - hop + 3, 7, C.yellow, INK, 1.6);
      if (here) K.label(c, w[i], x, boxY() + 1 - hop, 29 + Math.round(big), TEXT); else { if (trial) K.label(c, w[i], x, boxY() + 1, 29, '#b4c6d4'); K.line(c, [[x - b * 0.26, boxY() + 14], [x + b * 0.26, boxY() + 14]], next ? C.orange : '#7fa6c4', 3); } }
  }
  function clue(c, t) {
    const talk = A.age < 2.4 && !A.sh, st = g.step, secret = g.phase === 'secret', cans = g.phase === 'cans', s = A.sh;
    K.card(c, 12, 8, 536, cardH, { tone: secret ? 'sun' : 'sky' }); K.stampPortrait(c, HOST_FACES.Felix, 44, 8 + cardH / 2, 25, { mood: s ? (s.ok ? 'glad' : 'calm') : talk ? 'talk' : 'happy', t });
    const text = g.phase === 'show' ? 'A new word! Look at it well.' : g.clue.replace('___', '_____'), note = secret ? 'Từ bí mật: đọc câu đố, hứng chữ vàng theo thứ tự' : cans ? g.word.vi : `${st.trial ? 'Bay thử, chưa tính điểm · ' : st.extra ? 'Từ này quay lại · ' : ''}${g.word.vi}`;
    richText(c, text, 80, 12, 388, cardH - 32, { max: 21, min: 15.5, align: 'left' }); K.label(c, note, 80, cardH - 7, 16, SOFT, { align: 'left', weight: 700, max: 454 }); hearAt(c);
  }
  function report(c, t) {
    if (!three || !g.report || g.phase === 'secret') return; const s = A.sh; K.card(c, 12, 85, 536, 60, { tone: 'paper' }); K.at(c, 38, 116, {}, () => { K.line(c, [[-10, 22], [-10, -20]], INK, 4); K.at(c, -9, -15, { r: A.windK > 0 ? Math.sin(t * 14) * 0.1 : 0.9 + Math.sin(t * 1.4) * 0.08, flip: A.windK > 0 && A.wind < 0 }, () => { for (let i = 0; i < 4; i++) K.poly(c, [[i * 8, -7 + i], [i * 8 + 8, -6 + i], [i * 8 + 8, 6 - i], [i * 8, 7 - i]], i % 2 ? '#ffffff' : '#e5533a', INK, 1.6); }); });
    const marks = s && s.mark ? [s.mark] : g.helper ? g.report.gusts.flatMap((x) => [x.when, x.where, x.how]) : []; richText(c, g.report.text, 74, 86, 466, 58, { max: 18, min: 15, align: 'left', marks, style: s ? 'glow' : 'line' });
  }
  function message(c, t) {
    const s = A.sh; if (!s) { if (g.noFuel > 0) { K.card(c, 120, 262, 320, 52, { tone: 'bad' }); K.label(c, 'Not enough fuel for that!', 280, 289, 20, '#6e2210'); } return; } const y = s.can || s.bad ? 246 : 270; K.at(c, 280, y + 34, { s: Math.max(0.05, K.pop(clamp(A.shT / 0.25))) }, () => { K.card(c, -200, -34, 400, 66, { tone: s.ok ? 'good' : 'paper' }); K.para(c, s.line, -186, -32, 372, 62, { max: 22, min: 16, col: s.ok ? '#145a28' : TEXT }); if (s.gain) K.badge(c, `+${s.gain}`, 192, -34, 20, C.good); });
    if (s.min <= 0 && s.t > 0.4) K.label(c, 'bấm để đi tiếp', 280, y + 82, 15, '#ffffff', { halo: NAVY });
  }
  function plan(c, t) {
    K.at(c, 280, 280, { s: 1 }, () => { K.card(c, -210, -266, 420, 446, { r: 18, lw: 4 }); K.ribbon(c, 'Our flight plan', 0, -266 + 6, { px: 25, col: C.orange }); K.stampPortrait(c, HOST_FACES.Felix, -168, -204, 27, { mood: A.age < 3 ? 'talk' : 'happy', t }); K.para(c, 'Learn these five words. Then we fly!', -130, -232, 250, 56, { max: 20, min: 16, align: 'left' });
      g.flight.words.forEach((w, k) => { const y = -146 + k * 62; K.box(c, -190, y - 24, 380, 54, 10, k % 2 ? '#fff3cf' : '#eaf5fc', '#d8b878', 1.8); K.badge(c, k + 1, -166, y + 3, 14, '#3f8fc8'); K.label(c, w.word, -140, y - 6, 26, TEXT, { align: 'left', max: 310 }); K.label(c, w.vi, -140, y + 17, 16, SOFT, { align: 'left', weight: 700, max: 310 }); }); });
    K.button(c, READY_BOX, "I'm ready!", { key: 'Enter', tone: 'green', px: 24 }); K.hearButton(c, { x: 484, y: 22, w: 48, h: 28 }, noEnglishVoice());
  }
  return (c, t) => {
    const dt = A.last === null ? 0 : clamp(t - A.last, 0, 0.1); A.last = t; watch(dt); world(c, t);
    if (g.over) { ride(c, t); const win = g.result.goal; levelEnd(c, g.levelRow, { title: `${g.right} / 5`, line: win ? (g.found ? `A lovely flight! The secret word was "${g.flight.secret.w}".` : 'A lovely flight!') : 'We landed early. Try again!', mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t }); const n = g.book + (g.found ? 1 : 0); if (g.endT > 1 && n) K.label(c, `Từ bí mật đã tìm được: ${n}/26`, 280, 362, 17, '#ffffff', { halo: NAVY }); fx.draw(c); return; }
    if (!g.step) return; if (g.phase === 'plan') { plan(c, t); return; } ride(c, t); if (three && g.report && g.phase === 'fly') { side(c, 'West', 82, 207, false); side(c, 'East', 478, 207, true); legend.draw(c, 162, 194); }
    if (g.phase === 'fly' && three && g.step.trial && g.i === 1 && g.row && !g.row.blew && !A.sh) { const x = COL(g.row.a - 1); K.at(c, x, 352 + Math.sin(t * 5) * 5, {}, () => { K.arrow(c, 0, 0, 17, 'down'); const q = Math.max(0, 128 - x); K.bubble(c, q - 66, -62, 132, 40, 0, -12); K.label(c, 'Wait here!', q, -41, 20, TEXT); }); }
    theRow(c, t); fx.draw(c); clue(c, t); report(c, t); boxes(c, t); if (g.phase !== 'cans') gauge(c, g, A, t); tray(c, g, A, t); if (A.fly) { const k = ease(clamp(A.fly.t)), q = slot(A.fly.n, A.fly.i)[0]; bubble(c, A.fly.ch, A.fly.x + (q - A.fly.x) * k, A.fly.y + (boxY() - A.fly.y) * k - Math.sin(k * Math.PI) * 20, A.fly.gold ? 'gold' : '', { s: 1 - 0.35 * k }); }
    if (g.phase === 'fly') K.button(c, PEEK_BOX, 'Peek', { px: 19, key: 'P  −2', tone: 'sun', state: g.fuel - 2 < g.word.word.length - g.i && !g.step.trial ? 'off' : g.peekT > 0 ? 'pressed' : 'normal' }); if (g.row) K.button(c, BURN_BOX, '', { tone: 'orange', state: g.burn ? 'pressed' : 'normal', icon: null }); if (g.row) K.at(c, BURN_BOX.x + 32, BURN_BOX.y + 27 + (g.burn ? 4 : 0), {}, () => K.arrow(c, 0, 0, 17, 'up', '#fff6d8'));
    if (g.phase === 'show') { K.card(c, 90, 250, 380, 76, { tone: 'sun' }); K.label(c, g.word.word, 280, 280, 38, TEXT, { max: 350 }); K.label(c, 'Nhớ cách viết nhé!', 280, 310, 16, SOFT, { weight: 700 }); } message(c, t);
  };
}
