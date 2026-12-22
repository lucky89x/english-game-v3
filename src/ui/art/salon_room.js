// (22/12) Beauty Salon: the room with its mirror and lamps, the customers, six hair styles, lips, eyes and two hands on the table.
// Head units (as in the kit): a head of radius 20, the middle of the face at (0, 0). Hair is drawn in three parts: behind the head and the
// shoulders, the locks that lie in front of the shoulders, and the front over the forehead.
import * as K from './kit.js';
import { shades, choice, tab, orderCard, reply, buttons, halfBoard, slot, pic, onDot } from './shops.js';

const { INK, TAU } = K, TONE = ['#fcf8ff', '#7a4a9e'], S = 2.62, HX = 115, HY = 206;
/** The customers: skin, clothes (top, kind), small things of their own. */
export const LADIES = [
  { skin: K.SKIN[0], top: '#5ab4c8', kind: 'plain', pearls: true }, { skin: K.SKIN[2], top: '#f0a03a', kind: 'stripes', gold: true }, { skin: K.SKIN[1], top: '#6cb06a', kind: 'collar', freckles: true }, { skin: K.SKIN[3], top: '#e8705a', kind: 'dots', gold: true },
  { skin: K.SKIN[1], top: '#4a7ac0', kind: 'collar', old: true, pearls: true }, { skin: K.SKIN[0], top: '#e07a9a', kind: 'dots' }, { skin: K.SKIN[2], top: '#8a6ac8', kind: 'stripes', mole: true }, { skin: K.SKIN[3], top: '#f2c23a', kind: 'collar', pearls: true },
];
const OWNER = K.LOOKS.hairdresser, FIRST = { style: 'short', hair: 'brown' };

