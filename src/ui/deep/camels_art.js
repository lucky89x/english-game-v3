// (24/12, turn 154) The pictures of Camels Can Read with levels (ui/deep/camels.js): the town of 3 x 3 crossings, the things that stand there, the cards of the
// riders and of the camels, the signs. Camels and houses are those of ui/camels.js. Idea pictures, the end and the level map: camels_art2.js.
// Pictures from Blender: atlas b_camels (the old board) and b_camels2 (cn_…), the ground camels_town; everything has a plain drawing as well.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { richText, hearAt } from '../levels.js';
import { camel, building, mark, TEAM } from '../camels.js';
import { SAND } from '../../core/deep/camels.js';

const { INK, clamp } = K, TAU = Math.PI * 2;
export const W = 560, H = 560, HOST = 'omar', HOST_NAME = 'Salim';
/** Where things lie. The ground picture camels_town (tools/boards/scenes_deep_camels.py) is made from these numbers. */
export const TOWN = { xs: [160, 280, 400], ys: [206, 274, 342], top: 172, left: 45, right: 515, edge: 78, foot: 376, y0: 100, y1: 430 };
export const spot = (x) => [TOWN.xs[x % 3], TOWN.ys[Math.floor(x / 3)]];
/** The foot of a house: 0-2 above, 3-5 at the right, 6-8 at the left. */
export const houseSpot = (e) => (e < 3 ? [TOWN.xs[e], TOWN.top] : e < 6 ? [TOWN.right, TOWN.ys[e - 3] + 26] : [TOWN.left, TOWN.ys[e - 6] + 26]);
/** Where a camel stands when it has arrived. */
export const doorSpot = (e) => (e < 3 ? [TOWN.xs[e] + 50, TOWN.top + 9] : e < 6 ? [TOWN.right - 40, TOWN.ys[e - 3] + 8] : e < 9 ? [TOWN.left + 40, TOWN.ys[e - 6] + 8] : [TOWN.xs[e - 9], TOWN.foot + 36]);
export const TRAY = 436, GATE = { x: 412, y: 438, w: 142, h: 62 }, TWO = [{ x: 296, y: 500, w: 124, h: 54 }, { x: 426, y: 500, w: 126, h: 54 }], ONE = { x: 372, y: 500, w: 180, h: 54 }, NOTE = { x: 6, y: 434, w: 548, h: 122 };
export const slots = (T) => (T.kind === 'if' ? T.signs.map((_, i) => ({ x: 6, y: TRAY + i * 40.5, w: 400, h: 38 })) : T.signs.length === 1 ? [{ x: 6, y: TRAY + 10, w: 400, h: 58 }] : T.signs.map((_, i) => ({ x: 6 + (i % 2) * 202, y: TRAY + 1 + Math.floor(i / 2) * 60, w: i === 2 && T.signs.length === 3 ? 400 : 198, h: 57 })));
/** One rider with a long sentence gets the whole row; else the other half is for Salim. */
export const half = (T) => T.camels.length === 1 && (T.kind === 'if' || !!T.trial || !!T.closing || !!T.news);
export const cards = (T) => { const n = T.camels.length, w = (548 - (n - 1) * 5) / n; return T.camels.map((_, i) => ({ x: 6 + i * (w + 5), y: 4, w: half(T) ? 270 : w, h: 92 })); };
const LEVEL = { park: 2, tower: 1, café: 1 }, RED = '#d8402e', SANDY = '#ecd9ae';

