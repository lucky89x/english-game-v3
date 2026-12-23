// (23/12, turn 145) The pictures of the last levels of the Beauty Salon (ui/deep/salon.js): the painted faces, the props and the costumes of the theatre,
// the days in the magic mirror (level 4), the make-up room, the page, the stage with the play (level 5) and the cards of both ideas. Head units as in
// ui/deep/salon_art.js: a head of radius 20, the middle of the face at (0, 0). Nothing here runs when the file is loaded: the two files need each other.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import * as R3 from './salon_art3.js';
import { pic, slot, onDot } from '../art/shops.js';
import { richText, levelEnd, levelMask, hearAt } from '../levels.js';
import * as S from '../../core/deep/salon.js';
import { bust, head, torso, keyOf, sign, pill, HUE, LADIES } from './salon_art.js';

const { INK, TAU } = K, up = (s) => s[0].toUpperCase() + s.slice(1);
/** The places to press in level 5. */
export const NIGHT_AT = { page: { x: 420, y: 12, w: 126, h: 44 }, actor: (i) => ({ x: 298 + i * 64.6, y: 112, w: 61, h: 128 }), say: (i) => ({ x: 40, y: 398 + i * 51, w: 480, h: 46 }), page2: { x: 424, y: 12, w: 122, h: 44 } };

// ---------------------------------------------------------------- painted faces
export const SKINS = { robot: '#c2ccd9', ghost: '#eceef7', clown: '#fbf1e6' };
const FUR = '#ffb562';
/** Under the eyes and the mouth. */
export function facePaint(c, v, who) {
  if (v === 'cat') { K.inside(c, () => c.ellipse(-0.4, -1.4, 16.6, 17.8, 0, 0, TAU), () => { K.box(c, -20, -20, 40, 26, 0, FUR, null); K.oval(c, 0, 12, 20, 11, '#fff6ea', null); for (const k of [-1, 1]) K.oval(c, k * 7.8, 1, 5.8, 7, '#fff0da', null); for (const [x, y, q] of [[0, -9, 0], [-5, -8.4, -1.4], [5, -8.4, 1.4]]) K.line(c, [[x + q, y - 6], [x, y]], '#b8621c', 2.2); for (const k of [-1, 1]) for (const y of [5, 9.4]) K.line(c, [[k * 17, y - 1], [k * 12.4, y]], '#b8621c', 1.8); }); }
  else if (v === 'robot') { for (const k of [-1, 1]) { K.oval(c, k * 7.6, 1.6, 6.4, 7, '#e8f6ff', '#5b6b80', 1.5); K.oval(c, k * 14, -8, 1.2, 1.2, '#7b8ba0', null); K.oval(c, k * 14.4, 9.4, 1.2, 1.2, '#7b8ba0', null); } K.line(c, [[0, -17], [0, -4]], '#7b8ba0', 1.5); K.line(c, [[-15, -5.4], [15, -5.4]], '#7b8ba0', 1.4); K.oval(c, 0, -10, 2.6, 2.6, '#ff6a5a', '#5b6b80', 1.3); }
  else if (v === 'queen') { for (const k of [-1, 1]) { K.oval(c, k * 7.8, -2.6, 5.4, 4, '#b98ae0', null); K.oval(c, k * 11, 7.4, 4, 2.7, 'rgba(236,70,110,.5)', null); } K.poly(c, [[0, -13], [2.4, -9.8], [0, -6.4], [-2.4, -9.8]], '#4ab8ee', INK, 1.1); K.oval(c, -7.8, 11.4, 0.9, 0.9, INK, null); }
  else if (v === 'ghost') { for (const k of [-1, 1]) K.oval(c, k * 7.6, 2.4, 5.8, 6.6, '#a9a6cf', null); for (const k of [-1, 1]) K.line(c, [[k * 9.4, 9], [k * 10, 14]], '#b9b8dc', 1.6); K.oval(c, 0, 12, 5.4, 3, 'rgba(120,130,200,.35)', null); }
  else if (v === 'clown') { K.oval(c, 0, 11.4, 9.6, 5.8, '#ffffff', '#e8443a', 2); for (const k of [-1, 1]) { K.poly(c, [[k * 7.6, -12], [k * 11.4, -4], [k * 3.8, -4]], '#3f8ae0', null); K.poly(c, [[k * 7.6, 10.4], [k * 9.6, 5], [k * 5.6, 5]], '#3f8ae0', null); K.oval(c, k * 14, 6.4, 3.2, 2.8, '#ff8f8f', null); } }
  else if (v === 'pirate') { K.inside(c, () => c.ellipse(-0.4, -1.4, 16.4, 17.8, 0, 0, TAU), () => K.shape(c, () => { c.moveTo(-18, 3); c.quadraticCurveTo(-13, 10, -8, 7.6); c.quadraticCurveTo(0, 5.6, 8, 7.6); c.quadraticCurveTo(13, 10, 18, 3); c.lineTo(16, 22); c.lineTo(-16, 22); }, 'rgba(56,48,66,.42)', null)); K.oval(c, 0, 11.6, 6, 3.4, who.skin, null); }
}
/** Over the eyes, the nose and the mouth. */
export function faceOver(c, v, mood) {
  if (v === 'cat') { K.poly(c, [[-2.6, 4.4], [2.6, 4.4], [0, 7.4]], '#f0708c', INK, 1.2); K.line(c, [[0, 7.4], [0, 9.6]], INK, 1.2); }
  else if (v === 'clown') { K.oval(c, 0, 5.4, 4, 4, '#ee3a30', INK, 1.6); K.oval(c, -1.3, 4, 1.2, 1, '#ffb8b0', null); }
  else if (v === 'robot') { K.box(c, -7.4, 8.4, 14.8, 6.2, 1.6, mood === 'glad' ? '#a8f0b8' : mood === 'sad' || mood === 'think' ? '#ffc8a8' : '#e8f6ff', '#5b6b80', 1.5); for (let i = 1; i < 5; i++) K.line(c, [[-7.4 + i * 2.96, 8.8], [-7.4 + i * 2.96, 14.2]], '#5b6b80', 1.1); }
  else if (v === 'pirate') { for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(0, 7.4); c.quadraticCurveTo(k * 5, 5.6, k * 9, 9); c.quadraticCurveTo(k * 11, 8.6, k * 11.6, 6.4); c.quadraticCurveTo(k * 11.4, 12, k * 6.6, 11); c.quadraticCurveTo(k * 3, 10.6, 0, 9); }, '#33303c', INK, 0.8); K.line(c, [[-13.6, -5], [-10, 5.4]], '#b8483c', 1.6); for (const y of [-2.6, 1.4]) K.line(c, [[-14, y + 0.8], [-9.6, y - 0.8]], '#b8483c', 1.2); }
}
const goldCrown = (c) => { K.poly(c, [[-13, 0], [-15, -14], [-8, -7], [-5, -17], [0, -8], [5, -17], [8, -7], [15, -14], [13, 0]], '#f8c63a', INK, 2); K.box(c, -13.4, -2, 26.8, 5.6, 2, '#ffdf7a', INK, 1.8); for (const [x, col] of [[-8, '#e8443a'], [0, '#4ab8ee'], [8, '#e8443a']]) K.oval(c, x, 0.8, 1.8, 1.8, col, INK, 0.9); for (const [x, y] of [[-15, -14.6], [-5, -17.6], [5, -17.6], [15, -14.6]]) K.oval(c, x, y, 1.8, 1.8, '#fff2b8', INK, 1); };
const flowerOn = (c) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; K.oval(c, Math.cos(a) * 4.6, Math.sin(a) * 4.6, 3.7, 3.7, '#ff5a8a', INK, 1.4); } K.oval(c, 0, 0, 3.2, 3.2, '#ffd84a', INK, 1.3); };
/** What stands on, over or in the hair. s: the shades of the hair. */
export function propOn(c, h, s) {
  if (h.paint === 'cat') for (const k of [-1, 1]) for (const [y, d] of [[6.4, -2], [9, 0.4], [11.4, 2.6]]) K.line(c, [[k * 9, y], [k * 25, y + d]], '#5a3a20', 1.3);
  const v = h.prop; if (!v || R3.prop(c, v, s)) return;
  if (v === 'crown') K.at(c, 0, -19.6, {}, () => goldCrown(c));
  else if (v === 'ears') for (const k of [-1, 1]) { K.shape(c, () => { c.moveTo(k * 4.4, -20); c.quadraticCurveTo(k * 8, -31, k * 15.6, -37); c.quadraticCurveTo(k * 20.4, -26, k * 18.4, -13); }, s.m); K.shape(c, () => { c.moveTo(k * 8.6, -20.6); c.quadraticCurveTo(k * 11, -28, k * 14.6, -31.4); c.quadraticCurveTo(k * 17, -24, k * 16, -17); }, '#ffb0c4', null); }
  else if (v === 'patch') { K.line(c, [[-19.4, -8.6], [3, -4.4]], '#2a2630', 2.2); K.line(c, [[12, -2.4], [20, 1.4]], '#2a2630', 2.2); K.shape(c, () => { c.moveTo(1.4, -4.8); c.quadraticCurveTo(8, -6.6, 14, -2.8); c.quadraticCurveTo(14, 7.4, 7.4, 8); c.quadraticCurveTo(1, 6.6, 1.4, -4.8); }, '#33303c', INK, 1.8); K.bend(c, [4, -2.6], [8, -4], [11.6, -1.6], '#6a6478', 1.4); }
  else if (v === 'glasses') { for (const k of [-1, 1]) { K.oval(c, k * 7.8, 1.6, 6.6, 6.4, 'rgba(210,240,255,.45)', '#3a3aa0', 2.2); K.line(c, [[k * 14.4, 0.6], [k * 19, -1.4]], '#3a3aa0', 2.2); K.line(c, [[k * 7.8 - 3, 3.6], [k * 7.8 + 0.6, -1.4]], '#ffffff', 1.4); } K.arc(c, 0, 1.4, 1.6, Math.PI, TAU, '#3a3aa0', 2.2); }
  else if (v === 'flower') K.at(c, -13, -15.6, { s: 1.1 }, () => flowerOn(c));
  else if (v === 'hat') { K.oval(c, 0, -14.6, 26, 6, '#3a3450'); K.shape(c, () => { c.moveTo(-14.6, -15.6); c.lineTo(-13, -36); c.quadraticCurveTo(0, -39, 13, -36); c.lineTo(14.6, -15.6); c.quadraticCurveTo(0, -11.6, -14.6, -15.6); }, '#4a4366'); K.poly(c, [[-14.4, -21], [14.4, -21], [14.8, -15.8], [0, -13.8], [-14.8, -15.8]], '#e8443a', INK, 1.6); K.line(c, [[-9.4, -33], [-10, -24]], '#7a72a0', 2.2); }
}