// ---------------------------------------------------------------- hair
const wave = (c, k, x, y0, y1, n, d) => { const s = (y1 - y0) / n; for (let i = 0; i < n; i++) c.quadraticCurveTo(k * (x + (i % 2 ? -d : d)), y0 + (i + 0.5) * s, k * x, y0 + (i + 1) * s); };
/** The part of the hair behind the head. */
function hairBack(c, style, s, sw) {
  if (style === 'short') K.shape(c, () => { c.moveTo(-19, -10); c.bezierCurveTo(-28, 0, -26, 16, -17, 18); c.quadraticCurveTo(0, 13, 17, 18); c.bezierCurveTo(26, 16, 28, 0, 19, -10); }, s.d);
  else if (style === 'long') K.shape(c, () => { c.moveTo(-20, -8); c.lineTo(-24, 40); c.lineTo(24, 40); c.lineTo(20, -8); }, s.d);
  else if (style === 'wavy') K.shape(c, () => { c.moveTo(-20, -8); c.quadraticCurveTo(-30, 10, -22, 36); c.lineTo(22, 36); c.quadraticCurveTo(30, 10, 20, -8); }, s.d);
  else if (style === 'curly') K.puffs(c, [[-22, -9, 7], [22, -9, 7], [-26, 3, 7], [26, 3, 7], [-26, 15, 7], [26, 15, 7], [-14, -19, 8], [14, -19, 8], [0, -23, 8.6], [-21, 25, 7], [21, 25, 7], [-10, 14, 14], [10, 14, 14]], s.d);
  else if (style === 'ponytail') { K.shape(c, () => { c.moveTo(12, -20); c.bezierCurveTo(30, -31, 40 + sw, -12, 37 + sw, 8); c.quadraticCurveTo(37 + sw, 24, 27 + sw * 2, 34); c.quadraticCurveTo(28 + sw, 20, 24 + sw, 10); c.quadraticCurveTo(23, -4, 12, -10); }, s.m); K.bend(c, [22, -20], [33 + sw, -8], [32 + sw, 12], s.l, 2.2); K.bend(c, [19, -14], [28 + sw, -2], [29 + sw, 22], s.d, 1.7); }
  else if (style === 'braids') K.shape(c, () => { c.moveTo(-19, -8); c.quadraticCurveTo(-24, 6, -18, 13); c.lineTo(18, 13); c.quadraticCurveTo(24, 6, 19, -8); }, s.d);
}
/** The locks that fall in front of the shoulders. */
function locks(c, style, s, sw) {
  for (const k of [-1, 1]) {
    if (style === 'long') { K.shape(c, () => { c.moveTo(k * 10, -17); c.bezierCurveTo(k * 23, -14, k * 24, 2, k * 25, 16); c.lineTo(k * (26 + sw * 0.4), 45); c.quadraticCurveTo(k * 19, 48, k * (13 + sw * 0.4), 45); c.quadraticCurveTo(k * 17, 20, k * 15.4, 6); c.quadraticCurveTo(k * 16, -6, k * 10, -17); }, s.m); K.bend(c, [k * 19, -4], [k * 21.6, 14], [k * 21.4, 38], s.l, 2.2); K.bend(c, [k * 17.4, 14], [k * 18, 26], [k * 17, 42], s.d, 1.6); }
    if (style === 'wavy') { K.shape(c, () => { c.moveTo(k * 9, -17); c.bezierCurveTo(k * 24, -15, k * 22, -4, k * 26, 2); wave(c, k, 26, 2, 42, 4, 6.4); c.quadraticCurveTo(k * 18, 48, k * 14, 40); wave(c, k, 14, 40, 6, 4, 4.4); c.quadraticCurveTo(k * 16, -6, k * 9, -17); }, s.m); for (const [q, col, w] of [[22, s.l, 2.3], [17.6, s.d, 1.7]]) { c.beginPath(); c.moveTo(k * q, 0); wave(c, k, q, 0, 38, 4, 4.4); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } }
    if (style === 'curly') { K.puffs(c, [[k * 21, -8, 5.4], [k * 23.4, 1, 6], [k * 23, 11.4, 6.2], [k * 24, 22, 6], [k * 20.6, 31, 5]], s.m); for (const [x, y, r] of [[21.4, -8, 3], [23.8, 1, 3.4], [23.4, 11.4, 3.6], [24.2, 22, 3.3], [20.8, 31, 2.8]]) { K.arc(c, k * x, y, r, 2.4, 6.6, s.l, 1.9); K.arc(c, k * x, y + 0.6, r * 0.45, 0.6, 4.4, s.d, 1.6); } }
    if (style === 'braids') { for (let i = 5; i >= 0; i--) { const x = k * (20.5 + i * 0.7) + sw * i * 0.16, y = 9 + i * 6; for (const q of [-1, 1]) K.oval(c, x + q * 2.7, y, 4.7 - i * 0.18, 3.1, q * k > 0 ? s.m : K.mix(s.m, s.d, 0.35), INK, 1.8, q * 0.62); K.line(c, [[x - 4, y - 1.4], [x - 2.4, y - 0.4]], s.l, 1.3); } const x = k * 24.6 + sw; K.shape(c, () => { c.moveTo(x - 3, 43); c.quadraticCurveTo(x - 5, 50, x - 1, 53); c.quadraticCurveTo(x + 5, 50, x + 3, 43); }, s.m, INK, 1.8); for (const q of [-1, 1]) K.shape(c, () => { c.moveTo(x, 43); c.quadraticCurveTo(x + q * 4, 38.6, x + q * 7, 40.4); c.lineTo(x + q * 7, 46); c.quadraticCurveTo(x + q * 4, 47.4, x, 43); }, '#ff7aa6', INK, 1.7); K.oval(c, x, 43, 1.9, 1.9, '#ffd2e0', INK, 1.3); }
  }
}
function hairFront(c, style, s) {
  const cap = (fn) => () => { c.moveTo(-19.8, 2); c.bezierCurveTo(-22, -28, 22, -28, 19.8, 2); fn(); };
  if (style === 'curly') { K.puffs(c, [[-17, -12, 5.6], [-10, -16.4, 6.4], [-1.4, -18.4, 7], [8, -17, 6.6], [16, -12, 5.8]], s.m, INK, 2.2); for (const [x, y, r] of [[-17, -12, 3], [-10, -16.6, 3.5], [-1.2, -18.6, 3.9], [8.2, -17, 3.6], [16.2, -12, 3]]) { K.arc(c, x, y, r, 2.6, 6.6, s.l, 1.9); K.arc(c, x, y + 0.6, r * 0.45, 0.6, 4.4, s.d, 1.6); } return; }
  if (style === 'short') { K.shape(c, () => { c.moveTo(-20, 6); c.bezierCurveTo(-26, -29, 24, -31, 21, 6); c.quadraticCurveTo(19, 9, 17, 6); c.quadraticCurveTo(17.6, -6, 9, -11); c.quadraticCurveTo(0, -3.4, -13, -5); c.quadraticCurveTo(-16.6, -2, -16.4, 6); c.quadraticCurveTo(-18, 9, -20, 6); }, s.m); K.bend(c, [-15, -13], [-6, -21], [6, -20], s.l, 2.6); K.bend(c, [9, -12], [2, -8], [-9, -8.4], s.d, 1.6); K.bend(c, [10, -14], [16, -9], [18, 1], s.d, 1.6); return; }
  if (style === 'ponytail') { K.shape(c, cap(() => { c.quadraticCurveTo(16.4, -6, 11, -11); c.quadraticCurveTo(0, -16.4, -11, -11); c.quadraticCurveTo(-16.4, -6, -19.8, 2); }), s.m); for (const [x, y, q] of [[-12, -12, -1], [-4, -14.6, 3], [5, -14.4, 8]]) K.bend(c, [x, y], [q, -19], [13, -18.6], s.d, 1.5); K.bend(c, [-14, -13], [-7, -20], [3, -20.6], s.l, 2.4); K.oval(c, 16, -16.6, 4.6, 6.2, '#ff7aa6', INK, 1.9, 0.66); K.line(c, [[14.4, -19.6], [17.6, -14]], '#ffc4d8', 1.7); return; }
  K.shape(c, cap(() => { c.quadraticCurveTo(17.4, -7, 1, -17); c.quadraticCurveTo(-17.4, -7, -19.8, 2); }), s.m); K.line(c, [[1, -17], [1, -20]], s.d, 1.8); for (const k of [-1, 1]) K.bend(c, [k * 5, -18.4], [k * 14, -16], [k * 17.4, -6], s.l, 2.2);
}

