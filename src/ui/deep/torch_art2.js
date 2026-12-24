// (24/12, turn 154) Torchlight Tag, levels 3 to 5: the camp at night, the friends on their logs, the fox; the hat of level 2, the third idea card and the scene of the level map.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { drawFriend } from '../torch.js';
import { HOLES, STAND, BY } from '../../core/deep/torch.js';
import { fire, glow, robin, eyes, thing } from './torch_art.js';

const { TAU, clamp } = K;
/** Where the feet of a friend are: row 1 behind, row 0 in front. */
export const SEAT = { 1: { y: 262, s: 1.02 }, 0: { y: 424, s: 1.12 } }, spotAt = (f) => ({ x: f.seat.x, y: SEAT[f.seat.row].y, s: SEAT[f.seat.row].s });
export const TILES = [{ x: 20, y: 48, w: 256, h: 68 }, { x: 284, y: 48, w: 256, h: 68 }], BUSH = { x: 522, y: 214 };
export const hat = (c, x, y, col = '#3f8fd8') => K.at(c, x, y, { r: -0.12 }, () => { K.shape(c, () => { c.arc(0, 0, 17, Math.PI, 0); }, col); K.line(c, [[-11, -6], [-5, -11], [0, -6], [5, -11], [11, -6]], '#fff6dc', 2.6); K.box(c, -20, -3, 40, 9, 4, '#fff6dc'); K.oval(c, 0, -18, 5, 5, '#fff6dc'); });

const plainCamp = (c) => {
  c.fillStyle = '#5a9a58'; c.fillRect(0, 0, 560, 560); c.fillStyle = '#3f7a56'; c.fillRect(0, 100, 560, 70); for (let i = 0; i < 13; i++) thing(c, 'tree', i * 48, 168 + (i % 2) * 8); thing(c, 'tent', 60, 196); thing(c, 'tent', 330, 188);
  K.oval(c, 280, 350, 270, 128, '#c8a878', null); for (let i = 0; i < 90; i++) { const x = K.chance(i) * 560, y = 190 + K.chance(i + 300) * 350; K.line(c, [[x, y], [x + 2, y - 6]], i % 3 ? '#7cc06a' : '#437a44', 1.8); }
};
export const ground = () => K.layer(560, 560, (c) => { if (!P.scene(c, 'torch_camp', 0, 0, 560, 560)) plainCamp(c); });
/** The log of a row: from the first seat to the last one. */
export function bench(c, xs, y, s) { const a = Math.min(...xs) - 58, b = Math.max(...xs) + 58, w = b - a; if (P.has('t2_bench')) { K.at(c, (a + b) / 2, y, { sx: w / 300, sy: s }, () => P.pic(c, 't2_bench', 0, 0)); return; } K.box(c, a, y - 17 * s, w, 19 * s, 9, '#8f5f36'); K.line(c, [[a + 14, y - 11 * s], [b - 24, y - 12 * s]], '#c08a54', 3); K.oval(c, b - 5, y - 8 * s, 7, 9.5 * s, '#e0b47c'); K.oval(c, b - 5, y - 8 * s, 3, 5 * s, null, '#a87848', 1.6); }

