// (23/12) Style Studio, levels 4 and 5: the pictures (the rules of play are bigGame in ui/deep/style.js). The dressing room with three models, the
// catwalk at the harbour by night, the seagull; the doll that stands for the writer of a letter, the letter with its P.S., the faces and the places.
// The clothes, the figure and most places come from style_art.js. Figure units as there: the feet at (0, 0), the middle of the head at (0, -290).
import * as K from '../art/kit.js';
import { HOST_FACES } from '../art/hosts.js';
import * as P from '../art/pics.js';
import * as R from './style_art3.js';
import { shades, choice, tab, slot, onDot } from '../art/shops.js';
import { sayCard, hearAt, levelEnd, levelMask, richText } from '../levels.js';
import { COLOURS, WRITERS, PS } from '../../core/deep/style.js';
import { backTab, HEX, SHOPPERS, PLACES, GAGS, alone, customer, figure, top, hexOf, still, placeOf, wallpaper, wood } from './style_art.js';

const { INK } = K, COL = (i) => 8 + i * 182;
/** Where everything stands; ui/deep/style.js uses the same boxes for the finger. */
export const AT2 = {
  theme: { x: 8, y: 4, w: 544, h: 64 }, wish: (i) => ({ x: COL(i), y: 74, w: 178, h: 82 }), body: (i) => ({ x: COL(i), y: 157, w: 178, h: 172 }), tab: (i) => ({ x: 8 + (i % 7) * 47, y: 373 + Math.floor(i / 7) * 47, w: 45, h: 45 }), card: (k) => ({ x: 8 + k * 54.6, y: 487, w: 52, h: 68 }),
  show: { x: 341, y: 370, w: 211, h: 46 }, sure: { x: 341, y: 419, w: 211, h: 46 }, ready: { x: 341, y: 419, w: 211, h: 46 }, letter: { x: 8, y: 6, w: 362, h: 274 }, notes: { x: 8, y: 285, w: 362, h: 82 }, doll: { x: 376, y: 64, w: 176, h: 302 }, who: (i) => ({ x: COL(i), y: 396, w: 178, h: 158 }),
  feet: (show, i) => (show ? [COL(i) + 89, 322, 0.475] : [464, 360, 0.86]),
};
/** (26/12, turn 164) The lower part on a phone (g.small): two rows of clothes over the two buttons, or (g.open) the ten colours of one piece. */
export const AT2_S = { ...AT2, tab: (i) => ({ x: 8 + (i % 7) * 78, y: 370 + Math.floor(i / 7) * 63, w: 76, h: 62 }), show: { x: 8, y: 496, w: 269, h: 62 }, sure: { x: 283, y: 496, w: 269, h: 62 }, ready: { x: 283, y: 496, w: 269, h: 62 }, back: { x: 8, y: 370, w: 100, h: 187 }, card: (k) => ({ x: 113 + (k % 5) * 88, y: 370 + Math.floor(k / 5) * 94, w: 86, h: 92 }), hear: { x: 466, y: 0, w: 94, h: 72 } };

// ---------------------------------------------------------------- the seagull, the owl, the doll
/** A seagull that flies to the left (flip: to the right), about 90 wide; hold(c): what hangs from its beak. */
function bird(c, x, y, s, t, { flip = false, hold = null, r = 0 } = {}) {
  const w = Math.sin(t * 11); K.at(c, x, y, { s, flip, r }, () => {
    if (P.has('st_gull')) {
      const wing = (dx, dy, k) => { c.save(); c.translate(dx, dy); c.rotate(k * (0.1 - w * 0.34)); c.scale(1, k * (0.72 + 0.28 * Math.max(-0.4, w))); R.thing(c, 'gull_wing'); c.restore(); }; c.save(); c.globalAlpha *= 0.86; wing(12, -8, 0.86); c.restore();
      if (hold) K.at(c, -50, -2, {}, () => hold(c)); R.thing(c, 'gull'); wing(0, -6, 1); return;
    }
    K.shape(c, () => { c.moveTo(6, -6); c.quadraticCurveTo(24, -30 - w * 16, 60, -34 - w * 30); c.quadraticCurveTo(44, -10 - w * 8, 20, 6); }, '#c3ccd8'); K.poly(c, [[34, 2], [58, -4], [56, 8], [34, 12]], '#ffffff'); K.oval(c, 4, 4, 34, 16, '#ffffff'); K.oval(c, -28, -8, 14, 13, '#ffffff'); K.oval(c, -20, -2, 10, 9, '#ffffff', null);
    if (hold) K.at(c, -50, -2, {}, () => hold(c)); K.poly(c, [[-40, -10], [-60, -5], [-40, 0]], '#f6b32e', INK, 2.2); K.line(c, [[-41, -5], [-55, -5]], INK, 1.6); K.oval(c, -32, -11, 2.6, 3, INK, null); K.line(c, [[-37, -17], [-28, -15]], INK, 2.2);
    K.shape(c, () => { c.moveTo(-10, -2); c.quadraticCurveTo(-6, -40 - w * 22, 30, -58 - w * 40); c.quadraticCurveTo(26, -20 - w * 8, 16, 6); c.quadraticCurveTo(2, 12, -10, -2); }, '#dfe5ee'); K.shape(c, () => { c.moveTo(16, -48 - w * 34); c.lineTo(30, -58 - w * 40); c.quadraticCurveTo(29, -46 - w * 30, 27, -36 - w * 22); }, '#4a5262', INK, 1.8);
  });
}
/** The seagull on its feet, about 60 tall; it, col: the piece it has taken. */
function standing(c, x, y, s, t, it = 'hat', col = 'red') {
  K.shadow(c, x, y + 1, 24 * s, 5 * s, 0.24); K.at(c, x, y, { s }, () => { const n = Math.sin(t * 3) * 2; if (R.thing(c, 'gull_stand', 0, n * 0.3)) { if (it === 'hat') alone(c, it, HEX[col], -16, -73 + n, 50); else alone(c, it, HEX[col], -44, -28 + n, 38); return; } for (const k of [-5, 7]) { K.line(c, [[k, -16], [k, -2]], '#f29a3a', 3.6); K.line(c, [[k - 6, -1], [k + 5, -1]], '#f29a3a', 3.6); } K.poly(c, [[22, -30], [46, -24], [24, -18]], '#4a5262'); K.oval(c, 4, -30, 28, 17, '#ffffff'); K.shape(c, () => { c.moveTo(-8, -38); c.quadraticCurveTo(16, -44, 36, -24); c.quadraticCurveTo(12, -16, -8, -24); }, '#dfe5ee'); K.oval(c, -18, -52 + n, 14, 14, '#ffffff'); K.oval(c, -13, -42 + n, 9, 9, '#ffffff', null); K.poly(c, [[-30, -54 + n], [-50, -49 + n], [-30, -45 + n]], '#f6b32e', INK, 2.2); K.oval(c, -22, -55 + n, 2.6, 3, INK, null); if (it === 'hat') alone(c, it, HEX[col], -16, -73 + n, 50); else alone(c, it, HEX[col], -44, -28 + n, 38); });
}
const calm = (mood) => mood === 'sorry' || mood === 'think';
const owlHead = (c, mood, wink) => { if (R.thing(c, 'head_owl')) { for (const k of [-1, 1]) { const x = k * 18, y = -289; if (wink || mood === 'glad') { K.oval(c, x, y, 14, 14, '#ffe9b0', null); K.arc(c, x, y + (mood === 'glad' ? 4 : -4), 8, mood === 'glad' ? 3.5 : 0.2, mood === 'glad' ? 5.9 : 2.94, '#2a1810', 3.4); } else { K.oval(c, x - k, y, 8, 9, '#2a1810', null); K.oval(c, x - k + 3, y - 4, 2.9, 3.1, '#ffffff', null); K.oval(c, x - k - 2.6, y + 4, 1.5, 1.6, 'rgba(255,255,255,.7)', null); } } return; } K.at(c, 0, -290, { s: 1.06 }, () => {
  for (const k of [-1, 1]) K.poly(c, [[k * 40, -18], [k * 41, -56], [k * 10, -40]], '#9a6e42'); K.shape(c, () => { c.moveTo(-44, 0); c.bezierCurveTo(-46, -56, 46, -56, 44, 0); c.bezierCurveTo(42, 48, -42, 48, -44, 0); }, '#9a6e42'); K.oval(c, 0, 22, 24, 14, '#f0d8a8', null);
  for (const k of [-1, 1]) { K.oval(c, k * 17, -2, 18.6, 18.6, '#fff3cc', INK, 2.6); if (wink || mood === 'glad') K.arc(c, k * 17, mood === 'glad' ? 3 : -5, 8, mood === 'glad' ? 3.5 : 0.2, mood === 'glad' ? 5.9 : 2.94, INK, 3.2); else { K.oval(c, k * 16, -1, 8, 9, '#2a1810', null); K.oval(c, k * 16 + 3, -5, 2.8, 3, '#ffffff', null); } K.bend(c, [k * 4, -20], [k * 18, -30], [k * 34, -22], '#7a5230', 4); }
  K.poly(c, [[-7, 10], [7, 10], [0, 24]], '#f0a13a', INK, 2.2); if (mood === 'sorry' || mood === 'think') K.line(c, [[-5, 31], [5, 31]], '#7a5230', 2.4); }); };
