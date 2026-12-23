// Mushroom Says with levels: the pictures all levels share (docs/KE_HOACH_MINI_GAME_SAU.md, 2.1): where things stand, one mushroom with what it is
// doing and its animal, Pip, the clearing, the six idea cards. The painter of levels 1-3 is in shroom.js, the one of levels 4-6 in shroom_art2.js.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { mushroom, modelled, shroomArt, glow, BIG, SMALL } from '../art/shroom.js';
import { sayCard } from '../levels.js';
import * as S from '../../core/deep/shroom.js';

export const N = 6, HOME = { x: 98, y: 448 }, HOST = { x: 474, y: 450 }, ROW = 330, LOW = 262, STAY = { x: 170, y: 456, w: 220, h: 54 }, CHOICE = [{ x: 36, y: 388, w: 236, h: 84 }, { x: 288, y: 388, w: 236, h: 84 }];
export const STRIP = { x: 14, y: 294, w: 330, h: 52 }, BACK = { x: 350, y: 294, w: 58, h: 52 }, SAY = { x: 414, y: 294, w: 132, h: 52 }, STRIP2 = { x: 14, y: 291, w: 376, h: 57 }, BACK2 = { x: 394, y: 293, w: 46, h: 54 }, SAY2 = { x: 444, y: 293, w: 102, h: 54 };
const CLOSED = new Map([BIG, SMALL].map((z) => [z, { r: z.r * 0.6, up: z.up * 1.35, stem: z.stem * 0.62 }]));
export const sizeOf = (m) => { const z = m.size === 'big' ? BIG : SMALL; return m.closed ? CLOSED.get(z) : z; }, spot = (i, y) => ({ x: 52 + i * 91, y });

