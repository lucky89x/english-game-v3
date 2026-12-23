// (22/12, turn 143) The pictures of the deeper Beauty Salon (ui/deep/salon.js): the mirror with the customer, her hair in every length, wet, spotted or
// styled, the six tools at work, the photo wall. The faces, bodies and hands are those of ui/art/salon_room.js, taken over because that file keeps
// them to itself; the hair is new. Head units: a head of radius 20, the middle of the face at (0, 0).
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import * as R from './salon_art3.js';
import { LADIES } from '../art/salon_room.js';
import { shades, slot, pic, onDot, choice } from '../art/shops.js';
import { richText, hearAt, levelEnd, levelMask } from '../levels.js';
import * as S from '../../core/deep/salon.js';
import { SKINS, facePaint, faceOver, propOn, dressed, costume, theatreRoom, theatreTable, signLate, wordLate, mirrorScene, mirrorOver, actorsWall, nightCard, doorCard, newsCard, pageSheet, stagePlay } from './salon_art2.js';
export { LADIES };

const { INK, TAU } = K, HX = 149, HY = 226, ZOOM = 2.35, TOP = 434;
/** The places to press. */
export const AT = {
  tool: (i, n) => { const w = (544 - (n - 1) * 5) / n; return { x: 8 + i * (w + 5), y: TOP, w, h: 66 }; }, mirror: { x: 340, y: 506, w: 212, h: 50 }, close: { x: 508, y: 252, w: 44, h: 44 },
  item: (i, n) => (n <= 2 ? { x: 304 + i * 124, y: 298, w: 118, h: 126 } : n > 4 ? { x: 304 + (i % 2) * 124, y: 293 + Math.floor(i / 2) * 45, w: 118, h: 44 } : { x: 304 + (i % 2) * 124, y: 298 + Math.floor(i / 2) * 65, w: 118, h: 61 }), pot: (i) => ({ x: 303 + i * 49.4, y: 298, w: 46, h: 66 }), paint: { x: 432, y: 370, w: 118, h: 54 },
};
export const HUE = { brown: '#8a5a30', chestnut: '#a4552c', black: '#2a2a30', blonde: '#eebc50', orange: '#ff8a1a', purple: '#9a5ae0', pink: '#ff8fc0', green: '#3fae4a', 'light blue': '#86c8f2', 'dark blue': '#2b4596', grey: '#a7acb8', red: '#e8443a', yellow: '#f6c62e', blue: '#2f6fd0', white: '#f4f4f4', 'dark red': '#962c2e', 'light yellow': '#fbe88e', 'dark yellow': '#a88c1c' };
const LIPS = { red: '#e0303c', pink: '#f774ac' }, NAIL = { red: '#e8343c', blue: '#2f6fe0' };
const hueOf = (h) => ({ s: shades(HUE[h.patch ? h.old : h.col] || h.col), spot: h.patch ? shades(HUE[h.col] || h.col) : null });