const gullHead = (c, mood, wink) => { if (R.thing(c, 'head_gull')) { K.at(c, 0, -290, {}, () => { for (const k of [-1, 1]) { if (wink || mood === 'glad') K.arc(c, k * 15, 0, 6, 3.4, 6, '#24130c', 3); else { K.oval(c, k * 15, -5, 5.4, 6.8, '#24130c', null); K.oval(c, k * 15 - 1.6, -8, 2.1, 2.4, '#ffffff', null); K.oval(c, k * 15 + 1.8, -2, 1, 1.2, 'rgba(255,255,255,.8)', null); } if (calm(mood)) K.line(c, [[k * 9, -20], [k * 21, -15]], '#54301a', 3); } }); return; } K.at(c, 0, -290, {}, () => {
  K.oval(c, 0, 0, 40, 40, '#ffffff', INK, 2.6); K.bend(c, [-6, -40], [-2, -54], [8, -50], INK, 3); K.bend(c, [4, -40], [10, -50], [18, -46], INK, 3); for (const k of [-1, 1]) { if (wink || mood === 'glad') K.arc(c, k * 15, 0, 6, 3.4, 6, INK, 3); else { K.oval(c, k * 15, -5, 5.4, 6.6, INK, null); K.oval(c, k * 15 + 2, -8, 2, 2.2, '#ffffff', null); } K.oval(c, k * 25, 9, 6, 4, 'rgba(240,110,96,.4)', null); if (mood === 'sorry' || mood === 'think') K.line(c, [[k * 9, -20], [k * 21, -15]], INK, 3); }
  K.shape(c, () => { c.moveTo(-13, 6); c.quadraticCurveTo(0, -4, 13, 6); c.quadraticCurveTo(6, 27, 0, 29); c.quadraticCurveTo(-6, 27, -13, 6); }, '#f6b32e', INK, 2.4); K.bend(c, [-11, 9], [0, 15], [11, 9], INK, 2); K.oval(c, 0, 23, 2.8, 2.6, '#e2542e', null); }); };
const ballHead = (c) => { if (R.thing(c, 'head_doll')) { K.label(c, '?', 0, -288, 50, '#c0548a', { halo: '#fffaf0' }); return; } K.limb(c, [[0, -250], [0, -262]], 14, '#b98654'); K.oval(c, 0, -290, 37, 39, '#e9d6b4', INK, 2.8); K.oval(c, -11, -304, 11, 9, 'rgba(255,255,255,.6)', null); for (const k of [-1, 1]) K.arc(c, k * 60, -290, 40, k > 0 ? 2.5 : -0.65, k > 0 ? 3.8 : 0.65, 'rgba(150,110,60,.45)', 2); K.label(c, '?', 0, -288, 50, '#c0548a', { halo: '#fffaf0' }); };
const DOLL = { id: 'doll', skin: '#e9d6b4', bare: '#e0caa2', foot: '#b98654', cut: 'none', head: ballHead };
const LOOKS = { owl: { id: 'owl', skin: '#b98a58', bare: '#9a6e42', belly: '#f0d8a8', foot: '#f0a13a', cut: 'none', head: owlHead }, gull: { id: 'gull', skin: '#e8edf4', bare: '#ffffff', belly: '#eef2f8', foot: '#f29a3a', cut: 'none', head: gullHead },
  hana: { ...K.LOOKS.farmer, id: 'hana', top: '#e2463a', legs: '#6cb04a', cut: 'bob' }, rex: { ...HOST_FACES.Rex, id: 'rex' }, max: { ...HOST_FACES.Max, id: 'max' }, mimi: { ...HOST_FACES.Mimi, id: 'mimi' }, barney: { ...HOST_FACES.Barney, id: 'barney' }, gus: { ...HOST_FACES.Gus, id: 'gus' } };
export const lookOf = (who) => { const k = WRITERS[who].look; return LOOKS[who] || LOOKS[k] || { ...K.LOOKS[k], id: k }; };
/** The face of a writer in a ring. */
function face(c, who, x, y, r, mood, t) { const L = lookOf(who); if (!L.head) { K.stampPortrait(c, L, x, y, r, { mood, t }); return; } K.oval(c, x, y, r, r, who === 'owl' ? '#5a5a9a' : '#9fd8f2', '#6a4420', 3); K.inside(c, () => c.arc(x, y, r - 1.5, 0, 7), () => K.at(c, x, y, { s: r / 50 }, () => { K.limb(c, [[0, 34], [0, 80]], 60, L.bare); K.at(c, 0, 296, {}, () => L.head(c, mood, t % 3.7 < 0.13)); })); }

// ---------------------------------------------------------------- two more places
const nightSky = (c, h, low = '#7a4f8c') => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#171c44'); g.addColorStop(0.65, '#3f3a78'); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, 0, 560, h); K.stars(c, 560, h * 0.6, 34); };
const lantern = (c, x, y, h) => { K.box(c, x - 4, y - h, 8, h, 2, '#4a4660'); K.oval(c, x, y - h - 12, 34, 34, 'rgba(255,226,140,.25)', null); K.box(c, x - 13, y - h - 28, 26, 30, 6, '#ffe9a0'); K.box(c, x - 16, y - h - 33, 32, 8, 3, '#4a4660'); };
const pier = (c) => { c.fillStyle = '#b98654'; c.fillRect(0, 330, 560, 120); for (let i = 0; i < 6; i++) K.line(c, [[0, 330 + i * 21], [560, 330 + i * 21]], '#94683c', 2.4); for (let i = 0; i < 9; i++) K.line(c, [[i * 70 + 20, 330], [i * 70 + 6, 444]], '#a57648', 1.6); K.line(c, [[0, 330], [560, 330]], INK, 2.6); };
Object.assign(PLACES, {
  night: { still: (c) => { if (P.scene(c, 'place_night', 0, 0, 560, 444)) { K.badge(c, '?', 417, 145, 15, K.C.orange); return; } nightSky(c, 330); K.moon(c, 470, 70, 28); K.hills(c, 560, 280, 22, '#2f3a66', { seed: 5 }); K.meadow(c, 560, 318, 130, '#3f6a58', 26); K.shape(c, () => { c.moveTo(200, 444); c.quadraticCurveTo(330, 390, 380, 320); c.lineTo(444, 320); c.quadraticCurveTo(440, 400, 400, 444); }, '#b9a98c', '#6f6450', 2); for (const x of [352, 456]) { K.box(c, x, 196, 26, 150, 4, '#8b86a4'); for (const y of [226, 260, 294]) K.line(c, [[x, y], [x + 26, y]], '#6c6786', 2); K.box(c, x - 5, 186, 36, 14, 3, '#a7a2bf'); } K.arc(c, 417, 196, 52, Math.PI, 0, INK, 26); K.arc(c, 417, 196, 52, Math.PI, 0, '#8b86a4', 21); K.badge(c, '?', 417, 145, 15, K.C.orange); lantern(c, 300, 352, 120); lantern(c, 530, 356, 120); K.pine(c, 40, 336, 170); }, cold: true },
  harbour: { still: (c) => { if (P.scene(c, 'place_harbour', 0, 0, 560, 444)) return; const g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, '#8296ac'); g.addColorStop(1, '#c4d2da'); c.fillStyle = g; c.fillRect(0, 0, 560, 270); K.clouds(c, 2, { y: 40, n: 5, s: 1.3, col: '#aab8c6', low: '#8d9dae' }); c.fillStyle = '#4c88a8'; c.fillRect(0, 236, 560, 100); K.item(c, 'boat', 330, 236, 110); craneTower(c, 490, 330, 1); pier(c); for (const x of [270, 540]) { K.box(c, x - 9, 306, 18, 46, 4, '#7a5432'); K.oval(c, x, 307, 9, 4, '#a57648'); } K.item(c, 'basket', 420, 372, 54); }, wet: true },
});
function craneTower(c, x, y, s, col = '#e8a13a') { K.at(c, x, y, { s }, () => { for (const k of [-20, 20]) K.line(c, [[k, 0], [k * 0.6, -190]], INK, 8); for (const k of [-20, 20]) K.line(c, [[k, 0], [k * 0.6, -190]], col, 4.6); for (let i = 0; i < 5; i++) K.line(c, [[-19 + i * 1.6, -i * 38], [17 - i * 1.6, -38 - i * 38]], col, 3); K.box(c, -20, -214, 40, 28, 5, col); K.box(c, -12, -208, 16, 14, 3, '#cfe8f2', INK, 2); K.poly(c, [[-16, -206], [-150, -232], [-150, -224], [-16, -194]], col); K.line(c, [[-140, -226], [-140, -150]], INK, 2.4); K.box(c, -152, -150, 24, 18, 3, '#c8604a'); }); }