/** The fox, feet at (0, 0), about 80 high. look: what he still wears of his costume; o: wave, run, face, hop. */
export function fox(c, t, { wave = false, run = false, face = 1, cap = null, scarf = null } = {}) {
  const hop = run ? Math.abs(Math.sin(t * 13)) * 6 : wave ? Math.abs(Math.sin(t * 6)) * 4 : 0, wag = Math.sin(t * 7) * 0.16;
  K.at(c, 0, 0, { sx: face, sy: 1 }, () => {
    K.shadow(c, 0, 1, 22, 5, 0.3); c.save(); c.translate(0, -hop);
    if (P.has('t2_foxbody')) { K.at(c, -12, -14, { r: wag }, () => P.pic(c, 't2_foxtail', 0, 0)); P.pic(c, 't2_foxbody', 0, 0); K.at(c, 0, -46, { r: Math.sin(t * 2.4) * 0.04 }, () => P.pic(c, 't2_foxhead', 0, 0)); if (wave) K.limb(c, [[13, -34], [24, -44], [28 + Math.sin(t * 12) * 4, -60]], 6, '#ee7f34', K.INK, 2); }
    else {
      K.at(c, -12, -14, { r: wag }, () => { K.shape(c, () => { c.moveTo(0, 2); c.bezierCurveTo(-26, 6, -42, -14, -34, -40); c.bezierCurveTo(-26, -24, -14, -20, 2, -8); }, '#ee7f34'); K.shape(c, () => { c.moveTo(-37, -22); c.quadraticCurveTo(-38, -32, -34, -40); c.quadraticCurveTo(-28, -30, -25, -24); c.quadraticCurveTo(-31, -26, -37, -22); }, '#fff6e6', K.INK, 1.8); });
      for (const k of [-1, 1]) { K.limb(c, [[k * 7, -14], [k * 8, -3]], 7, '#5a3426'); K.oval(c, k * 8 + 3, -2, 6.5, 4, '#4a2a20'); } K.oval(c, 0, -25, 15, 19, '#ee7f34'); K.oval(c, 1, -22, 9, 14, '#fff3e0', null);
      K.limb(c, [[-12, -32], [-18, -20]], 6, '#ee7f34'); K.limb(c, wave ? [[13, -34], [24, -44], [28 + Math.sin(t * 12) * 4, -60]] : [[12, -32], [19, -20]], 6, '#ee7f34');
      for (const k of [-1, 1]) { K.poly(c, [[k * 6, -76], [k * 21, -93], [k * 21, -68]], '#ee7f34'); K.poly(c, [[k * 11, -77], [k * 18, -86], [k * 18, -73]], '#5a3426', null); }
      K.shape(c, () => { c.moveTo(-22, -66); c.quadraticCurveTo(-18, -82, 0, -82); c.quadraticCurveTo(18, -82, 22, -66); c.quadraticCurveTo(16, -52, 2, -44); c.quadraticCurveTo(-16, -52, -22, -66); }, '#ee7f34'); K.shape(c, () => { c.moveTo(-19, -61); c.quadraticCurveTo(-8, -64, 0, -58); c.quadraticCurveTo(8, -64, 19, -61); c.quadraticCurveTo(12, -50, 2, -44.6); c.quadraticCurveTo(-12, -50, -19, -61); }, '#fff6e6', null);
      for (const k of [-8, 8]) { K.oval(c, k, -66, 2.7, 3.4, K.INK, null); K.oval(c, k + 0.9, -67.2, 1, 1, '#fff', null); } K.oval(c, 1.5, -50, 3.6, 2.8, K.INK, null); K.arc(c, 5, -48, 4, 0.3, 2, K.INK, 1.8);
    }
    if (scarf) { K.box(c, -15, -47, 30, 9, 4, scarf === 'spots' ? '#2f9a78' : '#d8483a', K.INK, 2); for (let i = -1; i < 2; i++) if (scarf === 'spots') K.oval(c, i * 8, -42.5, 2, 2, '#fff6dc', null); else K.line(c, [[i * 8, -45], [i * 8, -40]], '#fff6dc', 3); }
    if (cap) { K.at(c, 0, -80, { r: 0.18, s: 0.9 }, () => (cap === 'hat' ? hat(c, 0, 0) : (K.shape(c, () => c.arc(0, 2, 16, Math.PI, 0), '#e0402e'), K.box(c, 6, -1, 24, 6, 3, '#a82a1c')))); }
    c.restore();
  });
}
/** The fox is found, but still in his costume, so that everybody can compare his words with it: his tail and his ears have slipped out. */
export function slip(c, f, t) {
  const wag = Math.sin(t * 7) * 0.16; K.at(c, -14, -8, { r: wag - 0.12 }, () => { if (P.has('t2_foxtail')) P.pic(c, 't2_foxtail', 0, 0); else K.shape(c, () => { c.moveTo(0, 2); c.bezierCurveTo(-26, 6, -42, -14, -34, -40); c.bezierCurveTo(-26, -24, -14, -20, 2, -8); }, '#ee7f34'); });
  drawFriend(c, f, t, { sit: true }); const up = f.head ? 8 : 0; for (const k of [-1, 1]) { K.poly(c, [[k * 5, -78 - up], [k * 19, -97 - up + Math.sin(t * 8 + k) * 1.5], [k * 21, -70 - up]], '#ee7f34'); K.poly(c, [[k * 10, -79 - up], [k * 17, -90 - up], [k * 18, -75 - up]], '#5a3426', null); }
}
/** A friend on the log with his name; seen: how much light he has. o: honest (he told the truth), picked, spoke. */
export function camper(c, f, t, { picked = false, wave = false } = {}) { const p = spotAt(f); K.at(c, p.x, p.y, { s: p.s * (picked ? 1.05 : 1) }, () => drawFriend(c, f, t, { sit: !wave, wave, happy: wave })); }
export function nameTag(c, f, { spoke = false, honest = false, picked = false } = {}) { const p = spotAt(f), y = p.y + 24; c.font = '800 16px sans-serif'; const w = c.measureText(f.name).width + (spoke || honest ? 40 : 20); K.box(c, p.x - w / 2, y - 12, w, 24, 9, picked ? '#ffe08a' : '#fff8e2', K.INK, picked ? 3 : 2); K.label(c, f.name, p.x - (spoke || honest ? 10 : 0), y + 0.5, 16); if (honest) K.tick(c, p.x + w / 2 - 14, y, 8); else if (spoke) { K.box(c, p.x + w / 2 - 23, y - 7, 16, 11, 4, '#fff', K.INK, 1.8); K.poly(c, [[p.x + w / 2 - 19, y + 3], [p.x + w / 2 - 12, y + 3], [p.x + w / 2 - 20, y + 8]], '#fff', K.INK, 1.4); } }
/** The bush at the edge, from which the fox looks out when he was never in the camp. */
export function peep(c, t, k) { if (k > 0) K.at(c, BUSH.x, BUSH.y + 14 - 26 * Math.min(1, k * 2), { s: 0.72 }, () => fox(c, t, { wave: true })); thing(c, 'bush', BUSH.x, BUSH.y + 12, t); if (k <= 0) eyes(c, BUSH.x, BUSH.y - 14, t, 3); }