// ---------------------------------------------------------------- the hair
const END = { 1: 17, 2: 29, 3: 47 };
const wave = (c, k, x, y0, y1, n, d) => { const s = (y1 - y0) / n; for (let i = 0; i < n; i++) c.quadraticCurveTo(k * (x + (i % 2 ? -d : d)), y0 + (i + 0.5) * s, k * x, y0 + (i + 1) * s); };
const curlAt = (c, x, y, r, s) => { K.arc(c, x, y, r, 2.5, 6.6, s.l, 1.9); K.arc(c, x, y + 0.6, r * 0.45, 0.6, 4.4, s.d, 1.6); };
const ROWS = [[21, -8, 5.4], [23.4, 1, 6], [23, 11, 6.2], [24, 21, 6], [23.6, 31, 6], [21.4, 40.6, 5.4]], ROWN = { 1: 3, 2: 4, 3: 6 };
/** Behind the head and the shoulders. */
function hairBack(c, h, s, sw) {
  if (R.hairBack(c, h, s, sw)) return;
  const L = h.len, yb = END[L], st = h.style;
  if (st === 'ponytail') { const k = L === 3 ? 1 : 0.68; K.at(c, 12, -16, { s: k }, () => { K.shape(c, () => { c.moveTo(-2, -5); c.bezierCurveTo(18, -16, 30 + sw, 4, 27 + sw, 26); c.quadraticCurveTo(27 + sw, 44, 16 + sw * 2, 56); c.quadraticCurveTo(17 + sw, 40, 12 + sw, 28); c.quadraticCurveTo(10, 12, -2, 6); }, s.m); K.bend(c, [9, -3], [21 + sw, 8], [21 + sw, 32], s.l, 2.4); K.bend(c, [6, 4], [15 + sw, 16], [17 + sw, 44], s.d, 1.8); }); return; }
  if (st === 'braids') { K.shape(c, () => { c.moveTo(-19, -8); c.quadraticCurveTo(-24, 6, -18, 13); c.lineTo(18, 13); c.quadraticCurveTo(24, 6, 19, -8); }, s.d); return; }
  if (st === 'curly') { const n = ROWN[L]; K.puffs(c, [[-14, -19, 8], [14, -19, 8], [0, -23, 8.6], ...ROWS.slice(0, n).flatMap(([x, y, r]) => [[-x - 2, y + 1, r + 1], [x + 2, y + 1, r + 1]]), ...(L > 1 ? [[-10, yb - 14, 13], [10, yb - 14, 13]] : [[-10, 8, 11], [10, 8, 11]])], s.d); return; }
  if (L === 1) { K.shape(c, () => { c.moveTo(-19, -10); c.bezierCurveTo(-28, 0, -26, 16, -17, 18); c.quadraticCurveTo(0, 13, 17, 18); c.bezierCurveTo(26, 16, 28, 0, 19, -10); }, s.d); return; }
  if (st === 'wavy') K.shape(c, () => { c.moveTo(-20, -8); c.quadraticCurveTo(-30, 8, -22, yb - 8); c.lineTo(22, yb - 8); c.quadraticCurveTo(30, 8, 20, -8); }, s.d); else { const x = h.wet ? 20 : 24; K.shape(c, () => { c.moveTo(-20, -8); c.lineTo(-x, yb - 6); c.lineTo(x, yb - 6); c.lineTo(20, -8); }, s.d); }
}
/** The locks in front of the shoulders. */
function locks(c, h, s, sw) {
  const L = h.len, yb = END[L], st = h.style, e = yb - 2, m = (y) => (y <= 6 ? y : 6 + (y - 6) * (yb - 6) / 41);
  if (R.locks(c, h, s, sw)) { if (h.limp && st !== 'ponytail' && st !== 'braids' && L > 1) for (const k of [-1, 1]) { K.arc(c, k * 21, e + 1, 3.4, 0.2, 5.2, '#54301a', 4.6); K.arc(c, k * 21, e + 1, 3.4, 0.2, 5.2, s.m, 3.2); } return; }
  for (const k of [-1, 1]) {
    if (st === 'curly') { const list = ROWS.slice(0, ROWN[L]); K.puffs(c, list.map(([x, y, r]) => [k * x, y, r]), s.m); for (const [x, y, r] of list) curlAt(c, k * (x + 0.4), y, r * 0.56, s); continue; }
    if (st === 'wavy') { const n = L === 3 ? 4 : L === 2 ? 3 : 2, d = L === 1 ? 5 : 6.2; K.shape(c, () => { c.moveTo(k * 9, -17); c.bezierCurveTo(k * 24, -15, k * 22, -4, k * 25, 1); wave(c, k, 25, 1, e, n, d); c.quadraticCurveTo(k * 18, yb + 2.4, k * 14.6, e - 1); wave(c, k, 14.6, e - 1, 4, n, 4.2); c.quadraticCurveTo(k * 16, -6, k * 9, -17); }, s.m); for (const [q, col, w] of [[21.6, s.l, 2.3], [17.6, s.d, 1.7]]) { c.beginPath(); c.moveTo(k * q, 0); wave(c, k, q, 0, e - 3, n, 4.2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } continue; }
    if (st === 'braids') { const n = L === 3 ? 6 : 3; for (let i = n - 1; i >= 0; i--) { const x = k * (20.5 + i * 0.7) + sw * i * 0.16, y = 9 + i * 6; for (const q of [-1, 1]) K.oval(c, x + q * 2.7, y, 4.7 - i * 0.18, 3.1, q * k > 0 ? s.m : K.mix(s.m, s.d, 0.35), INK, 1.8, q * 0.62); K.line(c, [[x - 4, y - 1.4], [x - 2.4, y - 0.4]], s.l, 1.3); } const x = k * (20.5 + n * 0.7) + sw * n * 0.16, y = 7 + n * 6; K.shape(c, () => { c.moveTo(x - 3, y); c.quadraticCurveTo(x - 5, y + 7, x - 1, y + 10); c.quadraticCurveTo(x + 5, y + 7, x + 3, y); }, s.m, INK, 1.8); for (const q of [-1, 1]) K.shape(c, () => { c.moveTo(x, y); c.quadraticCurveTo(x + q * 4, y - 4.4, x + q * 7, y - 2.6); c.lineTo(x + q * 7, y + 3); c.quadraticCurveTo(x + q * 4, y + 4.4, x, y); }, '#ff7aa6', INK, 1.7); K.oval(c, x, y, 1.9, 1.9, '#ffd2e0', INK, 1.3); continue; }
    if (st === 'ponytail' || L === 1) continue;
    // straight hair; wet hair is thinner and ends in points
    if (h.wet) { K.shape(c, () => { c.moveTo(k * 10, -17); c.bezierCurveTo(k * 21, -14, k * 21.4, 2, k * 21.6, m(16)); c.lineTo(k * 21.4, e + 3); c.lineTo(k * 19.4, e - 6); c.lineTo(k * 17.6, e + 1); c.lineTo(k * 16, e - 8); c.lineTo(k * 14.4, e - 3); c.quadraticCurveTo(k * 16.4, m(20), k * 15.4, 6); c.quadraticCurveTo(k * 16, -6, k * 10, -17); }, s.m); K.bend(c, [k * 18, -6], [k * 19.6, m(14)], [k * 19.4, e - 9], s.l, 1.8); K.bend(c, [k * 16.6, 8], [k * 17.4, m(24)], [k * 17.2, e - 6], s.d, 1.4); }
    else { K.shape(c, () => { c.moveTo(k * 10, -17); c.bezierCurveTo(k * 23, -14, k * 24, 2, k * 25, m(16)); c.lineTo(k * (26 + sw * 0.4), e); c.quadraticCurveTo(k * 19, e + 3, k * (13 + sw * 0.4), e); c.quadraticCurveTo(k * 17, m(20), k * 15.4, 6); c.quadraticCurveTo(k * 16, -6, k * 10, -17); }, s.m); K.bend(c, [k * 19, -4], [k * 21.6, m(14)], [k * 21.4, e - 7], s.l, 2.2); K.bend(c, [k * 17.4, m(14)], [k * 18, m(26)], [k * 17, e - 3], s.d, 1.6); }
    if (h.limp) { K.arc(c, k * 21, e + 1, 3.4, 0.2, 5.2, s.m, 3.4); K.arc(c, k * 21, e + 1, 3.4, 0.2, 5.2, INK, 1); }
  }
}
function hairFront(c, h, s) {
  if (R.hairFront(c, h, s)) return;
  const st = h.style, cap = (fn) => () => { c.moveTo(-19.8, 2); c.bezierCurveTo(-22, -28, 22, -28, 19.8, 2); fn(); };
  if (st === 'curly') { K.puffs(c, [[-17, -12, 5.6], [-10, -16.4, 6.4], [-1.4, -18.4, 7], [8, -17, 6.6], [16, -12, 5.8]], s.m, INK, 2.2); for (const [x, y, r] of [[-17, -12, 3], [-10, -16.6, 3.5], [-1.2, -18.6, 3.9], [8.2, -17, 3.6], [16.2, -12, 3]]) curlAt(c, x, y, r, s); return; }
  if (st === 'ponytail') { K.shape(c, cap(() => { c.quadraticCurveTo(16.4, -6, 11, -11); c.quadraticCurveTo(0, -16.4, -11, -11); c.quadraticCurveTo(-16.4, -6, -19.8, 2); }), s.m); for (const [x, y, q] of [[-12, -12, -1], [-4, -14.6, 3], [5, -14.4, 8]]) K.bend(c, [x, y], [q, -19], [13, -18.6], s.d, 1.5); K.bend(c, [-14, -13], [-7, -20], [3, -20.6], s.l, 2.4); K.oval(c, 15, -16.6, 4.6, 6.2, '#ff7aa6', INK, 1.9, 0.66); K.line(c, [[13.4, -19.6], [16.6, -14]], '#ffc4d8', 1.7); return; }
  if (h.len === 1 && st !== 'wavy') { K.shape(c, () => { c.moveTo(-20, 6); c.bezierCurveTo(-26, -29, 24, -31, 21, 6); c.quadraticCurveTo(19, 9, 17, 6); c.quadraticCurveTo(17.6, -6, 9, -11); c.quadraticCurveTo(0, -3.4, -13, -5); c.quadraticCurveTo(-16.6, -2, -16.4, 6); c.quadraticCurveTo(-18, 9, -20, 6); }, s.m); K.bend(c, [-15, -13], [-6, -21], [6, -20], s.l, 2.6); K.bend(c, [9, -12], [2, -8], [-9, -8.4], s.d, 1.6); K.bend(c, [10, -14], [16, -9], [18, 1], s.d, 1.6); return; }
  K.shape(c, cap(() => { c.quadraticCurveTo(17.4, -7, 1, -17); c.quadraticCurveTo(-17.4, -7, -19.8, 2); }), s.m); K.line(c, [[1, -17], [1, -20]], s.d, 1.8); for (const k of [-1, 1]) K.bend(c, [k * 5, -18.4], [k * 14, -16], [k * 17.4, -6], s.l, h.wet ? 1.6 : 2.2);
}
/** Spots of the new colour, gum or leaves. */
function extras(c, h, spot) {
  const yb = END[h.len], loose = h.style !== 'ponytail' && h.style !== 'braids';
  if (spot) for (const [x, y, r] of [[-11, -16.4, 3.4], [-1, -20, 2.6], [8, -16.6, 3.6], [16.6, -8, 2.6], ...(loose && h.len > 1 ? [[-21, 4, 2.8], [20.6, 10, 3.2], [-19.4, 19, 3.2], [21, 24, 2.6], [-21, 35, 3], [19.4, 39, 2.8]] : [[-18.6, -5, 2.4]])]) if (y < yb - 3) { K.oval(c, x, y, r, r * 0.86, spot.m, spot.d, 1); K.oval(c, x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.24, spot.l, null); }
  const blob = (x, y, r) => { K.shape(c, () => { c.moveTo(x - r, y); c.bezierCurveTo(x - r * 1.2, y - r * 1.2, x + r * 0.9, y - r * 1.4, x + r, y - r * 0.1); c.bezierCurveTo(x + r * 1.3, y + r * 0.9, x + r * 0.2, y + r * 0.7, x + r * 0.2, y + r * 1.7); c.quadraticCurveTo(x - r * 0.3, y + r, x - r, y); }, '#ff86c2', '#a83a78', 1.3); K.oval(c, x - r * 0.3, y - r * 0.4, r * 0.3, r * 0.2, '#ffd8ec', null); };
  if (h.mess === 'gum') { blob(19.6, yb - 7, 5); blob(-20, yb - 5, 3); } if (h.mess === 'mush') for (const [x, y, r] of [[-12, -16, 4], [4, -20, 4.4], [16, -9, 3.6], [-20, 6, 4.4], [21, 14, 5], [-20, 24, 4.6], [19, 34, 5], [-19, 38, 3.6]]) if (y < yb) blob(x, y, r); if (h.mess === 'bits') for (const [x, y] of [[-9, -17], [8, -18], [-20, 8], [20, 12]]) blob(x, y, 2.6);
  if (h.mess === 'leaves') for (const [x, y, r, col] of [[-12, -17, -0.5, '#7ab648'], [10, -19, 0.6, '#d8863a'], [20, 16, 1.2, '#7ab648'], [-20, 28, -1.2, '#e0a83a']]) K.at(c, x, y, { r }, () => { K.shape(c, () => { c.moveTo(-6, 0); c.quadraticCurveTo(0, -5, 6.4, 0); c.quadraticCurveTo(0, 5, -6, 0); }, col, INK, 1.4); K.line(c, [[-5, 0], [4, 0]], K.darker(col, 0.3), 1); });
}

// ---------------------------------------------------------------- the face (as in ui/art/salon_room.js)
function paintLips(c, L, w, y, u) {
  const rim = K.mix(L.d, INK, 0.45), k = w / 5.4, top = y - u;
  K.shape(c, () => { c.moveTo(-w, top); c.quadraticCurveTo(-3.2 * k, y - 3.2, -1.5, y - 3.3); c.quadraticCurveTo(-0.6, y - 3.2, 0, y - 2.3); c.quadraticCurveTo(0.6, y - 3.2, 1.5, y - 3.3); c.quadraticCurveTo(3.2 * k, y - 3.2, w, top); c.bezierCurveTo(w * 0.62, y + 4.9, -w * 0.62, y + 4.9, -w, top); }, L.m, rim, 1.3);
  K.bend(c, [-w + 0.5, top + 0.1], [0, y + u * 1.6], [w - 0.5, top + 0.1], K.mix(L.d, INK, 0.55), 1.2); K.oval(c, -1.3, y + 2.3, 1.5, 0.6, 'rgba(255,255,255,.75)', null); for (const q of [-1, 1]) K.line(c, [[q * w, top], [q * (w + 1.1), top - u * 0.7]], INK, 1.4);
}
/** One open eye, k the side (the canvas is turned over for the left one): round and shiny, the light falls into both eyes from the same side, thin lashes. */
function openEye(c, k, who, w) {
  const egg = (x, y, a, b, col) => K.oval(c, x, y, a, b, col, null); egg(0.2, 0.9, 4.5 * w, 5 * w, '#fffaf4'); egg(-0.1, 1, 3.7 * w, 4.7 * w, '#2a1610'); egg(-0.1, 2.5, 2.9 * w, 3 * w, '#7c4a28'); egg(-0.1, 3.5, 2 * w, 1.7 * w, '#b87842'); egg(-0.1, 1.2, 1.7 * w, 2.1 * w, '#1a0c08'); egg(-1.3 * k - 0.1, -0.9, 1.45, 1.6, '#ffffff'); egg(1.2 * k, 3, 0.75, 0.8, 'rgba(255,255,255,.85)');
  K.bend(c, [-4.1 * w, -1.4], [0.2, -7.4 * w], [4.9 * w, -0.8], INK, 1.5); K.line(c, [[4.5 * w, -1.4], [6.5 * w, -2.6]], INK, 1.2); K.line(c, [[3.5 * w, -3.1], [5.2 * w, -4.9]], INK, 1.1);
}
/** The head with its hair. mood: happy, glad, think, sad, oh (mouth and eyes wide), shut (eyes closed). body() is painted between the back of the hair and the face. */
export function head(c, who, h, { sw = 0, blink = false, mood = 'happy', body = null } = {}) {
  const { s: dry, spot } = hueOf(h), s = h.wet ? { m: K.mix(dry.m, '#20203a', 0.24), d: K.mix(dry.d, '#20203a', 0.24), l: K.mix(dry.l, '#ffffff', 0.3) } : dry, skin = SKINS[h.paint] || who.skin, dim = K.darker(skin, 0.16), deep = K.darker(skin, 0.42), sad = mood === 'sad' || mood === 'think', dark = skin === K.SKIN[3] || skin === K.SKIN[4], made = h.lips || (h.paint === 'queen' ? 'red' : null), covered = h.style !== 'ponytail' && h.style !== 'braids' && (h.len > 1 || h.style !== 'plain');
  hairBack(c, h, s, sw); if (body) body(); if (h.style === 'braids') locks(c, h, s, sw);
  if (!R.skull(c, skin, !covered)) {
    if (!covered) for (const k of [-1, 1]) { K.oval(c, k * 18.4, 2.6, 3.8, 5, skin, INK, 2.2); K.arc(c, k * 18.8, 3, 1.7, k > 0 ? -1.6 : 1.5, k > 0 ? 1.5 : 4.7, dim, 1.3); }
    K.shape(c, () => { c.moveTo(-18, -3); c.bezierCurveTo(-18.4, -24, 18.4, -24, 18, -3); c.bezierCurveTo(18, 9, 10, 18.6, 0, 18.6); c.bezierCurveTo(-10, 18.6, -18, 9, -18, -3); }, dim); K.oval(c, -0.9, -1.4, 16, 17.4, skin, null);
  }
  for (const k of [-1, 1]) K.oval(c, k * 11.2, 7.2, 3.7, 2.5, dark ? 'rgba(224,84,60,.26)' : 'rgba(244,110,106,.36)', null);
  if (who.freckles) for (const k of [-1, 1]) for (const [a, b] of [[7.6, 6.6], [9.4, 5.8], [11.4, 6.2], [8.8, 8], [10.8, 7.9]]) K.oval(c, k * a, b, 0.5, 0.5, '#c98a5e', null); if (who.mole) K.oval(c, 8.4, 9.6, 0.8, 0.8, '#6a3a24', null);
  if (h.paint) facePaint(c, h.paint, who);
  const shut = blink || mood === 'glad' || mood === 'shut';
  for (const k of [-1, 1]) K.at(c, k * 7.6, 1.4, { flip: k < 0 }, () => {
    if (shut) { if (mood === 'glad') K.arc(c, 0, 1.6, 3.8, Math.PI * 1.06, Math.PI * 1.94, INK, 2.3); else K.bend(c, [-3.8, 0.4], [0, 2.4], [4, 0.2], INK, 2.2); for (const [x, y, u, v] of [[3.4, 0, 6.2, -1], [2.6, 1.4, 5, 2]]) K.line(c, [[x, y], [u, v]], INK, 1.4); }
    else openEye(c, k, who, mood === 'oh' ? 1.12 : 1);
    const brow = K.mix(dry.d, INK, 0.35); if (sad) K.line(c, [[-3.2, -10.2], [4, -7.6]], brow, 2); else { const u = mood === 'glad' || mood === 'oh' ? -1.6 : 0; K.bend(c, [-3.2, -8.6 + u], [1.4, -12.6 + u], [6, -8.2 + u], brow, 1.5); }
  });
  K.arc(c, 0, 5.8, 1.6, 0.4, 2.7, deep, 1.5); const line = dark ? '#5c2018' : '#a04838';
  if (mood === 'oh') K.oval(c, 0, 12.4, 3.6, 4.4, '#8a2a24', made ? LIPS[made] : INK, made ? 2.6 : 1.5); else if (made) paintLips(c, shades(LIPS[made]), mood === 'glad' ? 6.8 : sad ? 4.5 : 5.4, sad ? 12 : mood === 'glad' ? 10.6 : 11, sad ? -1 : mood === 'glad' ? 1.5 : 1);
  else if (mood === 'glad') { const m = () => { c.moveTo(-6.4, 9.2); c.quadraticCurveTo(0, 11, 6.4, 9.2); c.quadraticCurveTo(5, 16.2, 0, 16.2); c.quadraticCurveTo(-5, 16.2, -6.4, 9.2); }; K.shape(c, m, '#8a2a24', INK, 1.5); K.inside(c, m, () => { K.box(c, -6, 8.6, 12, 3.4, 1, '#ffffff', null); K.oval(c, 0, 16.4, 3.4, 2.4, '#f0827a', null); }); }
  else if (sad) K.arc(c, 0, 14.6, 4.2, Math.PI + 0.55, -0.55, line, 2.1); else K.arc(c, 0, 6.6, 6.6, 0.55, Math.PI - 0.55, line, 2.1);
  if (h.paint) faceOver(c, h.paint, mood);
  const under = R.ready() && h.style !== 'braids' && h.style !== 'curly'; if (under) locks(c, h, s, sw); hairFront(c, h, s); if (h.style !== 'braids' && !under) locks(c, h, s, sw); extras(c, h, spot); if (h.paint || h.prop) propOn(c, h, s);
  if (who.gold && !covered) for (const k of [-1, 1]) K.oval(c, k * 19.4, 10.4, 2.4, 2.4, K.C.yellow, INK, 1.4);
}
export function torso(c, who) {
  if (R.torso(c, who)) return;
  if (who.dress) { costume(c, who); return; }
  const col = who.top, d = K.darker(col, 0.2), body = () => { c.moveTo(-7.4, 21); c.bezierCurveTo(-13, 25, -22, 24, -22.6, 34); c.quadraticCurveTo(-19, 56, -21, 84); c.lineTo(21, 84); c.quadraticCurveTo(19, 56, 22.6, 34); c.bezierCurveTo(22, 24, 13, 25, 7.4, 21); c.quadraticCurveTo(0, 30, -7.4, 21); };
  for (const k of [-1, 1]) K.limb(c, [[k * 18.4, 33], [k * 26.4, 58], [k * 19, 81]], 11, col);
  K.shape(c, body, col); K.inside(c, body, () => { if (who.kind === 'stripes') for (let i = 0; i < 7; i++) { c.fillStyle = '#fff6e4'; c.fillRect(-30, 30 + i * 9, 60, 4); } if (who.kind === 'dots') for (let i = 0; i < 22; i++) K.oval(c, -24 + (i * 11.3) % 50, 28 + Math.floor(i / 4.5) * 9 + (i % 2) * 3, 1.9, 1.9, '#fffbe8', null); K.shape(c, () => { c.moveTo(13, 20); c.quadraticCurveTo(16, 50, 12, 84); c.lineTo(34, 84); c.lineTo(34, 20); }, d + '66', null); }); K.shape(c, body, null);
  K.shape(c, () => { c.moveTo(-6.4, 12); c.lineTo(-7, 21.4); c.quadraticCurveTo(0, 30, 7, 21.4); c.lineTo(6.4, 12); }, K.darker(who.skin, 0.14)); if (who.kind === 'collar') for (const k of [-1, 1]) K.shape(c, () => { c.moveTo(k * 7, 19.6); c.lineTo(k * 14, 24); c.lineTo(k * 8, 32); c.lineTo(0, 26.4); c.quadraticCurveTo(k * 5, 24.4, k * 7, 19.6); }, '#fffdf4', INK, 2);
  if (who.pearls) for (let i = -3; i <= 3; i++) K.oval(c, i * 2.7, 26.6 - i * i * 0.62, 1.7, 1.7, '#fffdf4', INK, 1.1);
}
function finger(c, skin, low, nail, l, w) { K.limb(c, [[0, 0], [0, l]], w, skin); K.line(c, [[w * 0.3, 4], [w * 0.3, l - 3]], low, 1.8); const n = () => { c.moveTo(-3.7, l - 5.6); c.quadraticCurveTo(0, l - 9, 3.7, l - 5.6); c.lineTo(3.7, l + 1.6); c.quadraticCurveTo(3.4, l + 6.6, 0, l + 6.6); c.quadraticCurveTo(-3.4, l + 6.6, -3.7, l + 1.6); }; K.shape(c, n, nail || K.lighter(skin, 0.5), nail ? INK : K.darker(skin, 0.4), nail ? 1.8 : 1.2); if (nail) K.line(c, [[-1.4, l - 3], [-1.4, l + 2]], 'rgba(255,255,255,.8)', 1.6); }
/** A hand on the table, seen from above. */
function hand(c, k, who, nail) {
  if (R.hand(c, k, who, nail)) return;
  const skin = who.skin, low = K.darker(skin, 0.13), F = [[-14.6, 24, -0.13], [-5, 30, -0.03], [5, 29, 0.05], [14, 22, 0.15]]; K.limb(c, [[k * 14, -46], [k * 2, -15]], 25, who.top); K.line(c, [[k * 3 - 12, -15 - k * 4], [k * 3 + 12, -15 + k * 4]], K.darker(who.top, 0.3), 3);
  K.at(c, 0, 0, { flip: k > 0 }, () => {
    K.oval(c, 1, 22, 26, 18, 'rgba(80,30,60,.16)', null); K.at(c, 15, -1, { r: -0.62 }, () => finger(c, skin, low, nail, 20, 10.6)); for (const [x, l, r] of F) K.at(c, x, 13, { r: -r }, () => finger(c, skin, low, nail, l, 9.8));
    K.shape(c, () => { c.moveTo(-11, -13); c.lineTo(11, -13); c.quadraticCurveTo(13, -6, 18, 2); c.quadraticCurveTo(21, 12, 17.6, 18); c.quadraticCurveTo(0, 13.6, -18.6, 19); c.quadraticCurveTo(-22, 8, -17, -2); c.quadraticCurveTo(-12, -8, -11, -13); }, skin); K.shape(c, () => { c.moveTo(-15, 12); c.lineTo(15, 11); c.lineTo(17, 21); c.lineTo(-18, 22); }, skin, null); for (const x of [-9.4, 0.2, 9.6]) K.line(c, [[x, 15], [x, 20]], INK, 1.8);
  });
}
/** A framed picture of somebody: x, y the middle of the face; z the zoom. */
export const bust = (c, who, h, x, y, z, mood = 'happy') => K.at(c, x, y, { s: z }, () => head(c, who, h, { mood, body: () => torso(c, who) }));
export const keyOf = (h) => [h.len, h.wet, h.col, h.patch, h.patch && h.old, h.style, h.lips, h.limp, h.mess, h.paint, h.prop].join();
const face = (c, i, h, x, y, r, mood) => pic(`salon|${i}|${keyOf(h)}|${r}|${mood}`, r * 2 + 8, r * 2 + 8, (q) => { const m = r + 4, who = LADIES[i]; K.oval(q, m, m, r, r, K.lighter(who.top, 0.62), '#7a4a9e', 2.6); K.inside(q, () => q.arc(m, m, r - 1, 0, TAU), () => bust(q, who, h, m, m + r * 0.1, r / 29, mood)); }).draw(c, x - r - 4, y - r - 4);

// ---------------------------------------------------------------- tools and small signs
const spiral = (c, x, y, r, col, lw) => { c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU * 1.8, q = r * (1 - i / 32); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); };
const HAIRY = '#b0693a';
/** A picture about 40 units big. id: a tool or a step. */
export function sign(c, id, x, y, s = 1, o = {}) {
  const [k, v] = id.split(':'); K.at(c, x, y, { s, r: o.r || 0 }, () => {
    if (R.sign(c, k, v, o, HUE)) return;
    if (k === 'wash') { K.limb(c, [[14, -17], [2, -17], [-3, -10]], 5, '#b8c4d4'); K.shape(c, () => { c.moveTo(-15, -3); c.quadraticCurveTo(-13, -13, -3, -13); c.quadraticCurveTo(7, -13, 9, -3); }, '#dbe4ef'); for (const [a, b] of [[-11, 4], [-3, 6], [5, 4], [-7, 13], [1, 14]]) K.shape(c, () => { c.moveTo(a, b - 4); c.quadraticCurveTo(a + 4.4, b + 3, a, b + 4); c.quadraticCurveTo(a - 4.4, b + 3, a, b - 4); }, '#6cc0ee', '#2f7fb0', 1.4); }
    else if (k === 'cut') { const w = o.open === undefined ? 0.42 : o.open; for (const q of [-1, 1]) K.at(c, 0, 2, { r: q * w }, () => { K.shape(c, () => { c.moveTo(-3, 2); c.lineTo(-1.4 * q, -20); c.lineTo(3, 2); }, q > 0 ? '#d6dde8' : '#eef2f8', INK, 2); K.oval(c, q * -2.6, 12, 5.6, 6.6, null, INK, 6.6); K.oval(c, q * -2.6, 12, 5.6, 6.6, null, '#f0608c', 3.4); }); K.oval(c, 0, 2, 2.4, 2.4, '#8a93a8', INK, 1.4); }
    else if (k === 'dry') { K.limb(c, [[5, 3], [8, 17]], 7.6, '#4a4458'); K.shape(c, () => { c.moveTo(-10, -9); c.lineTo(3, -12); c.quadraticCurveTo(16, -12, 16, -2); c.quadraticCurveTo(16, 7, 4, 7); c.lineTo(-10, 4); }, '#f0719c'); K.box(c, -14, -9.4, 6, 14, 2, '#4a4458'); K.oval(c, 7, -2.6, 4.4, 4.4, '#ffd0e0', INK, 1.8); for (const [a, b] of [[-7, 4], [-2, 8], [3, 4]]) K.line(c, [[-17, a], [-17 - b * 0.6, a]], '#5aa8d8', 2.4); }
    else if (k === 'style' && !v) { K.limb(c, [[-12, 16], [2, 0]], 6, '#8a5cc0'); K.at(c, 6, -5, { r: 0.72 }, () => { K.oval(c, 0, 0, 8.4, 13, '#8a5cc0'); K.oval(c, 0, 0, 5, 9.4, '#f2d9b8', null); for (let i = 0; i < 8; i++) K.oval(c, i % 2 ? 2 : -2, -6.4 + i * 1.8, 0.9, 0.9, INK, null); }); }
    else if (k === 'face') { K.box(c, -13, 0, 11, 17, 2.4, '#4a4458'); K.box(c, -12, -6, 9, 7, 1, '#f7d25a', INK, 1.8); K.shape(c, () => { c.moveTo(-11, -6); c.lineTo(-11, -13); c.quadraticCurveTo(-6, -19, -4, -15); c.lineTo(-4, -6); }, LIPS.red, INK, 1.8); K.box(c, 2, 2, 13, 15, 4, NAIL.blue); K.box(c, 5, -14, 7, 16, 2.2, '#4a4458', INK, 2); K.line(c, [[5.4, 6], [5.4, 13]], 'rgba(255,255,255,.75)', 2); }
    else if (k === 'col') { const col = v ? HUE[v] : null; K.shape(c, () => { c.moveTo(-16, -1); c.lineTo(16, -1); c.quadraticCurveTo(14, 16, 0, 16); c.quadraticCurveTo(-14, 16, -16, -1); }, '#f6f2ff'); K.oval(c, 0, -1, 16, 5, col || '#ff8fc0'); if (!col) { K.shape(c, () => { c.moveTo(-15, -1); c.quadraticCurveTo(-6, -7, 0, -1); c.quadraticCurveTo(-4, 4, -10, 2.6); }, '#ffcf4a', null); K.oval(c, 7, 0, 5, 2, '#6aa8ff', null); } K.limb(c, [[8, -18], [1, -3]], 4, '#c98a4a', INK, 1.8); }
    else if (k === 'wait') { K.box(c, -12, -18, 24, 5, 2, '#c98a4a'); K.box(c, -12, 13, 24, 5, 2, '#c98a4a'); const g = () => { c.moveTo(-9, -13); c.quadraticCurveTo(-9, -3, -1.6, 0); c.quadraticCurveTo(-9, 3, -9, 13); c.lineTo(9, 13); c.quadraticCurveTo(9, 3, 1.6, 0); c.quadraticCurveTo(9, -3, 9, -13); }; K.shape(c, g, '#e8f6ff'); K.inside(c, g, () => { K.box(c, -9, -8, 18, 9, 0, '#f2b43a', null); K.poly(c, [[-9, 13], [0, 4], [9, 13]], '#f2b43a', null); }); K.shape(c, g, null); }
    else if (k === 'lips') K.at(c, 0, 0, { s: 1.7 }, () => paintLips(c, shades(LIPS[v]), 8.6, 1, 1.6));
    else if (k === 'nails') { K.at(c, -7, -12, { s: 1.1 }, () => finger(c, K.SKIN[1], K.darker(K.SKIN[1], 0.13), NAIL[v], 17, 11)); if (R.bottle(c, NAIL[v], 10, 1, 0.86)) return; K.box(c, 3, -2, 13, 16, 4, NAIL[v]); K.box(c, 6, -16, 7, 15, 2.2, '#4a4458', INK, 2); }
    else if (signLate(c, k, v)) { /* the theatre: faces and props */ }
    else if (v === 'curly') { spiral(c, -5, -3, 9, INK, 6.4); spiral(c, -5, -3, 9, HAIRY, 3.4); spiral(c, 8, 9, 6.4, INK, 5.6); spiral(c, 8, 9, 6.4, HAIRY, 2.8); }
    else if (v === 'wavy') for (const q of [-8, 0, 8]) for (const [col, w] of [[INK, 6.4], [HAIRY, 3.4]]) { c.beginPath(); c.moveTo(q, -16); c.bezierCurveTo(q + 9, -9, q - 9, -3, q, 2); c.bezierCurveTo(q + 7, 7, q - 7, 11, q, 17); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
    else if (v === 'ponytail') { K.shape(c, () => { c.moveTo(-4, -9); c.bezierCurveTo(14, -16, 18, 4, 9, 19); c.quadraticCurveTo(4, 8, -1, 2); }, HAIRY); K.bend(c, [2, -6], [11, -2], [9, 11], K.lighter(HAIRY, 0.4), 2); K.oval(c, -6, -7, 8.4, 7, HAIRY); K.oval(c, -1, -6, 3.6, 5.4, '#ff7aa6', INK, 1.8, 0.4); }
    else if (v === 'braids') for (const q of [-7.6, 7.6]) { for (let i = 0; i < 4; i++) for (const e of [-1, 1]) K.oval(c, q + e * 2.6, -14 + i * 6.4, 4.4, 3, e > 0 ? HAIRY : K.darker(HAIRY, 0.16), INK, 1.6, e * 0.62); K.oval(c, q, 11.4, 5, 3.4, '#ff7aa6', INK, 1.7); K.shape(c, () => { c.moveTo(q - 2.4, 14); c.lineTo(q, 20); c.lineTo(q + 2.4, 14); }, HAIRY, INK, 1.6); }
  });
}
const WORD = { wash: 'wash', dry: 'dry', wait: 'wait', 'cut:1': 'cut a little', 'cut:2': 'cut it short' };
/** A step in words, for Ruby's way. */
export const wordOf = (s) => { const [k, v] = s.split(':'); return WORD[s] || wordLate(k, v) || (k === 'style' ? (v === 'curly' || v === 'wavy' ? `make it ${v}` : v === 'braids' ? 'make two braids' : `make a ${v}`) : k === 'lips' ? `put on ${v} lipstick` : k === 'nails' ? `paint the nails ${v}` : `colour it ${v}`); };

/** The shortest way as one sentence. */
export const wayOf = (plan) => { const l = plan.map(wordOf), s = plan.length === 1 && plan[0] === 'wash' ? 'just wash it' : plan.length === 1 && plan[0] === 'dry' ? 'just dry it' : l.length > 1 ? `${l.slice(0, -1).join(', ')}, then ${l[l.length - 1]}` : l[0]; return s[0].toUpperCase() + s.slice(1) + '.'; };

// ---------------------------------------------------------------- the room
function room(c) {
  if (P.scene(c, 'salon_room')) return;
  const g = c.createLinearGradient(0, 80, 0, 460); g.addColorStop(0, '#eadcff'); g.addColorStop(1, '#ffe0ee'); c.fillStyle = g; c.fillRect(0, 0, 560, 560); for (let y = 0; y < 17; y++) for (let x = 0; x < 15; x++) K.star(c, x * 40 + (y % 2) * 20, 12 + y * 26, 3.4, 'rgba(255,255,255,.75)', null, 1, 4, 0.3);
  for (let y = 0; y < 6; y++) for (let x = 0; x < 15; x++) { c.fillStyle = (x + y) % 2 ? '#fff6fb' : '#e3cff2'; c.fillRect(x * 40, 418 + y * 26, 40, 26); } K.box(c, -4, 408, 568, 11, 0, '#ffffff', '#b090c8', 2);
  // the mirror with its lamps, and a shelf seen in it
  K.box(c, 7, 112, 284, 330, 26, '#c79ae0', INK, 2.8); K.box(c, 11, 116, 276, 322, 23, null, '#e8ccf6', 2.4); K.box(c, 29, 133, 240, 310, 14, '#dcebf8', INK, 2.4);
  c.save(); c.beginPath(); c.rect(31, 135, 236, 300); c.clip(); const m = c.createLinearGradient(30, 133, 260, 432); m.addColorStop(0, '#f2f8ff'); m.addColorStop(1, '#cfdff2'); c.fillStyle = m; c.fillRect(29, 133, 240, 310); for (const [x, w] of [[30, 26], [72, 9], [160, 30]]) K.poly(c, [[x, 440], [x + w, 440], [x + w + 120, 120], [x + 120, 120]], 'rgba(255,255,255,.5)', null);
  for (const [y, list] of [[232, [[36, 11, '#b8d8c8'], [51, 15, '#e8c0d4'], [236, 13, '#c8c0ec'], [252, 11, '#f0d8a8']]], [304, [[38, 14, '#e8d0a8'], [244, 14, '#b8d0ec']]]]) { for (const [x, w, col] of list) { K.box(c, x, y - 24, w, 24, 3, col, '#a898c0', 1.5); K.box(c, x + w / 2 - 3, y - 31, 6, 7, 1, '#d0c4e0', '#a898c0', 1.4); } K.box(c, 29, y, 42, 5, 0, '#c8b0dc', '#a898c0', 1.5); K.box(c, 230, y, 40, 5, 0, '#c8b0dc', '#a898c0', 1.5); }
  c.restore(); K.box(c, 82, 286, 134, 160, 30, '#b04a78', INK, 2.6); K.box(c, 90, 294, 118, 150, 24, '#d06a96', null);
  for (let i = 0; i < 6; i++) lamp(c, 36 + i * 45.2, 122.5); for (let i = 0; i < 5; i++) for (const x of [18, 280]) lamp(c, x, 160 + i * 50);
}
function lamp(c, x, y) { K.oval(c, x, y, 11, 11, 'rgba(255,246,190,.45)', null); K.oval(c, x, y, 5.8, 5.8, '#fffbdc', INK, 1.8); K.oval(c, x - 1.2, y - 1.4, 2.3, 2.3, '#ffffff', null); }
function table(c) { if (R.table(c)) return; K.box(c, -4, 390, 298, 60, 8, '#f6e2ee', INK, 2.6); K.line(c, [[6, 396], [284, 396]], '#ffffff', 3); K.box(c, 62, 386, 174, 46, 9, '#a6dcd6', INK, 2.4); K.line(c, [[70, 393], [228, 393]], '#ffffff', 3); K.limb(c, [[30, 428], [30, 410]], 5, '#8a5cc0'); K.oval(c, 30, 398, 8.6, 13, '#8a5cc0'); K.oval(c, 30, 398, 5, 9.4, '#f2d9b8', null); K.box(c, 254, 396, 16, 34, 5, '#6cc0d8'); K.poly(c, [[256, 396], [256, 388], [250, 388], [250, 383], [267, 383], [267, 396]], '#f28ab0'); }
const COMBS = (c) => { c.fillStyle = '#d9b2e6'; c.fillRect(0, 430, 560, 130); K.line(c, [[0, 430], [560, 430]], INK, 2.6); K.line(c, [[0, 434], [560, 434]], '#efd6f8', 3); };
export const pill = (c, s, x, y, col, drop = null) => pic(`pill|${s}|${col}`, 110, 28, (q) => { q.font = '800 15px sans-serif'; const w = q.measureText(s).width + (drop ? 36 : 22); K.box(q, 2, 3, w, 23, 11.5, '#ffffff', col, 2.4); if (drop) K.item(q, 'drop', 15, 14, 18); K.label(q, s, drop ? 26 : 13, 15.5, 15, '#3a2350', { align: 'left' }); }).draw(c, x, y);

/** A ruler with the three lengths of hair, an arrow at the one that is there now. */
const ruler = (c, x, y, z, len) => { for (const l of [1, 2, 3]) K.line(c, [[x, y + END[l] * z], [x + 4 + z * 2, y + END[l] * z]], l === len ? '#d8640c' : 'rgba(90,50,110,.6)', 1.4 + z * 0.5); const q = 3.4 + z * 1.7, e = y + END[len] * z, v = x + 5 + z * 2; K.poly(c, [[v, e], [v + q * 1.4, e - q], [v + q * 1.4, e + q]], K.C.orange, INK, 0.8 + z * 0.4); };

// ---------------------------------------------------------------- the painter of the game
export function painter(g) {
  R.want();
  const back = K.layer(560, 560, (c) => { room(c); COMBS(c); }), front = K.layer(300, 60, (c) => { c.translate(0, -378); c.beginPath(); c.rect(0, 378, 300, 53); c.clip(); table(c); }), crown = slot(260, 260, 1.1), palms = slot(210, 116), wallPic = slot(262, 142), menuPic = slot(262, 184), toolPic = slot(560, 76), card = slot(560, 112), strip = slot(334, 58), fx = new K.Fx();
  const back2 = g.level > 3 ? K.layer(560, 560, (c) => { theatreRoom(c); }) : null, front2 = g.level > 3 ? K.layer(300, 60, (c) => { c.translate(0, -378); c.beginPath(); c.rect(0, 378, 300, 53); c.clip(); theatreTable(c); }) : null, TOTAL = S.customersOf(g.level), dress = (i, role) => (role ? dressed(LADIES[i], role) : LADIES[i]);
  const A = { last: 0, sh: null, shT: 0, anim: null, task: null, age: 0, hit: 0, no: 0 };
  // one customer in a frame
  const photo = (c, x, y, w, h, z, i, hair, mood, role = '') => { K.box(c, x + 2, y + 4, w, h, 5, 'rgba(70,30,60,.25)', null); K.box(c, x, y, w, h, 5, '#fffdf6', '#8a5a2c', 2.6); K.box(c, x + 4, y + 4, w - 8, h - 8, 3, K.lighter(LADIES[i].top, 0.66), '#d8b48a', 1.4); K.inside(c, () => c.rect(x + 5, y + 5, w - 10, h - 10), () => bust(c, dress(i, role), hair, x + w / 2, y + 7 + 28 * z, z, mood)); };
  const wallOf = (c) => {
    if (g.cast) { actorsWall(c, g, photo); return; }
    if (g.wall) {
      g.wall.all.forEach((p, i) => { const x = 3 + i * 64.5; photo(c, x, 2, 60, 92, 0.92, (p.who * 2 + 1) % 8, { ...S.newHair({ len: p.len, col: p.col }), style: p.style }, 'happy'); ruler(c, x + 5, 9 + 28 * 0.92, 0.92, p.len); K.box(c, x + 1, 94, 58, 20, 5, '#ffe9a8', '#8a5a2c', 1.8); K.label(c, p.name, x + 30, 105, 15, K.TEXT, { max: 54 }); });
      K.box(c, 62, 117, 136, 22, 11, '#fffaff', '#a886c4', 2); K.steps(c, 82, 128, Array.from({ length: S.CUSTOMERS }, (_, i) => (g.photos[i] ? (g.photos[i].ok ? 'right' : 'wrong') : i === g.photos.length ? 'now' : '')), 24, 6); return;
    }
    K.box(c, 40, 0, 178, 24, 12, '#fffaff', '#a886c4', 2.2); K.label(c, 'Photos of today', 129, 12.5, 15, '#5a2a7a');
    if (TOTAL > 5) { for (let i = 0; i < TOTAL; i++) { const p = g.photos[i], x = 2 + (i % 4) * 64.6, y = 31 + (i >> 2) * 53; if (p) { photo(c, x, y, 61, 50, 0.62, p.who, p.h, p.ok ? 'glad' : 'think', p.dress); (p.ok ? K.tick : K.cross)(c, x + 53, y + 42, 8); } else { const now = i === g.photos.length; K.box(c, x, y, 61, 50, 6, now ? '#fff3c4' : 'rgba(255,255,255,.55)', now ? K.C.orange : 'rgba(134,96,170,.4)', now ? 3 : 2); K.label(c, String(i + 1), x + 30, y + 26, 21, now ? '#c0702a' : 'rgba(110,70,150,.5)'); } } return; }
    for (let i = 0; i < TOTAL; i++) { const p = g.photos[i], pw = 48, x = 2 + i * 51.6; if (p) { photo(c, x, 32, pw, 90, 0.86, p.who, p.h, p.ok ? 'glad' : 'think'); (p.ok ? K.tick : K.cross)(c, x + pw - 8, 122, 9); } else { const now = i === g.photos.length; K.box(c, x, 32, pw, 90, 5, now ? '#fff3c4' : 'rgba(255,255,255,.6)', now ? '#e08a1c' : '#c0a4d8', now ? 3 : 2); K.label(c, String(i + 1), x + pw / 2, 78, 24, now ? '#c46a10' : '#b79ad0'); } }
  };
  const bubble = (c, y, h, s, tone, col) => { const [fill, edge] = tone === 'good' ? ['#e6f8de', '#2a8a3e'] : tone === 'bad' ? ['#fff0e2', '#c0501e'] : [K.PAPER, '#6a4420']; K.box(c, 304, y + 3, 246, h, 13, 'rgba(60,30,10,.22)', null); K.box(c, 304, y, 246, h, 13, fill, edge, 2.8); K.poly(c, [[306, y + 14], [274, y + 24], [306, y + 34]], fill, null); K.line(c, [[304.5, y + 14], [274, y + 24], [304.5, y + 34]], edge, 2.8); K.para(c, s, 314, y + 3, 226, h - 6, { max: 20, min: 15, col }); };
  const LABELS = { cut: 'How short?', style: 'Which style?', face: 'What do you need?', col: 'Mix one or two pots', paint: 'Which face?', prop: 'What is missing?' };
  const menuOf = (c) => {
    c.translate(-298, -248); const t = g.tools.find((x) => x.id === g.open); K.card(c, 299, 250, 254, 178, { tone: ['#fffaff', '#9a58c0'], r: 14 }); K.label(c, LABELS[g.open], 314, 275, 18, '#5a2a7a', { align: 'left', max: 188 }); K.box(c, 514, 258, 32, 32, 9, '#fff0f4', '#97385f', 2.2); K.cross(c, 530, 274, 12, false);
    if (g.open === 'col') {
      S.POTS.forEach((p, i) => { const b = AT.pot(i), on = g.pots.includes(p); choice(c, b.x, b.y, b.w, b.h, on); K.box(c, b.x + 10, b.y + 9, 26, 25, 5, HUE[p], INK, 2.2); K.box(c, b.x + 8, b.y + 5, 30, 8, 3, '#efe6d6', INK, 2); K.label(c, p, b.x + b.w / 2, b.y + 42.5, 14.9, K.TEXT, { max: b.w - 2 }); K.keycap(c, String(i + 1), b.x + b.w / 2, b.y + 57.5, 7.4); });
      const m = S.mixOf(g.pots); if (m) { sign(c, 'col:' + m, 330, 394, 1.08); K.para(c, m, 352, 376, 76, 40, { max: 18, min: 15 }); } else K.label(c, 'nothing yet', 362, 397, 15, K.SOFT); K.button(c, AT.paint, 'Colour it', { key: 'Space', tone: 'purple', px: 19, state: m ? 'normal' : 'off' });
    } else t.items.forEach(([id, s], i) => { const b = AT.item(i, t.items.length), two = t.items.length === 2; choice(c, b.x, b.y, b.w, b.h - 3, false); if (two) { bust2(c, b, id); K.label(c, s, b.x + b.w / 2, b.y + 106, 18); K.keycap(c, String(i + 1), b.x + 15, b.y + 15, 9.5); } else if (t.items.length > 4) { sign(c, id, b.x + 28, b.y + 22, 0.74); K.label(c, s, b.x + 43, b.y + 21, 15.6, K.TEXT, { align: 'left', max: 76 }); K.keycap(c, String(i + 1), b.x + 10, b.y + 9, 7.6); } else { sign(c, id, b.x + 29, b.y + 29, 0.96); K.para(c, s, b.x + 50, b.y + 4, 66, 50, { max: 17, min: 15 }); K.keycap(c, String(i + 1), b.x + 11, b.y + 9, 8.4); } });
    if (g.moved) { const b = g.open === 'col' ? AT.pot(g.item) : AT.item(g.item, t.items.length); K.box(c, b.x - 2, b.y - 2, b.w + 4, b.h + 2, 13, null, K.C.orange, 3.6); }
  };
  const bust2 = (c, b, id) => K.inside(c, () => c.rect(b.x + 3, b.y + 3, b.w - 6, 90), () => { const h = S.apply({ ...g.h, style: 'plain', wet: false, limp: '' }, id); bust(c, LADIES[g.who], h.h || g.h, b.x + b.w / 2 + 6, b.y + 34, 1.02); });
  const toolsOf = (c) => {
    c.translate(0, -TOP + 4); const n = g.tools.length; g.tools.forEach((t, i) => { const b = AT.tool(i, n), wait = t.id === 'col' && g.h.working, on = g.open === t.id, quiet = !!g.open; K.button(c, b, '', { tone: wait ? 'orange' : on ? 'purple' : 'cream', state: on ? 'pressed' : 'normal' }); const y = b.y + (on ? 4 : 0); sign(c, wait ? 'wait' : t.id, b.x + b.w / 2 + 5, y + 21, 0.86); K.label(c, wait ? 'Wait' : t.en, b.x + b.w / 2, y + 51, 16, on || wait ? '#ffffff' : K.TEXT, { max: b.w - 8 }); if (!quiet) K.keycap(c, String(i + 1), b.x + 14, y + 14, 9.4); if (i === g.sel && !quiet) K.box(c, b.x - 1, b.y - 1, b.w + 2, b.h + 1, 14, null, K.C.orange, 3.4); });
  };
  const stripOf = (c) => {
    K.card(c, 3, 3, 324, 46, { tone: ['#fffaff', '#a886c4'], r: 12, lift: 3 }); const list = A.log, gap = Math.min(36, 252 / Math.max(1, list.length)); K.label(c, 'Steps', 34, 27, 15, '#5a2a7a'); if (!list.length) K.label(c, 'Con làm bước nào trước?', 188, 27, 15, K.SOFT, { weight: 700 }); list.forEach((s, i) => { const x = 82 + i * gap; if (i) K.arrow(c, x - gap / 2, 27, 4.6, 'right', '#a886c4', null); sign(c, s, x, 26, 0.68); });
  };
  /** What the actor wears now: a cape while the child works, the costume when all is right. */
  const dressNow = () => (g.task && g.task.stage ? (g.shown && g.shown.ok ? g.task.role : 'cape') : '');
  /** What the tool does in front of the mirror. */
  function working(c, t) {
    const a = g.anim; if (!a) return; const k = a.t / a.dur, yb = HY + END[a.from.len] * ZOOM, on = Math.sin(Math.PI * K.clamp(k)), tint = shades(HUE[a.from.col] || '#888888');
    if (a.kind === 'wash') { sign(c, 'wash', HX + 20, 150, 1.6); for (let i = 0; i < 12; i++) { const u = (t * 2.2 + i / 12) % 1; K.line(c, [[HX - 44 + i * 8, 166 + u * 90], [HX - 46 + i * 8, 178 + u * 90]], 'rgba(90,170,226,.75)', 2.6); } const s = K.clamp(on * 1.5); if (s > 0.02) { const list = [[-50, -20, 17], [-30, -48, 21], [0, -58, 24], [30, -48, 21], [50, -20, 17], [-54, 14, 14], [54, 14, 14], ...(a.from.len > 1 ? [[-52, 44, 14], [53, 44, 14]] : []), ...(a.from.len > 2 ? [[-50, 80, 14], [51, 80, 14]] : [])]; K.puffs(c, list.map(([x, y, r], i) => [HX + x, HY + y, r * s * (1 + Math.sin(t * 5 + i) * 0.05)]), '#ffffff', '#8fb8d8', 2.4); for (const [i, [x, y, r]] of list.entries()) K.arc(c, HX + x - r * 0.2, HY + y - r * 0.2, r * 0.42 * s, 3.4, 5, '#bfe0f2', 2.4 + (i % 2) * 0.4); } }
    else if (a.kind === 'cut') { const x = HX - 74 + k * 150, y = HY + END[a.to.len] * ZOOM + 14; K.at(c, x, y, { r: 1.5 }, () => sign(c, 'cut', 0, 0, 1.5, { open: 0.12 + 0.4 * Math.abs(Math.sin(a.t * 14)) })); if (a.t > A.hit) { A.hit = a.t + 0.09; fx.splash(x - 10, y - 4, 3, tint.m, 0.5); } }
    else if (a.kind === 'dry') { sign(c, 'dry', 244, 206 + Math.sin(t * 9) * 5, 1.9); for (let i = 0; i < 6; i++) { const u = (t * 1.9 + i / 6) % 1; K.bend(c, [204 - u * 120, 176 + i * 14], [186 - u * 120, 170 + i * 14 + Math.sin(i + t * 6) * 6], [172 - u * 120, 178 + i * 14], `rgba(255,255,255,${0.95 - u * 0.8})`, 3.4); } }
    else if (a.kind === 'style') { const v = a.step.split(':')[1]; for (const q of [-1, 1]) K.at(c, HX + q * 62, HY - 24 + K.ease(K.clamp(k * 1.2)) * (yb - HY), { r: q * 0.5 + Math.sin(a.t * 12) * 0.12, flip: q < 0 }, () => sign(c, 'style', 0, 0, 1.25)); if (a.t > A.hit && a.say === v) { A.hit = a.t + 0.22; fx.sparkle(HX + (Math.sin(a.t * 40) > 0 ? 56 : -56), HY + (k - 0.3) * 80, 3, 26); } }
    else if (a.kind === 'col') { const col = HUE[a.step.slice(4)], q = Math.floor(k * 4) % 2 ? 1 : -1, y = HY - 50 + (k * 4 % 1) * (yb - HY + 40); K.at(c, HX + q * 58, y, { r: q * 0.6 }, () => { K.limb(c, [[0, 0], [q * 22, -34]], 7, '#c98a4a'); K.box(c, -8, -4, 16, 18, 4, col); }); if (a.t > A.hit) { A.hit = a.t + 0.12; fx.splash(HX + q * 56, y + 10, 2, col, 0.35); } }
    else if (a.kind === 'wait') { const s = K.pop(K.clamp(k * 4)); K.at(c, 228, 190, { s: s * 0.94 + 0.01 }, () => { K.oval(c, 0, 0, 33, 33, '#fffdf4', INK, 3.4); for (let i = 0; i < 12; i++) K.line(c, [[Math.sin(i / 12 * TAU) * 25, -Math.cos(i / 12 * TAU) * 25], [Math.sin(i / 12 * TAU) * 29, -Math.cos(i / 12 * TAU) * 29]], INK, 2); K.line(c, [[0, 0], [Math.sin(k * 14) * 21, -Math.cos(k * 14) * 21]], INK, 3); K.line(c, [[0, 0], [Math.sin(k * 1.2) * 13, -Math.cos(k * 1.2) * 13]], K.C.red, 4); K.oval(c, 0, 0, 3, 3, INK, null); }); }
    else if (a.kind === 'lips') sign(c, 'face', HX + 34 + Math.sin(a.t * 10) * 9, HY + 34, 1.15, { r: -0.7 }); else if (a.kind === 'nails') { const x = HX - 74 + k * 150; K.limb(c, [[x, 414], [x + 14, 388]], 5, '#4a4458'); K.oval(c, x - 1, 417, 4, 5, NAIL[a.step.split(':')[1]]); }
    else if (a.kind === 'paint') { const x = HX + Math.sin(a.t * 9) * 26, y = HY - 14 + k * 34; K.at(c, x, y, { r: 0.7 }, () => { K.limb(c, [[0, 0], [0, 44]], 7, '#c98a4a'); K.box(c, -5, -12, 10, 13, 3, a.step === 'paint:pirate' ? '#33303c' : a.step === 'paint:cat' ? '#ff9a4a' : a.step === 'paint:robot' ? '#9fb0c4' : a.step === 'paint:queen' ? '#e0303c' : a.step === 'paint:ghost' ? '#f0f2fa' : '#ff5a4a'); }); }
    else if (a.kind === 'prop' && a.say !== 'off') sign(c, a.step, HX + 80 - K.ease(k) * 70, HY - 90 + K.ease(k) * 40, 1.5 * (1 - k * 0.5), { r: 0.4 - k * 0.4 });
  }
  // a card that covers the board (the page, the accident, the door): the board under it is painted once and only copied while the card is open
  const under = K.layer(560, 560, (d) => board(d, A.last)), coverOf = () => (g.page && (g.pageT > 0 || g.reads > 1) ? `page${g.reads}` : g.news ? 'news' : g.door ? `door${g.door.part}` : '');
  return (c, t) => {
    const id = coverOf(); if (!id) { A.cover = ''; board(c, t); return; } if (id !== A.cover) { A.cover = id; under.redraw(); } A.last = t; under.draw(c); if (g.page) pageSheet(c, g, t, bust); else if (g.news) newsCard(c, g, t, bust); else doorCard(c, g, t);
  };
  function board(c, t) {
    const dt = K.clamp(t - A.last, 0, 0.1); A.last = t; if (g.play || (g.over && g.cast)) { fx.update(dt); stagePlay(c, g, t, dt, A, fx, S); return; } (g.theatre ? back2 : back).draw(c); if (!g.h) return; if (g.over) { ending(c, t); return; }
    const round = g.added ? g.added.round * 10 + g.added.tries : 0; if (g.task !== A.task || round !== A.round) { A.round = round; A.task = g.task; A.age = 0; A.log = g.cast && g.steps ? g.h.log.slice(-g.steps) : []; A.logN = 0; } A.age += dt; if (g.shown !== A.sh) { A.sh = g.shown; A.shT = 0; if (A.sh && A.sh.ok) for (const x of [70, 176]) { fx.confetti(x, 330, 12, 0.42); fx.love(x < 100 ? 54 : 244, 300, 2); } } A.shT += dt;
    if (g.anim !== A.anim) { A.anim = g.anim; A.hit = 0; if (g.anim) { A.log = [...A.log, g.anim.step]; if (/^(lips|nails)/.test(g.anim.step)) fx.sparkle(HX, g.anim.kind === 'lips' ? HY + 28 : 410, 8, 34); } } fx.update(dt);
    const role = dressNow(), who = dress(g.who, role), a = g.anim, k = a ? a.t / a.dur : 1, h = a && k < 0.5 ? a.from : g.h, sh = g.shown, ok = sh && sh.ok, shock = a && ['mush', 'spots', 'early', 'flop', 'fell', 'gone'].includes(a.say) && k > 0.5, inK = 1 - K.clamp(A.age / 0.45), out = sh && sh.last ? 1 - K.clamp(Math.max(sh.t, 0) / 0.4) : 0, dx = -260 * inK * inK - 260 * out * out + (sh && !ok ? K.shake(A.shT / 0.5, 5) : shock ? K.shake((k - 0.5) * 2, 4) : 0), hop = ok ? Math.abs(Math.sin(A.shT * 7)) * 6 : 0;
    // the hair swings in small steps: the head is painted a few times in a second and only copied in the other frames
    const wind = a && a.kind === 'dry', sw = wind ? Math.round(Math.sin(t * 16) * 3) * 1.3 : Math.round(Math.sin(t * 1.7) * 3) * 0.3, bad2 = !sh && g.talkT > 0 && g.nope, mood = ok ? 'glad' : sh ? 'sad' : shock ? 'oh' : a && (a.kind === 'wash' || wind || a.kind === 'col') ? 'shut' : g.bad && !a ? 'think' : 'happy', blink = !a && !sh && t % 3.7 < 0.13; if (g.talkT <= 0) g.nope = '';
    c.save(); c.beginPath(); c.rect(31, 135, 236, 252); c.clip(); const day = sh && g.level === 4 && g.task.scene ? K.clamp(A.shT / 0.35) : 0; if (day) mirrorScene(c, g.task, g.who, day, t); crown(c, `${role}|${g.who}|${keyOf(h)}|${sw}|${mood}|${blink}`, onDot(c, HX - 130 + dx), onDot(c, HY - 96 + Math.sin(t * 1.9) * 1.1 - hop), (d) => K.at(d, 130, 96, { s: ZOOM }, () => head(d, who, h, { sw, mood, blink, body: () => torso(d, who) }))); if (day) mirrorOver(c, g.task, h, sh.ok, day, t, HX + dx, HY, ZOOM); c.restore();
    if (h.wet && !a && !sh && !g.page) for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i * 0.27) % 1, x = HX + [-52, 50, -46, 46][i]; K.item(c, 'drop', x, HY + END[h.len] * ZOOM + u * u * 46, 13, { a: 1 - u * 0.8 }); }
    if (!day) ruler(c, 32, HY, ZOOM, h.len); (g.theatre ? front2 : front).draw(c, 0, onDot(c, 378)); palms(c, `${role}|${g.who}|${h.nails}`, onDot(c, HX - 105 + dx), onDot(c, 342) - (ok ? Math.abs(Math.sin(A.shT * 14)) * 3 : 0), (d) => { for (const q of [-1, 1]) K.at(d, 105 + q * 44, 52, { s: 0.98, r: q * -0.06 }, () => hand(d, q, who, h.nails ? NAIL[h.nails] : null)); });
    if (day) pill(c, sh.ok ? 'Later…' : 'And then…', 34, 138, sh.ok ? '#2a8a3e' : '#c0501e'); else { pill(c, S.LEN[h.len], 34, 138, '#9a58c0'); pill(c, h.wet ? 'wet' : 'dry', h.wet ? 200 : 214, 138, h.wet ? '#3a86d8' : '#d08a2a', h.wet); if (h.working) pill(c, 'not ready', 176, 164, '#dd6f9f'); }
    working(c, t); fx.draw(c);
    // the right half: the photos, and below them what is open
    wallPic(c, g.cast ? g.cast.map((q, i) => (i === g.cur ? `*${keyOf(h)}|${role}` : keyOf(q.h)) + q.state + q.role).join('/') : `${g.photos.length}|${g.wall ? g.wall.all[0].name : ''}`, onDot(c, 296), onDot(c, 110), wallOf); const next = g.step && g.step.kind;
    if (g.open) menuPic(c, `${g.open}|${g.pots}|${g.item}|${g.moved}|${keyOf(g.h)}|${g.who}`, onDot(c, 298), onDot(c, 248), menuOf);
    else {
      K.stampPerson(c, 'hairdresser', sh && sh.way ? 0 - 400 : 512, 426, 92, { mood: ok ? 'glad' : sh ? 'sorry' : 'happy', arm: ok ? 'up' : sh ? 'think' : 'hips', hop: ok ? Math.abs(Math.sin(t * 8)) * 0.14 : 0, lean: Math.sin(t * 1.1) * 0.012 });
      if (sh) { bubble(c, 256, 70, sh.line, ok ? 'good' : 'bad', ok ? '#145a28' : '#7a2410'); if (sh.way) { K.card(c, 302, 338, 250, 90, { tone: ['#fffaff', '#9a58c0'] }); K.label(c, "Ruby's way:", 314, 353, 15, '#5a2a7a', { align: 'left' }); K.para(c, wayOf(g.task.plan), 312, 362, 232, 62, { max: 18, min: 15, align: 'left' }); } else if (ok) { R.soft(c, 300, 334, 164, 56); K.para(c, note(), 304, 338, 156, 48, { max: 16, min: 14, col: '#4a2a6a' }); if (g.gain) K.label(c, `+${g.gain}`, 382, 402, 30, K.C.good, { halo: '#fffbea' }); } else { R.soft(c, 300, 340, 164, 74); K.para(c, (sh.last ? 'Không sao! Màn sắp kéo lên rồi.' : 'Con sửa được một lần: làm tiếp rồi giơ gương lại nhé!'), 304, 340, 156, 74, { max: 16, min: 14, col: '#4a2a6a' }); } }
      else if (g.talkT > 0 && g.talk) bubble(c, 262, 58, g.talk, '', K.TEXT); else if (g.bad) bubble(c, 256, 70, g.bad.line, 'bad', '#7a2410');
      else { R.soft(c, 300, 290, 164, 76); K.para(c, g.cast ? nightTip() : next === 'trial' && g.level === 4 ? 'Con thử trước, chưa tính điểm. Khách cần gì nhất lúc này?' : next === 'trial' ? 'Con thử trước một khách, chưa tính điểm. Chọn dụng cụ bên dưới!' : A.log.length ? 'Đủ việc rồi thì giơ gương!' : 'Đọc hết câu rồi hãy chọn dụng cụ.', 304, 286, 156, 84, { max: 17, min: 14, col: '#4a2a6a' }); }
    }
    if (g.cast) { nightCard(c, g, sh, face); toolBar(c); return; }
    // the wish at the top
    const name = next === 'trial' ? 'Just a try, no points' : next === 'extra' ? 'Once more, for extra points' : `${g.task.stage ? 'Actor' : 'Customer'} ${Math.min(TOTAL, g.n + (g.door || (sh && sh.counts) ? 0 : 1))}`, mark = g.bad ? [g.bad.mark] : g.helper ? S.helpMarks(g.task) : [];
    card(c, `${g.task.text}|${name}|${mark}|${g.bad ? 1 : 0}`, 0, 0, (d) => { K.card(d, 8, 4, 544, 100, { tone: ['#fcf8ff', '#7a4a9e'] }); K.label(d, name, 88, 20, 15, '#7a4a9e', { align: 'left' }); richText(d, g.task.text, 88, 28, 384, 72, { max: 22, min: 16, marks: mark, style: g.bad ? 'glow' : 'line' }); }); face(c, g.who, S.hairOf(g.task), 48, 54, 32, 'happy'); hearAt(c); toolBar(c);
  }
  function nightTip() { return g.added ? 'Dòng mới nói về ai? Chọn bằng ↑ ↓ (hay bấm vào hình) rồi giúp nhé!' : g.trial ? 'Con thử trước một diễn viên, chưa tính điểm. Quên thì bấm R đọc lại!' : g.cast[g.cur].mended ? 'Xem trang giấy: bây giờ thiếu những gì?' : A.log.length ? 'Đủ việc rồi thì giơ gương! ↑ ↓: đổi diễn viên.' : 'Trang giấy nói gì về vai này? Và ai cũng phải vẽ mặt!'; }
  /** The tools, the steps, the button with the mirror. */
  function toolBar(c) {
    const sh = g.shown; toolPic(c, `${g.tools.length}|${g.open}|${g.sel}|${g.h.working}`, 0, onDot(c, TOP - 4), toolsOf); strip(c, `${A.log}|${g.n}`, onDot(c, 4), onDot(c, 503), stripOf); K.button(c, AT.mirror, 'Show the mirror', { key: 'Space', tone: 'green', px: 18, state: g.open || sh ? 'off' : 'normal', iconW: 30, icon: (d, x, y) => { K.limb(d, [[x + 1, y + 6], [x + 1, y + 20]], 5, '#8a5cc0'); K.oval(d, x + 1, y - 2, 11, 12, '#8a5cc0'); K.oval(d, x + 1, y - 2, 7.6, 8.6, '#dcf0ff', null); K.line(d, [[x - 3, y], [x + 2, y - 7]], '#ffffff', 2.4); } });
  }
  function note() { const n = g.steps, m = g.task.plan.length; return n <= m ? `${n} bước, không thừa bước nào!` : `${n} bước. Ít nhất chỉ cần ${m} bước.`; }
  function ending(c, t) {
    K.veil(c, 560, 560, 0.18); g.photos.forEach((p, i) => pic(`big|${p.who}|${keyOf(p.h)}|${p.ok}|${p.dress}`, 112, 190, (d) => { const w = TOTAL > 5 ? 64 : 100, tall = TOTAL > 5 ? 128 : 176; photo(d, 3, 3, w, tall, TOTAL > 5 ? 1.12 : 1.72, p.who, p.h, p.ok ? 'glad' : 'happy', p.dress); (p.ok ? K.star(d, w - 12, tall - 12, 14) : null); }).draw(c, TOTAL > 5 ? 3 + i * 69 : 8 + i * 109, (TOTAL > 5 ? 396 : 362) + Math.sin(t * 1.6 + i) * 2));
    const r = g.result, m = levelMask(r); levelEnd(c, g.levelRow, { title: m & 1 ? 'The salon is a success!' : 'Closing time!', line: g.level === 4 ? `${g.right} of ${TOTAL} customers are happy, ${g.firsts} of them the first time.` : `${g.right} of ${S.CUSTOMERS} customers went home happy, ${g.firsts} at the first look.`, mask: m, pts: g.pts, k: g.endT / 0.35, t, y: 72, h: 262 }); fx.update(0.016); fx.draw(c);
  }
}