// ---------------------------------------------------------------- the face
/** Painted lips: half width w, the corners at height y, u: how far they turn up (minus: down). The line between the lips is lighter than black lips; white ones have a rosy edge and a soft line, so that they never look like an open mouth or teeth. */
function paintLips(c, L, w, y, u) {
  const black = L.m === '#34343e', white = L.m === '#fdfdff', rim = white ? '#b4506e' : K.mix(L.d, INK, 0.45), seam = black ? '#8c8c9c' : white ? '#d08aa0' : K.mix(L.d, INK, 0.55), k = w / 5.4, top = y - u;
  K.shape(c, () => { c.moveTo(-w, top); c.quadraticCurveTo(-3.2 * k, y - 3.2, -1.5, y - 3.3); c.quadraticCurveTo(-0.6, y - 3.2, 0, y - 2.3); c.quadraticCurveTo(0.6, y - 3.2, 1.5, y - 3.3); c.quadraticCurveTo(3.2 * k, y - 3.2, w, top); c.bezierCurveTo(w * 0.62, y + 4.9, -w * 0.62, y + 4.9, -w, top); }, L.m, rim, white ? 1.7 : 1.3);
  K.bend(c, [-w + 0.5, top + 0.1], [0, y + u * 1.6], [w - 0.5, top + 0.1], seam, 1.2); K.oval(c, -1.3, y + 2.3, 1.5, 0.6, white ? '#d9dfec' : black ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.75)', null);
  for (const q of [-1, 1]) K.line(c, [[q * w, top], [q * (w + 1.1), top - u * 0.7]], INK, 1.4);
}
/** The head with its hair. look: { style, hair, lips, eyes } with '#colours' (null: nothing on); mood 'happy' | 'glad' | 'think' | 'sad';
 *  sw: how far the hair swings, blink: the eyes are closed, drop: 0–1 the way of the drop of sweat; body() is painted between the back of the hair and the face. */