// ---------------------------------------------------------------- the big show: the dressing room and the catwalk
const curtain = (c, x, y, w, h, col, dir) => { K.box(c, x, y, w, h, 0, col, INK, 2.6); for (let i = 1; i < 6; i++) K.bend(c, [x + i * w / 6, y], [x + i * w / 6 + dir * 5, y + h / 2], [x + i * w / 6, y + h], K.darker(col, 0.25), 3.4); };
function dressing(c) {
  if (P.scene(c, 'style_dressing', 0, 0, 560, 376)) { K.box(c, -6, 368, 572, 200, 0, '#fff1ea', '#c58a92', 2.4); return; }
  wallpaper(c); wood(c, 316, 60); K.box(c, -4, 306, 568, 11, 0, '#fff6f0', '#c08a70', 2); c.fillStyle = '#f3cfd8'; c.fillRect(0, 366, 560, 194);
  for (let i = 0; i < 3; i++) { const x = COL(i) + 89; K.box(c, x - 80, 152, 160, 158, 12, '#f2c75c', INK, 2.6); K.box(c, x - 73, 158, 146, 150, 9, '#d6ecf4', INK, 2); K.inside(c, () => c.rect(x - 72, 159, 144, 148), () => { for (const [a, w] of [[-60, 20], [-26, 8], [36, 16]]) K.poly(c, [[x + a, 310], [x + a + w, 310], [x + a + w + 54, 156], [x + a + 54, 156]], 'rgba(255,255,255,.42)', null); }); for (const y of [180, 216, 252, 288]) for (const k of [-1, 1]) K.oval(c, x + k * 76.5, y, 4.4, 4.4, '#fffbe2', INK, 1.6); K.oval(c, x, 326, 66, 11, '#b86a88'); K.oval(c, x, 321, 66, 11, '#f29ab8'); }
  K.box(c, -6, 368, 572, 200, 0, '#fff1ea', '#c58a92', 2.4);
}
/** The catwalk at the harbour, painted once; big: the night of the last show. */
const HALL = {}; const hall = (big) => HALL[big] || (HALL[big] = K.layer(560, 560, (c) => {
  if (P.scene(c, big ? 'style_hall_big' : 'style_hall')) { if (big) for (const [x, y] of [[80, 116], [170, 132], [390, 132], [480, 116]]) K.star(c, x, y, 11, K.C.yellow, INK, 2); return; }
  nightSky(c, 330, big ? '#c0607a' : '#7a4f8c'); K.moon(c, big ? 420 : 452, 126, big ? 34 : 24); c.fillStyle = '#26406e'; c.fillRect(0, 300, 560, 140); c.fillStyle = '#6d3657'; c.fillRect(0, 430, 560, 130); for (let i = 0; i < 26; i++) K.line(c, [[K.chance(i) * 540, 306 + K.chance(i + 40) * 60], [K.chance(i) * 540 + 14 + K.chance(i + 9) * 26, 306 + K.chance(i + 40) * 60]], ['rgba(255,226,140,.5)', 'rgba(160,200,240,.4)'][i % 2], 2.4);
  craneTower(c, 92, 306, 0.8, '#5a5f92'); craneTower(c, 470, 306, 0.62, '#4f5488'); K.item(c, 'boat', 300, 296, 78); for (const [x, h] of [[180, 34], [208, 52], [236, 40], [366, 46], [392, 30]]) { K.box(c, x, 304 - h, 24, h, 1, '#2f3364', null); for (let k = 0; k < 4; k++) K.box(c, x + 4 + (k % 2) * 10, 310 - h + Math.floor(k / 2) * 14, 6, 7, 1, '#ffd98a', null); }
  // the boards, the lamps along their edge
  K.shape(c, () => { c.moveTo(196, 366); c.lineTo(364, 366); c.lineTo(364, 400); c.lineTo(556, 430); c.lineTo(556, 516); c.lineTo(4, 516); c.lineTo(4, 430); c.lineTo(196, 400); }, big ? '#c8486a' : '#a8683c'); for (let i = 0; i < 5; i++) K.line(c, [[4, 440 + i * 16], [556, 440 + i * 16]], big ? '#a83454' : '#8a5230', 2); K.box(c, 4, 514, 552, 22, 3, '#5a3420'); for (let i = 0; i < 12; i++) { K.oval(c, 30 + i * 45.4, 520, 13, 12, 'rgba(255,240,170,.35)', null); K.oval(c, 30 + i * 45.4, 520, 6, 6, '#fff3b4', INK, 2); }
  // curtains and the sign
  curtain(c, -10, 96, 56, 420, '#b8324e', 1); curtain(c, 514, 96, 56, 420, '#b8324e', -1); if (big) for (const [x, y] of [[80, 116], [170, 132], [390, 132], [480, 116]]) K.star(c, x, y, 11, K.C.yellow, INK, 2);
  for (let i = 0; i < 15; i++) { K.oval(c, 6 + i * 40, 556 + (i % 2) * 8, 20, 22, ['#241c3c', '#2f2650', '#1f1a36'][i % 3], null); }
}));
/** A string of coloured lamps over the stage. */
const lamps = (c, t, y = 90) => { for (const [a, b] of [[0, 280], [280, 560]]) K.bend(c, [a, y], [(a + b) / 2, y + 46], [b, y], INK, 2.4); for (let i = 0; i < 18; i++) { const u = (i % 9 + 0.5) / 9, x = (i < 9 ? 0 : 280) + u * 280, q = y + 4 * u * (1 - u) * 23, on = Math.sin(t * 3 + i * 1.9) > -0.2; if (on) K.oval(c, x, q + 8, 12, 12, 'rgba(255,240,180,.35)', null); K.oval(c, x, q + 8, 5.6, 6.6, on ? [K.C.yellow, '#ff9ac0', '#8fe0ff', '#b8f09a'][i % 4] : '#8a7a8a', INK, 1.8); } };
/** A cone of light with soft sides, painted once: many thin cones in one another. (x0, r0): its top, (x1, r1): its foot. */
const CONE = new Map(), cone = (c, x0, y0, r0, x1, y1, r1, col, a) => {
  const key = [x0, y0, r0, x1, y1, r1, col, a].map((v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)).join(); let l = CONE.get(key), n = 14, x = Math.min(x0 - r0, x1 - r1 * 1.3) - 2;
  if (!l) { if (CONE.size > 12) CONE.clear(); CONE.set(key, l = K.layer(Math.max(x0 + r0, x1 + r1 * 1.3) - x + 4, y1 - y0, (d) => { d.translate(-x, -y0); const g = d.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(${col},${a * 2 / n})`); g.addColorStop(1, `rgba(${col},${a * 0.7 / n})`); for (let i = 1; i <= n; i++) { const w = 1.3 * i / n; K.poly(d, [[x0 - r0 * w, y0], [x0 + r0 * w, y0], [x1 + r1 * w, y1], [x1 - r1 * w, y1]], g, null); } })); }
  l.draw(c, x, y0);
};
const beam = (c, x, y, k, col = '255,246,190') => { if (k > 0) { K.at(c, 0, 0, { a: k }, () => { cone(c, 280 + (x - 280) * 0.4, 92, 8, x, y, 62, col, 0.34); K.oval(c, x, y, 62, 11, 'rgba(255,246,190,.4)', null); }); } };
const fireworks = (c, t) => { for (let i = 0; i < 3; i++) { const u = (t * 0.55 + i / 3) % 1, x = [120, 300, 440][i] + Math.sin(Math.floor(t * 0.55 + i / 3) * 5 + i) * 30, y = 170 + i * 14, r = 12 + u * 54; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; K.line(c, [[x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7 + u * 10], [x + Math.cos(a) * r, y + Math.sin(a) * r + u * 12]], ['#ffd86a', '#ff9ac0', '#8fe0ff'][i], 3.4 * (1 - u) + 0.4); } } };

const themeId = (q) => q.id.split('.')[1];
/** What the last show was about, made of the colours the child has chosen: a rainbow of the six colours, the flag, or the waves of the sea. k: how much
 *  of it is there; y: the height of the ground behind the models. */
function emblem(c, id, ws, k, t, y) {
  if (k <= 0) return; const cols = ws.flatMap((w) => Object.values(w));
  if (id === 'rainbow') [...new Set(cols)].forEach((col, i) => { const r = 206 - i * 13; K.arc(c, 280, y, r, Math.PI, Math.PI * (1 + k), INK, 15.5); K.arc(c, 280, y, r, Math.PI, Math.PI * (1 + k), HEX[col], 13); });
  else if (id === 'flag') {
    const h = 96, top0 = y - 206, wave = (x) => Math.sin(x * 0.022 - t * 3) * 6; K.box(c, 146, top0 - 14, 8, y - top0 + 14, 3, '#c9b48a'); K.oval(c, 150, top0 - 18, 7, 7, K.C.yellow);
    ws.forEach((w, i) => { const x0 = 154 + i * 84 * k, x1 = 154 + (i + 1) * 84 * k, l = []; for (let j = 0; j <= 6; j++) { const x = x0 + (x1 - x0) * j / 6; l.push([x, top0 + wave(x)]); } for (let j = 6; j >= 0; j--) { const x = x0 + (x1 - x0) * j / 6; l.push([x, top0 + h + wave(x)]); } K.poly(c, l, HEX[Object.values(w)[0]], INK, 2.4); });
  } else if (id === 'sea') [['#2f7fd0', 0], ['#37a86a', 18], ['#eef8ff', 36]].forEach(([col, d], i) => K.at(c, 0, 0, { a: 0.85 * k }, () => K.shape(c, () => { const y0 = y + 6 - 44 * k + d; c.moveTo(46, y0); for (let x = 46; x <= 514; x += 18) c.lineTo(x, y0 + Math.sin(x * 0.045 + t * 2.4 + i * 1.7) * 7); c.lineTo(514, y0 + 17); c.lineTo(46, y0 + 17); }, col, INK, 2)));
}

// ---------------------------------------------------------------- the letter: the shop with the doll
function letterRoom(c) {
  if (P.scene(c, 'style_letter', 0, 0, 560, 376)) { K.box(c, -6, 370, 572, 200, 0, '#fff1ea', '#c58a92', 2.4); return; }
  wallpaper(c); wood(c, 330, 50); K.box(c, -4, 319, 568, 12, 0, '#fff6f0', '#c08a70', 2); K.box(c, 384, 84, 160, 236, 70, '#f2c75c', INK, 2.6); K.box(c, 391, 91, 146, 226, 64, '#d6ecf4', INK, 2); K.inside(c, () => c.rect(394, 96, 140, 220), () => { for (const [a, w] of [[400, 20], [436, 8], [480, 18]]) K.poly(c, [[a, 320], [a + w, 320], [a + w + 76, 90], [a + 76, 90]], 'rgba(255,255,255,.42)', null); });
  K.oval(c, 464, 364, 76, 13, '#b86a88'); K.oval(c, 464, 358, 76, 13, '#f29ab8'); K.box(c, -6, 370, 572, 200, 0, '#fff1ea', '#c58a92', 2.4);
}
/** The sheet of paper; ps: with the strip that came later (k: how far it has slid in). */
function sheet(c, g, marks, style, k = 1) {
  const b = AT2.letter, s = g.q.text, i = g.q.news ? s.indexOf(PS) : -1, main = i < 0 ? s : s.slice(0, i - 1), ps = i < 0 ? '' : s.slice(i), h = ps ? Math.round(b.h * Math.min(0.72, Math.max(0.62, main.length / (s.length + 26)))) : b.h;
  K.at(c, b.x + b.w / 2, b.y + b.h / 2, { r: -0.004 }, () => K.at(c, -b.x - b.w / 2, -b.y - b.h / 2, {}, () => {
    K.box(c, b.x + 3, b.y + 5, b.w, ps ? h + (b.h - h) * (k >= 1 ? 1 : 0) : h, 6, 'rgba(90,40,20,.25)', null); K.box(c, b.x, b.y, b.w, h, 6, '#fffdf4', '#b08a5a', 2.4); const f = K.fit(c, main, b.w - 26, h - 40, 19, 15), gap = f.px * 1.24, tall = Math.min(h - 38, f.lines.length * gap + 2); for (let j = 1; b.y + 35 + j * gap < b.y + h - 6; j++) K.line(c, [[b.x + 12, b.y + 35 + j * gap], [b.x + b.w - 12, b.y + 35 + j * gap]], 'rgba(120,170,210,.34)', 1.2); K.label(c, g.q.dear, b.x + 14, b.y + 17, 17, '#a03a6a', { align: 'left' }); K.box(c, b.x + b.w - 40, b.y + 8, 26, 26, 3, '#f6c6d6', '#c0548a', 2); K.label(c, '?', b.x + b.w - 27, b.y + 21.5, 18, '#c0548a');
    richText(c, main, b.x + 13, b.y + 34, b.w - 26, tall, { max: f.px, min: 15, marks, style });
    if (ps && k > 0) K.at(c, (1 - k) * 200, 0, { a: k }, () => { const y = b.y + h - 4; K.box(c, b.x + 5, y, b.w - 4, b.h - h + 6, 4, '#fff3b8', '#b08a5a', 2.4); K.poly(c, [[b.x + 150, y - 7], [b.x + 214, y - 5], [b.x + 213, y + 7], [b.x + 149, y + 5]], 'rgba(240,160,190,.85)', null); richText(c, ps, b.x + 16, y + 6, b.w - 26, b.h - h - 5, { max: 17, min: 15, marks, style, col: '#6a2a10' }); }); }));
}
const who2 = (W) => `${W.name}${W.look === 'gull' || W.look === 'owl' ? ' ' : ', '}${W.job}`;
/** The sentence of a letter with these words in it. */
const partOf = (s, mark) => { const l = s.split(/(?<=[.!?])\s+/), i = l.findIndex((x) => x.toLowerCase().includes(mark.toLowerCase())); return i < 0 ? l[0] : /^P\.S\.$/.test(l[i - 1] || '') ? `${l[i - 1]} ${l[i]}` : l[i].length < 44 && l[i - 1] ? `${l[i - 1]} ${l[i]}` : l[i]; };

// ---------------------------------------------------------------- the board
const REST = [0.3, -0.16], UP = (k, wave) => [[REST[0] + k * 2.05 + wave, REST[1] + k * 0.5], [REST[0] + k * 2.05 - wave, REST[1] + k * 0.5]], TILT = [[0.75, 0.9], [0.75, 0.9]];
const ROOM = {}, roomOf = (show) => ROOM[show] || (ROOM[show] = K.layer(560, 560, show ? dressing : letterRoom));
const kept = (w, h) => { let was = null, fn = null; const l = K.layer(w, h, (c) => fn(c)); return (c, key, x, y, paint) => { fn = (d) => K.at(d, -x, -y, {}, () => paint(d)); if (key !== was) { was = key; l.redraw(); } l.draw(c, onDot(c, x), onDot(c, y)); }; };
export function painter2(g) {
  R.want();
  const fx = new K.Fx(), show = g.show, bodies = [customer(), customer(), customer()], texts = kept(560, 370), low = kept(560, 192), A = { q: null, t: 0, whoT: 0, worn: ['', '', ''], trip: null, tripT: 0, notes: null, notesT: 0, moved: null, burst: 0, reveal: null, album: null, flash: 0 };
  const N = show ? 3 : 1, foot = (i) => AT2.feet(show, i);
  /** Middle of a piece on model i. */
  const spot = (i, it) => { const [x, y] = { hat: [0, -325], 'T-shirt': [0, -196], coat: [0, -190], raincoat: [0, -190], skirt: [0, -125], shorts: [0, -140], trousers: [0, -100], dress: [0, -150], bag: [50, -130], glasses: [0, -287], scarf: [8, -225] }[it] || [0, -14], [a, b, s] = foot(i); return [a + x * s, b + y * s]; };
  function follow(t) {
    const dt = K.clamp(t - A.t, 0, 0.1); A.t = t; A.whoT += dt; A.tripT += dt; A.notesT += dt; fx.update(dt);
    if (g.step !== A.q) { A.q = g.step; A.whoT = 0; A.worn = ['', '', '']; } if (g.trip !== A.trip) { A.trip = g.trip; A.tripT = 0; A.burst = 0; } if (g.notes !== A.notes) { A.notes = g.notes; A.notesT = 0; }
    if (g.phase === 'dress') g.ws.forEach((w, i) => { const k = JSON.stringify(w); if (k !== A.worn[i]) { const was = A.worn[i] ? JSON.parse(A.worn[i]) : {}; for (const it of Object.keys(w)) if (was[it] !== w[it] && A.whoT > 0.3) { const [x, y] = spot(i, it); fx.sparkle(x, y, 7, 26); } A.worn[i] = k; } });
  }
  /** The lower part: the pieces with the number of the model who wears them, the ten colours. */
  function shelfS(c) {
    const w = g.ws[g.m], of = (it) => g.ws.findIndex((v) => v[it]), hue = (it) => (of(it) >= 0 ? HEX[g.ws[of(it)][it]] : '#ecd3ab');
    if (g.open) { backTab(c, AT2_S.back, g.sel, hue(g.sel), true); COLOURS.forEach((col, k) => { const b = AT2_S.card(k), x = b.x + b.w / 2; choice(c, b.x, b.y, b.w, b.h - 5, w[g.sel] === col); alone(c, g.sel, HEX[col], x, b.y + 36, 52); K.label(c, col, x, b.y + 73, 20, K.TEXT, { max: b.w - 4 }); }); return; }
    g.items.forEach((it, i) => { const b = AT2_S.tab(i), x = b.x + b.w / 2, j = of(it), lost = g.q.gone.includes(it); tab(c, b.x, b.y, b.w, b.h - 5, false, '#e26a9c'); K.at(c, 0, 0, { a: lost ? 0.3 : 1 }, () => alone(c, it, hue(it), x, b.y + 29, it === 'bag' || it === 'glasses' ? 40 : 46)); if (lost) K.cross(c, b.x + b.w - 10, b.y + 10, 9); else if (j >= 0) { if (show) K.badge(c, j + 1, b.x + b.w - 11, b.y + 11, 11, j === g.m ? K.C.orange : '#6a7ab8'); else K.tick(c, b.x + b.w - 9, b.y + 9, 10); } });
  }
  function shelf(c) {
    if (g.small) { shelfS(c); return; } const w = g.ws[g.m];
    g.items.forEach((it, i) => { const b = AT2.tab(i), on = it === g.sel, x = b.x + b.w / 2, j = g.ws.findIndex((v) => v[it]), lost = g.q.gone.includes(it); tab(c, b.x, b.y, b.w, b.h - 3, on, lost ? '#9aa0a8' : '#e26a9c'); K.at(c, 0, 0, { a: lost ? 0.3 : 1 }, () => alone(c, it, j >= 0 ? HEX[g.ws[j][it]] : on ? '#fff3cf' : '#ecd3ab', x, b.y + 21, it === 'bag' || it === 'glasses' ? 30 : /shoes|sandals/.test(it) ? 31 : 36)); if (lost) K.cross(c, b.x + b.w - 8, b.y + 8, 8); else if (j >= 0) { if (show) K.badge(c, j + 1, b.x + b.w - 8, b.y + 8, 8.6, j === g.m ? K.C.orange : '#6a7ab8'); else K.tick(c, b.x + b.w - 7, b.y + 7, 8); } });
    K.label(c, show ? `${g.sel} · number ${g.m + 1}` : g.sel, 172, 474.5, 17, '#8a2f5e');
    COLOURS.forEach((col, k) => { const b = AT2.card(k), x = b.x + b.w / 2; choice(c, b.x, b.y, b.w, b.h - 3, w[g.sel] === col); alone(c, g.sel, HEX[col], x, b.y + 25, 38); K.label(c, col, x, b.y + 54, 15, K.TEXT, { max: b.w - 3 }); });
  }
  const numberCard = (c, i, s, on, marks, hot) => { const b = AT2.wish(i); K.card(c, b.x, b.y, b.w, b.h, { tone: hot ? 'sun' : 'paper', r: 12, lw: on ? 3.4 : 2.2, lift: 3 }); K.poly(c, [[b.x + b.w / 2 - 9, b.y + b.h - 1], [b.x + b.w / 2 + 9, b.y + b.h - 1], [b.x + b.w / 2, b.y + b.h + 9]], on ? K.C.orange : '#c9a878', INK, 2); richText(c, s, b.x + 11, b.y + 6, b.w - 18, b.h - 10, { max: 17, min: 15, marks, style: 'line', align: 'center' }); K.badge(c, i + 1, b.x + 6, b.y + 4, 10.5, on ? K.C.orange : '#6a7ab8'); };
  const strip = (c, i, l) => { const x = COL(i) + 1; K.card(c, x, 331, 176, 38, { tone: l.ok ? 'good' : 'paper', r: 10, lw: 2.2, lift: 2 }); (l.ok ? K.tick : K.cross)(c, x + 13, 350, 9); K.para(c, l.line, x + 25, 332, 148, 36, { max: 16, min: 15, col: l.ok ? '#1f5a30' : '#8a2a14' }); };
  /** What each model says about her own wishes: the first one that is missing, or the first one that is right. */
  const noteOf = (i) => { const l = g.notes.lines.filter((x) => x.at === i); return l.find((x) => !x.ok) || l[0]; };
  function buttons(c, t) {
    if (g.small && g.open) return ''; const press = g.press, tip = g.tip && !show ? g.tip.line : '', B = g.small ? AT2_S : AT2, key = (s) => (g.small ? '' : s), px = g.small ? 26 : 20; if (g.notes) { const r = show ? g.notes.lines.find((x) => x.at < 0) : null, b = B.show; if (r) { K.card(c, b.x, b.y, b.w, b.h - 3, { tone: r.ok ? 'good' : 'paper', r: 10, lw: 2.4, lift: 2 }); (r.ok ? K.tick : K.cross)(c, b.x + 14, b.y + b.h / 2 - 1, 10); K.para(c, r.ok ? 'The rule of the show is right!' : r.line, b.x + 28, b.y + 1, b.w - 34, b.h - 4, { max: g.small ? 21 : 16, min: 15, col: r.ok ? '#1f5a30' : '#8a2a14' }); } else K.steps(c, b.x + (g.small ? 94 : 65), b.y + b.h / 2 - 1, list(), 41, 9);
      K.button(c, B.ready, "That's it!", { key: key('Enter'), tone: 'green', px, state: press === 'ready' ? 'pressed' : 'normal' });
    } else { K.button(c, B.show, 'Show me!', { key: key('Enter'), tone: 'pink', px, state: press === 'show' ? 'pressed' : 'normal' }); K.button(c, B.sure, g.trial ? "I'm sure!" : "I'm sure! x2", { key: key('Space'), tone: 'orange', px, state: g.trial ? 'off' : press === 'sure' ? 'pressed' : 'normal' }); } return tip;
  }
  const list = () => Array.from({ length: g.rounds }, (_, i) => g.marks[i] || (i === g.marks.length && !g.extra ? 'now' : ''));
  const tipBar = (c, s, x, y, w, t) => K.at(c, 0, 0, { a: K.clamp(g.tip.t * 4) }, () => { K.card(c, x, y, w, 38, { tone: 'sun', r: 12, lw: 2.6, lift: 3 }); K.stampPortrait(c, 'tailor', x + 21, y + 19, 16, { mood: 'talk', t }); K.para(c, s, x + 42, y + 2, w - 50, 34, { max: 18, min: 15 }); });
  function room(c, t) {
    roomOf(show).draw(c); const a = K.clamp(A.whoT / 0.55), wink = t % 3.9 < 0.13, ev = g.phase === 'turn' ? g.ev : null, marks = g.helper ? g.q.reqs : [];
    if (show) {
      const [bx] = foot(g.m); cone(c, bx, 158, 24, bx, 322, 62, '255,240,170', 0.62); K.oval(c, bx, 321, 70, 12, null, K.C.orange, 3.4);
      for (let i = 0; i < 3; i++) { const [x, y, s] = foot(i), sad = g.notes && A.notesT < 1.6 && !noteOf(i).ok, hit = ev && ev.at === i && ev.t > 0.8, dx = (i - 1) * 260 * (1 - a) * (1 - a) || 0, hop = i === g.m && !sad ? Math.abs(Math.sin(t * 2.6)) * 1.6 : 0; K.shadow(c, x + dx, y + 1, 24, 4, 0.24); bodies[i](c, g.models[i], g.ws[i], x + dx + (sad ? K.shake(A.notesT / 0.5, 4) : 0), y - hop, s, { t: t + i * 1.3, mood: hit ? 'oh' : sad ? 'think' : 'happy', wink: (t + i * 1.3) % 3.9 < 0.13, nod: sad ? 0.09 : Math.sin(t * 1.8 + i) * 0.024 }); }
      if (ev) thief(c, t, ev);
      texts(c, `${g.q.id}|${g.at}|${g.n}|${g.extra}|${g.m}|${g.q.news || ''}|${g.helper}`, 0, 0, (d) => { sayCard(d, 8, 4, 544, 64, g.q.text, { look: 'tailor', right: 66, max: 20, min: 15, marks: marks.filter((r) => r.at < 0).map((r) => r.mark), style: 'line' }); for (let i = 0; i < 3; i++) numberCard(d, i, g.q.wishes[i], i === g.m, marks.filter((r) => r.at === i).map((r) => r.mark), g.q.newsAt === i); });
      if (g.notes) for (let i = 0; i < 3; i++) strip(c, i, noteOf(i)); else if (!g.tip && !ev) { K.card(c, 190, 332, 180, 34, { r: 15, lw: 2.2, lift: 2 }); K.steps(c, 218, 349, list(), 41, 9); }
    } else {
      const [x, y, s] = foot(0), sad = g.notes && A.notesT < 1.6; bodies[0](c, DOLL, g.ws[0], x + (sad ? K.shake(A.notesT / 0.5, 5) : 0), y - (1 - a) * (1 - a) * 380, s, { t, nod: sad ? 0.1 : Math.sin(t * 1.4) * 0.02 });
      const k = ev && ev.came ? K.ease(K.clamp((ev.t - 1.2) / 0.5)) : 1; if (ev && ev.came && k < 1) sheet(c, g, marks.map((r) => r.mark), 'line', k); else texts(c, `${g.q.id}|${g.at}|${g.extra}|${g.q.news || ''}|${g.helper}`, 0, 0, (d) => sheet(d, g, marks.map((r) => r.mark), 'line'));
      const b = AT2.notes; if (g.notes) { const l = g.notes.lines, bad = l.filter((q) => !q.ok); K.card(c, b.x, b.y, b.w, b.h - 3, { r: 12, lift: 3 }); l.forEach((q, i) => (q.ok ? K.tick : K.cross)(c, b.x + 20 + i * 25, b.y + 16, 8.6)); K.label(c, `${l.length - bad.length} of ${l.length} wishes`, b.x + b.w - 14, b.y + 16, 15, K.SOFT, { align: 'right' }); bad.slice(0, 2).forEach((q, i) => K.label(c, q.line, b.x + 14, b.y + (bad.length > 1 ? 40 : 50) + i * 21, 16, '#8a2a14', { align: 'left', max: b.w - 24 })); }
      else if (!g.tip && !ev) { K.card(c, b.x + 90, b.y + 28, 180, 34, { r: 15, lw: 2.2, lift: 2 }); K.steps(c, b.x + 139, b.y + 45, list(), 41, 9); K.stampPerson(c, 'tailor', b.x + 44, b.y + 82, 74, { mood: 'happy', arm: 'hips', lean: Math.sin(t * 1.1) * 0.012 }); K.item(c, 'letter', b.x + 316, b.y + 46, 44); }
    }
    if (g.extra || g.trial) K.ribbon(c, g.trial ? 'Just a try!' : 'Once more!', show ? 90 : 189, show ? 346 : 240, { px: 16, col: K.C.orange });
    low(c, `${g.small ? `S${g.open}` : ''}${g.sel}|${g.m}|${JSON.stringify(g.ws)}|${g.q.gone}|${g.at}`, 0, 368, shelf); buttons(c, t); hearAt(c);
    if (g.moved && g.moved.t < 0.5 && show) { const m = g.moved, [x0, y0] = spot(m.from, m.it), [x1, y1] = spot(m.to, m.it), k = K.ease(K.clamp(m.t / 0.45)); alone(c, m.it, HEX[m.c], x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(Math.PI * k) * 40, 44); }
    if (ev) { if (!show) thief(c, t, ev); news(c, ev); } fx.draw(c); if (g.tip) tipBar(c, g.tip.line, show ? 80 : 12, show ? 330 : 306, show ? 400 : 354, t);
    if (g.guide) { const b = g.guide(); if (b) K.hand(c, b.x + b.w / 2 + 6, b.y + b.h * 0.6 + Math.abs(Math.sin(t * 4)) * 8, 0.9); }
  }
  /** The seagull comes, takes a piece (or brings the P.S.) and flies away. */
  function thief(c, t, ev) {
    const aim = show ? (ev.from >= 0 ? spot(ev.from, ev.gone) : [(g.small ? AT2_S : AT2).tab(g.items.indexOf(ev.gone)).x + 22, (g.small ? AT2_S : AT2).tab(g.items.indexOf(ev.gone)).y + 20]) : [290, 246], q = ev.t < 1.2 ? K.ease(ev.t / 1.2) : 1, z = K.clamp((ev.t - 1.3) / 1.2), away = show ? -aim[0] - 180 : 420, x = ev.t < 1.2 ? 640 + (aim[0] + 60 - 640) * q : aim[0] + 60 + z * away, y = ev.t < 1.2 ? 60 + (aim[1] - 60) * q - Math.sin(Math.PI * q) * 30 : aim[1] - z * z * 260 + Math.sin(z * 9) * 8;
    const hold = show ? (ev.came ? (d) => alone(d, ev.gone, ev.col ? HEX[ev.col] : '#ecd3ab', 0, 26, 46) : null) : ev.came ? null : (d) => { K.box(d, -26, -2, 44, 30, 3, '#fff3b8', INK, 2.2); for (const y1 of [8, 16]) K.line(d, [[-20, y1], [10, y1]], '#b08a5a', 2); };
    bird(c, x, y, 1.25, t, { hold, flip: !show && ev.came });
    if (ev.came && !A.flash) { A.flash = 1; fx.puff(aim[0], aim[1], 8, '#ffffff', 40); } if (!ev.came) A.flash = 0;
  }
  /** The ribbon that says in words what the bird does. */
  function news(c, ev) {
    if (ev.t < 2.7) K.at(c, 280, show ? 350 : 326, { s: K.pop(K.clamp(ev.t / 0.3)) }, () => K.ribbon(c, show ? (ev.came ? `The seagull has got the ${ev.gone}!` : 'Look out! A seagull!') : ev.came ? 'A P.S.! The letter goes on!' : 'Wait! Here comes some post!', 0, 0, { px: 19, col: K.C.red }));
  }
  // ---- the catwalk
  function walk(c, t) {
    const o = g.trip, u = A.tripT, big = g.step.kind === 'guest' && g.n === g.rounds, after = !o.ok && u > 4.4, ws = after ? o.mended : o.ws; hall(big).draw(c); if (big && o.ok && u > 2.4) { fireworks(c, t); emblem(c, themeId(g.q), ws, K.ease(K.clamp((u - 2.4) / 0.9)), t, 412); } lamps(c, t);
    const come = (i) => K.clamp((u - 0.15 - i * 0.55) / 0.9), place = [102, 280, 458]; for (let i = 0; i < 3; i++) beam(c, place[i], 498, come(i) >= 1 ? 1 : 0, !o.ok && o.at === i ? '255,170,150' : undefined);
    if (after && !A.burst) { A.burst = 2; for (const x of place) for (const y of [330, 430]) fx.puff(x, y, 6, '#ffffff', 50); } if (o.ok && u > 2.3 && !A.burst) { A.burst = 1; fx.confetti(191, 400, 14, 0.8); fx.confetti(369, 400, 14, 0.8); fx.love(280, 230, 4); }
    for (let i = 2; i >= 0; i--) { const k = come(i); if (k <= 0) continue; const e = K.ease(k), x = 280 + (place[i] - 280) * e, y = 384 + 114 * e, s = 0.44 + 0.3 * e, wrong = !o.ok && !after && (o.at === i || o.at < 0) && u > 2.2, glad = (o.ok || after) && u > 2.3, cheer = glad ? K.ease(K.clamp((u - 2.3) / 0.25)) : 0, wave = Math.sin(t * 9 + i) * 0.14 * cheer, hop = glad && o.ok ? Math.abs(Math.sin((u - 2.3) * 6 + i * 0.6)) * 10 : 0;
      K.shadow(c, x, y + 1, 44 * s, 8 * s, 0.3); bodies[i](c, g.models[i], ws[i], x, y - hop, s, { t: t + i, walk: k < 1 ? 1 : 0, mood: glad ? 'glad' : wrong ? 'think' : 'calm', lift: glad ? (ws[i].bag ? [UP(cheer, wave)[0], REST] : UP(cheer, wave)) : wrong && o.at === i ? TILT : null, nod: wrong ? 0.1 : 0 }); }
    if (!o.ok && !after && u > 2.2 && o.at >= 0 && o.bad.gag && o.bad.gag !== 'purse' && GAGS[o.bad.gag]) K.at(c, place[o.at], 498, { s: 0.74 }, () => GAGS[o.bad.gag](c, 0, 0, t, u - 2.2));
    for (let i = 0; i < 4; i++) { const p = Math.floor(t * 2.4 + i * 0.7), v = (t * 2.4 + i * 0.7) % 1; if (v < 0.28 && K.chance(p * 3 + i) > 0.35) K.star(c, 30 + K.chance(p + i * 17) * 500, 546, 20 * (1 - v * 2.4), 'rgba(255,255,255,.95)', null, 1, 4, 0.2, p); }
    K.stampPerson(c, 'tailor', 30, 508, 78, { mood: o.ok ? 'glad' : 'think', arm: o.ok && u > 2.2 ? 'up' : 'hips' }); fx.draw(c);
    const said = u > (o.ok ? 2.3 : 2.2); if (!o.ok && said) { if (o.at < 0) sayCard(c, 40, 92, 480, 74, o.line, { look: 'tailor', max: 21, min: 16, t, talk: u < 4 }); else { K.bubble(c, 50, 92, 460, 66, place[o.at], 240, { tone: 'paper' }); K.para(c, o.line, 62, 95, 436, 60, { max: 21, min: 16 }); } } else if (o.ok && said) { K.at(c, 280, 128, { s: K.pop(K.clamp((u - 2.3) / 0.3)) }, () => { K.card(c, -200, -26, 400, 52, { tone: 'good' }); K.para(c, o.line, -190, -23, 380, 46, { max: 22, min: 17, col: '#145a28' }); }); if (o.points && u > 2.8) K.ribbon(c, `+${o.points}`, 280, big ? 534 : 188, { px: 26, col: o.sure ? K.C.orange : K.C.good }); }
    if (after) K.ribbon(c, 'Like this!', 280, 188, { px: 20, col: K.C.good }); const mark = o.ok ? [] : [o.bad.mark]; texts(c, `walk|${g.q.id}|${g.n}|${g.extra}|${o.at}|${mark}`, 0, 0, (d) => sayCard(d, 8, 4, 544, 70, o.at >= 0 ? `${o.at + 1}: ${g.q.wishes[o.at]}` : g.q.text, { look: o.at >= 0 ? g.models[o.at] : 'tailor', right: 66, max: 21, min: 15, marks: mark, style: 'glow' })); hearAt(c);
    const open = K.ease(K.clamp(u / 0.4)); if (open < 1) for (const q of [-1, 1]) { const w = 290 * (1 - open); curtain(c, q < 0 ? 0 : 560 - w, 78, w, 482, '#b8324e', q); }
  }
  // ---- the place of the letter: with the doll, later with the writer
  function scene(c, t, reveal) {
    const o = g.trip, P = placeOf(o.place), u = reveal ? g.reveal.t : A.tripT, after = !o.ok && (reveal || u > 3), w = after ? o.mended[0] : o.ws[0], on = (P.on || 392) + 116, x = 146, gag = !o.ok && !after ? o.bad.gag : '', look = reveal ? lookOf(g.q.writer) : DOLL, run = K.clamp(u / 0.6);
    c.fillStyle = '#ffe3ec'; c.fillRect(0, 0, 560, 118); K.at(c, 0, onDot(c, 116), {}, () => { still(o.place).draw(c); if (P.move) P.move(c, t); if (P.front) still(o.place, 'front').draw(c); });
    if (after && !reveal && !A.burst) { A.burst = 1; for (const y of [220, 320, 420]) fx.puff(x, y, 9, '#ffffff', 60); } if (reveal && A.reveal !== g.reveal) { A.reveal = g.reveal; for (const y of [200, 280, 360, 440]) fx.puff(x, y, 10, '#fff6d8', 80); if (g.reveal.ok) { fx.confetti(60, 330, 12, 0.6); fx.confetti(230, 330, 12, 0.6); } }
    const glad = reveal ? u > 0.2 : o.ok && run >= 1, dx = reveal ? 0 : -240 * (1 - run) * (1 - run), cheer = glad ? K.ease(K.clamp((u - 0.6) / 0.25)) : 0, wave = Math.sin(t * 9) * 0.14 * cheer, cold = gag === 'cold' ? Math.sin(t * 46) * 2.2 : 0, hop = glad ? Math.abs(Math.sin(u * 6)) * 12 : 0, size = reveal ? 0.5 + 0.42 * K.pop(K.clamp(u / 0.35)) : 0.92;
    if (reveal) for (let i = 0; i < 9; i++) K.at(c, x, on - 170, { r: i * 0.7 + t * 0.4 }, () => K.poly(c, [[-9, -40], [9, -40], [34, -230], [-34, -230]], 'rgba(255,240,160,.3)', null)); K.shadow(c, x + dx, on + 2, 50 - hop, 9, 0.24);
    bodies[0](c, look, w, x + dx + cold, on, size, { t, dy: -hop, r: P.on ? Math.sin(t * 1.5) * 0.012 : 0, walk: run < 1 && !reveal ? 1 : 0, mood: glad ? 'glad' : gag ? 'sorry' : 'happy', lift: glad ? (w.bag ? [UP(cheer, wave)[0], REST] : UP(cheer, wave)) : gag && gag !== 'purse' && run >= 1 ? TILT : null, nod: gag === 'huh' ? 0.12 : 0 });
    if (gag && run >= 1 && GAGS[gag]) GAGS[gag](c, x, on, t, u - 0.7); if (P.wet) K.at(c, 0, 116, {}, () => K.inside(c, () => c.rect(0, 0, 560, 444), () => K.rain(c, 560, 444, t, 46))); fx.draw(c);
    const s = reveal ? g.reveal.line : o.line, h = s.length > 62 ? 100 : s.length > 34 ? 80 : 60, k = K.pop(K.clamp((u - 0.4) / 0.3)), good = reveal ? g.reveal.ok : o.ok; if (k > 0.02) K.at(c, 266, 200, { s: Math.max(0.05, k) }, () => K.at(c, -266, -200, {}, () => { K.bubble(c, 256, 134, 296, h, 236, 156 + h, { tone: good ? 'good' : 'paper' }); K.para(c, s, 268, 138, 272, h - 8, { max: 21, min: 15, col: good ? '#145a28' : K.TEXT }); }));
    const won = reveal ? (g.choice && g.choice.ok && g.step.kind === 'guest' ? 50 : 0) : o.ok ? o.points : 0; if (won && u > 0.8) K.at(c, 470, 134 + h + 34, { s: K.pop(K.clamp((u - 0.8) / 0.3)) }, () => K.ribbon(c, `+${won}`, 0, 0, { px: 26, col: !reveal && o.sure ? K.C.orange : K.C.good })); if (after && !reveal) K.ribbon(c, 'Like this!', x, 134, { px: 18, col: K.C.good });
    const mark = reveal ? g.q.clue : o.ok ? '' : o.bad.mark, text = mark ? partOf(g.q.text, mark) : reveal ? '' : partOf(g.q.text, g.q.reqs[0].mark); texts(c, `scene|${text}|${mark}`, 0, 0, (d) => sayCard(d, 8, 6, 544, 100, text, { max: 21, min: 15, right: 66, marks: mark ? [mark] : [], style: 'glow' })); if (reveal) { const W = WRITERS[g.q.writer]; const who = who2(W); K.ribbon(c, who, who.length > 20 ? 384 : 410, 532, { px: who.length > 20 ? 19 : 21, col: '#c0548a' }); } hearAt(c);
  }
  function guess(c, t) {
    roomOf(false).draw(c); const [x, y, s] = foot(0), w = g.trip.ok ? g.trip.ws[0] : g.trip.mended[0]; bodies[0](c, DOLL, w, x, y, s, { t, nod: Math.sin(t * 2.2) * 0.05 }); texts(c, `guess|${g.q.id}|${g.n}|${g.trial}`, 0, 0, (d) => sheet(d, g, g.helper ? [g.q.clue] : [], 'line')); const b = AT2.notes;
    K.card(c, b.x, b.y + 14, b.w, 60, { tone: 'sun', r: 13, lift: 3 }); K.stampPortrait(c, 'tailor', b.x + 34, b.y + 44, 23, { mood: t % 2 < 1 ? 'talk' : 'think', t }); K.para(c, 'Who wrote this letter? Look for a clue!', b.x + 64, b.y + 17, b.w - 74, 54, { max: 20, min: 16 });
    g.q.faces.forEach((f, i) => { const q = AT2.who(i), on = i === g.face, W = WRITERS[f], lift = on ? 3 : 0; K.card(c, q.x, q.y - lift, q.w, q.h - 5, { tone: on ? ['#ffeeb0', K.C.orange] : 'paper', r: 14, lw: on ? 4.4 : 2.6, lift: 4 + lift }); face(c, f, q.x + q.w / 2, q.y + 54 - lift, 43, 'happy', t + i); K.badge(c, i + 1, q.x + 16, q.y + 16 - lift, 12, on ? K.C.orange : '#6a7ab8'); K.label(c, W.name, q.x + q.w / 2, q.y + 114 - lift, 20, K.TEXT, { max: q.w - 10 }); K.label(c, W.job, q.x + q.w / 2, q.y + 137 - lift, 16, K.SOFT, { max: q.w - 10 }); });
    if (g.trial) K.ribbon(c, 'Just a try!', 189, 240, { px: 16, col: K.C.orange }); hearAt(c); fx.draw(c); const h = g.guide(); if (h) K.hand(c, h.x + h.w / 2 + 20, h.y + 74 + Math.abs(Math.sin(t * 4)) * 8, 0.9);
  }
  // ---- the end
  const street = kept(560, 560);
  function end(c, t) {
    const m = levelMask(g.result), k = g.endT / 0.35;
    if (show) { hall(true).draw(c); fireworks(c, t); const p = g.album[g.album.length - 1]; emblem(c, p.theme, p.ws, 1, t, 500); lamps(c, t); for (let i = 0; i < 3; i++) beam(c, 150 + i * 130, 502, 1); p.ws.forEach((w, i) => { const hop = Math.abs(Math.sin(t * 3 + i * 0.7)) * 8, x = 150 + i * 130; K.shadow(c, x, 503, 30, 6, 0.3); bodies[i](c, p.looks[i], w, x, 502 - hop, 0.5, { t: t + i, mood: 'glad', wink: false, lift: w.bag ? [UP(1, Math.sin(t * 7 + i) * 0.12)[0], REST] : UP(1, Math.sin(t * 7 + i) * 0.12) }); }); K.stampPerson(c, 'tailor', 66, 508, 104, { mood: 'glad', arm: 'up' }); standing(c, 510, 508, 1, t, ...(g.stolen || [])); }
    else { street(c, 'end', 0, 0, (d) => { nightish(d); g.album.forEach((p, i) => { const L = lookOf(p.who), x = 84 + i * 126; K.shadow(d, x, 521, 32, 6, 0.26); K.at(d, x, 520, { s: 0.56 }, () => { figure(d, L, hexOf(p.ws[0]), { lift: [REST, UP(1, 0)[1]] }); top(d, L, hexOf(p.ws[0]), 'glad', false); }); }); }); if (!g.album.some((p) => p.who === 'mia')) K.stampPerson(c, 'tailor', 494, 522, 118, { mood: 'glad', arm: 'wave', lean: Math.sin(t * 2) * 0.03 }); if (!g.album.some((p) => p.who === 'gull')) standing(c, 424, 524, 0.9, t); }
    if (!A.album && m & 1) { A.album = 1; fx.confetti(40, 90, 12, 0.5); fx.confetti(520, 90, 12, 0.5); } fx.draw(c);
    levelEnd(c, g.levelRow, { title: m & 1 ? (show ? 'What a show!' : 'All answered!') : 'Nearly there!', line: show ? (m & 1 ? 'The whole harbour is talking about your show!' : 'Read all the wishes first, then plan. Try again!') : m & 1 ? 'They all came to say thank you. Look at them!' : 'Look for the small words. You can do it next time!', mask: m, pts: g.pts, k, t, x: 60, y: 40, w: 440, h: 262 });
  }
  return (c, t) => { follow(t); if (g.phase === 'over') end(c, t); else if (!g.q) roomOf(show).draw(c); else if (g.phase === 'trip') (show ? walk : scene)(c, t, false); else if (g.phase === 'reveal') scene(c, t, true); else if (g.phase === 'guess') guess(c, t); else room(c, t); };
}
/** The street of the shops in the evening, for the end of level 5. */
function nightish(c) {
  if (P.scene(c, 'style_evening')) return;
  const s = c.createLinearGradient(0, 0, 0, 340); s.addColorStop(0, '#5a6ab8'); s.addColorStop(0.7, '#f0a07a'); s.addColorStop(1, '#ffd9a0'); c.fillStyle = s; c.fillRect(0, 0, 560, 560); K.clouds(c, 3, { y: 80, n: 4, col: '#ffd9c8', low: '#e8a8a8' }); c.fillStyle = '#5a88b0'; c.fillRect(0, 330, 560, 40); K.item(c, 'boat', 300, 326, 60);
  for (const [x, wall, aw, it, col] of [[-20, '#ffe3ec', '#e26a9c', 'dress', 'purple'], [420, '#fff0d8', '#3f8ad0', 'coat', 'red']]) { K.box(c, x, 246, 160, 160, 2, wall); K.box(c, x + 34, 296, 92, 84, 4, '#ffe9a8'); alone(c, it, HEX[col], x + 62, 338, 72); alone(c, 'hat', HEX.yellow, x + 102, 350, 34); K.awning(c, x + 22, 278, 116, 28, { a: aw, n: 7 }); }
  c.fillStyle = '#e8c79a'; c.fillRect(0, 392, 560, 170); for (let j = 0; j < 6; j++) { const y = 392 + j * 22 + j * j * 2; K.line(c, [[0, y], [560, y]], '#cfa873', 2); for (let i = 0; i < 10; i++) K.line(c, [[i * 64 + (j % 2) * 32, y], [i * 64 + (j % 2) * 32, y + 22 + j * 4]], '#cfa873', 1.6); }
}

// ---------------------------------------------------------------- the idea cards
const small = (c, look, w, x, y, s, o = {}) => K.at(c, x, y, { s }, () => { figure(c, look, hexOf(w), o); top(c, look, hexOf(w), o.mood || 'happy', false); });
export const IDEAS2 = [
  (c, t) => { nightSky(c, 168); c.fillStyle = '#a8683c'; c.fillRect(0, 134, 420, 34); K.line(c, [[0, 134], [420, 134]], INK, 2.4); const own = Math.floor(t / 1.6) % 2; [70, 178, 286].forEach((x, i) => { cone(c, x, 0, 8, x, 156, 38, '255,246,190', 0.4); small(c, SHOPPERS[[1, 6, 3][i]], [{ ...(own ? {} : { hat: 'yellow' }), scarf: 'blue' }, { ...(own ? { hat: 'yellow' } : {}), trousers: 'blue' }, { dress: 'blue' }][i], x, 158, 0.41, { mood: i === own ? 'glad' : 'happy' }); K.badge(c, i + 1, x - 34, 24, 13, '#6a7ab8'); }); alone(c, 'hat', HEX.yellow, 366, 60, 62); K.badge(c, '1x', 398, 94, 17, K.C.red); bird(c, 372, 134, 0.5, t); },
  (c, t) => { c.fillStyle = '#ffe3ec'; c.fillRect(0, 0, 420, 168); c.fillStyle = '#e2b283'; c.fillRect(0, 138, 420, 30); K.at(c, 78, 80, { r: -0.06 }, () => { K.box(c, -56, -60, 112, 120, 5, '#fffdf4', '#b08a5a', 2.4); K.label(c, 'Dear Mia,', -46, -44, 16, '#a03a6a', { align: 'left' }); for (let i = 0; i < 4; i++) K.line(c, [[-46, -22 + i * 16], [i === 3 ? 4 : 46, -22 + i * 16]], '#a9bccb', 4); K.label(c, '?', 34, 38, 34, '#c0548a'); }); K.arrow(c, 160, 84, 15); small(c, DOLL, { raincoat: 'yellow', boots: 'red' }, 218, 160, 0.44); K.arrow(c, 278, 84, 15); const i = Math.floor(t / 1.1) % 3; face(c, ['leo', 'owl', 'ruby'][i], 350, 78, 46, 'glad', t); K.label(c, '?', 398, 30, 34, K.C.orange, { halo: '#ffffff' }); },
];