// ---------------------------------------------------------------- costumes
const TOPS = { cape: '#8f6cc6', pirate: '#fff6e4', cat: FUR, robot: '#b4c0d0', queen: '#c8385a', ghost: '#eef0fa', clown: '#ffd24a' };
/** The same person in the clothes of a part ('cape': the cape of the make-up room). */
export const dressed = (who, role) => ({ ...who, top: TOPS[role] || who.top, dress: role, pearls: false });
export function costume(c, who) {
  const r = who.dress, col = who.top, neck = () => K.shape(c, () => { c.moveTo(-6.4, 12); c.lineTo(-7, 21.4); c.quadraticCurveTo(0, 30, 7, 21.4); c.lineTo(6.4, 12); }, K.darker(who.skin, 0.14)), body = () => { c.moveTo(-7.4, 21); c.bezierCurveTo(-13, 25, -22, 24, -22.6, 34); c.quadraticCurveTo(-19, 56, -21, 84); c.lineTo(21, 84); c.quadraticCurveTo(19, 56, 22.6, 34); c.bezierCurveTo(22, 24, 13, 25, 7.4, 21); c.quadraticCurveTo(0, 30, -7.4, 21); };
  if (r === 'cape') { const cape = () => { c.moveTo(-8, 20); c.bezierCurveTo(-18, 24, -29, 30, -32, 50); c.lineTo(-34, 86); c.lineTo(34, 86); c.lineTo(32, 50); c.bezierCurveTo(29, 30, 18, 24, 8, 20); c.quadraticCurveTo(0, 28, -8, 20); }; K.shape(c, cape, col); K.inside(c, cape, () => { for (const x of [-22, -9, 10, 23]) K.bend(c, [x * 0.4, 26], [x * 0.9, 50], [x, 88], K.darker(col, 0.2), 2); K.star(c, 0, 52, 8, '#ffd84a', INK, 1.8); }); neck(); K.shape(c, () => { c.moveTo(-9, 19); c.quadraticCurveTo(0, 30, 9, 19); c.lineTo(10, 24); c.quadraticCurveTo(0, 35, -10, 24); }, '#fff6fb', INK, 2); return; }
  const arms = (w = 11, a = col) => { for (const k of [-1, 1]) K.limb(c, [[k * 18.4, 33], [k * 26.4, 58], [k * 19, 81]], w, a); };
  if (r === 'robot') { arms(12); for (const k of [-1, 1]) for (const [x, y] of [[23, 46], [25.4, 56], [23, 66]]) K.line(c, [[k * x - 5, y], [k * x + 5, y + 1]], '#6b7b90', 1.6); neck(); K.box(c, -23, 24, 46, 64, 6, col); K.box(c, -18, 30, 36, 5, 2, K.lighter(col, 0.5), null); K.box(c, -14, 40, 28, 18, 3, '#33405a', INK, 1.8); K.line(c, [[-11, 50], [-6, 50], [-3, 44], [1, 54], [4, 50], [11, 50]], '#7af0a0', 1.8); for (const [x, q] of [[-8, '#e8443a'], [0, '#f8c63a'], [8, '#4ab8ee']]) K.oval(c, x, 66, 3, 3, q, INK, 1.5); return; }
  arms(r === 'ghost' ? 14 : 11); K.shape(c, body, col);
  K.inside(c, body, () => {
    if (r === 'pirate') { for (let i = 0; i < 8; i++) { c.fillStyle = '#e8584a'; c.fillRect(-30, 28 + i * 8, 60, 4); } for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(k * 8, 18); c.lineTo(k * 30, 18); c.lineTo(k * 30, 88); c.lineTo(k * 12, 88); c.quadraticCurveTo(k * 14, 44, k * 8, 18); }, '#4a3a66', INK, 2); K.box(c, -26, 68, 52, 8, 1, '#6e3f26', INK, 1.8); K.box(c, -6, 66, 12, 12, 2, '#f8c63a', INK, 1.8); }
    if (r === 'cat') { K.oval(c, 0, 58, 12, 24, '#fff6ea', null); for (const k of [-1, 1]) for (const y of [40, 52, 64]) K.line(c, [[k * 24, y - 2], [k * 16, y]], '#b8621c', 2.4); }
    if (r === 'queen') { K.shape(c, () => { c.moveTo(-7, 34); c.lineTo(7, 34); c.lineTo(12, 88); c.lineTo(-12, 88); }, '#ffe08a', null); for (let i = 0; i < 4; i++) K.poly(c, [[0, 44 + i * 10], [3, 48 + i * 10], [0, 52 + i * 10], [-3, 48 + i * 10]], '#c8385a', null); }
    if (r === 'ghost') { for (const x of [-14, -4, 7, 16]) K.bend(c, [x * 0.6, 34], [x, 56], [x * 1.1, 88], '#c4c8e6', 2); }
    if (r === 'clown') { for (let i = 0; i < 24; i++) K.oval(c, -24 + (i * 11.3) % 50, 30 + Math.floor(i / 4.5) * 10 + (i % 2) * 3, 2.8, 2.8, ['#e8443a', '#3f8ae0', '#3fae4a'][i % 3], null); }
  });
  K.shape(c, body, null); neck();
  if (r === 'cat') { K.box(c, -8.6, 21, 17.2, 5, 2.5, '#e8443a', INK, 1.7); K.oval(c, 0, 28, 3.6, 3.6, '#f8c63a', INK, 1.5); K.line(c, [[0, 28.4], [0, 31]], INK, 1.3); }
  if (r === 'queen') { const fur = () => { c.moveTo(-8, 19); c.bezierCurveTo(-18, 22, -26, 27, -25, 38); c.quadraticCurveTo(-12, 42, 0, 34); c.quadraticCurveTo(12, 42, 25, 38); c.bezierCurveTo(26, 27, 18, 22, 8, 19); c.quadraticCurveTo(0, 29, -8, 19); }; K.shape(c, fur, '#fffdf8'); for (const [x, y] of [[-18, 30], [-11, 34], [-12, 27], [18, 30], [11, 34], [12, 27], [-21, 36], [21, 36]]) K.line(c, [[x, y - 1.4], [x, y + 1.4]], INK, 1.7); K.oval(c, 0, 34, 4, 4, '#4ab8ee', INK, 1.6); }
  if (r === 'pirate') { K.shape(c, () => { c.moveTo(-9, 19); c.quadraticCurveTo(0, 30, 9, 19); c.lineTo(10, 24); c.quadraticCurveTo(0, 36, -10, 24); }, '#e8443a', INK, 1.8); K.poly(c, [[-3, 30], [3, 30], [6, 40], [0, 37], [-5, 41]], '#e8443a', INK, 1.6); }
  if (r === 'ghost') { K.shape(c, () => { c.moveTo(-10, 18); c.quadraticCurveTo(0, 30, 10, 18); c.lineTo(14, 27); c.lineTo(8, 25); c.lineTo(5, 33); c.lineTo(0, 28); c.lineTo(-5, 33); c.lineTo(-8, 25); c.lineTo(-14, 27); }, '#ffffff', INK, 1.7); for (let i = 0; i < 4; i++) K.oval(c, -9 + i * 6, 46 + (i % 2) * 2, 3.4, 2.2, null, '#8a8fa8', 1.8); }
  if (r === 'clown') { K.puffs(c, [[-15, 22, 5], [-9, 26, 5.4], [0, 28.4, 5.8], [9, 26, 5.4], [15, 22, 5]], '#ffffff', INK, 1.8); for (const y of [44, 60]) K.oval(c, 0, y, 4.4, 4.4, '#e8443a', INK, 1.7); }
}