// ---------------------------------------------------------------- things
const PAINT = {
  bread(c) { K.box(c, -15, -13, 30, 13, 2, '#c98a4c', '#7a4a20', 1.4); for (const [x, y] of [[-8, -15], [1, -16], [9, -15], [-3, -20], [5, -20]]) K.oval(c, x, y, 5.6, 3.4, '#e8a850', '#9a5a1c', 1.1); K.awning(c, -17, -36, 34, 10, { a: '#d8743c', n: 5 }); for (const x of [-15, 15]) K.line(c, [[x, -28], [x, 0]], '#7a4a20', 2); },
  flowers(c) { K.box(c, -14, -11, 28, 11, 2, '#7fae5a', '#3f6a2c', 1.4); [['#e8485a', -10, -17], ['#f2c23a', -3, -21], ['#d86ab0', 4, -17], ['#ffffff', 10, -21], ['#f08a3a', 0, -14]].forEach(([k, x, y]) => { K.line(c, [[x, y], [x, -10]], '#3f8a3a', 1.6); K.oval(c, x, y, 4.2, 4.2, k, 'rgba(70,30,10,.5)', 1); K.oval(c, x, y, 1.6, 1.6, '#ffe27a', null); }); },
  hats(c) { K.box(c, -15, -10, 30, 10, 2, '#b8804c', '#6a4420', 1.4); K.line(c, [[0, -10], [0, -32]], '#7a4a20', 2.2); for (const [x, y, k] of [[-9, -14, '#d8402e'], [9, -14, '#2f78c4'], [0, -31, '#f2d9a0']]) { K.oval(c, x, y, 8.6, 2.8, k, INK, 1.1); K.oval(c, x, y - 3.4, 4.6, 4.4, k, INK, 1.1); } },
  'post box'(c) { K.box(c, -9, -30, 18, 30, 7, '#d8402e', '#7a1c10', 1.6); K.box(c, -6, -23, 12, 3.2, 1, '#3a1008', null); K.box(c, -5.6, -16, 11.2, 8, 1, '#fff6dc', '#7a1c10', 1); K.box(c, -10.4, -3, 20.8, 4, 1.4, '#8a2214', null); },
  lion(c, t) { K.oval(c, 5, -7, 11, 7, '#e0a848', '#8a5a1c', 1.4); K.bend(c, [14, -8], [21, -12], [18, -19 + Math.sin(t * 3)], '#c08a34', 2.4); K.oval(c, 18, -20 + Math.sin(t * 3), 2.6, 2.6, '#8a4a18', null); K.oval(c, -6, -14, 11.5, 11.5, '#a85a20', '#6a3410', 1.4); K.oval(c, -6, -13.4, 7.4, 7, '#f0bc5c', null); for (const x of [-9, -3]) K.oval(c, x, -15, 1.2, 1.5, INK, null); K.oval(c, -6, -11.6, 1.8, 1.2, '#5a2a10', null); K.arc(c, -6, -10.6, 2.6, 0.3, 2.8, '#5a2a10', 1.1); },
  snake(c, t) { for (const [y, w] of [[-3, 14], [-8, 10.5], [-12.6, 7]]) K.oval(c, 0, y, w, 4, '#5fae4a', '#2c6a24', 1.4); for (const x of [-8, 0, 8]) K.oval(c, x, -3, 2, 1.4, '#e8d860', null); const s = Math.sin(t * 2.4) * 1.6; K.limb(c, [[2, -14], [5 + s, -21], [0 + s, -27]], 5, '#5fae4a', '#2c6a24', 1.2); K.oval(c, -2 + s, -28, 5.4, 3.8, '#6cbc56', '#2c6a24', 1.3); K.oval(c, -3.6 + s, -29, 1, 1.2, INK, null); if (t % 1.6 < 0.4) K.line(c, [[-7 + s, -27.6], [-11 + s, -27]], '#d8302a', 1.3); },
  hay(c) { for (const [x, y] of [[-8, 0], [8, 0], [0, -11]]) { K.box(c, x - 8.4, y - 11, 16.8, 11, 3, '#ecc552', '#9a7420', 1.4); for (const d of [-3, 3]) K.line(c, [[x + d, y - 10], [x + d, y - 1]], '#b88a2a', 1.4); } },
};
/** A thing at a crossing, its foot at (x, y), about 30 wide. */
export function thing(c, name, x, y, s = 1, t = 0) {
  K.at(c, x, y, { s }, () => { K.shadow(c, 0, 0, 16, 4, 0.2); if (name === 'well' || name === 'statue') { K.at(c, 0, 0, { s: 1.08 }, () => mark(c, name, t)); return; } const move = name === 'lion' ? '~' + (t % 2.2 < 1.1 ? 0 : 1) : ''; if (!P.pic(c, 'cn_' + name + move, 0, 0, 1)) PAINT[name](c, t); });
}
export function heap(c, x, y, s = 1) { K.at(c, x, y, { s }, () => { if (P.pic(c, 'cn_heap', 0, 0, 1)) return; K.oval(c, 0, 0, 34, 8, '#d9ae6a', null); K.shape(c, () => { c.moveTo(-34, 2); c.quadraticCurveTo(-18, -20, -4, -15); c.quadraticCurveTo(12, -26, 34, 2); }, '#efcb8a', '#b8884a', 1.6); K.bend(c, [-18, -6], [-6, -12], [4, -6], '#d9ae6a', 1.6); }); }
/** Small pictures of what a camel wants or carries. */
export const water = (c, x, y, s = 1) => K.at(c, x, y, { s }, () => { if (P.pic(c, 'cn_cup', 0, 0, 1)) return; K.shape(c, () => { c.moveTo(-8, -9); c.lineTo(8, -9); c.lineTo(6, 10); c.lineTo(-6, 10); }, '#d8f0fa', '#3a7aa0', 1.8); K.shape(c, () => { c.moveTo(-7.4, -4); c.lineTo(7.4, -4); c.lineTo(5.6, 9); c.lineTo(-5.6, 9); }, '#4fb0e4', null); });
const jars = (c, x, y, s = 1) => K.at(c, x, y, { s }, () => { if (P.pic(c, 'cn_jar', 0, 0, 1)) return; K.shape(c, () => { c.moveTo(-3.4, -10); c.lineTo(3.4, -10); c.quadraticCurveTo(8.6, -4, 6, 3); c.quadraticCurveTo(0, 7, -6, 3); c.quadraticCurveTo(-8.6, -4, -3.4, -10); }, '#4a9fd8', '#1c5a8a', 1.4); K.oval(c, 0, -10, 4, 1.6, '#bfe6f8', '#1c5a8a', 1); K.shape(c, () => { c.moveTo(0, -5); c.quadraticCurveTo(4, 0, 0, 2); c.quadraticCurveTo(-4, 0, 0, -5); }, '#ffffff', null); });
const rug = (c, x, y, s = 1) => K.at(c, x, y, { s }, () => { if (P.pic(c, 'cn_rug', 0, 0, 1)) return; K.shape(c, () => { c.moveTo(-10, -9); c.quadraticCurveTo(0, -15, 9, -9); c.lineTo(12, 7); c.lineTo(-13, 7); }, RED, '#7a1c10', 1.4); K.line(c, [[-12, 3], [11.4, 3]], '#ffd66a', 1.8); for (let i = 0; i < 6; i++) K.line(c, [[-11.4 + i * 4.4, 7], [-11.4 + i * 4.4, 10]], '#ffd66a', 1.5); K.star(c, 0, -3, 3.4, '#ffd66a', null); });