export const limb = (c, a, b, d, col = '#fff3dd') => { K.bend(c, a, b, d, '#8a5a34', 6.6); K.bend(c, a, b, d, col, 4.2); K.oval(c, d[0], d[1], 3.4, 3.4, col, '#8a5a34', 1.2); };
export const tune = (c, x, y, s, col) => K.at(c, x, y, { s }, () => { K.oval(c, -3, 5, 4.6, 3.4, col, K.INK, 1.6, -0.3); K.line(c, [[1, 4], [1, -9]], K.INK, 2.4); K.bend(c, [1, -9], [8, -7], [7, -1], K.INK, 2.4); });
/** What a mushroom is doing: arms and things over its stem. (x, y) is its foot. */
function doing(c, m, z, x, y, t, id) {
  const p = m.pose, w = z.r * 0.46, h = z.stem, k = h / 90, s = 0.72 + k * 0.28; if (!p || p === 'none') return;
  if (p === 'sleeping') { for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1; K.at(c, x + z.r * 0.66 + u * 13 + Math.sin(u * 6) * 3, y - h * 0.42 - u * 34, { a: Math.sin(Math.PI * u) }, () => { const e = 3 + u * 2.4, z3 = [[-e, -e], [e, -e], [-e, e], [e, e]]; K.line(c, z3, '#ffffff', 5); K.line(c, z3, '#3a4a9a', 2.4); }); } if (P.has('sh_blanket')) K.at(c, x, y + 4, { sx: w * 2.9 / 100, sy: (h * 0.27 + 4 + Math.sin(t * 1.8 + id) * 0.7) / 40 }, () => P.pic(c, 'sh_blanket')); else { K.box(c, x - w * 1.35, y - h * 0.24, w * 2.7, h * 0.24 + 3, 5, '#8fb4ee', K.INK, 2); K.line(c, [[x - w * 1.2, y - h * 0.15], [x + w * 1.2, y - h * 0.15]], '#ffffff', 2.4); } }
  else if (p === 'singing') { for (let i = 0; i < 2; i++) { const u = (t * 0.55 + i / 2) % 1; K.at(c, x + (i ? -1 : 1) * (w + 11 + u * 7), y - h * 0.42 - u * 26, { a: Math.min(1, 3 * Math.sin(Math.PI * u)) }, () => tune(c, 0, 0, 0.95 * s, i ? '#e0559a' : '#3a86d8')); } limb(c, [x + w * 0.8, y - h * 0.26], [x + w + 8, y - h * 0.2], [x + w * 0.62, y - h * 0.24 + 6]); if (P.has('sh_mic')) K.at(c, x + w * 0.5, y - h * 0.24 + 5, { r: -0.6, s: 0.95 * s }, () => P.pic(c, 'sh_mic')); else { K.line(c, [[x + w * 0.5, y - h * 0.24 + 9], [x + w * 0.28, y - h * 0.24]], '#5a5a6a', 4); K.oval(c, x + w * 0.2, y - h * 0.24 - 3, 4.4 * s, 4.4 * s, '#8a8a9a', K.INK, 1.6); } }
  else if (p === 'dancing') { const a = Math.sin(t * 7 + id) * 7; limb(c, [x - w * 0.8, y - h * 0.34], [x - w - 9, y - h * 0.34], [x - w - 11, y - h * 0.34 - 11 - a]); limb(c, [x + w * 0.8, y - h * 0.34], [x + w + 9, y - h * 0.34], [x + w + 11, y - h * 0.34 - 11 + a]); for (const q of [-1, 1]) { K.arc(c, x + q * (w + 7), y - 3, 8, q > 0 ? -1 : 2.6, q > 0 ? 0.5 : 4.1, '#ffffff', 2.6); K.arc(c, x + q * (w + 12), y - 3, 8, q > 0 ? -1 : 2.6, q > 0 ? 0.5 : 4.1, '#ffffff', 2.2); } }
  else if (p === 'reading') { K.item(c, 'book', x, y - h * 0.14, 38 * s, { col: '#c8443a' }); for (const q of [-1, 1]) K.oval(c, x + q * 15 * s, y - h * 0.1, 4, 4, '#fff3dd', K.INK, 1.8); }
  else if (p === 'eating') { const bite = Math.sin(t * 5 + id) * 2; limb(c, [x + w * 0.8, y - h * 0.2], [x + w + 10, y - h * 0.12], [x + w * 0.9, y - h * 0.3 + bite]); K.item(c, 'apple', x + w * 0.85, y - h * 0.36 + bite, 23 * s); for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; K.oval(c, x + 2 + i * 4, y - h * 0.2 + u * 14, 1.8, 1.8, '#e8432f', null, 1, 0); } }
  else if (p === 'crying') { for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const u = (t * 0.8 + i / 2 + (q > 0 ? 0.2 : 0)) % 1; K.item(c, 'drop', x + q * (w * 0.62 + u * 12), y - h * 0.38 + u * u * h * 0.34, 13 * s); } K.oval(c, x, y + 4, w * 1.6, 5, 'rgba(46,110,160,.55)', null); K.oval(c, x, y + 3.6, w * 1.5, 4.2, '#8fd4f6', null); K.oval(c, x - w * 0.4, y + 2.4, w * 0.6, 1.3, 'rgba(255,255,255,.75)', null); }
  else if (p === 'waving') { const a = Math.sin(t * 6 + id) * 0.5, e = [x + w + 13 + Math.sin(a) * 9, y - h * 0.3 - 21 * s]; limb(c, [x + w * 0.8, y - h * 0.3], [x + w + 11, y - h * 0.24], e); K.oval(c, e[0], e[1], 5, 5, '#fff3dd', K.INK, 2); for (const q of [-1, 1]) K.arc(c, e[0], e[1], 11, q > 0 ? -0.9 : 2.6, q > 0 ? 0.3 : 3.7, '#ffffff', 2.4); limb(c, [x - w * 0.8, y - h * 0.3], [x - w - 6, y - h * 0.2], [x - w - 3, y - h * 0.08]); }
}
const LOOKS = { sleeping: 'shut', singing: 'oh', dancing: 'glad', reading: 'happy', eating: 'glad', crying: 'sad', waving: 'glad' };
/** One mushroom with everything that belongs to it. o: t, i (its own time), mood, sq, dx, shut (0-1 closing), side (its animal makes room). Gives back the height of its top. */
export function draw1(c, m, x, y, { t = 0, i = 0, mood = '', sq = 0, dx = 0, shut = m.closed ? 1 : 0, side = 0, sad = false } = {}) {
  const a = m.size === 'big' ? BIG : SMALL, b = CLOSED.get(a), k = K.ease(shut), z = k <= 0 ? a : k >= 1 ? b : null, face = mood || (m.closed ? 'shut' : LOOKS[m.pose]) || 'happy', sway = m.pose === 'dancing' && !m.closed ? Math.sin(t * 7 + i) * 3 : 0;
  // while it closes, the open one is pressed flat into the closed one
  const q = z || (k < 0.5 ? a : b), press = z ? sq : k < 0.5 ? sq + k * 0.5 : sq + (1 - k) * -0.5, top = mushroom(c, m.colour, q, x + sway, y, { t: face === 'shut' ? 0.05 + 4.1 * 9 - (i * 0.9) % 4.1 : t, id: i, mood: face === 'shut' ? 'happy' : face, sq: press, dx });
  if (m.moved) K.at(c, x + sway + dx - q.r * 0.3, top + q.up * 0.52, { r: -0.5, s: 0.62 + q.r / 90 }, () => { for (const r of [0, Math.PI / 2]) K.at(c, 0, 0, { r }, () => { K.box(c, -13, -4.6, 26, 9.2, 4.6, '#ffd9b0', '#a8683a', 1.8); K.box(c, -4, -4.6, 8, 9.2, 1, '#fff2dc', null); }); });
  if (m.closed && k > 0.6 && !modelled(m.colour, q)) { const s = q.r / 26; K.line(c, [[x + dx - q.r * 0.78, top + q.up * 0.98], [x + dx + q.r * 0.78, top + q.up * 0.98]], '#fff2c8', 4.4); K.star(c, x + dx, top + q.up * 0.98, 6 * s, '#fff2c8', K.INK, 1.6, 4, 0.5); }
  if (!m.closed) doing(c, m, q, x + sway + dx, y, t, i);
  if (m.animal) { const fly = m.animal === 'butterfly', hop = side > 0 && side < 1 ? Math.sin(side * Math.PI) * 14 : 0; K.animal(c, m.animal, x + sway + dx + side * q.r * 0.55, top + (fly ? 2 - Math.abs(Math.sin(t * 1.6)) * 3 : 4) - hop, m.size === 'big' ? 42 : 38, { t: fly ? t * 0.5 : t + i, shade: false, mood: sad ? 'sad' : 'happy' }); }
  return top;
}
/** Pip: a small spirit of light, as in the forest. */
export function pip(c, x, y, h, { t = 0, mood = 'happy', up = 0 } = {}) {
  const f = Math.sin(t * 3) * 3; K.shadow(c, x, y + 1, h * 0.2, h * 0.05, 0.16); K.at(c, x, y - h * 0.5 + f, { s: h / 60 }, () => {
    for (const [r, a] of [[34, 0.25], [26, 0.4]]) K.oval(c, 0, 0, r, r, `rgba(170,226,255,${a})`, null); if (!P.pic(c, 'sh_pip')) K.shape(c, () => { c.moveTo(-17, 2); c.bezierCurveTo(-18, -20, -5, -22, 1, -32); c.bezierCurveTo(6, -22, 18, -20, 17, 2); c.quadraticCurveTo(17, 18, 8, 17); c.quadraticCurveTo(4, 24, 0, 17); c.quadraticCurveTo(-4, 24, -8, 17); c.quadraticCurveTo(-17, 18, -17, 2); }, '#d8f2ff', '#2f6f9a', 2.6); if (!P.has('sh_pip')) K.oval(c, -7, -9, 3.4, 5, 'rgba(255,255,255,.9)', null, 1, 0.5);
    for (const k of [-1, 1]) { K.oval(c, k * 6.4, -1, 2.6, mood === 'oh' ? 4 : 3.2, '#1c3a5a', null); K.oval(c, k * 11, 5, 3, 2, 'rgba(240,120,150,.5)', null); limb(c, [k * 15, 5], [k * 22, 6], [k * 24, up ? -8 : 11], '#d8f2ff'); } if (mood === 'glad') K.arc(c, 0, 4, 4.4, 0.2, Math.PI - 0.2, '#1c3a5a', 2.2); else if (mood === 'oh') K.oval(c, 0, 8, 2.8, 3.6, '#1c3a5a', null); else K.arc(c, 0, 4, 3.4, 0.5, Math.PI - 0.5, '#1c3a5a', 2);
  });
}
const wood = () => shroomArt({ at: (i) => spot(i, ROW), stay: STAY, hear: { x: 0, y: 0, w: 1, h: 1 }, off: () => false, rounds: S.ROUNDS, win: S.NEED });
/** The clearing without anybody (the painter of the old game draws only its ground while no question is open). */
export function ground() { const art = wood(), empty = { q: null, shown: null }; return (c, t) => art(c, empty, t); }