// ---------------------------------------------------------------- signs for the tools, the steps, the props
/** Draws the sign of a theatre step about 40 units big; false: not one of these. */
export function signLate(c, k, v) {
  if (k === 'paint') {
    if (!v) { K.at(c, -5, 0, { r: -0.16 }, () => { K.shape(c, () => { c.moveTo(-11, -14); c.quadraticCurveTo(0, -18, 11, -14); c.quadraticCurveTo(12, 8, 0, 15); c.quadraticCurveTo(-12, 8, -11, -14); }, '#fff6e2'); for (const q of [-1, 1]) K.oval(c, q * 4.6, -4, 2, 2.6, INK, null); K.arc(c, 0, 2, 5, 0.4, 2.7, '#e8443a', 2.6); K.oval(c, -7, 2, 2.4, 1.8, '#ff9a9a', null); K.oval(c, 7, 2, 2.4, 1.8, '#ff9a9a', null); }); K.limb(c, [[17, -14], [9, 6]], 3.6, '#c98a4a', INK, 1.7); K.oval(c, 8, 9, 3.2, 4.4, '#3f8ae0', INK, 1.6, 0.3); return true; }
    K.at(c, 0, 0, { s: 0.94 }, () => { const who = { skin: K.SKIN[1] }; K.oval(c, 0, 0, 18, 19, INK, null); K.oval(c, 0, 0, 16.2, 17.2, SKINS[v] || who.skin, null); facePaint(c, v, who); for (const q of [-1, 1]) K.oval(c, q * 7.6, 1.4, 2.6, 3.4, '#2a1810', null); if (v === 'queen') { K.oval(c, 0, 11.6, 4.4, 2.6, '#e0303c', INK, 1.2); } else if (v !== 'robot') K.arc(c, 0, 7.6, 4.6, 0.6, Math.PI - 0.6, '#a04838', 1.8); faceOver(c, v, 'happy'); if (v === 'cat') for (const q of [-1, 1]) for (const y of [7, 10]) K.line(c, [[q * 9, y], [q * 21, y + (y - 8)]], '#5a3a20', 1.4); }); return true;
  }
  if (k !== 'prop') return false;
  if (!v) { K.at(c, -5, 5, { s: 0.72, r: -0.14 }, () => goldCrown(c)); K.at(c, 8, 8, { s: 0.66 }, () => { K.oval(c, 0, 0, 10, 9, '#33303c', INK, 2); K.line(c, [[-16, -9], [-8, -5]], '#33303c', 3); K.line(c, [[8, -5], [15, -9]], '#33303c', 3); }); return true; }
  if (v === 'crown') K.at(c, 0, 8, { s: 1.02 }, () => goldCrown(c)); else if (v === 'patch') { K.line(c, [[-19, -10], [-6, -4]], '#33303c', 3); K.line(c, [[7, -4], [19, -10]], '#33303c', 3); K.shape(c, () => { c.moveTo(-9, -6); c.quadraticCurveTo(0, -9, 9, -6); c.quadraticCurveTo(11, 10, 0, 12); c.quadraticCurveTo(-11, 10, -9, -6); }, '#33303c'); K.bend(c, [-5, -3], [0, -5], [5, -3], '#7a7490', 1.8); }
  else if (v === 'ears') { for (const q of [-1, 1]) { K.shape(c, () => { c.moveTo(q * 3, 6); c.quadraticCurveTo(q * 6, -8, q * 14, -15); c.quadraticCurveTo(q * 19, -4, q * 17, 9); }, FUR); K.shape(c, () => { c.moveTo(q * 7, 4); c.quadraticCurveTo(q * 9, -5, q * 13, -9); c.quadraticCurveTo(q * 15.4, -2, q * 14.4, 5); }, '#ffb0c4', null); } K.arc(c, 0, 18, 19, Math.PI * 1.13, Math.PI * 1.87, INK, 4); }
  else if (v === 'glasses') { for (const q of [-1, 1]) { K.oval(c, q * 9, 0, 7.6, 7.6, '#dff2ff', '#3a3aa0', 2.8); K.line(c, [[q * 9 - 3, 3], [q * 9 + 1, -3]], '#ffffff', 2); K.line(c, [[q * 16.4, -1], [q * 20, -5]], '#3a3aa0', 2.6); } K.arc(c, 0, 0, 2, Math.PI, TAU, '#3a3aa0', 2.6); }
  else if (v === 'flower') { K.bend(c, [0, 4], [2, 10], [-1, 18], '#3f8a3a', 3); K.at(c, 0, -3, { s: 1.3 }, () => flowerOn(c)); }
  else if (v === 'hat') { K.oval(c, 0, 10, 19, 5, '#3a3450'); K.shape(c, () => { c.moveTo(-10, 9); c.lineTo(-9, -12); c.quadraticCurveTo(0, -14.6, 9, -12); c.lineTo(10, 9); c.quadraticCurveTo(0, 13, -10, 9); }, '#4a4366'); K.poly(c, [[-10, 3], [10, 3], [10.2, 8.6], [0, 11], [-10.2, 8.6]], '#e8443a', INK, 1.5); }
  return true;
}
const GIVE = { crown: 'put on the crown', patch: 'put on the eye patch', ears: 'put on the cat ears', glasses: 'put on the glasses', flower: 'add the flower', hat: 'put on the hat' };
export const wordLate = (k, v) => (k === 'paint' ? `paint a ${v}'s face` : k === 'prop' ? GIVE[v] : '');

// ---------------------------------------------------------------- the make-up room of the theatre
export function theatreRoom(c) {
  if (P.scene(c, 'salon_theatre')) { c.fillStyle = '#b8483c'; c.fillRect(0, 430, 560, 130); K.line(c, [[0, 430], [560, 430]], INK, 2.6); K.line(c, [[0, 434], [560, 434]], '#e07a62', 3); for (let i = 0; i < 12; i++) K.bend(c, [i * 50 + 10, 440], [i * 50 + 16, 500], [i * 50 + 8, 560], 'rgba(90,20,24,.22)', 5); return; }
  const g = c.createLinearGradient(0, 80, 0, 460); g.addColorStop(0, '#ffe2bf'); g.addColorStop(1, '#ffd0b0'); c.fillStyle = g; c.fillRect(0, 0, 560, 560); for (let i = 0; i < 15; i++) { c.fillStyle = i % 2 ? 'rgba(255,248,230,.6)' : 'rgba(236,160,120,.16)'; c.fillRect(i * 40, 0, 40, 420); }
  for (let y = 0; y < 6; y++) { c.fillStyle = y % 2 ? '#c98a52' : '#bd7c46'; c.fillRect(0, 418 + y * 26, 560, 26); } K.box(c, -4, 408, 568, 11, 0, '#8a4a2c', INK, 2);
  // clothes for the play, seen between the mirror and Ruby
  K.line(c, [[300, 262], [556, 262]], '#8a5a2c', 5); for (const [x, col, b] of [[318, '#c8385a', '#ffdf7a'], [352, '#4a6ab8', '#fff6e4'], [386, '#3f9a6a', '#ffd24a'], [420, '#f0a03a', '#e8443a']]) { K.line(c, [[x, 262], [x, 274]], '#6a4420', 2.4); K.at(c, 0, 0, { a: 0.2 }, () => K.shape(c, () => { c.moveTo(x - 5, 274); c.lineTo(x - 16, 286); c.lineTo(x - 13, 390); c.lineTo(x + 13, 390); c.lineTo(x + 16, 286); c.lineTo(x + 5, 274); }, col, b, 2)); }
  K.box(c, 7, 112, 284, 330, 26, '#e0a63a', INK, 2.8); K.box(c, 11, 116, 276, 322, 23, null, '#ffdf8a', 2.4); K.box(c, 29, 133, 240, 310, 14, '#f4e6d8', INK, 2.4);
  c.save(); c.beginPath(); c.rect(31, 135, 236, 300); c.clip(); const m = c.createLinearGradient(30, 133, 260, 432); m.addColorStop(0, '#fff6ea'); m.addColorStop(1, '#f0d2c4'); c.fillStyle = m; c.fillRect(29, 133, 240, 310); for (const [x, w] of [[30, 26], [72, 9], [160, 30]]) K.poly(c, [[x, 440], [x + w, 440], [x + w + 120, 120], [x + 120, 120]], 'rgba(255,255,255,.45)', null);
  for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(149 + k * 122, 130); c.lineTo(149 + k * 84, 130); c.quadraticCurveTo(149 + k * 92, 230, 149 + k * 106, 300); c.lineTo(149 + k * 100, 440); c.lineTo(149 + k * 122, 440); }, '#cf5a62', '#96343e', 2); c.restore();
  K.box(c, 82, 286, 134, 160, 30, '#8a4a2c', INK, 2.6); K.box(c, 90, 294, 118, 150, 24, '#b8643c', null);
  const lamp = (x, y) => { K.oval(c, x, y, 11, 11, 'rgba(255,246,190,.55)', null); K.oval(c, x, y, 5.8, 5.8, '#fffbdc', INK, 1.8); K.oval(c, x - 1.2, y - 1.4, 2.3, 2.3, '#ffffff', null); }; for (let i = 0; i < 6; i++) lamp(36 + i * 45.2, 122.5); for (let i = 0; i < 5; i++) for (const x of [18, 280]) lamp(x, 160 + i * 50);
  c.fillStyle = '#b8483c'; c.fillRect(0, 430, 560, 130); K.line(c, [[0, 430], [560, 430]], INK, 2.6); K.line(c, [[0, 434], [560, 434]], '#e07a62', 3); for (let i = 0; i < 12; i++) K.bend(c, [i * 50 + 10, 440], [i * 50 + 16, 500], [i * 50 + 8, 560], 'rgba(90,20,24,.22)', 5);
}
export function theatreTable(c) { if (R3.table(c, '2')) return; K.box(c, -4, 390, 298, 60, 8, '#c98a52', INK, 2.6); K.line(c, [[6, 396], [284, 396]], '#ecb984', 3); K.box(c, 62, 386, 174, 46, 9, '#ffe6b0', INK, 2.4); K.line(c, [[70, 393], [228, 393]], '#ffffff', 3); for (const [x, col] of [[16, '#e8443a'], [32, '#3f8ae0'], [48, '#f8c63a']]) { K.box(c, x - 7, 408, 14, 16, 3, '#fff6e4', INK, 2); K.oval(c, x, 408, 7, 3, col, INK, 1.6); } K.limb(c, [[252, 424], [262, 394]], 4, '#c98a4a', INK, 1.8); K.limb(c, [[270, 426], [266, 398]], 4, '#5a86c0', INK, 1.8); K.box(c, 250, 410, 24, 18, 4, '#7a4a9e'); }