// ---------------------------------------------------------------- camels
const cloth = TEAM.map((q) => q[0]);
/** A camel without a rider that shows how it is: a red blanket, water jars; little ones are small. st: see STATES in core/deep/camels.js. */
export function plainCamel(c, i, x, y, s, t, st, o = {}) {
  const z = s * (st.little ? 0.66 : 1), dir = o.dir ?? 1, m = dir === 3 ? -1 : 1, side = dir % 2 === 1, back = cloth[i]; TEAM[i][0] = SANDY; try { camel(c, i, x, y, z, t, { ...o, dir, rider: false, glasses: o.glasses ?? 0.25 }); } finally { TEAM[i][0] = back; }
  K.at(c, x, y, { sx: z * m, sy: z }, () => { const up = o.step === undefined || o.step === null ? 0 : -Math.abs(Math.sin(o.step)) * 1.8; if (side) { if (st.red) rug(c, -3, -20 + up); if (st.water) jars(c, -5, -11 + up, 0.95); } else { if (st.red) for (const d of [-1, 1]) K.at(c, d * 8, -18 + up, { sx: 0.55, sy: 0.8 }, () => rug(c, 0, 0)); if (st.water) for (const d of [-1, 1]) jars(c, d * 11, -10 + up, 0.7); } });
}
export const riderCamel = (c, i, x, y, s, t, o) => camel(c, i, x, y, s, t, o);
/** The round number of a camel: shape and colour as in the old game would be lost at this size, so it is one badge with a number. */
export const tag = (c, i, x, y, r = 10) => K.badge(c, i + 1, x, y, r, ['#7a48b0', '#2f78c4', '#2f8a58'][i]);