function head(c, who, look, { sw = 0, blink = false, drop = 0, mood = 'happy', body = null, back = true } = {}) {
  const s = shades(look.hair), skin = who.skin, dim = K.darker(skin, 0.16), deep = K.darker(skin, 0.42), sad = mood === 'sad' || mood === 'think';
  if (back) hairBack(c, look.style, s, sw); if (body) body(); if (look.style === 'braids') locks(c, look.style, s, sw);
  if (look.style !== 'long' && look.style !== 'wavy' && look.style !== 'curly') for (const k of [-1, 1]) { K.oval(c, k * 18.4, 2.6, 3.8, 5, skin, INK, 2.2); K.arc(c, k * 18.8, 3, 1.7, k > 0 ? -1.6 : 1.5, k > 0 ? 1.5 : 4.7, dim, 1.3); }
  K.shape(c, () => { c.moveTo(-18, -3); c.bezierCurveTo(-18.4, -24, 18.4, -24, 18, -3); c.bezierCurveTo(18, 9, 10, 18.6, 0, 18.6); c.bezierCurveTo(-10, 18.6, -18, 9, -18, -3); }, dim); K.oval(c, -0.9, -1.4, 16, 17.4, skin, null);
  for (const k of [-1, 1]) K.oval(c, k * 11.2, 7.2, 3.7, 2.5, who.skin === K.SKIN[3] || who.skin === K.SKIN[4] ? 'rgba(224,84,60,.26)' : 'rgba(244,110,106,.36)', null);
  if (who.freckles) for (const k of [-1, 1]) for (const [a, b] of [[7.6, 6.6], [9.4, 5.8], [11.4, 6.2], [8.8, 8], [10.8, 7.9]]) K.oval(c, k * a, b, 0.5, 0.5, '#c98a5e', null); if (who.mole) K.oval(c, 8.4, 9.6, 0.8, 0.8, '#6a3a24', null); if (who.old) for (const k of [-1, 1]) for (const y of [0.6, 2.6]) K.line(c, [[k * 13.8, y], [k * 15.6, y - 1 + (y > 1 ? 1.8 : 0)]], dim, 1.1);
  // eyes: the shadow lies on the lid, between the eye and the brow
  const shut = blink || mood === 'glad', lid = look.eyes ? shades(look.eyes) : null;
  for (const k of [-1, 1]) K.at(c, k * 7.6, 1.4, { flip: k < 0 }, () => {
    if (lid) { K.shape(c, () => { c.moveTo(-4.8, -0.8); c.bezierCurveTo(-5, -7.6, 3.8, -8, 6.6, -2.4); c.quadraticCurveTo(5, 0, 3.8, -0.4); c.quadraticCurveTo(0, -5, -4.8, -0.8); }, lid.m, K.mix(lid.d, INK, 0.3), 1.2); K.bend(c, [-2.6, -4.6], [0, -6.2], [3, -4.9], lid.l, 1.2); }
    if (shut) { if (mood === 'glad') K.arc(c, 0, 1.6, 3.8, Math.PI * 1.06, Math.PI * 1.94, INK, 2.3); else K.bend(c, [-3.8, 0.4], [0, 2.4], [4, 0.2], INK, 2.2); for (const [x, y, u, v] of [[3.4, 0, 6.2, -1], [2.6, 1.4, 5, 2]]) K.line(c, [[x, y], [u, v]], INK, 1.4); }
    else { K.oval(c, 0, 0.8, 3.3, 4.2, '#2a1810', null); K.oval(c, 0, 2.4, 2.2, 2.1, '#8a5630', null); K.oval(c, 1.1, -0.9, 1.35, 1.6, '#ffffff', null); K.oval(c, -1.2, 2.6, 0.7, 0.7, '#ffffff', null); K.bend(c, [-3.6, -0.6], [0.2, -5.6], [4.2, -0.4], INK, 1.7); K.line(c, [[3.8, -1], [6, -2]], INK, 1.5); K.line(c, [[3, -2.4], [4.9, -4.2]], INK, 1.3); }
    const brow = K.mix(s.d, INK, 0.35); if (sad) K.line(c, [[-3.2, -10.2], [4, -7.6]], brow, 2); else { const u = mood === 'glad' ? -1.4 : 0; K.bend(c, [-3, -9.4 + u], [1.2, -12 + u], [5, -8 + u], brow, 1.5); }
  });
  K.arc(c, 0, 5.8, 1.6, 0.4, 2.7, deep, 1.5);
  // the mouth: a plain smile without lipstick; with lipstick always closed lips (a laughing mouth ringed with colour looks like a clown), happy ones wider with the corners up
  if (look.lips) paintLips(c, shades(look.lips), mood === 'glad' ? 6.8 : 5.4, sad ? 12 : mood === 'glad' ? 10.6 : 11, sad ? -1 : mood === 'glad' ? 1.5 : 1);
  else if (mood === 'glad') { const m = () => { c.moveTo(-6.4, 9.2); c.quadraticCurveTo(0, 11, 6.4, 9.2); c.quadraticCurveTo(5, 16.2, 0, 16.2); c.quadraticCurveTo(-5, 16.2, -6.4, 9.2); }; K.shape(c, m, '#8a2a24', INK, 1.5); K.inside(c, m, () => { K.box(c, -6, 8.6, 12, 3.4, 1, '#ffffff', null); K.oval(c, 0, 16.4, 3.4, 2.4, '#f0827a', null); }); }
  else if (sad) K.arc(c, 0, 14.6, 4.2, Math.PI + 0.55, -0.55, who.skin === K.SKIN[3] ? '#5c2018' : '#a04838', 2.1); else K.arc(c, 0, 6.6, 6.6, 0.55, Math.PI - 0.55, who.skin === K.SKIN[3] || who.skin === K.SKIN[4] ? '#5c2018' : '#a04838', 2.1);
  if (mood === 'think') K.oval(c, 13.6, -9 + drop * 5, 1.9, 2.8, '#8fd4f4', '#3a88b8', 1.2);
  hairFront(c, look.style, s); if (look.style === 'long' || look.style === 'wavy' || look.style === 'curly') locks(c, look.style, s, sw);
  if (who.gold && look.style !== 'long' && look.style !== 'wavy' && look.style !== 'curly') for (const k of [-1, 1]) K.oval(c, k * 19.4, 10.4, 2.4, 2.4, K.C.yellow, INK, 1.4);
}

