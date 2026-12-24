// (24/12, turn 154) Torchlight Tag, level 3: the camp at night, the friends on their logs, the fox; the hat of level 2, the third idea card and the scene of the level map.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { drawFriend } from '../torch.js';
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
const back = {}; export function mapScene(c, t) {
  P.want('b_torch'); P.want('b_torch2'); back.l = back.l || K.layer(560, 560, (d) => { if (P.scene(d, 'torch_map', 0, 0, 560, 560)) return; if (!P.scene(d, 'wood_night', 0, 0, 560, 560)) { d.fillStyle = '#24406a'; d.fillRect(0, 0, 560, 560); d.fillStyle = '#2f6a50'; d.fillRect(0, 130, 560, 430); for (let i = 0; i < 12; i++) thing(d, 'tree', i * 52, 140 + (i % 2) * 8); } }); back.l.draw(c); { const s = c.createRadialGradient(392, 280, 6, 392, 280, 52); s.addColorStop(0, 'rgba(18,40,74,.72)'); s.addColorStop(0.6, 'rgba(18,40,74,.6)'); s.addColorStop(1, 'rgba(18,40,74,0)'); c.fillStyle = s; c.fillRect(340, 228, 104, 104); }      // the bright tent stands behind the name of a stone
  for (let i = 0; i < 7; i++) { const x = 60 + (i * 83 + Math.sin(t * 0.5 + i) * 26) % 450, y = 110 + (i * 47) % 150 + Math.cos(t * 0.7 + i * 2) * 10; glow(c, x, y, 13, 0.35 + 0.25 * Math.sin(t * 3 + i)); K.oval(c, x, y, 2, 2, '#fbffd0', null); }
  eyes(c, 34, 330, t, 1); eyes(c, 528, 326, t, 5, '#b8f08a');
}
export { fire, robin, clamp, TAU };