// ---------------------------------------------------------------- the town
export function ground(c) {
  if (P.scene(c, 'camels_town', 0, 0, 560, 560)) return; const T = TOWN; c.fillStyle = '#efca8e'; c.fillRect(0, 0, W, H); K.sky(c, W, 170, '#86ceee', '#c8e8ee', '#fbe8c4'); K.hills(c, W, 146, 14, '#f3d59a', { seed: 2, deep: 60 }); c.fillStyle = '#efca8e'; c.fillRect(0, 162, W, 400);
  for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(206,156,84,.3)'; c.fillRect((i * 97) % W, 170 + (i * 61) % 380, 3, 2); }
  const road = (x0, y0, x1, y1, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  for (const [w, col] of [[31, '#b98a52'], [26, '#f6e2b8']]) { for (const y of T.ys) road(T.edge - 10, y, W - T.edge + 10, y, w, col); for (const x of T.xs) road(x, T.top - 6, x, T.foot + 34, w, col); }
  for (const y of T.ys) for (const x of T.xs) { K.oval(c, x, y, 26, 19, '#b98a52', null); K.oval(c, x, y, 23.4, 16.6, '#faebc8', null); }
  for (let i = 0; i < 4; i++) { const a = i ? T.xs[i - 1] + 16 : 0, b = i < 3 ? T.xs[i] - 16 : W; K.box(c, a, T.foot, b - a, 14, 2, '#d8a468', '#9a6a34', 1.6); for (let x = a + 4; x < b - 7; x += 13) K.box(c, x, T.foot - 6, 8, 7, 1, '#d8a468', '#9a6a34', 1.2); }
  for (const [x, y] of [[220, 240], [340, 308], [220, 308], [340, 240]]) if (!P.pic(c, (x + y) % 3 ? 'cm_pots' : 'cm_rugs', x, y + 12)) K.palm(c, x, y + 12, 34);
}
const plate = (c, s, x, y, col = '#fffaf0', px = 15, m = 78) => { c.font = `800 ${px}px sans-serif`; const w = Math.min(m, c.measureText(s).width + 9); K.box(c, x - w / 2, y - 9.5, w, 19, 5, col, '#a8743c', 1.3); K.label(c, s, x, y + 0.5, px, K.TEXT, { max: w - 5 }); };
/** Everything that stands still: ground, houses, names, the things. Kept in a layer by the game. */
export function still(c, T) {
  ground(c); T.houses.forEach((h, e) => { const [x, y] = houseSpot(e), s = e < 3 ? 1 : 0.9; building(c, { kind: h, level: LEVEL[h] || 0 }, x, y - 3, s, 0); plate(c, h, clamp(x, 42, 518), y - 5); });
}
export function things(c, T, t) { T.marks.forEach((m, x) => { if (!m) return; const [a, b] = spot(x); thing(c, m, a, b + 5, 1, t + x); }); }
export function names(c, T, a = 1) { T.marks.forEach((m, x) => { if (!m) return; const [p, q] = spot(x); K.at(c, 0, 0, { a }, () => plate(c, m, p, q + 17, '#fff3cf', 15, 74)); }); }
/** A sign on a crossing: a little board with its number. lit: a camel is reading it. */
export function post(c, no, x, y, { s = 1, a = 1, lit = false, own = false, t = 0 } = {}) {
  K.at(c, x, y, { s, a }, () => { K.shadow(c, 0, 0, 9, 3, 0.25); K.line(c, [[0, 0], [0, -14]], '#6a4018', 4); if (lit) K.oval(c, 0, -20, 21, 17, `rgba(255,226,90,${0.5 + Math.sin(t * 9) * 0.2})`, null); K.box(c, -14, -32, 28, 22, 5, own ? '#8fd08a' : lit ? '#fff0a8' : '#e8b468', '#5a3412', 2.2); K.label(c, String(no), 0, -20.5, 18, '#3a200a'); });
}
export const postSpot = (x, T) => { const [a, b] = spot(x); return T && T.marks[x] ? [a + 27, b + 6] : [a + 3, b + 10]; };
export function closed(c, e) { const [x0, y0, x1, y1] = street(e); heap(c, (x0 + x1) / 2, (y0 + y1) / 2 + 6, y0 === y1 ? 0.95 : 0.8); }
/** The two ends of a street (numbers of edgeOf). */
export const street = (e) => { const T = TOWN; if (e < 6) { const r = Math.floor(e / 2), k = e % 2; return [T.xs[k], T.ys[r], T.xs[k + 1], T.ys[r]]; } const q = e - 6, col = Math.floor(q / 2), r = q % 2; return [T.xs[col], T.ys[r], T.xs[col], T.ys[r + 1]]; };
export const isSand = (run) => run.end === SAND;

// ---------------------------------------------------------------- cards
/** The card of a rider: what he says, and what of it has been done (after the walk: a tick or a cross). */
export function riderCard(c, b, i, q, { on = false, t = 0, flag = null, marks = [], hear = false, mood = 0 } = {}) {
  K.card(c, b.x, b.y, b.w, b.h, { tone: flag === true ? 'good' : flag === false ? 'bad' : on ? 'sun' : 'paper', r: 12, lw: on ? 3.6 : 2.6 });
  K.inside(c, () => c.rect(b.x + 3, b.y + 3, 46, b.h - 6), () => { camel(c, i, b.x + 26, b.y + b.h - 8, 1.18, t, { dir: 2, glasses: 0.6, blink: (t + i) % 3.4 < 0.12, chew: true }); }); tag(c, i, b.x + 13, b.y + 15, 10);
  richText(c, q.text, b.x + 52, b.y + 5, b.w - 62, b.h - 10, { max: 18, min: 15, marks, style: 'glow' }); if (flag !== null) (flag ? K.tick : K.cross)(c, b.x + b.w - 11, b.y + b.h - 11, 10); if (hear) K.speaker(c, b.x + b.w - 14, b.y + 13, 6);
}
/** The card of a camel of level 3: the camel itself, what it thinks of, and the house it goes to. st: how it is now. */
export function camelCard(c, b, i, k, st, { on = false, t = 0, flag = null, fresh = 0 } = {}) {
  K.card(c, b.x, b.y, b.w, b.h, { tone: flag === true ? 'good' : flag === false ? 'bad' : on ? 'sun' : 'paper', r: 12, lw: on ? 3.6 : 2.6 }); const wide = b.w > 200, x = b.x + (wide ? 62 : 46), y = b.y + b.h - (wide ? 13 : 26);
  if (fresh > 0) K.oval(c, x, y - 26, 44, 34, `rgba(255,222,80,${0.5 * Math.min(1, fresh)})`, null); plainCamel(c, i, x, y, wide ? 1.55 : 1.2, t, st, { dir: 1, blink: (t + i) % 3.4 < 0.12, chew: true }); tag(c, i, b.x + 14, b.y + 15, 10.5);
  const list = [st.dry && 'dry', st.hungry && 'hungry'].filter(Boolean); if (list.length) { const w = 14 + list.length * 32, X = b.x + (wide ? 116 : 94), h = 40, Y = b.y + 7; for (const [dx, dy, r] of [[-7, 34, 4], [-13, 41, 2.6]]) K.oval(c, X + dx, Y + dy, r, r, '#ffffff', '#7a8aa0', 1.4); K.box(c, X, Y, w, h, 18, '#ffffff', '#7a8aa0', 1.8); list.forEach((n, j) => (n === 'dry' ? water(c, X + 23 + j * 32, Y + 20, 1.05) : K.at(c, X + 23 + j * 32, Y + 31, { s: 0.92 }, () => { if (!P.pic(c, 'cn_hay')) PAINT.hay(c); }))); }
  if (wide) building(c, { kind: k.house, level: LEVEL[k.house] || 0 }, b.x + b.w - 41, b.y + b.h - 26, 0.92, 0); K.label(c, `to the ${k.house}`, wide ? b.x + b.w - 14 - (flag !== null ? 14 : 0) : b.x + b.w / 2, b.y + b.h - 13, wide ? 17 : 16, K.TEXT, { max: b.w - 34, align: wide ? 'right' : 'center' }); if (flag !== null) (flag ? K.tick : K.cross)(c, b.x + b.w - 12, b.y + b.h - 12, 10);
}
/** What Salim says, in the free half of the row of cards. */
export function sideCard(c, s, t, hear = true) { const b = { x: 282, y: 4, w: 272, h: 92 }; K.card(c, b.x, b.y, b.w, b.h, { tone: 'sky', r: 12, lw: 2.6 }); K.stampPortrait(c, HOST, b.x + 28, b.y + 46, 20, { t }); richText(c, s, b.x + 54, b.y + 5, b.w - 62, b.h - 10, { max: 17, min: 15 }); }
export function sign(c, b, no, s, { sel = false, used = false, own = false, lit = false, t = 0 } = {}) {
  const lift = sel ? -2 : 0; K.box(c, b.x, b.y + 3, b.w, b.h, 9, 'rgba(70,36,10,.35)', null); K.box(c, b.x, b.y + lift, b.w, b.h, 9, lit ? '#fff0a8' : used ? '#e2cfa8' : sel ? '#ffe08a' : '#f0c078', sel ? '#d8402e' : '#6a4018', sel ? 3.6 : 2.2);
  K.box(c, b.x + 5, b.y + b.h / 2 - 12 + lift, 24, 24, 6, own ? '#8fd08a' : used ? '#c9b083' : '#fff6dc', '#6a4018', 1.8); K.label(c, String(no), b.x + 17, b.y + b.h / 2 + lift + 0.5, 17, '#3a200a'); 
  // a sign with two sentences in a low row: one line for each, so that no single word stands alone in the second line
  const two = b.h < 50 && s.split(/(?<=\.) /); c.font = '800 15px sans-serif'; if (two && two.length === 2 && c.measureText(s).width > b.w - 45) { two.forEach((q, i) => K.label(c, q, b.x + 35, b.y + b.h / 2 + lift + (i ? 8.6 : -8), 15.5, used && !lit ? '#4e3818' : K.TEXT, { align: 'left', max: b.w - 41 })); return; }
  richText(c, s, b.x + 35, b.y + 1 + lift, b.w - 41, b.h - 2, { max: 17, min: 15, col: used && !lit ? '#4e3818' : K.TEXT });
}
export function starHint(c, min, now, t) { K.box(c, 412, 506, 142, 48, 10, 'rgba(255,250,234,.92)', '#a8743c', 1.8); K.star(c, 430, 530, 10.5, now === min ? K.C.yellow : '#efe2bf', INK, 1.8); K.label(c, `${min} ${min === 1 ? 'sign' : 'signs'}`, 446, 522, 16, K.TEXT, { align: 'left' }); K.label(c, 'is enough'.replace('is', min === 1 ? 'is' : 'are'), 446, 541, 15, K.SOFT, { align: 'left' }); }
export function bubble(c, s, x, y, tone = 'paper') { c.font = '800 16px sans-serif'; const w = c.measureText(s).width + 18, X = clamp(x - w / 2, 4, W - 4 - w); K.bubble(c, X, y - 34, w, 25, x, y, { tone, r: 9 }); K.label(c, s, X + w / 2, y - 21, 16); }
/** Sand in the wind; k: 0-1, how much. */
export function storm(c, k, t) { if (k <= 0) return; c.fillStyle = `rgba(226,176,104,${0.4 * k})`; c.fillRect(0, 100, W, 332); c.strokeStyle = `rgba(255,236,190,${0.65 * k})`; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 34; i++) { const y = 106 + (i * 53) % 318, x = ((i * 97 + t * (330 + (i % 5) * 60)) % 700) - 90; c.moveTo(x, y); c.quadraticCurveTo(x + 26, y - 6, x + 54 + (i % 3) * 14, y); } c.stroke(); }
export { hearAt, plate, TAU };