// ---------------------------------------------------------------- body and hands
function torso(c, who) {
  const col = who.top, d = K.darker(col, 0.2), body = () => { c.moveTo(-7.4, 21); c.bezierCurveTo(-13, 25, -22, 24, -22.6, 34); c.quadraticCurveTo(-19, 56, -21, 84); c.lineTo(21, 84); c.quadraticCurveTo(19, 56, 22.6, 34); c.bezierCurveTo(22, 24, 13, 25, 7.4, 21); c.quadraticCurveTo(0, 30, -7.4, 21); };
  for (const k of [-1, 1]) K.limb(c, [[k * 18.4, 33], [k * 26.4, 58], [k * 19, 81]], 11, col);
  K.shape(c, body, col); K.inside(c, body, () => { if (who.kind === 'stripes') for (let i = 0; i < 7; i++) { c.fillStyle = '#fff6e4'; c.fillRect(-30, 30 + i * 9, 60, 4); } if (who.kind === 'dots') for (let i = 0; i < 22; i++) K.oval(c, -24 + (i * 11.3) % 50, 28 + Math.floor(i / 4.5) * 9 + (i % 2) * 3, 1.9, 1.9, '#fffbe8', null); K.shape(c, () => { c.moveTo(13, 20); c.quadraticCurveTo(16, 50, 12, 84); c.lineTo(34, 84); c.lineTo(34, 20); }, d + '66', null); }); K.shape(c, body, null);
  K.shape(c, () => { c.moveTo(-6.4, 12); c.lineTo(-7, 21.4); c.quadraticCurveTo(0, 30, 7, 21.4); c.lineTo(6.4, 12); }, K.darker(who.skin, 0.14)); if (who.kind === 'collar') for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(k * 7, 19.6); c.lineTo(k * 14, 24); c.lineTo(k * 8, 32); c.lineTo(0, 26.4); c.quadraticCurveTo(k * 5, 24.4, k * 7, 19.6); }, '#fffdf4', INK, 2);
  if (who.pearls) for (let i = -3; i <= 3; i++) K.oval(c, i * 2.7, 26.6 - i * i * 0.62, 1.7, 1.7, '#fffdf4', INK, 1.1);
}
/** A hand on the towel, seen from above: the fingers point to us so that the nails show. nail: shades of the polish, or null. k: -1 left, 1 right. */
function hand(c, k, skin, nail) {
  const low = K.darker(skin, 0.13), F = [[-14.6, 24, -0.13], [-5, 30, -0.03], [5, 29, 0.05], [14, 22, 0.15]];
  K.at(c, 0, 0, { flip: k > 0 }, () => {
    K.oval(c, 1, 22, 26, 18, 'rgba(80,30,60,.16)', null); K.at(c, 15, -1, { r: -0.62 }, () => finger(c, skin, low, nail, 20, 10.6));
    for (const [x, l, r] of F) K.at(c, x, 13, { r: -r }, () => finger(c, skin, low, nail, l, 9.8));
    K.shape(c, () => { c.moveTo(-11, -16); c.lineTo(11, -16); c.quadraticCurveTo(13, -6, 18, 2); c.quadraticCurveTo(21, 12, 17.6, 18); c.quadraticCurveTo(0, 13.6, -18.6, 19); c.quadraticCurveTo(-22, 8, -17, -2); c.quadraticCurveTo(-12, -8, -11, -16); }, skin); K.shape(c, () => { c.moveTo(-15, 12); c.lineTo(15, 11); c.lineTo(17, 21); c.lineTo(-18, 22); }, skin, null); for (const x of [-9.4, 0.2, 9.6]) K.line(c, [[x, 15], [x, 20]], INK, 1.8); for (const x of [-12.6, -4, 4.6, 12.4]) K.bend(c, [x - 2, 10], [x, 11.4], [x + 2, 10], K.darker(skin, 0.26), 1.4);
  });
}
function finger(c, skin, low, nail, l, w) {
  K.limb(c, [[0, 0], [0, l]], w, skin); K.line(c, [[w * 0.3, 4], [w * 0.3, l - 3]], low, 1.8);
  const n = () => { c.moveTo(-3.7, l - 5.6); c.quadraticCurveTo(0, l - 9, 3.7, l - 5.6); c.lineTo(3.7, l + 1.6); c.quadraticCurveTo(3.4, l + 6.6, 0, l + 6.6); c.quadraticCurveTo(-3.4, l + 6.6, -3.7, l + 1.6); }; K.shape(c, n, nail ? nail.m : K.lighter(skin, 0.5), nail ? INK : K.darker(skin, 0.4), nail ? 1.8 : 1.2); if (nail) K.line(c, [[-1.4, l - 3], [-1.4, l + 2]], 'rgba(255,255,255,.8)', 1.6);
}