// ---------------------------------------------------------------- the magic mirror: her day. A box 236 × 252, the head in front of (118, 91).
const sky = (c, a, b) => { const g = c.createLinearGradient(0, 0, 0, 252); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 236, 252); }, houses = (c, snow) => { for (const [x, y, w, col, r] of [[-14, 84, 62, '#ffe0b0', '#d8563e'], [178, 74, 70, '#cfe4f4', '#5a78b8']]) { K.box(c, x, y, w, 190, 0, col, INK, 2.2); K.poly(c, [[x - 6, y], [x + w / 2, y - 34], [x + w + 6, y]], snow ? '#ffffff' : r, INK, 2.2); for (let k = 0; k < 3; k++) for (const q of [0.2, 0.6]) K.box(c, x + w * q, y + 14 + k * 38, w * 0.22, 20, 2, '#fff6c8', INK, 1.8); } };
const curtains = (c, a = '#d8483a') => { for (const k of [0, 1]) for (let i = 0; i < 3; i++) K.shape(c, () => { const x = k ? 236 - i * 15 : i * 15, d = k ? -1 : 1; c.moveTo(x - d * 4, 0); c.lineTo(x + d * 17, 0); c.quadraticCurveTo(x + d * 21, 120, x + d * 13, 252); c.lineTo(x - d * 4, 252); }, i % 2 ? K.lighter(a, 0.16) : a, K.darker(a, 0.35), 2); K.awning(c, 0, 7, 236, 22, { a, b: K.lighter(a, 0.2), n: 9 }); }, flags = (c, y) => { K.bend(c, [0, y], [118, y + 26], [236, y], '#7a5a3a', 1.8); for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = u * 236, q = y + 26 * 2 * u * (1 - u); K.poly(c, [[x - 8, q], [x + 8, q], [x, q + 14]], [K.C.red, K.C.yellow, K.C.blue, K.C.green][i % 4], INK, 1.5); } };
const DAYS = {
  pool: (c) => { sky(c, '#bfeaf6', '#9fdcee'); for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) K.box(c, x * 28 - (y % 2) * 14, y * 20, 26, 18, 2, (x + y) % 3 ? '#e4f8fc' : '#cdeef6', null); K.box(c, -4, 100, 244, 156, 0, '#3aa6d8', INK, 2); for (let i = 0; i < 3; i++) for (let x = 0; x < 12; x++) K.oval(c, x * 22 + 6, 118 + i * 40, 5, 4, x % 2 ? '#ffffff' : '#e8443a', INK, 1.2); K.oval(c, 206, 60, 19, 19, '#ffd24a', INK, 2.4); K.oval(c, 206, 60, 9, 9, '#cdeef6', INK, 2); },
  storm: (c) => { sky(c, '#5a6a86', '#a8b6c4'); K.puffs(c, [[20, 20, 20], [50, 12, 26], [88, 18, 20], [150, 10, 24], [186, 20, 26], [222, 14, 20]], '#46546e', '#33405a', 2.2); K.hills(c, 236, 190, 10, '#6a8a6a', { deep: 80 }); K.limb(c, [[30, 252], [36, 190], [56, 150]], 10, '#6a4a30'); K.puffs(c, [[70, 140, 18], [92, 130, 14], [54, 132, 15]], '#4f8a4a', INK, 2.2); K.poly(c, [[196, 40], [184, 84], [196, 82], [186, 120], [212, 74], [200, 76], [210, 40]], '#ffe36e', INK, 1.8); },
  snow: (c) => { sky(c, '#a8c8e4', '#eef6fc'); houses(c, true); K.box(c, -4, 206, 244, 50, 0, '#ffffff', '#b8cce0', 2); K.item(c, 'snowman', 206, 200, 60); },
  street: (c) => { sky(c, '#8fd0f0', '#fff0d4'); K.sun(c, 196, 34, 15); houses(c, false); K.box(c, -4, 206, 244, 50, 0, '#e8cfa6', INK, 2); K.tree(c, 74, 214, 70); K.flower(c, 170, 232, 1.2); K.flower(c, 192, 238, 1, '#ffffff'); },
  home: (c) => { sky(c, '#ffe8c4', '#ffd8ae'); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(i * 40, 0, 20, 252); } K.box(c, 8, 26, 58, 64, 4, '#a8dcf4', INK, 2.6); K.line(c, [[37, 26], [37, 90]], INK, 2.2); K.line(c, [[8, 58], [66, 58]], INK, 2.2); K.box(c, 176, 30, 46, 40, 3, '#fffdf4', '#8a5a2c', 3); K.heart(c, 199, 50, 11); K.box(c, -10, 168, 256, 90, 18, '#6aa8c8', INK, 2.6); K.box(c, -4, 206, 244, 50, 10, '#8cc4de', INK, 2.2); },
  kitchen: (c) => { sky(c, '#fff0d8', '#ffe0bc'); for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) if ((x + y) % 2) K.box(c, x * 28, y * 28, 28, 28, 0, 'rgba(120,190,190,.24)', null); K.box(c, -6, 66, 72, 8, 2, '#b87a44', INK, 2); K.item(c, 'teapot', 22, 48, 36); K.item(c, 'tomato', 52, 54, 24); K.box(c, 178, 66, 72, 8, 2, '#b87a44', INK, 2); K.item(c, 'bread', 206, 52, 32); K.line(c, [[180, 100], [236, 100]], '#8a93a8', 4); for (const x of [190, 210, 228]) { K.line(c, [[x, 100], [x, 120]], '#8a93a8', 3); K.oval(c, x, 126, 6, 8, '#c4cede', INK, 1.8); } K.box(c, -6, 200, 250, 60, 0, '#e8b47c', INK, 2.4); },
  road: (c) => { sky(c, '#8fd0f0', '#e4f6fc'); K.hills(c, 236, 120, 14, '#a4d078', { deep: 140 }); K.poly(c, [[96, 128], [140, 128], [250, 256], [-14, 256]], '#8a8f9c', INK, 2.2); for (const [y, w] of [[140, 4], [164, 7], [200, 10]]) K.poly(c, [[118 - w / 2, y], [118 + w / 2, y], [118 + w, y + w * 2], [118 - w, y + w * 2]], '#ffffff', null); K.tree(c, 28, 150, 70); K.tree(c, 212, 156, 82); },
  baby: (c) => { DAYS.home(c); K.stampPerson(c, 'tom', 206, 226, 88, { arm: 'up', mood: 'glad', flip: true }); },
  paint: (c) => { DAYS.home(c); K.box(c, 176, 28, 60, 50, 2, '#ffe8c4', null); K.stampPerson(c, 'grandpa', 204, 232, 112, { arm: 'hold', mood: 'happy', flip: true, item: 'key', itemSize: 1 }); K.line(c, [[18, 250], [36, 110], [54, 250]], '#8a5a2c', 5); K.box(c, 4, 124, 62, 74, 2, '#fffdf4', INK, 2.4); K.oval(c, 35, 154, 11, 12, '#fbd7b4', INK, 1.8); K.poly(c, [[24, 148], [46, 148], [48, 180], [42, 180], [42, 152], [28, 152], [28, 180], [22, 180]], '#8a5a30', INK, 1.4); },
  passport: (c) => { sky(c, '#dcecf8', '#b8d4ea'); for (const x of [6, 126]) { K.box(c, x, 16, 104, 84, 6, '#8fd0f0', INK, 2.4); K.cloud(c, x + 60, 74, 0.7); } K.at(c, 184, 48, { r: -0.24 }, () => { K.limb(c, [[-26, 0], [24, 0]], 12, '#ffffff'); K.poly(c, [[-4, 2], [10, 2], [-10, 20]], '#e8443a', INK, 1.8); K.poly(c, [[-26, -4], [-18, -4], [-28, -16]], '#e8443a', INK, 1.8); }); K.stampPerson(c, 'captain', 204, 232, 112, { mood: 'happy' }); K.box(c, 4, 176, 60, 80, 4, '#b87a44', INK, 2.4); K.box(c, 14, 152, 36, 26, 3, '#2f5a9a', INK, 2); K.label(c, 'PASS', 32, 165, 11, '#ffe08a'); },
  match: (c) => { sky(c, '#8fd0f0', '#d8f2fa'); K.box(c, -4, 46, 244, 74, 0, '#c4b0a0', INK, 2); for (let y = 0; y < 3; y++) for (let x = 0; x < 13; x++) { K.oval(c, x * 20 - (y % 2) * 10 + 4, 62 + y * 20, 7, 7, K.SKIN[(x + y * 2) % 5], INK, 1.4); K.oval(c, x * 20 - (y % 2) * 10 + 4, 57 + y * 20, 7, 4, ['#2c2220', '#8f4f26', '#eebc50'][(x * 2 + y) % 3], null); } K.box(c, -4, 118, 244, 140, 0, '#6cbc58', INK, 2); for (let i = 0; i < 3; i++) K.box(c, -4, 134 + i * 40, 244, 18, 0, '#7ccc66', null); K.line(c, [[10, 200], [10, 134], [60, 134], [60, 200]], '#ffffff', 5); K.oval(c, 202, 214, 15, 15, '#ffffff', INK, 2.4); K.poly(c, [[202, 206], [209, 212], [206, 220], [198, 220], [195, 212]], INK, null); flags(c, 14); },
  race: (c) => { sky(c, '#8fd0f0', '#fff0d4'); K.box(c, -4, 100, 244, 156, 0, '#d8643c', INK, 2.2); for (const x of [30, 206]) K.line(c, [[118 + (x - 118) * 0.5, 100], [x + (x - 118) * 0.6, 256]], '#ffffff', 3); K.tree(c, 24, 104, 60); K.tree(c, 214, 104, 56); K.line(c, [[14, 200], [14, 40]], '#8a5a2c', 6); K.line(c, [[222, 200], [222, 40]], '#8a5a2c', 6); for (let i = 0; i < 26; i++) for (let k = 0; k < 2; k++) { c.fillStyle = (i + k) % 2 ? '#2e2a34' : '#ffffff'; c.fillRect(14 + i * 8, 34 + k * 9, 8, 9); } K.box(c, 14, 34, 208, 18, 2, null, INK, 2.2); },
  play: (c) => { sky(c, '#ffe8b4', '#ffd48a'); K.box(c, -4, 196, 244, 60, 0, '#c98a52', INK, 2.4); for (let i = 1; i < 6; i++) K.line(c, [[i * 40, 196], [i * 46 - 18, 252]], '#a86c3a', 2); for (const [x, y] of [[66, 62], [176, 56]]) { K.line(c, [[x, 24], [x, y - 12]], '#8a5a2c', 1.6); K.cloud(c, x, y, 0.8); } K.item(c, 'star', 198, 110, 26); K.item(c, 'star', 42, 118, 22); curtains(c); },
  twins: (c) => { sky(c, '#e4f2e0', '#cfe4c8'); K.box(c, 14, 20, 208, 70, 4, '#2f6a50', '#8a5a2c', 5); K.label(c, '?', 38, 52, 34, '#ffe36e'); K.label(c, '?', 196, 52, 34, '#ffe36e'); K.box(c, -6, 206, 250, 50, 0, '#d8a468', INK, 2.4); },
  party: (c) => { sky(c, '#ffd8e8', '#ffeec4'); for (let i = 0; i < 26; i++) K.star(c, (i * 47) % 236, (i * 61) % 200, 4, 'rgba(255,255,255,.7)', null, 1, 4, 0.3); for (const [x, y, col] of [[24, 70, '#e8503a'], [50, 110, '#3f9ad0'], [196, 62, '#ffd15a'], [218, 108, '#8a5cc0']]) K.item(c, 'toyballoon', x, y, 58, { col }); K.box(c, -6, 206, 250, 50, 0, '#ffffff', INK, 2.4); K.item(c, 'cake', 206, 192, 48); K.item(c, 'gift', 26, 194, 44); flags(c, 10); },
  sun: (c) => { sky(c, '#ffb84a', '#ffe8a8'); K.sun(c, 190, 52, 24); K.box(c, -4, 170, 244, 90, 0, '#3aa6d8', INK, 2); K.shape(c, () => { c.moveTo(-6, 206); c.quadraticCurveTo(118, 176, 242, 206); c.lineTo(242, 258); c.lineTo(-6, 258); }, '#f6dca0', INK, 2.2); K.palm(c, 34, 222, 150); K.item(c, 'umbrella', 206, 196, 56); },
  night: (c) => { sky(c, '#141a3c', '#2c3866'); K.stars(c, 236, 110, 26, 0); K.moon(c, 200, 34, 13); K.hills(c, 236, 170, 10, '#1f3a3a', { deep: 90 }); K.tree(c, 30, 216, 120, { sway: 0 }); K.bush(c, 208, 224, 70, { col: '#244a40' }); c.fillStyle = 'rgba(16,20,54,.5)'; c.fillRect(0, 0, 236, 252); },
};
// Some of them are seen in the pictures of the places of Style Studio.
const DAY = { kitchen: 'kitchen', home: 'home', baby: 'home', paint: 'home', pool: 'pool', match: 'match', race: 'race', twins: 'class', passport: 'air' };
const FAR = { snow: ['snow', -230], street: ['market', -110], sun: ['beach', -60], night: ['night', -231], party: ['party', -230], play: ['concert', -160], storm: ['town', -20], road: ['lawn', -160] };
for (const [id, [name, x]] of Object.entries(FAR)) { const flat = DAYS[id]; DAYS[id] = (c) => { if (P.scene(c, 'place_' + name, x * 0.72, -20, 560 * 0.72, 444 * 0.72)) more(c, id); else flat(c); }; }
for (const [id, name] of Object.entries(DAY)) { const flat = DAYS[id]; DAYS[id] = (c) => { if (P.scene(c, 'salon_day_' + name, 0, 0, 236, 252)) more(c, id); else flat(c); }; }
function more(c, id) {
  if (id === 'baby') K.stampPerson(c, 'tom', 206, 226, 88, { arm: 'up', mood: 'glad', flip: true }); else if (id === 'passport') { K.stampPerson(c, 'captain', 204, 236, 112, { mood: 'happy' }); K.at(c, 32, 172, { r: -0.08 }, () => { K.box(c, -21, -17, 42, 34, 4, '#2f5a9a', INK, 2); K.oval(c, 0, -5, 6, 6, null, '#ffe08a', 1.8); K.label(c, 'PASS', 0, 9, 11, '#ffe08a'); }); }
  else if (id === 'twins') for (const x of [38, 196]) K.label(c, '?', x, 56, 34, '#ffe36e');
  else if (id === 'paint') { P.pic(c, 'sa_easel', 34, 240, 1.15); K.stampPerson(c, 'grandpa', 204, 236, 112, { arm: 'hold', mood: 'happy', flip: true, item: 'key', itemSize: 1 }); }
  if (id === 'snow') K.item(c, 'snowman', 206, 200, 60); else if (id === 'party') { K.item(c, 'cake', 196, 178, 48); for (const [x, y, col] of [[24, 90, '#e8503a'], [50, 126, '#3f9ad0'], [218, 108, '#8a5cc0']]) K.item(c, 'toyballoon', x, y, 58, { col }); }
  else if (id === 'sun') { K.palm(c, 34, 226, 150); if (!P.pic(c, 'sa_parasol', 204, 216, 0.72)) K.item(c, 'umbrella', 206, 196, 56); } else if (id === 'storm') { c.fillStyle = 'rgba(30,40,70,.34)'; c.fillRect(0, 0, 236, 252); for (const [w, a] of [[16, 0.12], [10, 0.2], [5, 0.3]]) K.line(c, [[204, 38], [191, 82], [204, 78], [187, 120]], `rgba(255,240,150,${a})`, w); K.poly(c, [[196, 40], [184, 84], [196, 82], [186, 120], [212, 74], [200, 76], [210, 40]], '#fff2a0', '#f2b83a', 1.4); }
  else if (id === 'road') { K.poly(c, [[93, 138], [143, 138], [258, 256], [-22, 256]], '#e6dcc4', null); K.poly(c, [[98, 138], [138, 138], [244, 256], [-8, 256]], '#8f95a6', null); K.poly(c, [[108, 138], [128, 138], [190, 256], [46, 256]], 'rgba(255,255,255,.1)', null); for (const [y, w] of [[150, 4], [172, 7], [204, 10]]) K.poly(c, [[118 - w / 2, y], [118 + w / 2, y], [118 + w, y + w * 2], [118 - w, y + w * 2]], '#ffffff', null); K.tree(c, 28, 160, 70); K.tree(c, 212, 166, 82); }
}
/** Behind her in the mirror. */
export function mirrorScene(c, task, who, k, t) {
  const f = DAYS[task.scene] || DAYS.street, id = task.scene; K.at(c, 0, 0, { a: k }, () => { pic(`day|${id}`, 236, 252, f).draw(c, onDot(c, 31), onDot(c, 135));
    if (task.sister) pic(`twin|${who}|${task.sister.col}`, 150, 200, (d) => bust(d, LADIES[who], { ...S.newHair({ len: task.sister.len, col: task.sister.col }) }, 70, 60, 1.75, 'happy')).draw(c, onDot(c, 14), onDot(c, 196)); });
}
const LEAF = (c, x, y, r, col) => K.at(c, x, y, { r }, () => { K.shape(c, () => { c.moveTo(-7, 0); c.quadraticCurveTo(0, -6, 7.4, 0); c.quadraticCurveTo(0, 6, -7, 0); }, col, INK, 1.5); });
/** In front of her: the weather, the water, and what goes wrong with her hair. x, y, z: the middle of the face and its size. */
export function mirrorOver(c, task, h, ok, k, t, x, y, z) {
  const id = task.scene, X = 31, Y = 135; if (k < 0.5) return; const s = (HUE[h.col] || '#8a5a30');
  if (id === 'pool') { for (let i = 0; i < 2; i++) { const top = Y + 178 + i * 26; c.beginPath(); c.moveTo(X, Y + 252); for (let a = 0; a <= 236; a += 12) c.lineTo(X + a, top + Math.sin(a * 0.07 + t * (2 - i * 0.6) + i) * 5); c.lineTo(X + 236, Y + 252); c.closePath(); c.fillStyle = i ? 'rgba(40,140,200,.85)' : 'rgba(110,200,236,.8)'; c.fill(); } }
  if (id === 'storm') { K.rain(c, 280, 390, t, 20, 'rgba(230,240,255,.55)'); for (let i = 0; i < 6; i++) { const u = (t * 0.9 + i * 0.17) % 1; LEAF(c, X + 250 - u * 280, Y + 40 + i * 34 + Math.sin(u * 9 + i) * 14, u * 14 + i, i % 2 ? '#d8863a' : '#7ab648'); } }
  if (id === 'snow') c.save(), c.translate(X, Y), K.snowfall(c, 236, 252, t, 22), c.restore();
  if (id === 'kitchen') { K.item(c, 'pot', X + 206, Y + 214, 78, { t }); for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; K.oval(c, X + 198 + i * 8, Y + 176 - u * 40, 6 + u * 7, 5 + u * 6, `rgba(255,255,255,${0.7 * (1 - u)})`, null); } }
  if (id === 'road') K.at(c, x, y - 17 * z - (h.style === 'ponytail' ? 24 : 0), { s: z, r: h.style === 'ponytail' ? 0.34 : 0 }, () => { K.shape(c, () => { c.moveTo(-20, 5); c.bezierCurveTo(-21, -15, 21, -15, 20, 5); c.quadraticCurveTo(0, -1, -20, 5); }, '#e8443a'); for (const q of [-9, 0, 9]) K.bend(c, [q * 0.8, -8], [q, -4], [q * 1.3, 0], '#ffd8d0', 2); });
  if (id === 'night') { if (ok) { c.fillStyle = 'rgba(16,20,54,.42)'; c.fillRect(X, Y, 236, 252); } else { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.3; K.line(c, [[x + Math.cos(a) * 66, y - 4 + Math.sin(a) * 66], [x + Math.cos(a) * 84, y - 4 + Math.sin(a) * 84]], '#ffe36e', 4); } } }
  if (id === 'sun' && !ok) for (let i = 0; i < 3; i++) K.item(c, 'drop', x + [-44, 46, 40][i], y - 20 + ((t * 40 + i * 30) % 70), 15);
  if (id === 'snow' && h.wet) for (const q of [-19, -11, 11, 19]) K.poly(c, [[x + (q - 2.4) * z, y + 14 * z], [x + (q + 2.4) * z, y + 14 * z], [x + q * z, y + (26 + Math.abs(q) * 0.3) * z]], '#d4f2ff', '#5aa8d8', 1.8);
  // the hair falls over her eyes
  if (!ok && !S.clear(h) && ['pool', 'storm', 'kitchen', 'race', 'road'].includes(id)) { const w = Math.sin(t * 5) * 2; if (!R3.fringe(c, s, x + w * 0.4, y, z)) for (const [a, b, d] of [[-9, -2, 5], [-2, 4, 6], [5, 9, 4], [-14, -10, 4]]) { K.shape(c, () => { c.moveTo(x + a * z, y - 17 * z); c.quadraticCurveTo(x + (b - 4) * z + w, y - 6 * z, x + b * z + w, y + d * z); c.quadraticCurveTo(x + (b + 2) * z + w, y - 6 * z, x + (a + 6) * z, y - 17 * z); }, s, INK, 2); } }
}