const F = (o) => ({ sex: 'girl', hair: 'curly', hairCol: '#7a4a26', skin: '#ffd9b8', shirt: '#e070a0', head: null, scarf: null, glasses: false, act: 'idle', id: 3, ...o }), PIC = [F({ glasses: true, id: 1, hair: 'plaits' }), F({ sex: 'boy', hair: 'short', shirt: '#3f8fd8', scarf: 'stripes', id: 2 })];
export function idea3(c, t) {
  P.want('b_torch2'); if (!P.scene(c, 'torch_camp', -70, -190, 560, 560)) { c.fillStyle = '#5a9a58'; c.fillRect(0, 0, 420, 168); } c.fillStyle = 'rgba(12,18,54,.45)'; c.fillRect(0, 0, 420, 168); glow(c, 84, 110, 70, 0.55); glow(c, 318, 110, 80, 0.7); const out = (t % 5) > 2.4;
  K.at(c, 84, 152, { s: 1 }, () => drawFriend(c, PIC[0], t, { happy: true })); K.at(c, 318, 152, { s: 1 }, () => (out ? fox(c, t, { wave: true, scarf: 'stripes' }) : drawFriend(c, PIC[1], t))); K.bubble(c, 16, 10, 176, 32, 84, 58); K.label(c, "I'm wearing glasses.", 104, 26.5, 16); K.tick(c, 184, 48, 12); K.bubble(c, 222, 10, 184, 32, 318, 56, { tone: out ? 'bad' : 'paper' }); K.label(c, "I'm wearing a hat.", 314, 26.5, 16); if (out) K.cross(c, 396, 48, 12);
}
// ================================================================ level 4: the hill, the beach, the farm and the fire in the middle, seen from above
const SIGN = { hill: [280, 143], beach: [112, 272], farm: [448, 272] }, BOARDC = '#c8904c';
const plainSneak = (c) => {
  c.fillStyle = '#4f8f56'; c.fillRect(0, 0, 560, 560); K.oval(c, 280, 150, 330, 100, '#6cab5e', null); K.oval(c, 90, 420, 190, 170, '#e6cf98', null); c.fillStyle = '#3f8fd0'; K.oval(c, -6, 430, 34, 130, '#3f8fd0', null); K.oval(c, 470, 420, 180, 170, '#b98f56', null); for (let i = 0; i < 7; i++) K.line(c, [[330 + i * 34, 300], [350 + i * 34, 500]], '#9a7440', 5);
  K.oval(c, 280, 400, 82, 76, '#c8a878', null); for (let i = 0; i < 90; i++) { const x = 150 + K.chance(i) * 260, y = 130 + K.chance(i + 300) * 370; K.line(c, [[x, y], [x + 2, y - 6]], i % 3 ? '#7cc06a' : '#437a44', 1.8); }
};
/** What stands still: the ground, the ways between the places, the names of the three parts. */
export const wood = (kinds) => K.layer(560, 560, (c) => {
  if (!P.scene(c, 'torch_sneak', 0, 0, 560, 560)) plainSneak(c); for (const h of HOLES) for (const n of h.next) if (n > h.n) { const q = HOLES[n], d = Math.hypot(q.x - h.x, q.y - h.y), k = Math.floor((d - 56) / 13); for (let i = 0; i <= k; i++) { const u = (28 + i * ((d - 56) / Math.max(1, k))) / d; K.oval(c, h.x + (q.x - h.x) * u, h.y + (q.y - h.y) * u + 6, 3.4, 2.6, '#fff0c0', '#6a5230', 1); } }
  for (const h of HOLES) if (h.n < 13) K.oval(c, h.x, h.y + 9, 31, 13, 'rgba(255,240,190,.28)', 'rgba(70,50,30,.45)', 1.6);
});
export const signs = (c, lit = '') => { for (const [k, [x, y]] of Object.entries(SIGN)) { K.box(c, x - 46, y - 12, 92, 25, 7, lit === k ? '#ffe08a' : BOARDC, K.INK, 2.2); K.label(c, `the ${k}`, x, y + 1, 17, lit === k ? K.TEXT : '#fff6dc'); } };
export const HOLE_S = 0.8; export const post = (c, h, kind, t, shake = 0) => K.at(c, h.x, h.y + 14, { s: HOLE_S }, () => thing(c, kind, 0, 0, t, h.n, shake));
/** The bell on its frame beside the fire; k: how hard it swings (0-1). */
export function bell(c, x, y, t, k = 0) { K.shadow(c, x, y + 2, 24, 5, 0.3); for (const d of [-1, 1]) K.limb(c, [[x + d * 21, y], [x + d * 16, y - 56]], 5, '#8a5a34', K.INK, 2); K.box(c, x - 24, y - 62, 48, 8, 3, '#a8703e', K.INK, 2); K.at(c, x, y - 54, { r: Math.sin(t * 13) * 0.5 * k }, () => { K.shape(c, () => { c.moveTo(-5, 2); c.quadraticCurveTo(-11, 4, -11, 18); c.quadraticCurveTo(-12, 26, -16, 30); c.lineTo(16, 30); c.quadraticCurveTo(12, 26, 11, 18); c.quadraticCurveTo(11, 4, 5, 2); c.closePath(); }, '#f6c23c'); K.line(c, [[-5, 9], [-6, 22]], '#fff0b0', 3); K.oval(c, 0, 32, 4.4, 4.4, '#a8702a', K.INK, 1.8); }); }
export function firefly(c, x, y, t, s = 1) { const q = 0.6 + Math.sin(t * 5) * 0.25; glow(c, x, y, 26 * s, q); K.at(c, x, y, { s }, () => { for (const d of [-1, 1]) K.oval(c, d * 5, -4 + Math.sin(t * 22) * 1.5, 5, 3, 'rgba(235,250,255,.85)', K.INK, 1, d * 0.5); K.oval(c, 0, 0, 4, 5.6, '#4a3a2a', K.INK, 1.2); K.oval(c, 0, 4, 3.8, 4.2, '#fbff8a', K.INK, 1.2); }); }
/** The small board above the fire: which turn it is. */
export function turnSign(c, n, all, t) { const x = 280, y = 296, w = 116; K.box(c, x - w / 2, y - 13, w, 27, 8, '#fff8e2', K.INK, 2.2); K.label(c, `Turn ${n} of ${all}`, x, y + 1, 17); for (let i = 0; i < all; i++) K.oval(c, x - (all - 1) * 8 + i * 16, y + 22, 5, 5, i < n - 1 ? '#8fd07a' : i === n - 1 ? '#ffd23a' : '#e2dac8', K.INK, 1.6); }
/** The way that was safe, with the number of the turn at every place; who stays has two numbers at one place. */
export function turnMarks(c, way, k) { const at = new Map(); way.slice(1).forEach((n, i) => { if ((i + 1) / (way.length - 1) <= k + 0.01) at.set(n, [...(at.get(n) || []), i + 1]); }); for (const [n, l] of at) { const h = HOLES[n], w = 24 + (l.length - 1) * 18, x = h.x + (n === 13 ? 58 : -32), y = h.y - 30; K.box(c, x - w / 2, y - 12, w, 25, 12, '#ffd23a', K.INK, 2.4); K.label(c, l.join(' '), x, y + 1, 17); } }
const IDEA4 = [[70, 'rock'], [180, 'tree'], [290, 'bush']];
export function idea4(c, t) {
  P.want('b_torch2'); if (!P.scene(c, 'torch_sneak', -70, -240, 560, 560)) { c.fillStyle = '#5a9a58'; c.fillRect(0, 0, 420, 168); } c.fillStyle = 'rgba(12,18,54,.5)'; c.fillRect(0, 0, 420, 168); const u = t % 5, on = u < 2.4 ? 0 : 1, go = clamp((u - 2.5) / 0.8), x0 = u < 2.4 ? 180 : 180 + 110 * go; glow(c, IDEA4[on ? 1 : 0][0], 112, 52, 0.95); glow(c, IDEA4[on ? 1 : 0][0], 112, 40, 0.6);
  K.at(c, x0, 132, { s: 0.68 }, () => drawFriend(c, PIC[0], t, { run: go > 0 && go < 1 ? 1 : 0, happy: go >= 1 })); for (const [x, k] of IDEA4) K.at(c, x, 146, { s: 0.85 }, () => thing(c, k, 0, 0, t)); bell(c, 376, 148, t, u > 3.6 ? 1 : 0); K.bubble(c, 14, 8, 252, 32, on ? 176 : 80, 58); K.label(c, on ? 'Then behind every tree.' : 'First, behind every rock.', 140, 24.5, 16.5);
}
// ================================================================ level 5: two rows of friends, one thing between each two of them, the word tiles on the table in front
export const FEET = { 1: 214, 0: 318 }, CLUE_S = 0.88, feetOf = (f) => [STAND[f.stand.n].x, FEET[f.stand.row]];
const plainClue = (c) => { c.fillStyle = '#4c8a50'; c.fillRect(0, 0, 560, 560); for (const y of [216, 320]) K.oval(c, 280, y, 272, 17, '#c8a878', null); for (let i = 0; i < 70; i++) { const x = K.chance(i) * 560, y = 130 + K.chance(i + 300) * 190; K.line(c, [[x, y], [x + 2, y - 6]], i % 3 ? '#7cc06a' : '#437a44', 1.8); } for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#a87040' : '#b88450'; c.fillRect(0, 338 + i * 39, 560, 38); } };
export const table = () => K.layer(560, 560, (c) => { if (!P.scene(c, 'torch_clue', 0, 0, 560, 560)) plainClue(c); });
export const between = (c, things, t) => BY.map((b, i) => [FEET[b.row] - 6, () => K.at(c, b.x, FEET[b.row] - 4, { s: 0.74 }, () => thing(c, things[i], 0, 0, t, i))]);
/** A star over the head of the friend that Robin has to find. */
export function wanted(c, x, y, t) { const u = y + Math.sin(t * 4) * 3; glow(c, x, u, 22, 0.6); K.star(c, x, u, 12, K.C.yellow, K.INK, 2.4); }
export const plate = (c, x, y, s, on = false) => { c.font = '800 15px sans-serif'; const w = c.measureText(s).width + 14; K.box(c, x - w / 2, y - 10, w, 21, 7, on ? '#ffd23a' : '#fff8e2', K.INK, on ? 2.6 : 1.8); K.label(c, s, x, y + 1, 15); };
/** The facts of a clue: two small lamps. */
export function facts(c, n, of, t) { K.label(c, 'Facts', 196, 24.5, 15, '#8a4a14', { align: 'left' }); for (let i = 0; i < of; i++) { const on = i < n, x = 246 + i * 18; if (on) glow(c, x, 24, 12, 0.7); K.oval(c, x, 24, 6, 6, on ? '#ffd23a' : '#e2dac8', on ? K.INK : '#b9a67e', 1.8); } }
export function idea5(c, t) {
  P.want('b_torch2'); if (!P.scene(c, 'torch_clue', -70, -196, 560, 560)) { c.fillStyle = '#4c8a50'; c.fillRect(0, 0, 420, 168); } const u = t % 6, two = u > 2.6, L = [F({ id: 1, hair: 'short', glasses: true, head: 'cap', shirt: '#e070a0' }), F({ id: 2, hair: 'plaits', glasses: true, shirt: '#8a6ad8' }), F({ id: 3, hair: 'curly', shirt: '#4fae5a', head: 'cap' })]; c.fillStyle = 'rgba(12,18,54,.34)'; c.fillRect(0, 0, 420, 168);
  L.forEach((f, i) => { const x = 84 + i * 126, on = two ? i === 0 : i < 2; if (on) { glow(c, x, 96, 52, 0.95); glow(c, x, 96, 40, 0.5); } K.at(c, x, 128, { s: 0.82 }, () => drawFriend(c, f, t, { happy: two && i === 0 })); }); K.star(c, 84, 44, 10, K.C.yellow, K.INK, 2);
  const say = [['the girl', 'green'], ['with', 'blue'], ['glasses', 'sun'], ...(two ? [['a cap', 'sun']] : [])]; let x = 210 - (two ? 158 : 116); for (const [s, tone] of say) { const w = s.length * 9 + 26; K.button(c, { x, y: 130, w, h: 36 }, s, { tone, px: 16, r: 8 }); x += w + 8; } if (two) K.tick(c, 122, 60, 12); else { K.label(c, 'Two girls!', 272, 50, 17, '#fff6dc'); }
}
const back = {}; export function mapScene(c, t) {
  P.want('b_torch'); P.want('b_torch2'); back.l = back.l || K.layer(560, 560, (d) => { if (P.scene(d, 'torch_map', 0, 0, 560, 560)) return; if (!P.scene(d, 'wood_night', 0, 0, 560, 560)) { d.fillStyle = '#24406a'; d.fillRect(0, 0, 560, 560); d.fillStyle = '#2f6a50'; d.fillRect(0, 130, 560, 430); for (let i = 0; i < 12; i++) thing(d, 'tree', i * 52, 140 + (i % 2) * 8); } }); back.l.draw(c); { const s = c.createRadialGradient(392, 280, 6, 392, 280, 52); s.addColorStop(0, 'rgba(18,40,74,.72)'); s.addColorStop(0.6, 'rgba(18,40,74,.6)'); s.addColorStop(1, 'rgba(18,40,74,0)'); c.fillStyle = s; c.fillRect(340, 228, 104, 104); }      // the bright tent stands behind the name of a stone
  for (let i = 0; i < 7; i++) { const x = 60 + (i * 83 + Math.sin(t * 0.5 + i) * 26) % 450, y = 110 + (i * 47) % 150 + Math.cos(t * 0.7 + i * 2) * 10; glow(c, x, y, 13, 0.35 + 0.25 * Math.sin(t * 3 + i)); K.oval(c, x, y, 2, 2, '#fbffd0', null); }
  eyes(c, 34, 330, t, 1); eyes(c, 528, 326, t, 5, '#b8f08a');
}
export { fire, robin, clamp, TAU };