// ---------------------------------------------------------------- pictures on the cards
const MINI = { short: 0, long: 0, curly: 0, wavy: 0, ponytail: -5, braids: 0 };
function sample(c, id, col, skin, x, y) {
  const s = shades(col);
  if (id === 'lips') K.at(c, x, y, { s: 2.3 }, () => { K.shape(c, () => { c.moveTo(-8.4, -2); c.quadraticCurveTo(-3.8, -6, 0, -3.4); c.quadraticCurveTo(3.8, -6, 8.4, -2); c.quadraticCurveTo(4.4, 5.6, 0, 5.6); c.quadraticCurveTo(-4.4, 5.6, -8.4, -2); }, s.m, INK, 2.2); K.bend(c, [-7, -1.4], [0, 2], [7, -1.4], K.mix(s.d, INK, 0.5), 2); K.oval(c, -2, 3, 2.3, 0.8, 'rgba(255,255,255,.8)', null); });
  else if (id === 'eyes') K.at(c, x - 2, y + 5, { s: 2.15 }, () => { K.oval(c, 0.8, -0.8, 10, 9.6, skin, K.darker(skin, 0.35), 1.3); K.shape(c, () => { c.moveTo(-6.6, -0.4); c.bezierCurveTo(-7, -9.4, 5, -10.4, 9, -3); c.quadraticCurveTo(6, 0.4, 5, 0.2); c.quadraticCurveTo(0, -5.6, -6.6, -0.4); }, s.m, INK, 1.9); K.bend(c, [-3.4, -5], [0, -7.4], [4.4, -5.2], s.l, 1.6); K.oval(c, 0, 1.4, 3.6, 4.2, '#2a1810', null); K.oval(c, 1.2, 0, 1.4, 1.6, '#fff', null); K.bend(c, [-5.4, 0], [0, -5], [5.4, -0.6], INK, 2.2); K.line(c, [[5, -0.8], [8, -2.4]], INK, 1.8); });
  else if (id === 'nails') { K.at(c, x - 8, y - 14, { s: 1.35 }, () => finger(c, skin, K.darker(skin, 0.13), s, 17, 11)); K.at(c, x + 9, y - 1, { s: 0.94 }, () => { K.box(c, -7.6, -2, 15.2, 17, 4, s.m, INK, 2.4); K.box(c, -4, -18, 8, 16, 2.4, '#4a4458', INK, 2.2); K.line(c, [[-3.6, 2], [-3.6, 10]], 'rgba(255,255,255,.75)', 2.2); }); }
  else { K.shape(c, () => { c.moveTo(x - 14, y - 16); c.quadraticCurveTo(x + 2, y - 24, x + 14, y - 15); c.quadraticCurveTo(x + 21, y + 4, x + 10, y + 20); c.quadraticCurveTo(x + 6, y + 14, x + 2, y + 21); c.quadraticCurveTo(x - 2, y + 14, x - 8, y + 19); c.quadraticCurveTo(x - 2, y, x - 14, y - 16); }, s.m); K.bend(c, [x - 5, y - 15], [x + 8, y - 2], [x - 1, y + 13], s.d, 2); K.bend(c, [x + 5, y - 15], [x + 15, y], [x + 8, y + 13], s.l, 2.4); K.box(c, x - 16, y - 21, 32, 8, 3.6, '#cfd6e4', INK, 2); K.oval(c, x, y - 17, 1.8, 1.8, '#8a93a8', null); }
}