// ---------------------------------------------------------------- level 5: the four actors at the right, the card at the top
export function actorsWall(c, g, photo) {
  g.cast.forEach((a, i) => { const b = NIGHT_AT.actor(i), x = b.x - 296, y = b.y - 110, now = i === g.cur, h = now ? g.h : a.h, done = !!a.state && !(now && g.added) || (now && g.shown && g.shown.last), ok = now && g.added ? g.shown && g.shown.ok : a.state ? a.state === 'ok' : g.shown && g.shown.ok;
    photo(c, x, y, 61, 98, 0.94, a.who, h, done ? (ok ? 'glad' : 'think') : 'happy', done && ok ? a.role : 'cape'); K.box(c, x + 1, y + 101, 59, 21, 6, now ? '#ffb54a' : '#ffe9a8', '#8a5a2c', 1.8); K.label(c, up(a.role), x + 30.5, y + 112, 15, K.TEXT, { max: 56 }); if (now) K.box(c, x - 1.6, y - 1.6, 64.2, 101, 6, null, K.C.orange, 3.6); if (done) (ok ? K.tick : K.cross)(c, x + 51, y + 10, 9); });
}
const card5 = {};
/** Whose turn it is; after a mistake the sentence of the page that decided. */
export function nightCard(c, g, sh, face) {
  const l = card5.l || (card5.l = slot(560, 112)), a = g.cast[g.cur], bad = g.bad, says = bad && bad.mark ? S.sentenceOf(g.night.text, bad.mark) : '', text = says || (g.added ? g.added.line : a.mended ? 'Look at me now! Can you get me ready again?' : `I'm the ${a.role}. What does the page say about me?`), title = g.trial ? 'Just a try, no points' : says ? 'The page says:' : g.added ? 'The new line:' : `The ${a.role}`;
  l(c, `${text}|${title}|${bad ? bad.mark : ''}|${a.role}|${g.trial}`, 0, 0, (d) => { K.card(d, 8, 4, 544, 100, { tone: ['#fffaf0', '#b8483c'] }); K.label(d, title, 88, 22, 15, '#a8382c', { align: 'left', max: 300 }); richText(d, text, 88, 33, 326, 66, { max: 21, min: 15, marks: says ? [bad.mark] : [], style: 'glow' }); K.button(d, NIGHT_AT.page, 'The page', { key: 'R', tone: 'sun', px: 17 }); });
  face(c, g.who, S.hairOf(g.task), 48, 54, 32, 'happy');
}