/** Short or long? talk: Clover's mouth moves. */
export function choosing(c, t, g, talk) {
  K.person(c, 'elf', 280, 372, 84, { t, mood: 'talk', arm: 'give' }); sayCard(c, 14, 10, 532, 92, 'Would you like a short order or a long one?', { look: 'elf', name: 'Clover asks…', t, talk, right: 58, max: 23, min: 17 });
  [['Short order', '+10', 'sun'], ['Long order', '+20', 'green']].forEach(([s, p, tone], i) => { K.button(c, CHOICE[i], s, { key: String(i + 1), tone, px: 22, iconW: 46, icon: (d, x, y) => { for (let k = 0; k < (i ? 4 : 2); k++) K.line(d, [[x - 14, y - (i ? 15 : 5) + k * 10], [x + (k % 2 ? 6 : 15), y - (i ? 15 : 5) + k * 10]], i ? '#ffffff' : K.C.brown || '#6a4420', 4.4); } }); K.badge(c, p, CHOICE[i].x + CHOICE[i].w - 16, CHOICE[i].y + 6, 18, i ? K.C.orange : '#5a9c3c'); });
  if (!g.helper && g.level !== 6) K.label(c, `Lệnh dài làm đúng: ${Math.min(g.longRight, S.LONG_NEED)}/${S.LONG_NEED} (sao kỹ năng)`, 280, 528, 16, '#24401a', { halo: '#eaffd8' });
}