// ---------------------------------------------------------------- the cards of the ideas, and the ground of the level map
const plate = (c, a = '#eadcff', b = '#ffe0ee') => { const g = c.createLinearGradient(0, 0, 0, 168); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 420, 168); for (let i = 0; i < 30; i++) K.star(c, (i % 10) * 44 + (Math.floor(i / 10) % 2) * 22, 20 + Math.floor(i / 10) * 54, 3.2, 'rgba(255,255,255,.8)', null, 1, 4, 0.3); };
const still = (c, id, who, h, x, y, z, mood = 'happy') => pic(`idea|${id}|${who}|${keyOf(h)}|${mood}`, 150, 170, (d) => bust(d, LADIES[who], h, 75, 60, z, mood)).draw(c, x - 75, y - 60);
export function idea(level, c, t) {
  plate(c); const H = (o) => ({ ...S.newHair({ len: o.len || 2, col: o.col || 'chestnut' }), ...o });
  if (level === 1) { const k = t % 3.2, wet = H({ wet: true, limp: k > 1.2 ? 'curly' : '' }); still(c, 'a', 1, wet, 92, 62, 1.42, 'think'); K.item(c, 'drop', 40, 60 + (t * 40) % 60, 16); K.label(c, 'wet', 24, 108, 18, K.TEXT, { halo: '#ffffff' }); K.cross(c, 150, 30, 14); K.arrow(c, 210, 84, 16, 'right'); sign(c, 'dry', 210, 48, 1); still(c, 'b', 1, H({ style: 'curly' }), 326, 62, 1.42, 'glad'); K.label(c, 'dry', 394, 112, 18, K.TEXT, { halo: '#ffffff' }); K.tick(c, 386, 30, 14); }
  else if (level === 2) { const bob = Math.sin(t * 3) * 3; for (const [x, col] of [[40, 'red'], [112, 'white']]) { K.box(c, x - 19, 50, 38, 36, 7, HUE[col]); K.box(c, x - 22, 43, 44, 11, 4, '#efe6d6'); K.label(c, col, x, 104, 18, K.TEXT, { halo: '#ffffff' }); } K.label(c, '+', 76, 68, 28); K.label(c, '=', 152, 68, 28); sign(c, 'col:pink', 200, 68 + bob, 1.5); K.label(c, 'pink', 200, 104, 18, K.TEXT, { halo: '#ffffff' }); K.arrow(c, 252, 70, 14, 'right'); still(c, 'c', 5, H({ col: 'pink', len: 3 }), 338, 54, 1.4, 'glad'); sign(c, 'wait', 76, 138, 0.9); K.label(c, 'Wait until it is ready.', 176, 140, 16, K.TEXT, { halo: '#ffffff' }); }
  else { for (const [x, i, name, o] of [[58, 3, 'Kim', { len: 1, style: 'curly', col: 'orange' }], [158, 1, 'Emma', { len: 2, style: 'wavy', col: 'green' }]]) { K.box(c, x - 46, 8, 92, 128, 6, '#fffdf6', '#8a5a2c', 2.8); K.inside(c, () => c.rect(x - 42, 12, 84, 120), () => still(c, 'd', i, H(o), x, 56, 1.36)); K.box(c, x - 36, 138, 72, 22, 5, '#ffe9a8', '#8a5a2c', 1.8); K.label(c, name, x, 150, 17); } still(c, 'e', 0, H({ len: 1, style: 'wavy', col: 'brown' }), 262, 62, 1.36, 'glad'); K.box(c, 312, 34, 104, 96, 12, '#fffdf6', '#8a5a2c', 2.2); K.para(c, "As short as Kim's, but not as curly.", 317, 38, 94, 88, { max: 17, min: 15 }); }
}
let shop = null;
/** The ground of the level map: the salon by the harbour. */
export function scene(c, t = 0) {
  shop = shop || K.layer(560, 560, (d) => {
    R.want(); if (P.scene(d, 'salon_map')) { K.ribbon(d, 'Beauty Salon', 96, 98, { px: 16, col: '#9a58c0' }); return; }
    K.sky(d, 560, 330); K.sun(d, 490, 112, 22); K.box(d, 0, 150, 560, 60, 0, '#5ab4d8', null); for (let i = 0; i < 16; i++) K.bend(d, [i * 38, 164 + (i % 3) * 12], [i * 38 + 9, 158 + (i % 3) * 12], [i * 38 + 18, 164 + (i % 3) * 12], 'rgba(255,255,255,.7)', 2.4); K.item(d, 'boat', 424, 150, 56);
    d.fillStyle = '#efd9b4'; d.fillRect(0, 206, 560, 354); for (let y = 0; y < 8; y++) for (let x = 0; x < 13; x++) K.box(d, x * 46 - (y % 2) * 23, 208 + y * 22, 44, 20, 4, (x * 3 + y) % 4 ? '#f3e0c0' : '#e8cfa6', null);
    K.shadow(d, 96, 214, 86, 10, 0.2); K.box(d, 20, 96, 152, 116, 6, '#f7e6fb', INK, 2.8); K.box(d, 34, 132, 56, 50, 5, '#cfeaf8', INK, 2.4); K.box(d, 108, 134, 42, 78, 5, '#b77ad0', INK, 2.4); K.oval(d, 142, 176, 3, 3, K.C.yellow, INK, 1.4); sign(d, 'cut', 62, 158, 0.9, { r: 0.6 }); K.awning(d, 14, 114, 164, 20, { a: '#c06ad8' }); K.ribbon(d, 'Beauty Salon', 96, 98, { px: 16, col: '#9a58c0' });
    K.tree(d, 534, 214, 92); K.bush(d, 208, 214, 44); K.bush(d, 470, 216, 52);
  }); shop.draw(c); for (let i = 0; i < 3; i++) { const x = (t * 9 + i * 210) % 640 - 40; K.bend(c, [x - 8, 126 + i * 7], [x - 4, 121 + i * 7], [x, 126 + i * 7], '#ffffff', 2.6); K.bend(c, [x, 126 + i * 7], [x + 4, 121 + i * 7], [x + 8, 126 + i * 7], '#ffffff', 2.6); }
}
