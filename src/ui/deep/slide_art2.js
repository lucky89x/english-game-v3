// (23/12, turn 145) The pictures of the levels 4-6 of Snow Slide: the passengers in the basket and the trail signs (4), the load, its cloth and the measured
// gates (5), the night, the Yeti, his race and the talks with him (6), the questions with three answers, the end pictures. The painter of slide_art.js
// calls these; the slope, the child and the depth come from there. Nothing here decides anything.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import * as S from '../../core/deep/slide.js';
import { richText } from '../levels.js';
import { size, groundY, sledgeRider, penguin, farView, RIDER } from './slide_art.js';

const { C, INK, TEXT, clamp, chance } = K, NAVY = '#1e3a5a';
/** The light of a level: the sky, a colour over everything, night or day. */
export const LIGHT = {
  4: { scene: 'slide_dusk', sky: ['#5f9fe0', '#ffd9b0', '#ffb98a'], sun: [452, 150, 25], far: '#b7a6cf', near: '#9b8fc4', over: 'rgba(255,176,104,.16)' },
  5: { scene: 'slide_grey', sky: ['#7fb2d8', '#cfe2ee', '#f2f6f8'], sun: [96, 128, 17], far: '#a7b8cc', near: '#8a9fb9', over: 'rgba(120,150,190,.10)' },
  6: { scene: 'slide_night', sky: ['#0e1740', '#25306e', '#4a4f92'], sun: null, far: '#4c5794', near: '#39437c', over: 'rgba(24,34,104,.50)', night: true },
};
/** Stars, the moon and the northern lights over the mountains. */
export function nightSky(c) {
  K.stars(c, 560, 190, 60, 0.4); for (const [y, h, col, seed] of [[118, 84, '88,240,176', 0], [92, 70, '120,200,255', 2.1], [140, 54, '190,130,255', 4]]) for (let i = 0; i < 70; i++) { const x = i * 8.2, q = Math.sin(i * 0.13 + seed) * 18 + Math.sin(i * 0.31 + seed) * 6, k = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.22 + seed)), g = c.createLinearGradient(0, y + q - h * k, 0, y + q); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${0.3 * k})`); c.fillStyle = g; c.fillRect(x, y + q - h * k, 8.6, h * k); }
  K.moon(c, 486, 132, 17);
}
/** A lantern on its pole beside the run at night, its foot at (0, 0), about 62 high. */
let halo = null;
/** Warm light with a soft edge, w by h around the middle; one kept picture for all lamps. */
export function shine(c, w, h, a = 1) {
  if (!halo) halo = K.layer(128, 128, (d) => { const s = d.createRadialGradient(64, 64, 2, 64, 64, 64); for (const [k, q] of [[0, 0.62], [0.3, 0.36], [0.65, 0.1], [1, 0]]) s.addColorStop(k, `rgba(255,214,120,${q})`); d.fillStyle = s; d.fillRect(0, 0, 128, 128); });
  K.at(c, 0, 0, { sx: w / 128, sy: h / 128, a }, () => halo.draw(c, -64, -64));
}
export function lamp(c, t, n) {
  const k = 0.85 + 0.15 * Math.sin(t * 5 + n * 1.9); K.at(c, 0, -46, {}, () => shine(c, 96 * k, 96 * k)); K.at(c, 0, 1, {}, () => shine(c, 86, 20));
  if (P.pic(c, n % 2 ? 'sl_lamp~gold' : 'sl_lamp~orange')) return; K.line(c, [[0, 0], [0, -34]], '#3a2a2a', 4); K.box(c, -8, -56, 16, 20, 4, n % 2 ? '#ffd25a' : '#ff9a5a', INK, 2); K.poly(c, [[-10, -55], [0, -64], [10, -55]], '#5a3a2a', INK, 1.8); K.oval(c, 0, -46, 3.4, 5, '#fffbe0', null);
}

// ---------------------------------------------------------------- the Yeti
/** The Yeti, his feet at (x, y), h high. arms: 'down', 'up', 'point', 'cross', 'hold'; mood: 'happy', 'sad', 'laugh', 'shout'; sit: he sits on the snow. */
export function yeti(c, x, y, h, { t = 0, arms = 'down', mood = 'happy', sit = false, flip = false, look = 0 } = {}) {
  const b = Math.sin(t * 2.2) * 1.2, fur = '#f1f8ff', dim = '#c6dbf0', blue = '#7fb0dc'; K.oval(c, x, y + 1, h * 0.34, h * 0.06, 'rgba(30,50,110,.3)', null);
  P.want('b_slide'); if (P.has('sl_yhead')) { K.at(c, x, y, { s: h / 100, flip }, () => {
    const top = sit ? 16 : 0, w = arms === 'up' ? Math.sin(t * 6) * 0.03 : 0, front = arms === 'cross' || arms === 'hold', limbs = () => K.at(c, 0, top, { r: w }, () => P.pic(c, 'sl_yarms_' + arms)); if (!front) limbs();
    K.at(c, 0, 0, { sy: 1 + b * 0.006 }, () => P.pic(c, sit ? 'sl_yeti~sit' : 'sl_yeti')); K.at(c, 0, -76 + top + b, { r: look * 0.12 }, () => { P.pic(c, 'sl_yhead'); yetiFace(c, t, mood, look); }); if (front) limbs();
  }); return; }
  K.at(c, x, y, { s: h / 100, flip }, () => {
    const foot = (k) => { K.oval(c, k * (sit ? 25 : 14), sit ? -5 : -4, sit ? 13 : 14, sit ? 11 : 7, blue, INK, 2.6); for (const q of [-6, 0, 6]) K.oval(c, k * (sit ? 25 : 14) + q, sit ? -12 : -7, 2.6, 2.8, '#dcefff', null); }, top = sit ? 16 : 0;
    const furry = (cx, cy, rx, ry, n, fill, edge = INK, lw = 2.6) => K.poly(c, Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI, q = i % 2 ? 0.9 : 1.04; return [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]; }), fill, edge, lw);
    if (!sit) for (const k of [-1, 1]) foot(k);
    const limb = (k, back) => { const w = Math.sin(t * 6 + k), p = arms === 'up' ? [[k * 24, -50 + top], [k * 40, -66 + top], [k * 41, -90 + top + w * 3]] : arms === 'point' && k > 0 ? [[24, -50 + top], [40, -56 + top], [56, -62 + top + w]] : arms === 'cross' ? [[k * 26, -48 + top], [k * 34, -36 + top], [k * 8, -34 + top]] : arms === 'hold' ? [[k * 26, -48 + top], [k * 36, -36 + top], [k * 20, -28 + top]] : [[k * 25, -50 + top], [k * 36, -38 + top], [k * 37, -22 + top + w * 0.8]]; if (back) return; K.limb(c, p, 13, fur, INK, 2.6); const [hx, hy] = p[2]; K.oval(c, hx, hy, 8.4, 7.6, blue, INK, 2.4); };
    for (const k of [-1, 1]) if (arms !== 'cross' && arms !== 'hold') limb(k);
    furry(0, -40 + top + b * 0.3, 31, 37 - (sit ? 3 : 0), 17, fur); K.oval(c, 1, -28 + top, 17, 19, '#ffffff', null); for (const [u, v] of [[-18, -52], [17, -50], [-20, -30], [20, -28], [-6, -16], [9, -14]]) K.bend(c, [u - 4, v + top], [u, v + 5 + top], [u + 4, v + top], dim, 2.2);
    if (sit) for (const k of [-1, 1]) foot(k);
    K.at(c, 0, -76 + top + b, { r: look * 0.12 }, () => {
      for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(k * 12, -14); c.quadraticCurveTo(k * 16, -28, k * 27, -27); c.quadraticCurveTo(k * 24, -16, k * 21, -8); }, '#f4dfae', INK, 2.2);
      furry(0, 0, 27, 24, 15, fur); K.shape(c, () => { c.moveTo(-17, -4); c.quadraticCurveTo(-16, -14, -5, -11); c.quadraticCurveTo(0, -9, 5, -11); c.quadraticCurveTo(16, -14, 17, -4); c.quadraticCurveTo(18, 14, 0, 16); c.quadraticCurveTo(-18, 14, -17, -4); }, '#a9d2f2', INK, 2);
      const shut = t % 3.3 < 0.13; for (const k of [-1, 1]) { if (mood === 'laugh') K.arc(c, k * 7, -2, 4, Math.PI + 0.3, -0.3, INK, 2.4); else if (shut) K.line(c, [[k * 7 - 4, -3], [k * 7 + 4, -3]], INK, 2.2); else { K.oval(c, k * 7, -3, 4.8, 5.4, '#ffffff', INK, 1.4); K.oval(c, k * 7 + look, -2.4, 2.5, 3.1, '#1c2440', null); } const m = mood === 'shout' ? 3 : mood === 'sad' ? -3 : 0; K.line(c, [[k * 12.5, -11.4 - m * 0.6], [k * 3.4, -10.4 + m]], '#5a7aa8', 3.2); K.oval(c, k * 12.6, 5, 3.4, 2.2, 'rgba(240,120,150,.5)', null); }
      K.oval(c, 0, 2.6, 3.4, 2.4, '#4a78a8', null); if (mood === 'sad') K.arc(c, 0, 13, 5, Math.PI + 0.4, -0.4, INK, 2.2); else { const o = mood === 'laugh' || mood === 'shout' ? 6.4 + Math.sin(t * 13) * 1.4 : 3.4; K.shape(c, () => { c.moveTo(-8, 6.4); c.quadraticCurveTo(0, 8.4, 8, 6.4); c.quadraticCurveTo(6, 6.4 + o * 1.5, 0, 6.6 + o * 1.5); c.quadraticCurveTo(-6, 6.4 + o * 1.5, -8, 6.4); }, '#7a2a3a', INK, 1.8); for (const k of [-1, 1]) K.poly(c, [[k * 5.4 - 1.8, 7], [k * 5.4 + 1.8, 7], [k * 5.4, 11.4]], '#ffffff', null); }
    });
    if (arms === 'cross' || arms === 'hold') for (const k of [-1, 1]) limb(k);
  });
}
/** The eyes and the mouth of the Yeti on his modelled head. */
function yetiFace(c, t, mood, look) {
  const D = '#26335a', shut = t % 3.3 < 0.13; for (const k of [-1, 1]) {
    if (mood === 'laugh') K.arc(c, k * 7, -1, 4, Math.PI + 0.3, -0.3, D, 2.4); else if (shut) K.line(c, [[k * 7 - 4, -3], [k * 7 + 4, -3]], D, 2.2); else { K.oval(c, k * 7, -3, 4.9, 5.6, '#ffffff', null); K.oval(c, k * 7 + look, -2.4, 2.9, 3.6, D, null); K.oval(c, k * 7 + look + 1, -4, 1.1, 1.2, '#ffffff', null); }
    const m = mood === 'shout' ? 3 : mood === 'sad' ? -3 : 0; K.line(c, [[k * 12.5, -11.4 - m * 0.6], [k * 3.4, -10.4 + m]], '#5a7aa8', 3.2); K.oval(c, k * 12.4, 5, 3.4, 2.2, 'rgba(240,120,150,.55)', null); }
  K.oval(c, 0, 2.4, 3.6, 2.5, '#4a78a8', null); K.oval(c, -1, 1.6, 1.2, 0.7, 'rgba(255,255,255,.6)', null); if (mood === 'sad') { K.arc(c, 0, 13, 5, Math.PI + 0.4, -0.4, D, 2.2); return; }
  const o = mood === 'laugh' || mood === 'shout' ? 6.4 + Math.sin(t * 13) * 1.4 : 3.4; K.shape(c, () => { c.moveTo(-8, 6.4); c.quadraticCurveTo(0, 8.4, 8, 6.4); c.quadraticCurveTo(6, 6.4 + o * 1.5, 0, 6.6 + o * 1.5); c.quadraticCurveTo(-6, 6.4 + o * 1.5, -8, 6.4); }, '#7a2a3a', null); for (const k of [-1, 1]) K.poly(c, [[k * 5.4 - 1.8, 7], [k * 5.4 + 1.8, 7], [k * 5.4, 11.4]], '#ffffff', null);
}
/** A passenger, her feet at (x, y); s: about her width. */
export function rider2(c, who, x, y, s, { t = 0, mood = 'happy', hop = 0 } = {}) {
  if (who === 'yeti') yeti(c, x, y - hop * s * 0.3, s * 1.32, { t, arms: hop > 0.05 ? 'up' : 'hold', mood: mood === 'sad' ? 'sad' : hop > 0.05 ? 'laugh' : 'happy', sit: true }); else if (who === 'penguin') penguin(c, x, y - hop * s * 0.3, s * 0.92, t * (hop ? 1 : 0.35), 1, mood === 'sad'); else K.animal(c, who, x, y, s, { t, mood, hop, shade: false });
}
/** Somebody's face in a round frame beside what she says. */
export function faceOf(c, who, x, y, r, t, talk = false, mood = 'happy') {
  if (who === 'olaf') { K.stampPortrait(c, 'fisher', x, y, r, { t, mood: talk ? 'talk' : mood }); return; } if (who === 'me') { K.stampPortrait(c, RIDER, x, y, r, { t, mood: talk ? 'talk' : mood }); return; }
  K.oval(c, x, y, r, r, who === 'yeti' ? '#33407e' : '#fbe3bd', null); K.inside(c, () => c.arc(x, y, r - 1, 0, K.TAU), () => { if (who === 'yeti') yeti(c, x, y + r * 2.42, r * 3.05, { t, mood: talk ? 'shout' : mood === 'sad' ? 'sad' : 'happy', sit: false }); else rider2(c, who, x - (/dog|sheep|bird|snail/.test(who) ? r * 0.55 : 0), y + r * (/snail/.test(who) ? 1.15 : 1.5), r * 2.75, { t, mood }); });
  K.oval(c, x, y, r, r, null, who === 'yeti' ? '#7fd0ff' : '#6a4420', 3); 
}
/** What somebody says, over the slope. o: name, marks, style, tone, tag, right. */
export function sayBy(c, who, s, x, y, w, h, t, o = {}) {
  const tone = o.tone || (who === 'yeti' ? ['#dfeaff', '#5a6ec4'] : 'paper'), r = Math.min(h * 0.36, 33), left = r * 2 + 24, right = o.right === undefined ? 62 : o.right; if (!o.bare) K.card(c, x, y, w, h, { tone }); faceOf(c, who, x + 12 + r, y + h / 2, r, t, o.talk, o.mood);
  const name = o.name === undefined ? S.WHO[who] || '' : o.name; if (name) K.label(c, name, x + left, y + 16, 15, who === 'yeti' ? '#3a4aa4' : '#6a4420', { align: 'left' }); const top = name ? 24 : 5;
  return richText(c, s, x + left, y + top, w - left - right - 8, h - top - 7, { max: o.max || 21, min: 15.5, marks: o.marks || [], style: o.style || 'glow', col: NAVY });
}

// ---------------------------------------------------------------- level 4: trail signs
const minus = (n) => String(n).replace('-', '−'), small = (c, x, y, s, col) => { K.oval(c, x, y - 11 * s, 3.8 * s, 3.8 * s, col, null); K.shape(c, () => { c.moveTo(x - 5 * s, y); c.quadraticCurveTo(x - 5.4 * s, y - 7 * s, x, y - 7 * s); c.quadraticCurveTo(x + 5.4 * s, y - 7 * s, x + 5 * s, y); }, col, null); };
/** One fact in a row 124 wide and 30 high, its middle at (0, 0). */
export function fact(c, k, v, n) {
  const blue = '#2f6fb0', say = (s, x = 24) => K.label(c, s, x, 1, 23, TEXT);
  if (k === 'km') { K.poly(c, [[-52, 12], [-40, -11], [-32, -11], [-20, 12]], '#8a94a8', INK, 2); for (const q of [-7, 1, 9]) K.line(c, [[-36, q - 2], [-36, q + 2]], '#ffffff', 2.4); say(`${n} km`, 18); }
  else if (k === 'temp') { const up = [3, 9, 17][v], col = ['#3f8fd6', '#6ab0e0', '#e5482f'][v]; K.box(c, -40, -13, 8, 21, 4, '#ffffff', INK, 2); K.box(c, -38, 5 - up, 4, up + 3, 2, col, null); K.oval(c, -36, 9, 6, 6, col, INK, 2); say(`${minus(n)}°`, 14); }
  else if (k === 'crowd') { if (n) { const cols = ['#c0563a', '#3f7fc0', '#5a9c3c', '#b07ac8', '#d89a30', '#4a5a7a']; for (let i = 0; i < [0, 2, 6][v]; i++) small(c, -54 + (v === 2 ? i % 4 * 12 + (i > 3 ? 12 : 0) : 8 + i * 15), i > 3 ? 14 : v === 2 ? 5 : 9, v === 2 ? 0.86 : 1.1, cols[i]); } else { K.at(c, 0, 0, { a: 0.45 }, () => small(c, -36, 9, 1.15, '#8a94a8')); K.line(c, [[-47, 10], [-25, -12]], C.bad, 3); } say(String(n), 28); }
  else if (k === 'bump') K.shape(c, () => { c.moveTo(-54, 13); c.lineTo(-54, 5); const m = [0, 2, 5][v]; if (!m) c.lineTo(54, 5); else for (let i = 0; i < m; i++) { const a = -54 + i * 108 / m, q = 108 / m; c.quadraticCurveTo(a + q * 0.18, 5, a + q * 0.3, 5 - [0, 7, 15][v]); c.quadraticCurveTo(a + q * 0.5, 5 - [0, 13, 23][v], a + q * 0.7, 5 - [0, 7, 15][v]); c.quadraticCurveTo(a + q * 0.82, 5, a + q, 5); } c.lineTo(54, 13); }, '#ffffff', blue, 2.8);
  else if (k === 'slope') { const r = [3, 13, 25][v], w = [108, 84, 40][v]; K.poly(c, [[-w / 2, 13], [-w / 2, 13 - r], [w / 2, 13]], '#ffffff', blue, 2.8); K.at(c, -w / 2 + w * (v === 2 ? 0.55 : 0.42), 13 - r * (v === 2 ? 0.45 : 0.58) - 1.5, { r: Math.atan2(r, w), s: 0.86 }, () => { K.box(c, -9, -4, 18, 4, 2, '#d99a52', INK, 1.6); K.oval(c, -2, -8, 3.6, 3.6, C.red, INK, 1.4); }); }
  else { const y = [0, 8, 11][v], n1 = [0, 1, 4][v]; c.beginPath(); c.moveTo(-54, n1 ? y : 0); if (!n1) c.lineTo(38, 0); else if (n1 === 1) c.bezierCurveTo(-10, y, 0, -y, 38, -y); else for (let i = 0; i < 4; i++) { const a = -54 + i * 23, s = i % 2 ? -1 : 1; c.bezierCurveTo(a + 18, y * s, a + 5, -y * s, a + 23, -y * s); } c.strokeStyle = blue; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); const e = n1 ? (n1 === 1 ? -y : y) : 0; K.poly(c, [[36, e - 9], [54, e], [36, e + 9]], blue, null); }
}
/** The sign of a path: 160 x 122; three facts one under the other. bad: the fact that makes this path wrong. */
export function trailSign(c, q, i, state = '', bad = '') {
  const [fill, dark] = state === 'right' ? ['#d2f5d4', '#2a8a3e'] : state === 'wrong' ? ['#ffdccf', '#c0442a'] : ['#fff6dc', '#c98d47']; const real = P.pic(c, 'sl_board~trail', 80, 62, 1, { col: fill, edge: dark }); if (!real) { K.box(c, 9, 13, 142, 106, 8, 'rgba(60,40,20,.25)', null); K.box(c, 9, 9, 142, 106, 8, fill, INK, 2.8); K.box(c, 13, 13, 134, 98, 5, null, dark, 1.6); }
  q.facts.forEach((k, r) => { if (k === bad) K.box(c, 14.5, 12 + r * 32.6, 131, 32, 4, '#ff9f86', null); if (r) K.line(c, [[20, 11 + r * 33], [140, 11 + r * 33]], 'rgba(120,90,50,.3)', 1.6); K.at(c, 80, 29 + r * 32.6, {}, () => fact(c, k, q.paths[i][k], q.nums[k] ? q.nums[k][q.paths[i][k]] : 0)); });
  if (!real) K.shape(c, () => { c.moveTo(7, 12); c.quadraticCurveTo(5, 3, 18, 4); c.quadraticCurveTo(44, -1, 72, 3); c.quadraticCurveTo(110, -2, 144, 3); c.quadraticCurveTo(156, 3, 154, 12); c.quadraticCurveTo(146, 17, 138, 11); c.quadraticCurveTo(108, 16, 90, 10); c.quadraticCurveTo(60, 16, 42, 11); c.quadraticCurveTo(22, 18, 7, 12); }, '#ffffff', INK, 1.8);
}
/** The basket on the back of the child with the passenger in it; (0, 0) is the snow under the sledge. */
export function basket(c, who, t, { mood = 'happy', hop = 0, k = 1 } = {}) {
  const big = who === 'yeti'; K.at(c, 0, -20 - (1 - k) * 70, { s: 0.35 + 0.65 * k }, () => { rider2(c, who, big ? 0 : /dog|sheep/.test(who) ? -7 : 0, big ? -6 : -12, big ? 84 : who === 'snail' ? 62 : 70, { t, mood, hop }); });
  const w = big ? 42 : 34; if (P.has('sl_basket')) { K.at(c, 0, 0, { sx: w / 34 }, () => P.pic(c, 'sl_basket')); return; } K.shape(c, () => { c.moveTo(-w, -42); c.lineTo(w, -42); c.lineTo(w - 6, -14); c.quadraticCurveTo(0, -8, -w + 6, -14); }, '#d99a52', INK, 2.6); for (const y of [-34, -26, -19]) K.bend(c, [-w + 3, y], [0, y + 5], [w - 3, y], '#a8692c', 2.2); for (let q = -3; q <= 3; q++) K.line(c, [[q * w * 0.27, -41], [q * w * 0.23, -13]], 'rgba(140,84,34,.6)', 1.8); K.box(c, -w - 3, -47, w * 2 + 6, 8, 4, '#eab56e', INK, 2.4);
}

// ---------------------------------------------------------------- level 5: the load
export const M = 17;
const WOOD = ['#e2ab66', '#d3924c', '#ecc07e', '#c98a4a'];
/** Boxes of a metre each, h high and w wide, the bottom at (0, 0). u: how big a metre is. peek: somebody who looks out of a box. */
export function boxes(c, h, w, u = M, peek = '', t = 0) {
  for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) { const x = (q - w / 2) * u, y = -(r + 1) * u, col = WOOD[(r * 3 + q * 5 + w) % 4]; if (P.pic(c, 'sl_box', x + u / 2, y + u / 2, u / 102, { col, edge: K.darker(col, 0.2) })) continue; K.box(c, x + 0.6, y + 0.6, u - 1.2, u - 1.2, 2.5, col, INK, 2); K.line(c, [[x + 4, y + u - 4], [x + u - 4, y + 4]], K.darker(col, 0.24), u * 0.13); K.box(c, x + 3, y + 3, u - 6, u - 6, 1, null, K.darker(col, 0.3), 1.4); }
  if (peek) { const r = Math.floor((h - 1) / 2), q = Math.floor((w - 1) / 2), x = (q + 0.5 - w / 2) * u, y = -(r + 0.5) * u; K.oval(c, x, y, u * 0.46, u * 0.46, '#3a2a2a', INK, 1.6); K.inside(c, () => c.arc(x, y, u * 0.44, 0, K.TAU), () => { if (peek === 'dog') K.animal(c, 'dog', x - u * 0.32, y + u * 0.72, u * 1.55, { t, shade: false }); else penguin(c, x, y + u * 1.02, u * 1.5, t * 0.4); }); }
}
const double = (c, x, y, l, up) => { K.at(c, x, y, { r: up ? Math.PI / 2 : 0 }, () => { K.line(c, [[-l + 3, 0], [l - 3, 0]], '#2f6fb0', 3.4); for (const k of [-1, 1]) K.poly(c, [[k * (l - 6), -5.4], [k * l, 0], [k * (l - 6), 5.4]], '#2f6fb0', null); }); };
/** The three numbers of a load or of a gate, one under the other, in a plate 92 x 78 with its middle at (0, 0). */
export function numbers(c, m, { head = '', tone = '#fff8e4', edge = INK, bad = [] } = {}) {
  const top = head ? -46 : -39, tall = head ? 92 : 78; K.box(c, -47, top, 94, tall, 7, tone, edge, 2.4); if (head) K.label(c, head, 0, top + 11, 15.5, '#7a4a1c');
  [['h', `${m.h} m`], ['w', `${m.w} m`], ['kg', `${m.kg} kg`]].forEach(([k, s], i) => { const y = top + (head ? 30 : 14) + i * 25; if (bad.includes(k)) K.box(c, -44, y - 12, 88, 24, 5, '#ffc2ae', null); if (k === 'kg') { K.shape(c, () => { c.moveTo(-41, y + 9); c.lineTo(-37, y - 4); c.lineTo(-23, y - 4); c.lineTo(-19, y + 9); }, '#5a6a84', INK, 1.6); K.arc(c, -30, y - 6, 3.4, Math.PI, 0, INK, 2.4); } else double(c, -30, y, 10.5, k === 'h'); K.label(c, s, 13, y + 1, k === 'kg' ? (m.kg > 99 ? 18.5 : 20.5) : 22, TEXT); });
}
/** The new numbers of the load in one row, after a wrong gate: what she should have worked out. y: the middle of the row. */
export function nowRow(c, m, y, bad = []) {
  K.box(c, 116, y - 17, 328, 34, 10, '#fff8e4', INK, 2.2); K.label(c, 'Now', 130, y + 1, 18, '#7a4a1c', { align: 'left' });
  [['h', `${m.h} m`, 200], ['w', `${m.w} m`, 280], ['kg', `${m.kg} kg`, 360]].forEach(([k, s, x]) => { if (bad.includes(k)) K.box(c, x - 18, y - 13, k === 'kg' ? 96 : 72, 26, 6, '#ffc2ae', null); if (k === 'kg') { K.shape(c, () => { c.moveTo(x - 11, y + 9); c.lineTo(x - 7, y - 4); c.lineTo(x + 7, y - 4); c.lineTo(x + 11, y + 9); }, '#5a6a84', INK, 1.6); K.arc(c, x, y - 6, 3.4, Math.PI, 0, INK, 2.4); } else double(c, x, y, 10.5, k === 'h'); K.label(c, s, x + 17, y + 1, 19, TEXT, { align: 'left' }); });
}
const plateY = (h) => -h * M - 14 - 41;
/** A simple gate for the small pictures, its feet at y = 0: w is the opening, h the height. */
function frame(c, w, h, col, thick = 1) {
  if (!P.has('sl_beam_110')) { for (const k of [-1, 1]) K.box(c, k * (w / 2 + 5) - 5.5, -h, 11, h, 2.5, col, INK, 2.4); K.box(c, -w / 2 - 14, -h - 12, w + 28, 14, 4, col, INK, 2.6); return; }
  const p = [72, 108, 144].reduce((a, q) => (Math.abs(q - h) < Math.abs(a - h) ? q : a)), b = [76, 110, 148].reduce((a, q) => (Math.abs(q - w - 26) < Math.abs(a - w - 26) ? q : a));
  for (const k of [-1, 1]) K.at(c, k * (w / 2 + 5 * thick), 0, { sx: 0.85 * thick, sy: h / p }, () => P.pic(c, `sl_post_${p}`, 0, 0, 1, { col })); K.at(c, 0, -h - 3, { sx: (w + 26 * thick) / b, sy: 0.8 * thick }, () => P.pic(c, `sl_beam_${b}`, 0, 0, 1, { col }));
}
/** A gate for a load: the opening is as big as its numbers say, the plate above it shows them. In a box 176 x 262, the feet at (88, 250). */
export function loadArch(c, m, state = '', bad = []) {
  const w = m.w * M + 6, h = m.h * M + 4, col = state === 'right' ? '#5ab868' : state === 'wrong' ? '#e0705a' : '#4f8fd0', dk = K.darker(col, 0.25), y = 250;
  for (const k of [-1, 1]) { const x = 88 + k * (w / 2 + 5); K.oval(c, x, y, 14, 4.5, 'rgba(70,110,160,.28)', null); if (P.pic(c, `sl_pole_${m.h}`, x, y, 1, { col })) continue; K.box(c, x - 5.5, y - h, 11, h, 2.5, col, INK, 2.4); for (let q = 14; q < h - 6; q += 22) K.box(c, x - 4.3, y - q - 8, 8.6, 8, 1, '#ffffff', null); K.puffs(c, [[x - 5, y - 1, 6], [x + 5, y, 6.5]], '#ffffff', '#a9c9e6', 1.3); }
  if (P.has('sl_beam_110')) { const b = [76, 110, 148].reduce((a, q) => (Math.abs(q - w - 28) < Math.abs(a - w - 28) ? q : a)); K.at(c, 88, y - h - 5, { sx: (w + 28) / b, sy: 0.8 }, () => P.pic(c, `sl_beam_${b}`, 0, 0, 1, { col })); } else { K.box(c, 88 - w / 2 - 14, y - h - 12, w + 28, 14, 4, col, INK, 2.6); K.box(c, 88 - w / 2 - 12, y - h - 3, w + 24, 4, 1.5, dk, null); } K.box(c, 88 - w / 2, y - 4, w, 6, 2, '#b98a52', INK, 1.8); for (let q = 1; q * 14 < w; q++) K.line(c, [[88 - w / 2 + q * 14, y - 3], [88 - w / 2 + q * 14, y + 1]], '#7a5430', 1.6);
  K.at(c, 88, y + plateY(m.h), {}, () => numbers(c, m, { edge: state ? dk : INK, tone: state === 'right' ? '#d8f6da' : state === 'wrong' ? '#ffeae2' : '#fff8e4', bad })); K.puffs(c, [[88 - 31, y + plateY(m.h) - 38, 5], [88 - 21, y + plateY(m.h) - 40, 6.4], [88 - 10, y + plateY(m.h) - 39, 5]], '#ffffff', '#a9c4e0', 1.2);
}
/** The cloth over the load: always as big, so it tells nothing. The numbers on it are those of before. */
export function cloth(c, was, t, k = 1) {
  K.at(c, 0, -8, { s: 0.3 + 0.7 * k }, () => { if (P.pic(c, 'sl_cloth', 0, 4)) { K.at(c, 0, -48, {}, () => numbers(c, was, { head: 'Before' })); return; } const q = Math.sin(t * 3) * 1.6, f = () => { c.moveTo(-56, 2); c.quadraticCurveTo(-60 + q, -50, -50, -86); c.quadraticCurveTo(-30, -106 - q, 0, -103); c.quadraticCurveTo(30, -108 + q, 50, -86); c.quadraticCurveTo(60 - q, -50, 56, 2); for (let i = 0; i < 7; i++) c.quadraticCurveTo(56 - i * 16 - 8, 10 + (i % 2) * 3, 56 - (i + 1) * 16, 2); }; K.shape(c, f, '#c0486a'); K.inside(c, f, () => { for (let i = -3; i < 4; i++) K.poly(c, [[i * 26 - 8, 14], [i * 24 - 6, -112], [i * 24 + 6, -112], [i * 26 + 8, 14]], '#e88a9e', null); }); K.shape(c, f, null); K.at(c, 0, -48, {}, () => numbers(c, was, { head: 'Before' })); });
}

// ---------------------------------------------------------------- the questions: packing, talking
const key = (c, i, x, y) => K.badge(c, i + 1, x, y, 13, '#7a5a3a');
/** Three ways to pack four boxes. bx: the boxes of the answers. */
export function packAsk(c, g, bx, t, k) {
  const o = g.ask, q = o.q; K.veil(c, 560, 560, 0.18 * k); sayBy(c, 'olaf', q.text, 14, 8, 532, 104, t, { talk: o.t < 2.4, marks: o.pick >= 0 ? q.marks : g.helper ? q.marks : [], style: o.pick >= 0 ? 'glow' : 'line' });
  K.ribbon(c, 'How should we pack the boxes?', 280, 160, { px: 21, col: C.orange });
  bx.forEach((b, i) => { const done = o.pick >= 0, ok = i === q.a, sh = 0; K.at(c, sh, (1 - K.ease(clamp(k * 1.6 - i * 0.2))) * 40, {}, () => { K.button(c, b, '', { tone: 'cream', state: done ? (ok ? 'right' : i === o.pick ? 'wrong' : 'off') : 'normal' }); if (!done && o.sel === i) K.box(c, b.x - 2, b.y - 2, b.w + 4, b.h + 3, 13, null, C.orange, 4); K.oval(c, b.x + b.w / 2, b.y + 166, 60, 7, 'rgba(70,110,160,.25)', null); K.at(c, b.x + b.w / 2, b.y + 166, {}, () => boxes(c, S.PACKS[i].h, S.PACKS[i].w, 32)); key(c, i, b.x + 17, b.y + 17); }); });
  if (!g.shown) K.label(c, '1 thùng: cao 1 m, rộng 1 m', 280, 416, 16, NAVY, { weight: 700, halo: '#ffffff' });
  else sayBy(c, 'olaf', g.shown.line, 50, 408, 460, 78, t, { right: 8, talk: true, tone: g.shown.ok ? 'good' : 'paper' });
}
/** The Yeti stands in the way. */
export function talkAsk(c, g, bx, t, k) {
  const o = g.ask, q = o.q, done = o.pick >= 0, ok = done && o.pick === q.a, u = done ? clamp((o.since || 0) / 0.9) : 0; K.veil(c, 560, 560, 0.12 * k); scene(c, q.scene, t, done, ok, u);
  sayBy(c, 'me', q.text, 14, 8, 532, 100, t, { name: 'You', talk: false }); if (!done) { K.ribbon(c, 'What do you say to him?', 280, 304, { px: 20, col: C.orange });
    bx.forEach((b, i) => K.at(c, (1 - K.ease(clamp(k * 1.8 - i * 0.25))) * -60, 0, { a: clamp(k * 1.8 - i * 0.25) }, () => { K.button(c, b, q.options[i], { px: 20, tone: 'cream' }); key(c, i, b.x + 24, b.y + 25); if (o.sel === i) K.box(c, b.x - 2, b.y - 2, b.w + 4, b.h + 3, 13, null, C.orange, 4); })); return; }
  K.bubble(c, 150, 344, 260, 48, 280, 412); K.para(c, q.options[o.pick], 160, 346, 240, 44, { max: 20, min: 16 }); if (g.shown) { K.card(c, 60, 424, 440, 66, { tone: ok ? 'good' : 'paper' }); (ok ? K.tick : K.cross)(c, 92, 457, 15); K.para(c, g.shown.line, 118, 428, 370, 58, { max: 21, min: 16, col: NAVY }); }
}
/** The lantern without light, and a snowball 52 wide: kept pictures. */
let dark = null, snowball = null;
const off = () => dark || (dark = K.layer(80, 80, (c) => { c.filter = 'grayscale(.8) brightness(.62)'; K.item(c, 'lantern', 40, 40, 58); c.filter = 'none'; }, 1.2));
const ball = () => snowball || (snowball = K.layer(52, 52, (c) => { const g = c.createRadialGradient(19, 17, 3, 26, 26, 26); [[0, '#ffffff'], [0.5, '#f4f8fe'], [0.85, '#c3d3ee'], [1, '#9fb4dc']].forEach(([k, q]) => g.addColorStop(k, q)); K.oval(c, 26, 26, 25, 25, g, null); for (const [x, y, r] of [[17, 32, 3], [33, 20, 2.4], [30, 38, 2.6]]) K.oval(c, x, y, r, r * 0.8, 'rgba(150,175,220,.35)', null); }));
/** What the Yeti is doing, and what he does after an answer. u: 0-1 how far. */
function scene(c, what, t, done, ok, u) {
  const X = 280, Y = 288, H = 164; let x = X, o = { t, arms: 'down', mood: 'happy' }; const hat = (a, b, s) => K.at(c, a, b, { s }, () => { if (P.pic(c, 'sl_hat')) return; K.shape(c, () => { c.moveTo(-22, 4); c.bezierCurveTo(-24, -26, 24, -26, 22, 4); }, RIDER.hatCol); K.box(c, -24, -2, 48, 11, 5.5, '#fff6e2', INK, 2.3); K.oval(c, 0, -23, 7.4, 7.4, '#fff6e2', INK, 2.3); }), note = (n) => { for (let i = 0; i < n; i++) { const q = (t * 0.7 + i / n) % 1; K.at(c, X + (i % 2 ? 1 : -1) * (62 + q * 80), Y - 70 - q * 60 + (i % 3) * 14, { s: done ? 1.5 : 1.15, r: Math.sin(t * 5 + i) * 0.2, a: 1 - q * q }, () => { const col = ['#ffd25a', '#ff9ac0', '#8fe0ff'][i % 3]; K.line(c, [[6, 7], [6, -14]], INK, 4.6); K.poly(c, [[6, -15], [16, -9], [15, -2], [6, -8]], col, INK, 2); K.oval(c, 0, 8, 7, 5.4, col, INK, 2.4); }); } };
  if (what === 'sit') { if (done && ok) { x = X + u * 330; o = { t: t * 3, arms: 'up', mood: 'laugh' }; } else o = { t, arms: 'cross', mood: done ? 'laugh' : 'happy', sit: true }; }
  else if (what === 'sing') { o.mood = done && ok ? 'happy' : 'shout'; o.arms = done && ok ? 'down' : 'up'; if (!(done && ok)) note(done ? 7 : 4); }
  else if (what === 'hat') o.arms = done && ok ? 'down' : 'hold';
  else if (what === 'dark') o.arms = 'hold';
  else if (what === 'throw') { o.arms = done && ok ? 'down' : 'up'; o.mood = 'laugh'; } else if (what === 'gate') { o.arms = done && ok ? 'down' : 'cross'; if (done && ok) x = X - u * 96; const w = 84 * (1 - 0.72 * (ok ? u : 0)), real = P.has('sl_door'); for (const k of [-1, 1]) if (real) { K.at(c, X + k * 84, Y + 2, { sx: -k * w / 84, sy: 1 + (84 - w) * 0.0016 }, () => P.pic(c, 'sl_door')); K.at(c, X + k * 93, Y + 4, { sx: 1.35 }, () => P.pic(c, 'sl_post_144', 0, 0, 1, { col: '#c98a4e' })); } else K.box(c, X + k * 92 - 9, Y - 130, 18, 134, 4, '#b3743a', INK, 2.6); if (!real) for (const k of [-1, 1]) K.poly(c, [[X + k * 84, Y - 112], [X + k * (84 - w), Y - 112 - (84 - w) * 0.16], [X + k * (84 - w), Y + 2 + (84 - w) * 0.16], [X + k * 84, Y]], '#8f6238', INK, 2.4); }
  else if (what === 'far') { if (done && ok) { o.arms = 'point'; x = X - 60 + u * 30; o.mood = 'laugh'; } else { o.arms = 'cross'; x = X - 60; } K.at(c, X + 70 + (ok ? u * 190 : 0), Y + 4, { s: 0.72 }, () => sledgeRider(c, { t, turn: true, mood: ok ? 'glad' : 'sad', cheer: ok ? 1 : 0 })); }
  else if (what === 'cup') o.arms = 'hold'; else if (what === 'fast') { o.arms = done && ok ? 'down' : 'up'; x = X + (done && !ok ? u * 330 : Math.sin(t * (done ? 1 : 5)) * (done ? 8 : 26)); o.t = done && ok ? t * 0.4 : t * 3; }
  if (what === 'dark' && done && ok) K.at(c, X, Y - 40, {}, () => shine(c, 330 * u, 300 * u)); if (x < 620) yeti(c, x, Y, H, { ...o, look: Math.sin(t * 0.9) });
  if (what === 'hat') { if (done && ok) hat(X + 30 * (1 - u), Y - 60 + u * 98, 1.1); else hat(X, Y - 158 + Math.sin(t * 2.2) * 1.6, 1.25); } else if (what === 'dark') { if (done && ok) K.item(c, 'lantern', X, Y - 40, 58); else off().draw(c, X - 40, Y - 80); } else if (what === 'cup') { K.item(c, 'cup', X + (done && ok ? u * 34 : 0), Y - (done && !ok ? 40 + u * 42 : 42 - (ok ? u * 50 : 0)), 50 + (done && ok ? u * 34 : 0)); }
  else if (what === 'throw' && !(done && ok)) for (let i = 0; i < (done ? 9 : 4); i++) { const q = (t * 0.9 + i * 0.27) % 1, s = 6 + q * 20; ball().draw(c, X + Math.sin(i * 2.4) * (40 + q * 170) - s, Y - 130 + q * q * 170 - s, s / 26); }
}

// ---------------------------------------------------------------- the race with the Yeti and with the shadow of the best visit
/** The Yeti on his log beside the run. lead: how far he is in front of the child (negative: behind her). */
export function racer(c, lead, t) { const d = clamp(lead, -84, 380), s = size(d), y = groundY(s), x = 280 - 228 * s; K.at(c, x, y, { s, a: clamp((d + 86) / 30) }, () => { const h = Math.sin(t * 9) * 1.6; if (!P.pic(c, 'sl_log', 0, -6 + h)) { K.box(c, -34, -13 + h, 68, 14, 7, '#a8692c', INK, 2.6); K.oval(c, -33, -6 + h, 6, 7, '#e2ab66', INK, 2); } yeti(c, 0, -8 + h, 84, { t: t * 1.6, arms: 'up', mood: lead > 0 ? 'laugh' : 'happy', sit: true }); }); }
export function shadow(c, ahead, t) { if (ahead <= 0) return; const s = size(clamp(40 + ahead * 5, 60, 330)), y = groundY(s); K.at(c, 280 - 75 * s, y, { s: s * 0.84, a: 0.42 }, () => sledgeRider(c, { t, wind: 1.2 })); }

/** The card between two runs, and the last line. The Yeti is glad when the child has won, so he says the opposite. */
export const CARDS = {
  4: [['', ''], ['Three more passengers are waiting for you!', 'Có khách lạ sắp lên xe đấy, đừng sợ nhé!'], ['The last two passengers. Listen to all of it!', 'Hai khách cuối. Nhớ nghe HẾT chuyện của họ.']],
  5: [['', ''], ['Strange! One of the boxes is moving.', 'Lạ quá, có thùng nào đang động đậy ấy nhỉ?'], ['The last run! Two things can change at once now.', 'Chuyến cuối: có lúc HAI thứ cùng thay đổi đấy.']],
  6: [['', ''], ['The Yeti is getting nervous. Well done!', 'Nhớ nhé: Olaf nói thật, Yeti nói ngược.'], ['The big race! Olaf and the Yeti speak together.', 'Đua với Yeti! Giờ cả Olaf lẫn Yeti cùng nói.']],
};
export const LAST = {
  4: ['Everybody loves your sledge taxi!', 'Good try! Every word of a story can be important.'], 5: ['Everything has arrived. You are a great driver!', 'Good try! Think about the load after every change.'],
  6: ['The Yeti says: "I\'m so sad! Never come back, please!"', 'The Yeti says: "That was perfect! Don\'t try again!"'],
};

// ---------------------------------------------------------------- the end pictures, under the card with the stars
export function endScene(c, g, t) {
  const win = g.result.goal, j = (i) => (win ? Math.abs(Math.sin(t * 5 + i * 1.3)) * 0.5 : 0), u = K.ease(clamp((g.endT - 0.6) / 0.8)), up = (1 - u) * 140;
  if (g.level === 4) { const list = (g.guests || []).slice(0, 6); list.forEach((w, i) => { const x = [36, 108, 178, 392, 462, 520][i]; rider2(c, w, x, 520 + (i % 3 === (i < 3 ? 2 : 0) ? 12 : 0) + up, w === 'yeti' ? 88 : 66, { t: t + i, mood: 'happy', hop: j(i) }); }); }
  else if (g.level === 5) { K.at(c, 120, 536 + up, {}, () => { boxes(c, 2, 3, 34, g.friend || 'penguin', t); if (win) for (const [i, n] of ['gift', 'toyballoon', 'gift'].entries()) K.item(c, n, -34 + i * 34, -84 - j(i) * 26, 42); }); K.stampPerson(c, 'fisher', 440, 534 + up, 118, { arm: win ? 'up' : 'wave', mood: win ? 'glad' : 'happy', hop: j(2) * 0.4 }); K.item(c, 'snowman', 512, 500 + up, 62); }
  else { yeti(c, 112, 540 + up, 168, { t, arms: 'up', mood: win ? 'laugh' : 'happy' }); K.item(c, win ? 'trophy' : 'cup', 206, 508 + up - Math.abs(Math.sin(t * 3)) * 6, win ? 56 : 44); K.stampPerson(c, 'fisher', 452, 536 + up, 116, { arm: win ? 'up' : 'wave', mood: 'glad', hop: j(1) * 0.4 }); K.item(c, 'lantern', 512, 500 + up, 44); }
}
/** Fireworks over the finish of the night. */
export function fireworks(c, t) { for (let i = 0; i < 4; i++) { const v = t * 0.55 + i * 0.27, q = v % 1, n = Math.floor(v) * 7 + i, x = 40 + chance(n) * 480, y = 24 + chance(n + 3) * 56, col = ['#ffd25a', '#ff7a8a', '#7ad0ff', '#a8f07a'][n % 4]; c.globalAlpha = clamp((1 - q) * 1.6); for (let k = 0; k < 10; k++) { const a = k / 10 * K.TAU, r = 6 + 40 * K.ease(clamp(q * 1.5)); K.line(c, [[x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7 + q * q * 12], [x + Math.cos(a) * r, y + Math.sin(a) * r + q * q * 12]], col, 3); } } c.globalAlpha = 1; }

// ---------------------------------------------------------------- the idea cards
const field = (c, night, hour = 'slide_day') => { if (farView(c, night ? 'slide_night' : hour, night ? 'rgba(20,28,84,.2)' : 'rgba(246,250,255,.34)')) return; const s = c.createLinearGradient(0, 0, 0, 168); (night ? ['#18225a', '#3d4688', '#8fa6d8'] : ['#bfe2f5', '#e8f5fd', '#ffffff']).forEach((x, i) => s.addColorStop([0, 0.5, 1][i], x)); c.fillStyle = s; c.fillRect(0, 0, 420, 168); K.oval(c, 210, 176, 260, 46, night ? '#c4d2f0' : '#ffffff', '#c3daf0', 2); if (night) K.stars(c, 420, 80, 22, 0.5); };
const SHOW = { facts: ['bump'], nums: {}, paths: [{ bump: 0 }, { bump: 1 }, { bump: 2 }] };
export const latePics = [
  (c, t) => { field(c, false, 'slide_dusk'); const on = t % 4 > 1.6; K.at(c, 78, 158, { s: 0.98 }, () => { sledgeRider(c, { t, wind: 0.4 }); basket(c, 'bird', t); }); K.bubble(c, 128, 12, 152, 58, 104, 78); K.item(c, 'egg', 166, 41, 34); K.item(c, 'egg', 196, 41, 34); K.item(c, 'egg', 226, 41, 34); [0, 2].forEach((v, i) => K.at(c, 344, 48 + i * 62, {}, () => { K.box(c, -66, -25, 132, 50, 8, on ? (i ? '#ffdccf' : '#d2f5d4') : '#fff6dc', INK, 2.6); fact(c, 'bump', SHOW.paths[v].bump); if (on) (i ? K.cross : K.tick)(c, 62, -22, 12); })); },
  (c, t) => { field(c, false, 'slide_grey'); const q = t % 4, on = q > 1.4; K.at(c, 78, 156, {}, () => boxes(c, on ? 3 : 2, 2)); if (q > 0.8) K.arrow(c, 122, 60, 15, 'up'); [[2, 3], [4, 2]].forEach(([h, w], i) => K.at(c, 222 + i * 132, 156, { s: 0.86 }, () => { const col = on ? (i ? '#5ab868' : '#e0705a') : '#4f8fd0', W = w * M + 6, H = h * M + 4; frame(c, W, H, col); K.label(c, `${h} m`, -W / 2 - 34, -H / 2, 22, NAVY); double(c, 0, -H / 2, H / 2 - 4, true); if (on) (i ? K.tick : K.cross)(c, W / 2 + 12, -H - 10, 14); })); },
  (c, t) => { field(c, true); const on = t % 4.4 > 1.8; yeti(c, 72, 160, 128, { t, arms: 'point', mood: 'shout' }); K.bubble(c, 128, 8, 176, 38, 108, 58); K.label(c, 'Take the tallest!', 216, 27.5, 18, NAVY); [[158, 44], [232, 66], [326, 96]].reverse().forEach(([x, h], i) => { const a = 396 - i * 66 - 10, ok = i === 2; if (on && ok) K.oval(c, a, 156, 34, 9, 'rgba(120,240,140,.8)', null); K.at(c, a, 156, {}, () => { const col = ['#e5482f', '#3f8fd6', '#ffcf3a'][i]; frame(c, 32, h, col, 0.8); if (on) (ok ? K.tick : K.cross)(c, 25, -h - 8, 11); }); }); },
];