// ---------------------------------------------------------------- cards over the board
const sheet = {};
/** The page of the play. */
export function pageSheet(c, g, t, bust2) {
  K.veil(c, 560, 560, 0.4); const l = sheet.l || (sheet.l = K.layer(560, 560, (d) => sheet.fn(d))), n = g.night, asks = g.play, key = `${n.text}|${g.bad ? g.bad.mark : ''}|${g.cur}|${g.cast.map((a) => keyOf(a.h) + a.state).join()}|${g.reads}|${asks ? 1 : 0}`;
  sheet.fn = (d) => {
    K.at(d, 280, 270, { r: -0.012 }, () => K.box(d, -262, -256, 524, 512, 8, '#c98a52', INK, 2.6)); K.box(d, 22, 14, 516, 514, 8, '#fffbea', '#8a5a2c', 3); for (let i = 0; i < 10; i++) K.line(d, [[40, 108 + i * 29], [520, 108 + i * 29]], '#e6e0c8', 1.6); K.line(d, [[34, 20], [34, 522]], '#f0b8a8', 2);
    K.label(d, 'The Harbour Theatre', 48, 38, 15, '#8a5a24', { align: 'left' }); K.label(d, n.title, 48, 66, 24, '#b8342c', { align: 'left', max: 410 });
    const own = g.helper && !g.trial && !asks ? g.cast[g.cur].task.parts.map((p) => p.mark) : [], marks = g.added && !asks ? [g.added.line] : g.bad && g.bad.mark && !asks ? [g.bad.mark] : own; richText(d, n.text, 48, 90, 474, 262, { max: 24, min: 17, marks, style: (g.bad || g.added) && !asks ? 'glow' : 'line' });
    const w = 474 / Math.max(3, g.cast.length); g.cast.forEach((a, i) => { const x = g.cast.length < 2 ? 280 : 48 + w * (i + 0.5), h = i === g.cur && !asks ? g.h : a.h, who = dressed(LADIES[a.who], a.state === 'ok' ? a.role : 'cape'); K.oval(d, x, 398, 34, 34, '#ffe6c8', '#8a5a2c', 2.6); K.inside(d, () => d.arc(x, 398, 32.6, 0, TAU), () => bust2(d, who, h, x, 402, 1.12)); K.label(d, up(a.role), x, 443, 16, K.TEXT); if (a.state) (a.state === 'ok' ? K.tick : K.cross)(d, x + 26, 372, 9); });
    K.button(d, { x: 176, y: 462, w: 208, h: 56 }, asks ? 'Back to the stage' : 'To work!', { key: 'Enter', tone: 'orange', px: 21 });
  };
  if (sheet.key !== key) { sheet.key = key; l.redraw(); } const k = K.ease(K.clamp(g.pageT / 0.28)); l.draw(c, 0, onDot(c, (1 - k) * 60)); hearAt(c, 26);
}
const bigCard = (c, y, h, title, col) => { K.veil(c, 560, 560, 0.42); K.card(c, 40, y, 480, h, { r: 20, lw: 4 }); K.ribbon(c, title, 280, y + 2, { px: 22, col }); };
/** Level 5: the director with one more line for the page. */
function lineCard(c, g, t) {
  const n = g.news, k = K.pop(K.clamp(n.age / 0.3)); K.at(c, 280, 280, { s: Math.max(0.02, k) }, () => K.at(c, -280, -280, {}, () => {
    bigCard(c, 96, 360, n.round > 1 ? 'And one more!' : 'One more line!', '#7a4a9e'); K.stampPerson(c, 'painter', 134, 344, 150, { mood: 'glad', arm: 'up', hop: Math.abs(Math.sin(t * 5)) * 0.06 }); K.para(c, n.round > 1 ? S.STAGE_SAYS.added2 : S.STAGE_SAYS.added, 206, 138, 240, 56, { max: 19, min: 15, align: 'left' }); K.at(c, 352, 238, { r: -0.015 }, () => { K.box(c, -142, -42, 292, 92, 5, '#fffbea', '#8a5a2c', 2.6); K.line(c, [[-132, -38], [-132, 46]], '#f0b8a8', 2); }); K.para(c, n.line, 228, 200, 262, 82, { max: 21, min: 16, align: 'left', col: '#b8342c' });
    K.para(c, 'Dòng này nói về ai? Diễn viên ấy còn thiếu gì? Được thêm điểm.', 212, 300, 282, 50, { max: 16, min: 14, col: K.SOFT, align: 'left' }); K.hearButton(c, { x: 454, y: 110, w: 48, h: 28 }); K.button(c, { x: 176, y: 374, w: 208, h: 58 }, "I'll read it!", { key: 'Enter', tone: 'green', px: 22 });
  }));
}
/** Level 5: an actor who was ready comes back wet, or full of leaves. */
export function newsCard(c, g, t, bust2) {
  if (g.news.kind === 'line') { lineCard(c, g, t); return; }
  const n = g.news, a = g.cast[n.i], k = K.pop(K.clamp(n.age / 0.3)); K.at(c, 280, 280, { s: Math.max(0.02, k) }, () => K.at(c, -280, -280, {}, () => {
    bigCard(c, 96, 360, 'Trouble at the stage door!', '#c0501e'); K.box(c, 66, 132, 170, 216, 14, n.kind === 'rain' ? '#8aa4c4' : '#a8d490', '#6a4420', 2.8);
    K.inside(c, () => c.rect(68, 134, 166, 212), () => { pic(`news|${a.who}|${keyOf(a.h)}|${a.role}`, 170, 216, (d) => { if (n.kind !== 'rain') { K.puffs(d, [[14, 190, 30], [50, 200, 26], [120, 200, 28], [160, 186, 32]], '#4f9a3e', INK, 2.4); } bust2(d, dressed(LADIES[a.who], a.role), a.h, 85, 84, 1.86, 'sad'); }).draw(c, 66, 132); if (n.kind === 'rain') { c.save(); c.translate(66, 132); K.rain(c, 170, 216, t, 20, 'rgba(235,246,255,.8)'); c.restore(); } });
    K.para(c, n.line, 252, 140, 250, 136, { max: 21, min: 16, align: 'left' }); K.para(c, 'Xem lại trang giấy rồi làm cho đủ như cũ nhé! Được thêm điểm.', 252, 284, 250, 60, { max: 16, min: 14, col: K.SOFT, align: 'left' }); K.hearButton(c, { x: 454, y: 110, w: 48, h: 28 }); K.button(c, { x: 176, y: 374, w: 208, h: 58 }, "I'll help!", { key: 'Enter', tone: 'green', px: 22 });
  }));
}
/** Level 4: the director of the theatre needs Ruby; then the two new tools. */
export function doorCard(c, g, t) {
  const d = g.door, k = K.pop(K.clamp(d.age / 0.3)), two = d.part === 1; K.at(c, 280, 280, { s: Math.max(0.02, k) }, () => K.at(c, -280, -280, {}, () => {
    bigCard(c, 90, 372, two ? 'The make-up room' : 'Somebody is at the door!', two ? '#b8342c' : '#7a4a9e');
    if (!two) { pic('door|1', 200, 218, (q) => { K.box(q, 2, 2, 196, 214, 14, '#7a2f3a', '#6a4420', 2.8); K.inside(q, () => q.rect(4, 4, 192, 210), () => { K.box(q, 40, 30, 120, 190, 4, '#ffd88a', INK, 2.6); K.star(q, 100, 26, 15, '#ffd84a'); K.box(q, 48, 38, 104, 180, 2, '#fff0c4', null); }); }).draw(c, 62, 126); K.stampPerson(c, 'painter', 162, 334, 150, { mood: 'oh', arm: 'up', hop: Math.abs(Math.sin(t * 5)) * 0.08 }); K.para(c, S.STAGE_SAYS.door, 276, 142, 226, 150, { max: 21, min: 16, align: 'left' }); K.para(c, 'Nhà hát bến cảng cần chị Ruby và con! Diễn viên kể vai của mình, con đoán xem họ là ai.', 276, 294, 226, 62, { max: 15, min: 13, col: K.SOFT, align: 'left' }); }
    else { [['paint', '5', 'Face'], ['prop', '7', 'Props']].forEach(([id, key, word], i) => { const x = 178 + i * 204; K.box(c, x - 74, 128, 148, 108, 14, '#fff3d4', '#c98a52', 2.6); sign(c, id, x + 4, 172 + Math.sin(t * 3 + i) * 2, 1.7); K.label(c, word, x, 220, 19); K.keycap(c, key, x - 54, 146, 11); }); K.para(c, S.STAGE_SAYS.wear, 74, 244, 412, 64, { max: 21, min: 16 }); K.para(c, 'Nước làm trôi mặt vẽ: gội, nhuộm xong rồi mới vẽ mặt!', 74, 312, 412, 40, { max: 17, min: 14, col: K.SOFT }); }
    K.hearButton(c, { x: 456, y: 106, w: 48, h: 28 }); K.button(c, { x: 176, y: 378, w: 208, h: 60 }, two ? "Let's start!" : "We're coming!", { key: 'Enter', tone: 'green', px: 22 });
  }));
}