export const IDEA = [
  (c, t) => { back(c, 150); const row = [['red', 'big', ''], ['yellow', 'small', 'frog'], ['blue', 'small', ''], ['red', 'big', '']]; row.forEach(([colour, size, animal], i) => { const x = 58 + i * 100; if (i === 0 && t % 3 > 1.2) glow(c, x - 46, 14, 92, 131, t); draw1(c, { colour, size, animal }, x, 142, { t, i, mood: i === 0 && t % 3 > 1.2 ? 'glad' : '' }); }); K.label(c, 'next to the frog', 96, 157, 17, K.TEXT, { halo: '#f6ffe8' }); },
  (c, t) => { back(c, 150); [['purple', 'big', 'singing'], ['purple', 'big', 'sleeping'], ['yellow', 'big', 'dancing']].forEach(([colour, size, pose], i) => { const x = 78 + i * 132; draw1(c, { colour, size, pose, animal: '' }, x, 142, { t, i }); K.label(c, pose, x, 157, 17, K.TEXT, { halo: '#f6ffe8' }); }); },
  (c, t) => { back(c, 150); const u = t % 4, k = K.ease(K.clamp((u - 0.8) / 0.7)), far = 64 + k * 292, slide = K.clamp((u - 1.1) / 0.6) * 96; draw1(c, { colour: 'blue', size: 'big', animal: '' }, 160 - slide, 146, { t, i: 1 }); draw1(c, { colour: 'yellow', size: 'big', animal: '', closed: true }, 256 - slide, 146, { t, i: 2 }); draw1(c, { colour: 'red', size: 'small', animal: '', moved: k > 0.9 }, far, 146 - Math.sin(k * Math.PI) * 84, { t, i: 3, mood: k > 0 && k < 1 ? 'oh' : 'glad' }); K.label(c, 'closed', 256 - slide, 159, 17, K.TEXT, { halo: '#f6ffe8' }); if (k > 0.98) K.label(c, 'moved', far, 159, 17, K.TEXT, { halo: '#f6ffe8' }); },
  // 4: the words in one order, the jobs in the other
  (c, t) => { back(c, 150); const u = t % 5, on = u > 2.6 ? 1 : u > 1.1 ? 0 : -1, xs = [262, 112], row = [['blue', 'small', 'frog'], ['red', 'big', '']];
    K.at(c, 0, 158, { s: 0.92 }, () => { [360, 420].forEach((x, i) => draw1(c, { colour: ['yellow', 'purple'][i], size: i ? 'small' : 'big', animal: '' }, x, 0, { t, i: i + 4 })); row.forEach(([colour, size, animal], i) => draw1(c, { colour, size, animal }, xs[i], 0, { t, i, mood: i <= on ? 'glad' : '' })); for (let i = 0; i <= on; i++) K.badge(c, i + 1, xs[i] + 33, -20, 16, K.C.good); });
    const at = [26, 200, 58], from = at[Math.max(0, on)], to = at[on + 1], k = K.ease(K.clamp((u - (on ? 2.6 : 1.1)) / 0.45)), x = on < 0 ? 26 : from + (to - from) * k; K.person(c, 'nam', x, 162 - Math.sin(Math.PI * k) * (on < 0 ? 0 : 34), 58, { t, mood: 'glad', arm: on >= 0 && k >= 1 ? 'point' : 'up' });
    caption(c, 'Before you touch the red one, touch the blue one!'); },
  // 5: as many as the words want
  (c, t) => { back(c, 150); const u = t % 4.6, row = [['yellow', 'small', ''], ['blue', 'big', ''], ['purple', 'small', ''], ['red', 'small', 'snail'], ['yellow', 'big', '']], good = [0, 2, 3];
    K.at(c, 0, 156, { s: 0.92 }, () => row.forEach(([colour, size, animal], i) => { const x = 44 + i * 74, k = good.indexOf(i), on = k >= 0 && u > 0.8 + k * 0.6; if (on) halo(c, x, 0, 0.7, t); draw1(c, { colour, size, animal }, x, 0, { t, i, mood: on ? 'glad' : '' }); if (on) K.badge(c, k + 1, x + 24, -13, 14, K.C.orange); }));
    caption(c, 'Touch every small mushroom!'); K.button(c, { x: 354, y: 106, w: 62, h: 44 }, 'Go!', { tone: 'green', px: 20, state: u > 2.9 && u < 3.3 ? 'pressed' : u > 2 ? 'normal' : 'off' }); },
  // 6: the king without his jewels
  (c, t) => { back(c, 150); c.fillStyle = 'rgba(70,36,110,.2)'; c.fillRect(0, 0, 420, 168); lights(c, 420, 8, 24, t); const n = Math.min(8, Math.floor((t % 6) * 1.8)); king(c, 88, 158, 112, { t, mood: n > 5 ? 'glad' : 'happy', arm: 'give', bare: true }); bigCrown(c, 232, 92, 0.86, (i) => (i < n ? 1 : 0), t); K.person(c, 'nam', 356, 158, 84, { t, flip: true, mood: 'glad', arm: n > 5 ? 'up' : 'point' }); },
];
/** The order that an idea card shows. */
function caption(c, s) { K.box(c, 3, 3, 414, 27, 8, '#fffdf2', '#6a4420', 2); K.label(c, s, 210, 17, 17, K.TEXT, { max: 406 }); }
/** Chosen: a warm light on the ground under a mushroom. */
export function halo(c, x, y, s, t) { const k = s * (1 + Math.sin(t * 5) * 0.04); K.oval(c, x, y, 46 * k, 15 * k, 'rgba(255,238,130,.75)', '#ffffff', 3.4); K.oval(c, x, y, 46 * k, 15 * k, null, K.C.orange, 2); }
/** A string of flags and lamps, sagging from one side to the other. */
const STRINGS = new Map();
export function lights(c, w, y, sag, t = 0) {
  if (P.has('sh_flag') && P.has('sh_bulb')) {      // the cord with its flags and bulbs stands still; only the glow moves
    const n = Math.round(w / 35), at = (k) => [k * w, 12 + Math.sin(Math.PI * k) * sag], id = `${w}|${sag}`; let l = STRINGS.get(id);
    if (!l) STRINGS.set(id, l = K.layer(w, sag + 44, (d) => { const cord = Array.from({ length: n * 2 + 1 }, (_, i) => at(i / n / 2)); K.line(d, cord.map(([a, b]) => [a, b + 1.2]), 'rgba(50,28,10,.4)', 3); K.line(d, cord, '#c8a878', 1.8); for (let i = 0; i < n; i++) { const [x, b] = at((i + 0.5) / n), q = Math.cos(Math.PI * (i + 0.5) / n) * sag * Math.PI / w; K.at(d, x, b, { r: q }, () => { if (i % 3 === 1) P.pic(d, 'sh_bulb', 0, 5, 0.86); else P.pic(d, 'sh_flag', 0, 1, 1, { col: ['#e8483a', '#ffcb3c', '#3aa0d8', '#f28ab4', '#5cb04e'][i % 5] }); }); } }));
    for (let i = 1; i < n; i += 3) { const [x, b] = at((i + 0.5) / n), k = 0.2 + 0.07 * Math.sin(t * 2.4 + i); for (const r of [21, 13]) K.oval(c, x, y + b - 4, r, r, `rgba(255,214,110,${k})`, null); } l.draw(c, 0, y - 12); return;
  }
  const n = Math.round(w / 35), at = (k) => [k * w, y + Math.sin(Math.PI * k) * sag], cols = [K.C.red, K.C.yellow, '#3aa0d8', K.C.pink || '#f29abc', '#5cb04e']; K.line(c, Array.from({ length: n + 1 }, (_, i) => at(i / n)), '#6a4420', 2.2);
  for (let i = 0; i < n; i++) { const [x, b] = at((i + 0.5) / n); if (i % 3 === 1) { const on = 0.24 + 0.1 * Math.sin(t * 2.4 + i); K.oval(c, x, b + 9, 15, 15, `rgba(255,226,130,${on})`, null); K.oval(c, x, b + 9, 5.4, 6.6, '#ffe58a', K.INK, 1.8); } else K.poly(c, [[x - 9, b - 1], [x + 9, b - 1], [x, b + 17]], cols[i % 5], K.INK, 1.8); }
}
const JEWELS = ['#e8483a', '#3aa0d8', '#5cc060', '#f08ac0', '#9a6ae0', '#f59a2e', '#38c0b0', '#e8483a'], SLOTS = [[-46, -26, 7], [-23, -33, 6.4], [0, -46, 8.4], [23, -33, 6.4], [46, -26, 7], [-26, 20, 7], [0, 22, 8], [26, 20, 7]];
/** The place of jewel i in a crown that stands at (x, y) with the size s. */
export const slotAt = (i, x, y, s) => [x + SLOTS[i][0] * s, y + SLOTS[i][1] * s];
/** The king's crown with its eight places. state(i): 1 the jewel is there, 0 the place is empty, -1 it stayed lost. The crown is about 108 x 84 at s = 1. */
export function bigCrown(c, x, y, s, state, t = 0) {
  const made = P.has('sh_crown') && P.has('sh_jewel'); K.at(c, x, y, { s }, () => {
    if (made) { P.pic(c, 'sh_crown'); SLOTS.forEach(([a, b, r], i) => { const on = state(i); if (on > 0) { P.pic(c, 'sh_jewel', a, b, r / 40, { col: JEWELS[i] }); if ((t * 0.8 + i * 0.37) % 2 < 0.35) K.star(c, a + r * 0.6, b - r * 0.7, 6, '#ffffff', null, 1, 4, 0.25, t); } else if (on < 0) { K.line(c, [[a - r * 0.4, b - r * 0.4], [a + r * 0.4, b + r * 0.4]], '#f4e8cc', 2.2); K.line(c, [[a + r * 0.4, b - r * 0.4], [a - r * 0.4, b + r * 0.4]], '#f4e8cc', 2.2); } }); return; }
    K.shape(c, () => { c.moveTo(-42, 32); c.lineTo(-50, -20); c.quadraticCurveTo(-38, -4, -33, -4); c.quadraticCurveTo(-27, -10, -23, -28); c.quadraticCurveTo(-18, -8, -12, -8); c.quadraticCurveTo(-5, -14, 0, -38); c.quadraticCurveTo(5, -14, 12, -8); c.quadraticCurveTo(18, -8, 23, -28); c.quadraticCurveTo(27, -10, 33, -4); c.quadraticCurveTo(38, -4, 50, -20); c.lineTo(42, 32); c.quadraticCurveTo(0, 42, -42, 32); }, '#f8c63a', K.INK, 3);
    K.shape(c, () => { c.moveTo(20, 36); c.lineTo(26, -8); c.quadraticCurveTo(32, 2, 40, -8); c.lineTo(38, 32); }, 'rgba(190,110,20,.28)', null); K.shape(c, () => { c.moveTo(-41.4, 9); c.quadraticCurveTo(0, 18, 41.4, 9); c.lineTo(41, 31); c.quadraticCurveTo(0, 41, -41, 31); }, '#ffdf72', K.INK, 2.2); K.bend(c, [-37, 12], [-39, 2], [-42, -8], '#fff2b8', 3);
    SLOTS.forEach(([a, b, r], i) => { const on = state(i); if (on > 0) { K.poly(c, [[a - r, b], [a - r * 0.5, b - r * 0.86], [a + r * 0.5, b - r * 0.86], [a + r, b], [a, b + r * 1.06]], JEWELS[i], K.INK, 2); K.line(c, [[a - r * 0.45, b - r * 0.3], [a + r * 0.1, b - r * 0.5]], '#ffffff', 1.8); if ((t * 0.8 + i * 0.37) % 2 < 0.35) K.star(c, a + r * 0.6, b - r * 0.7, 6, '#ffffff', null, 1, 4, 0.25, t); } else { K.oval(c, a, b, r * 0.86, r * 0.86, on < 0 ? '#9a8a74' : '#a8782a', K.INK, 2); if (on < 0) K.line(c, [[a - r * 0.4, b - r * 0.4], [a + r * 0.4, b + r * 0.4]], '#e8dcc4', 2); } });
  });
}
let KINGS = null;
/** King Mushroom: a big old mushroom in a red cloak; h = how tall with his crown. bare: he has given the crown away. arm: 'down' | 'give' | 'up'. */
export function king(c, x, y, h, { t = 0, mood = 'happy', arm = 'down', bare = false, sneeze = 0 } = {}) {
  KINGS = KINGS || K.layer(116, 116, (d) => K.at(d, 58, 110, {}, () => {
    if (P.pic(d, 'sh_king')) return;
    K.shape(d, () => { d.moveTo(-24, -52); d.quadraticCurveTo(-44, -20, -46, 0); d.quadraticCurveTo(0, 8, 46, 0); d.quadraticCurveTo(44, -20, 24, -52); }, '#b8283e'); K.shape(d, () => { d.moveTo(-46.5, -7); d.quadraticCurveTo(0, 2, 46.5, -7); d.lineTo(47, 1); d.quadraticCurveTo(0, 10, -47, 1); }, '#fff8ea', K.INK, 2); for (const a of [-36, -24, 24, 36]) K.oval(d, a, -2.4 + Math.abs(a) * -0.04, 1.8, 2.4, '#4a2a16', null);
    K.shape(d, () => { d.moveTo(-19, -58); d.quadraticCurveTo(-20, -28, -25, -8); d.quadraticCurveTo(-26, 3, 0, 4); d.quadraticCurveTo(26, 3, 25, -8); d.quadraticCurveTo(20, -28, 19, -58); }, '#fff3dd'); K.oval(d, 0, -56, 24, 7, 'rgba(120,70,30,.25)', null);
    const cap = () => { d.moveTo(-50, -56); d.bezierCurveTo(-52, -104, 52, -104, 50, -56); d.quadraticCurveTo(48, -48, 34, -49); d.quadraticCurveTo(0, -41, -34, -49); d.quadraticCurveTo(-48, -48, -50, -56); }; K.shape(d, cap, '#e2432f'); K.inside(d, cap, () => { for (const [a, b, r] of [[-30, -70, 8], [-6, -86, 7], [22, -74, 9], [40, -60, 5], [2, -62, 6], [-44, -56, 5]]) K.oval(d, a, b, r, r * 0.86, '#fff8ea', null); K.shape(d, () => { d.moveTo(56, -100); d.lineTo(28, -100); d.quadraticCurveTo(48, -72, 24, -44); d.lineTo(56, -44); }, 'rgba(120,20,20,.2)', null); K.shape(d, () => { d.moveTo(-54, -53); d.quadraticCurveTo(0, -45, 54, -53); d.lineTo(54, -40); d.lineTo(-54, -40); }, 'rgba(90,16,16,.34)', null); }); K.shape(d, cap, null);
    for (const k of [-1, 1]) K.shape(d, () => { d.moveTo(0, -47); d.quadraticCurveTo(k * 12, -50, k * 21, -42); d.quadraticCurveTo(k * 12, -38, 0, -43); }, '#fff8ea', K.INK, 1.8); K.oval(d, 0, -44.6, 4, 4, '#f8c63a', K.INK, 1.8);
  }), 1.4);
  const s = h / 118, puff = sneeze > 0 && sneeze < 1 ? Math.sin(sneeze * Math.PI) : 0; K.shadow(c, x, y + 1, 42 * s, 8 * s, 0.24);
  K.at(c, x, y, { s, sx: 1 + puff * 0.16, sy: 1 - puff * 0.14 + Math.sin(t * 1.7) * 0.008 }, () => {
    KINGS.draw(c, -58, -110); const ey = -31; for (const k of [-1, 1]) { K.oval(c, k * 14, ey + 7, 4.6, 3, 'rgba(240,110,96,.5)', null); if (mood === 'glad' || puff) K.arc(c, k * 8, ey + 1, 4, Math.PI * 1.1, Math.PI * 1.9, K.INK, 2.4); else if (t % 4.3 < 0.13) K.line(c, [[k * 8 - 3.6, ey], [k * 8 + 3.6, ey]], K.INK, 2.2); else { K.oval(c, k * 8, ey, 3.3, 4.4, '#2a1810', null); K.oval(c, k * 8 + 1.1, ey - 1.6, 1.3, 1.5, '#ffffff', null); } K.line(c, [[k * 5, ey - 8], [k * 11.5, ey - 7 - (mood === 'sad' ? -2.4 : 1)]], '#ffffff', 3.4); K.line(c, [[k * 5, ey - 8], [k * 11.5, ey - 7 - (mood === 'sad' ? -2.4 : 1)]], '#b8a890', 1.2); }
    if (mood === 'glad' || mood === 'talk') K.oval(c, 0, ey + 14, 4.2, mood === 'talk' ? 2.4 + Math.abs(Math.sin(t * 9)) * 2.6 : 4.6, '#8a2a20', K.INK, 1.6); for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(0, ey + 7); c.quadraticCurveTo(k * 9, ey + 4, k * 15, ey + 11); c.quadraticCurveTo(k * 18, ey + 15, k * 21, ey + 10); c.quadraticCurveTo(k * 18, ey + 19, k * 10, ey + 15); c.quadraticCurveTo(k * 4, ey + 14, 0, ey + 10); }, '#ffffff', K.INK, 1.8);
    const up = arm === 'up' ? -74 + Math.sin(t * 8) * 3 : arm === 'give' ? -46 : -24; const E = '#6e1424', G = '#8a5a14'; K.limb(c, [[-24, -34], [-37, (up - 34) / 2 - 4], [-40, up]], 7.6, '#bf2f45', E, 1.4); K.oval(c, -40, up, 5, 5, '#fff3dd', '#8a5a34', 1.6); K.limb(c, [[24, -34], [36, -28], [41, -30]], 7.6, '#bf2f45', E, 1.4); K.line(c, [[43, 0], [40, -58]], G, 5.4); K.line(c, [[43, 0], [40, -58]], '#f2b632', 3.6); K.line(c, [[42.2, -2], [39.2, -57]], '#fff0a8', 1.1); K.star(c, 40, -64, 9.4, '#ffd84e', G, 1.6); K.oval(c, 37.6, -67, 2, 1.3, 'rgba(255,255,255,.85)', null, 1, -0.6); K.oval(c, 41, -30, 5, 5, '#fff3dd', '#8a5a34', 1.6);
    if (!bare) K.item(c, 'crown', 0, -103 - puff * 12, 44, { r: puff * 0.2 });
  });
}
/** The ground of an idea card. */
const GLADE = K.layer(420, 168, (c) => { if (P.scene(c, 'wood_day', -70, -188, 560, 560)) return; c.clearRect(0, 0, 420, 168); });
function back(c, y) { if (P.scene(c, 'wood_day', 0, 0, 0, 0)) { GLADE.draw(c); return; } c.fillStyle = '#d8f0c8'; c.fillRect(0, 0, 420, 168); K.puffs(c, Array.from({ length: 10 }, (_, i) => [i * 48 - 4, y - 32 + (i % 3) * 4, 26]), '#a4d68a', null); c.fillStyle = '#93d06c'; c.fillRect(0, y - 22, 420, 60); }