// ---------------------------------------------------------------- the room
function room(c) {
  const g = c.createLinearGradient(0, 80, 0, 480); g.addColorStop(0, '#eadcff'); g.addColorStop(1, '#ffe0ee'); c.fillStyle = g; c.fillRect(0, 0, 560, 560); for (let y = 0; y < 18; y++) for (let x = 0; x < 15; x++) K.star(c, x * 40 + (y % 2) * 20, 12 + y * 26, 3.4, 'rgba(255,255,255,.75)', null, 1, 4, 0.3);
  // the floor
  for (let y = 0; y < 5; y++) for (let x = 0; x < 15; x++) { c.fillStyle = (x + y) % 2 ? '#fff6fb' : '#e3cff2'; c.fillRect(x * 40, 432 + y * 26, 40, 26); } K.box(c, -4, 422, 568, 11, 0, '#ffffff', '#b090c8', 2);
  // the mirror with its lamps, a shelf seen in it
  K.box(c, 5, 92, 220, 320, 26, '#c79ae0', INK, 2.8); K.box(c, 9, 96, 212, 312, 23, null, '#e8ccf6', 2.4); K.box(c, 27, 113, 176, 300, 14, '#dcebf8', INK, 2.4);
  c.save(); c.beginPath(); c.rect(29, 115, 172, 296); c.clip(); const m = c.createLinearGradient(30, 113, 200, 412); m.addColorStop(0, '#f2f8ff'); m.addColorStop(1, '#cfdff2'); c.fillStyle = m; c.fillRect(27, 113, 176, 300); for (const [x, w] of [[30, 22], [64, 8], [128, 24]]) K.poly(c, [[x, 420], [x + w, 420], [x + w + 110, 110], [x + 110, 110]], 'rgba(255,255,255,.5)', null);
  for (const [y, list] of [[196, [[36, 10, '#b8d8c8'], [50, 14, '#e8c0d4'], [184, 12, '#c8c0ec']]], [262, [[38, 13, '#e8d0a8'], [183, 13, '#b8d0ec']]]]) { for (const [x, w, col] of list) { K.box(c, x, y - 24, w, 24, 3, col, '#a898c0', 1.5); K.box(c, x + w / 2 - 3, y - 31, 6, 7, 1, '#d0c4e0', '#a898c0', 1.4); } K.box(c, 27, y, 40, 5, 0, '#c8b0dc', '#a898c0', 1.5); K.box(c, 172, y, 34, 5, 0, '#c8b0dc', '#a898c0', 1.5); }
  c.restore(); K.box(c, 48, 268, 134, 150, 30, '#b04a78', INK, 2.6); K.box(c, 56, 276, 118, 150, 24, '#d06a96', null);
  for (let i = 0; i < 5; i++) { lamp(c, 31 + i * 42, 103); } for (let i = 0; i < 5; i++) for (const x of [16, 214]) lamp(c, x, 138 + i * 48);
  // the table with a towel, and the things of the hairdresser on it
}
function lamp(c, x, y) { K.oval(c, x, y, 12, 12, 'rgba(255,246,190,.45)', null); K.oval(c, x, y, 6.6, 6.6, '#fffbdc', INK, 1.8); K.oval(c, x - 1.4, y - 1.6, 2.6, 2.6, '#ffffff', null); }
function table(c) {
  K.box(c, -6, 394, 238, 84, 8, '#f6e2ee', INK, 2.6); K.line(c, [[4, 400], [222, 400]], '#ffffff', 3); K.box(c, -6, 474, 238, 100, 0, '#d9b2e6', INK, 2.6); for (const x of [10, 119]) { K.box(c, x, 484, 100, 58, 8, '#e8caf2', '#9a6ab4', 2.2); K.oval(c, x + 50, 513, 7, 5, '#f7d25a', INK, 2); }
  K.box(c, 34, 402, 162, 70, 9, '#a6dcd6', INK, 2.4); for (const y of [410, 463]) K.line(c, [[42, y], [188, y]], '#ffffff', 3); for (let i = 0; i < 16; i++) K.line(c, [[41 + i * 10, 473], [41 + i * 10, 478]], '#5a9c98', 2);
  // brush, spray, polish
  K.limb(c, [[14, 466], [14, 440]], 5, '#8a5cc0'); K.oval(c, 14, 424, 9.6, 15, '#8a5cc0'); K.oval(c, 14, 424, 5.6, 10.6, '#f2d9b8', null); for (let i = 0; i < 6; i++) K.oval(c, 12 + (i % 2) * 4, 417 + i * 3, 0.9, 0.9, INK, null);
  K.box(c, 204, 424, 17, 42, 5, '#6cc0d8'); K.box(c, 207, 436, 11, 14, 2, '#ffffff', null); K.poly(c, [[206, 424], [206, 415], [199, 415], [199, 409], [218, 409], [218, 424]], '#f28ab0');
}
/** g.draw of the salon. api: { COLORS, STYLES, TABS, total }. */
export function salon(g, { COLORS, STYLES, TABS, total }) {
  const back = K.layer(560, 560, room), front = K.layer(232, 180, (c) => { c.translate(0, -386); table(c); }), COLS = Object.keys(COLORS), chest = slot(200, 240), behind = slot(240, 240), crown = slot(240, 250, 1.1), palms = slot(200, 160), look = (l) => ({ style: l.style, hair: COLORS[l.hair], lips: l.lips ? COLORS[l.lips] : null, eyes: l.eyes ? COLORS[l.eyes] : null });
  const right = halfBoard((c) => {
    K.box(c, 230, 88, 326, g.tab === 'style' ? 282 : 320, 14, '#fffaff', '#a886c4', 2.6);
    TABS.forEach((tb, i) => { const x = 236 + i * 63, on = tb.id === g.tab; tab(c, x, on ? 92 : 94, 60, 34, on, '#9a58c0'); K.label(c, tb.label, x + 30, on ? 110 : 112, 15, on ? '#ffffff' : '#5a2a7a'); });
    K.label(c, TABS.find((x) => x.id === g.tab).name, 393, 143, 17, '#5a2a7a');
    if (g.tab === 'style') STYLES.forEach((st, k) => { const x = 236 + (k % 3) * 108, y = 156 + Math.floor(k / 3) * 106, on = g.look.style === st; choice(c, x, y, 102, 96, on); K.inside(c, () => c.rect(x + 3, y + 3, 96, 73), () => K.at(c, x + 51 + MINI[st], y + 31, { s: 0.86 }, () => head(c, g.folk.now, { style: st, hair: COLORS[g.look.hair] }, { body: () => torso(c, g.folk.now) }))); K.line(c, [[x + 4, y + 76], [x + 98, y + 76]], on ? '#a8521a' : '#8a6a4c', 1.6); K.label(c, st, x + 51, y + 87, 15); });
    else COLS.forEach((col, k) => { const x = 236 + (k % 3) * 108, y = 156 + Math.floor(k / 3) * 62; choice(c, x, y, 102, 54, g.look[g.tab] === col); sample(c, g.tab, COLORS[col], K.SKIN[1], x + 25, y + 28); K.label(c, col, x + 49, y + 29, 14, K.TEXT, { align: 'left', max: 49 }); });
  });
  const mini = (d, who, x, y, r) => pic(`lady|${JSON.stringify(who)}|${r}`, r * 2 + 8, r * 2 + 8, (q) => { const m = r + 4; K.oval(q, m, m, r, r, K.lighter(who.top, 0.62), '#7a4a9e', 2.6); K.inside(q, () => q.arc(m, m, r - 1, 0, TAU), () => K.at(q, m, m + r * 0.12, { s: r / 27 }, () => head(q, who, { style: FIRST.style, hair: COLORS[FIRST.hair] }, { body: () => torso(q, who) }))); }).draw(d, x - r - 4, y - r - 4);
  return (c, t) => {
    const F = g.folk, v = F.view(), open = g.n < total, glad = v.ok === 1, sad = v.ok !== null && v.ok < 1, who = v.who, made = v.show ? v.show.look : g.look; back.draw(c);
    if (glad) for (let i = 0; i < 5; i++) { const x = 31 + i * 42; K.oval(c, x, 103, 15, 15, `rgba(255,240,150,${0.3 + 0.25 * Math.sin(t * 5 + i * 2)})`, null); }
    // the customer in front of the mirror, the table, the hands on it
    const hop = glad && !v.walk ? Math.abs(Math.sin(v.k * 7)) * 7 : 0, x = HX + v.dx + (sad ? K.shake(v.k / 0.5, 5) : 0), breath = Math.sin(t * 1.9) * 1.2;
    const id = JSON.stringify(who), hs = shades(COLORS[made.hair]);
    // the hair swings in small steps, so that the head is painted a few times in a second and only copied in the other frames
    const sw = Math.round(Math.sin(t * 1.7) * 3) * 0.3, blink = !v.show && t % 3.7 < 0.13, mood = glad ? 'glad' : sad ? (v.ok < 0 ? 'sad' : 'think') : 'happy', drop = mood === 'think' ? Math.round((t * 0.5 % 1) * 8) / 8 : 0, key = `${id}|${made.style}|${made.hair}|${sw}`;
    if (made.style !== 'braids') behind(c, key, x - 120, HY - 96 + breath - hop, (d) => K.at(d, 120, 96, { s: S }, () => hairBack(d, made.style, hs, sw))); chest(c, id, x - 100, HY + 20 + breath * 0.5 - hop, (d) => K.at(d, 100, -20, { s: S }, () => torso(d, who))); K.at(c, x, HY + breath - hop, { r: sad ? 0.05 : Math.sin(t * 1.3) * 0.018 }, () => crown(c, `${key}|${made.lips}|${made.eyes}|${mood}|${blink}|${drop}`, -120, -96, (d) => K.at(d, 120, 96, { s: S }, () => head(d, who, look(made), { back: made.style === 'braids', sw, blink, drop, mood }))));
    front.draw(c, 0, onDot(c, 386)); const nail = made.nails ? shades(COLORS[made.nails]) : null; palms(c, `${id}|${made.nails}`, onDot(c, HX + v.dx - 100), onDot(c, 336) - (glad ? Math.abs(Math.sin(v.k * 14)) * 3 : 0), (d) => { for (const k of [-1, 1]) K.at(d, 100 + k * 42, 88, { s: 1.06, r: k * -0.06 }, () => { K.limb(d, [[k * 6, -24], [0, -10]], 19, who.skin); K.limb(d, [[k * 24, -66], [k * 5, -23]], 27, who.top); if (who.kind === 'stripes') for (const q of [0.24, 0.5, 0.76]) { const px = k * (24 - 19 * q), py = -66 + 43 * q; K.line(d, [[px - 11, py - k * 5], [px + 11, py + k * 5]], '#fff6e4', 5); } if (who.kind === 'dots') for (const [q, e] of [[0.1, 5], [0.3, -6], [0.5, 4], [0.72, -4], [0.9, 6]]) K.oval(d, k * (24 - 19 * q) + e, -66 + 43 * q, 4.6, 4.6, '#fffbe8', null); K.line(d, [[k * 5 - 12, -21 - k * 3], [k * 5 + 12, -21 + k * 3]], K.darker(who.top, 0.3), 3); hand(d, k, who.skin, nail); }); });
    right(c, `${g.tab}|${JSON.stringify(g.look)}|${g.n}`); const rest = F.line(), yy = g.tab === 'style' ? 436 : 446; if (rest.length) K.box(c, 238, yy - 24, rest.length * 47 + 1, 48, 24, '#fffaff', '#a886c4', 2.2); rest.forEach((l, i) => mini(c, l, 262 + i * 47, yy, 19)); K.stampPerson(c, OWNER, 510, 479, 92, { mood: glad ? 'glad' : 'happy', arm: glad ? 'up' : 'hips', hop: glad ? Math.abs(Math.sin(t * 8)) * 0.14 : 0, lean: Math.sin(t * 1.1) * 0.012 });
    orderCard(c, open ? `Customer ${g.n + 1}:` : 'All done!', open ? g.orderText() : 'Thank you! The salon is closed for today.', TONE, (d, px, y, r) => (open ? mini(d, F.now, px, y, r) : K.stampPortrait(d, OWNER, px, y, r, { t, mood: 'glad', back: '#eadcff', edge: '#7a4a9e' })));
    buttons(c, 'DONE', 'purple', F.down, !open); if (g.msgT > 0) reply(c, g.msg, g.msgOk, 115, 456, g.msgT, v.show ? null : (d, px, y, r) => mini(d, F.last.who, px, y, r)); F.fx.draw(c);
  };
}
/** The place of each part on the board, for the sparkle when it is changed. */
export const part = (id) => ({ style: [115, 150], hair: [115, 150], lips: [115, 238], eyes: [115, 206], nails: [115, 452] })[id] || [115, 200];