// ---------------------------------------------------------------- the stage
const SLOT = [96, 219, 342, 465], stage = {};
function theatre(c) {
  if (P.scene(c, 'salon_stage')) return;
  // behind the actors: a castle by the sea at night
  const g = c.createLinearGradient(0, 100, 0, 380); g.addColorStop(0, '#24306a'); g.addColorStop(1, '#8a78c0'); c.fillStyle = g; c.fillRect(0, 0, 560, 560); c.save(); c.translate(40, 112); K.stars(c, 480, 110, 34, 0); c.restore(); K.moon(c, 440, 160, 24); K.box(c, 0, 292, 560, 90, 0, '#3a5aa8', null); for (let i = 0; i < 14; i++) K.bend(c, [i * 42, 306 + (i % 3) * 12], [i * 42 + 10, 300 + (i % 3) * 12], [i * 42 + 20, 306 + (i % 3) * 12], '#8ab0e8', 2.2);
  for (const [x, y, w] of [[92, 150, 62], [168, 190, 96], [262, 136, 58]]) { K.box(c, x, y, w, 220, 0, '#5a4f86', INK, 2.6); for (let i = 0; i < Math.floor(w / 18); i++) K.box(c, x + i * 18 + 1, y - 11, 10, 13, 0, '#5a4f86', INK, 2.2); for (let k = 0; k < 2; k++) K.box(c, x + w / 2 - 6, y + 24 + k * 40, 12, 20, 6, '#ffd86a', INK, 2); } K.poly(c, [[84, 140], [123, 96], [162, 140]], '#c8485a'); K.poly(c, [[254, 126], [291, 84], [328, 126]], '#c8485a');
}
function wallFront(c) { const top = 360, drawn = R3.ready(); if (!drawn) { for (let i = 0; i < 9; i++) K.box(c, 14 + i * 62, top - 15, 36, 20, 2, '#b9a7c8', INK, 2.4); K.box(c, -6, top, 572, 62, 0, '#b9a7c8', INK, 2.6); for (let y = 0; y < 2; y++) for (let x = 0; x < 12; x++) K.box(c, x * 50 - (y % 2) * 25, top + 4 + y * 19, 46, 16, 3, (x + y) % 3 ? '#c8b8d6' : '#ab98bc', null); K.box(c, -6, 400, 572, 26, 0, '#a8683c', INK, 2.6); K.line(c, [[0, 405], [560, 405]], '#d89a62', 3); for (let i = 0; i < 9; i++) { K.oval(c, 34 + i * 62, 418, 15, 12, 'rgba(255,240,170,.5)', null); K.oval(c, 34 + i * 62, 421, 9, 7, '#fff6c0', INK, 2); } } c.fillStyle = '#3a1c26'; c.fillRect(0, 426, 560, 140); if (drawn) R3.wall(c); if (P.pic(c, 'sa_audience', 0, 562)) { const g = c.createLinearGradient(0, 428, 0, 560); g.addColorStop(0, 'rgba(46,14,34,.22)'); g.addColorStop(1, 'rgba(46,14,34,.62)'); c.fillStyle = g; c.fillRect(0, 428, 560, 140); return; } for (let i = 0; i < 9; i++) { const x = 30 + i * 62, h = 474 + (i % 3) * 8; K.oval(c, x, h, 21, 22, '#1f0e18', null); K.shape(c, () => { c.moveTo(x - 32, 566); c.quadraticCurveTo(x - 30, h + 16, x, h + 16); c.quadraticCurveTo(x + 30, h + 16, x + 32, 566); }, '#1f0e18', null); if (i % 3 === 1) K.puffs(c, [[x - 12, h - 14, 9], [x, h - 20, 10], [x + 12, h - 14, 9]], '#1f0e18', null); } }
function drape(c, w, side) { if (R3.drape(c, w, side)) return; const n = 6; for (let i = 0; i < n; i++) { const x = (side < 0 ? 0 : 560 - w) + i * w / n; K.shape(c, () => { c.moveTo(x, 60); c.lineTo(x + w / n, 60); c.lineTo(x + w / n, 406); c.quadraticCurveTo(x + w / n / 2, 416, x, 406); }, i % 2 ? '#d8443c' : '#b8302e', '#7a1a22', 1.8); } K.box(c, side < 0 ? 0 : 560 - w, 384, w, 10, 0, '#f8c63a', INK, 1.6); }
/** Level 5: the play, the last line, the bow and the end. */
export function stagePlay(c, g, t, dt, A, fx, R) {
  const s = stage; s.back = s.back || K.layer(560, 560, theatre); s.front = s.front || K.layer(560, 240, (d) => { d.translate(0, -320); wallFront(d); }); s.card = s.card || slot(560, 112);
  const p = g.play, beat = p && p.beats[p.k], over = g.over, kind = over ? 'over' : beat.kind, opening = kind === 'open' ? K.ease(K.clamp((p.t - 0.7) / 1.8)) : 1, all = kind === 'bow' || over;
  s.back.draw(c); if (beat !== A.beat) { A.beat = beat; if (kind === 'bow') for (const x of [70, 200, 340, 480]) fx.confetti(x, 330, 14, 0.7); if (beat && beat.end && beat.kind === 'line' && !beat.told) fx.sparkle(280, 250, 10, 90); }
  const cast = g.script.play.map(([r]) => r).filter((r, i, l) => l.indexOf(r) === i).map((r) => g.cast.find((a) => a.role === r));
  cast.forEach((a, i) => {
    const mine = !all && beat && beat.role === a.role, x = SLOT[i], k = mine ? K.ease(K.clamp(p.t / 0.3)) : 0, z = 1.42 + k * 0.3, bow = all ? Math.sin(t * 3 + i * 0.7) * 6 : mine ? -Math.abs(Math.sin(p.t * 6)) * 5 * K.clamp(1.6 - p.t * 0.6) : Math.sin(t * 1.4 + i * 2) * 1.6, y = 272 - k * 14 - (over ? 46 * K.ease(K.clamp(g.endT / 0.5)) : 0) + bow;
    if (mine) { s.spot = s.spot || K.layer(200, 340, (d) => { const g = d.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, 'rgba(255,248,190,.17)'); g.addColorStop(1, 'rgba(255,248,190,.04)'); for (const w of [1.2, 1, 0.8, 0.6]) K.poly(d, [[100 - 26 * w, 0], [100 + 26 * w, 0], [100 + 78 * w, 340], [100 - 78 * w, 340]], g, null); }); s.spot.draw(c, x - 100, 60); }
    const mood = all ? 'glad' : mine ? (kind === 'ask' ? 'oh' : beat.joke ? 'sad' : Math.sin(t * 11) > 0.1 ? 'oh' : 'happy') : p && beat && beat.joke ? 'glad' : 'happy', id = `play|${a.who}|${keyOf(a.h)}|${a.role}|${mood}|${mine ? 1 : 0}`, q = mine ? 1.72 : 1.42;
    pic(id, 150, 230, (d) => bust(d, dressed(LADIES[a.who], a.role), a.h, 75, 76, q, mood)).draw(c, x - 75 * z / q, y - 76 * z / q, z / q);
    if (all && i % 2 === 0) K.item(c, 'flower', x + 40, y + 62, 34);
  });
  s.front.draw(c, 0, 320); if (all) for (let i = 0; i < 9; i++) { const x = 25 + i * 63, u = Math.abs(Math.sin(t * 8 + i * 1.3)), y = 444 + (i % 3) * 3 - u * 3, skin = K.darker(K.SKIN[(i * 2) % 5], 0.3); for (const q of [-1, 1]) { const hx = x + q * (5 + u * 8); K.limb(c, [[x + q * 23, y + 48], [x + q * 21, y + 22], [hx + q * 2, y + 8]], 9, ['#4c3a6e', '#6e2f4c', '#2f5a5c', '#6a4a26'][i % 4], '#2a1220', 1.6); K.oval(c, hx, y, 5.6, 8.4, skin, '#2a1220', 1.6, q * 0.22); } }
  const w = 44 + (1 - opening) * 238; s.dl = s.dl || K.layer(282, 420, (d) => drape(d, 282, -1)); if (opening >= 1) { s.dn = s.dn || [K.layer(50, 420, (d) => drape(d, 44, -1)), K.layer(50, 420, (d) => { d.translate(-514, 0); drape(d, 44, 1); })]; s.dn[0].draw(c, 0, 0); s.dn[1].draw(c, 514, 0); } else { c.save(); c.beginPath(); c.rect(0, 0, 560, 426); c.clip(); s.dl.draw(c, w - 282, 0); s.dl.draw(c, 560 - w, 0); c.restore(); }
  s.top = s.top || K.layer(560, 108, (d) => { K.box(d, -4, -4, 568, 112, 0, '#8e2434', INK, 2.4); for (let i = 0; i < 15; i++) K.star(d, 20 + i * 37.2, i % 2 ? 30 : 74, 6, 'rgba(255,214,120,.32)', null); K.line(d, [[0, 98], [560, 98]], '#f8c63a', 4); }); s.top.draw(c); if (!R3.pelmet(c, 108)) K.awning(c, 4, 107, 552, 26, { a: '#c8382f', b: '#e2574c', n: 14 });
  if (over) {
    const r = g.result, m = levelMask(r); fx.draw(c); levelEnd(c, g.levelRow, { title: m & 1 ? 'What a night!' : 'The end', line: `${g.firsts} of ${g.total} actors were right the first time.${g.lineOk ? ' You knew the last line, too!' : ''}`, mask: m, pts: g.pts, k: g.endT / 0.35, t, x: 76, w: 408, y: 318, h: 238 });
    K.ribbon(c, g.night.title, 280, 34, { px: 24, col: '#b8342c' }); K.label(c, 'Bravo! Bravo!', 280, 78, 22, '#fff6c0', { halo: '#5a1a22' }); return;
  }
  // what is said
  const line = p.note && kind === 'ask' && p.noteT < 6 ? p.note : beat.line, who = beat.role && g.cast.find((a) => a.role === beat.role), ask = kind === 'ask', told = ask && p.wrong.length, name = kind === 'open' ? 'Opening night' : ask ? 'Ruby' : who ? `The ${beat.role}` : '';
  s.card(c, `${line}|${name}|${ask}`, 0, 0, (d) => { K.card(d, 8, 4, 544, 88, { tone: told ? ['#fff0e2', '#c0501e'] : ['#fffaf0', '#b8483c'] }); if (name) K.label(d, name, 90, 21, 15, '#a8382c', { align: 'left' }); K.para(d, kind === 'bow' ? 'Bravo! Bravo!' : line, kind === 'bow' ? 90 : 90, 28, ask ? 326 : 384, 60, { max: 22, min: 15, align: 'left' }); });
  if (who && !ask) pic(`says|${who.who}|${keyOf(who.h)}|${beat.role}`, 72, 72, (d) => { K.oval(d, 36, 36, 32, 32, '#ffe6c8', '#8a5a2c', 2.6); K.inside(d, () => d.arc(36, 36, 30.6, 0, TAU), () => bust(d, dressed(LADIES[who.who], beat.role), who.h, 36, 40, 1.06)); }).draw(c, 14, 12); else K.stampPortrait(c, 'hairdresser', 50, 48, 31, { mood: ask ? 'think' : 'glad', t });
  if (ask) {
    const top = NIGHT_AT.say(0).y - 8; s.asks = s.asks || slot(560, 560 - top); K.button(c, NIGHT_AT.page2, 'The page', { key: 'R', tone: 'sun', px: 16 });
    s.asks(c, `${g.script.says.join('|')}|${p.wrong.join()}|${p.sel}`, 0, top, (d) => { d.translate(0, -top); g.script.says.forEach((x, i) => { const bad = p.wrong.includes(i); K.button(d, NIGHT_AT.say(i), x, { key: String(i + 1), tone: 'cream', px: 20, state: bad ? 'wrong' : 'normal', k: 1 }); if (i === p.sel && !bad) { const b = NIGHT_AT.say(i); K.box(d, b.x - 2, b.y - 2, b.w + 4, b.h + 2, 14, null, K.C.orange, 3.6); } }); });
  } else { hearAt(c); if (p.t > 0.8 && kind !== 'bow') { K.keycap(c, 'Enter', 520, 540, 10); K.arrow(c, 484, 540, 8); } }
  fx.draw(c);
}

// ---------------------------------------------------------------- the cards of the ideas
const plate = (c, a, b) => { const g = c.createLinearGradient(0, 0, 0, 168); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 420, 168); };
export function ideaLate(level, c, t) {
  const H = (o) => ({ ...S.newHair({ len: o.len || 3, col: o.col || 'chestnut' }), ...o });
  if (level === 4) {
    plate(c, '#eadcff', '#ffe0ee'); pic('late|a', 150, 170, (d) => bust(d, LADIES[1], H({}), 75, 62, 1.42, 'think')).draw(c, -4, 0); K.shape(c, () => { c.moveTo(30, -4); }, null, null);
    K.bubble(c, 112, 10, 128, 62, 92, 66); K.para(c, 'My hair gets into my eyes!', 118, 13, 116, 56, { max: 17, min: 15 }); K.label(c, '?', 176, 104 + Math.sin(t * 3) * 3, 40, '#9a58c0', { halo: '#ffffff' }); K.arrow(c, 218, 104, 14, 'right'); const turn = Math.floor(t / 2.4) % 2;
    K.box(c, 246, 8, 166, 152, 18, '#c79ae0', INK, 2.8); K.inside(c, () => c.rect(256, 18, 146, 132), () => { K.at(c, 256, 18, { s: 0.62 }, () => pic('day|pool', 236, 252, DAYS.pool).draw(c, 0, 0)); pic(`late|b${turn}`, 150, 170, (d) => bust(d, LADIES[1], H({ style: turn ? 'ponytail' : 'braids' }), 75, 62, 1.42, 'glad')).draw(c, 254, 14); K.box(c, 250, 126 + Math.sin(t * 2) * 2, 160, 40, 0, 'rgba(60,160,214,.82)', null); }); K.box(c, 256, 18, 146, 132, 8, null, INK, 2.4); for (let i = 0; i < 4; i++) K.oval(c, 268 + i * 41, 13, 3.6, 3.6, '#fffbdc', INK, 1.4); K.tick(c, 398, 26, 11);
  } else {
    plate(c, '#4a2a5a', '#b8483c'); K.inside(c, () => c.rect(150, 0, 270, 168), () => { K.at(c, 150, -76, { s: 0.62 }, () => pic('late|stage', 560, 420, theatre).draw(c, -60, 0)); });
    [['queen', 5, { style: 'braids', paint: 'queen', prop: 'crown' }], ['cat', 2, { col: 'orange', paint: 'cat', prop: 'ears' }], ['pirate', 3, { wet: true, paint: 'pirate', prop: 'patch' }], ['robot', 6, { len: 1, col: 'grey', paint: 'robot' }]].forEach(([r, i, o], k) => pic(`late|${r}`, 90, 130, (d) => bust(d, dressed(LADIES[i], r), H(o), 45, 46, 0.98, 'glad')).draw(c, 156 + k * 62, 48 + Math.sin(t * 2.4 + k * 1.3) * 3)); K.box(c, 150, 140, 274, 30, 0, '#a8683c', INK, 2.4);
    K.at(c, 76, 84, { r: -0.05 }, () => { K.box(c, -56, -66, 112, 132, 5, '#fffbea', '#8a5a2c', 2.6); K.para(c, 'The cat needs ears. The pirate is still wet…', -48, -60, 96, 96, { max: 17, min: 15, align: 'left' }); for (let i = 0; i < 3; i++) K.line(c, [[-46, 42 + i * 8], [40 - i * 14, 42 + i * 8]], '#d8cfae', 2.4); }); for (const k of [0, 1]) K.shape(c, () => { const x = 150 + k * 270, d = k ? -1 : 1; c.moveTo(x, 0); c.lineTo(x + d * 26, 0); c.quadraticCurveTo(x + d * 22, 90, x + d * 8, 142); c.lineTo(x, 142); }, '#d8443c', '#7a1a22', 2);
  }
}
