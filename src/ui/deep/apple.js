// (22/12, turn 142) What a child reads and presses in Hana's Harvest (rules: core/deep/apple.js): one canvas at the top of the screen, over the 3D orchard. While
// fruit falls it is a strip (Hana's order, the basket with its eight places, the clock); between two orders it grows into a card: the new order, what was
// wrong, the three stars. No three.js here (the tests load this file in node); the things in the orchard are ui/deep/apple_art.js.
// Keys: E or Enter closes a card, E gives the basket at once (standing still in a ring does it too), R reads the order again. All of it works with a finger.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { say, again, inBox } from '../landgames.js';
import { stop } from '../speech.js';
import { levelEnd, levelMask, richText } from '../levels.js';
import { ALL_TREES, BOARD, FENCE, GUESTS, LEVELS, LINES, ORDERS, SAY, SEATS, SLOTS, GOLD_NEED, TITLE } from '../../core/deep/apple.js';

/** A picture of the atlas b_apple (its names start with hv_), and whether the atlas is there. */
const cf = (c, name, ...a) => P.pic(c, 'hv_' + name, ...a), got = () => P.has('hv_trough');
const { C, INK, TEXT } = K, KINDS = ['red', 'green', 'pear', 'plum', 'gold'];
/** Hana as the villager looks in the game: a straw hat, a red shirt and green overalls. */
export const HANA = { ...K.LOOKS.farmer, top: '#e2463a', legs: '#6cb04a', cut: 'bob' };
export const STRIP = 164, CARD = 352, W = 560;

// ---------------------------------------------------------------- fruit
/** One fruit around (0, 0), about 44 high. */
function paintFruit(c, kind) {
  P.want('b_apple'); if (got()) { if (kind === 'gold' || kind === 'key') K.oval(c, 0, 1, 27, 27, 'rgba(255,240,150,.55)', null); cf(c, kind); return; }
  if (kind === 'key') { K.oval(c, 0, 1, 25, 25, 'rgba(255,240,150,.55)', null); K.at(c, 0, 0, { r: 0.6 }, () => { K.oval(c, 0, -11, 10, 10, '#ffc62e', INK, 2.4); K.oval(c, 0, -11, 4, 4, '#fff6dc', INK, 2); K.box(c, -3, -1, 6, 24, 2, '#ffc62e', INK, 2); K.box(c, 3, 11, 9, 4.5, 1, '#ffc62e', INK, 1.8); K.box(c, 3, 18, 7, 4.5, 1, '#ffc62e', INK, 1.8); }); return; }
  const leaf = (x, y, r) => K.oval(c, x, y, 8, 4, '#5cae48', INK, 1.8, r), stalk = (x, y, u, v) => K.line(c, [[x, y], [u, v]], '#6a4420', 3.4), shine = (x, y, r = 0.5) => K.oval(c, x, y, 5.5, 3.2, 'rgba(255,255,255,.65)', null, 1, r - 1.2);
  if (kind === 'pear') { stalk(0, -17, 2, -25); K.shape(c, () => { c.moveTo(0, -19); c.bezierCurveTo(11, -19, 8, -5, 14, 3); c.bezierCurveTo(23, 15, 12, 23, 0, 22); c.bezierCurveTo(-12, 23, -23, 15, -14, 3); c.bezierCurveTo(-8, -5, -11, -19, 0, -19); }, '#f2d23c'); leaf(9, -21, -0.4); shine(-8, 5); for (const [x, y] of [[4, 8], [8, 14], [0, 15]]) K.oval(c, x, y, 1.2, 1.2, '#b98a1e', null); return; }
  if (kind === 'plum') { stalk(0, -13, 1, -23); K.oval(c, 0, 4, 15.5, 18, '#7a3fa8'); K.bend(c, [1, -13], [7, 2], [1, 21], '#4f2378', 2); leaf(9, -18, -0.3); shine(-6, -4); return; }
  const [col, line] = { red: ['#e5382c', '#a81e1a'], green: ['#8ccb3c', '#5a8f22'], gold: ['#ffc62e', '#d08c10'], rotten: ['#8a6a3a', '#5a4020'] }[kind] || ['#e5382c', '#a81e1a'];
  if (kind === 'gold') K.oval(c, 0, 2, 27, 27, 'rgba(255,240,150,.55)', null); stalk(0, -9, kind === 'rotten' ? -5 : 2, -22);
  K.shape(c, () => { c.moveTo(0, -11); c.bezierCurveTo(9, -19, 24, -13, 22, 3); c.bezierCurveTo(20, 18, 9, 24, 0, 19); c.bezierCurveTo(-9, 24, -20, 18, -22, 3); c.bezierCurveTo(-24, -13, -9, -19, 0, -11); }, col); K.bend(c, [-6, -11], [0, -7], [6, -11], line, 2.2);
  if (kind === 'rotten') { K.oval(c, 8, 4, 7, 6, '#4e3a1e', null); K.oval(c, -9, 10, 4.6, 4, '#4e3a1e', null); K.oval(c, 9, 4, 3, 2.6, '#a8c25a', null); for (const [x, y] of [[-14, -20], [16, -19]]) { K.oval(c, x, y, 3, 2.4, '#2c2a30', null); K.oval(c, x - 2, y - 3, 3, 1.6, 'rgba(210,230,245,.9)', INK, 1, 0.5); K.oval(c, x + 2, y - 3, 3, 1.6, 'rgba(210,230,245,.9)', INK, 1, -0.5); } } else { leaf(10, -17, -0.35); shine(-11, -2); }
  if (kind === 'gold') K.star(c, 12, 10, 5, '#fff6c8', null, 1, 4, 0.3);
}
const PICS = {};
/** A fruit as a kept picture. size: how high it is. */
export function fruit(c, kind, x, y, size = 30, o = {}) { const l = PICS[kind] || (PICS[kind] = K.layer(64, 64, (d) => K.at(d, 32, 33, {}, () => paintFruit(d, kind)), 1.4)), s = size / 48; K.at(c, x, y, o, () => K.at(c, 0, 0, { s }, () => l.draw(c, -32, -33))); }
/** The basket from the side with eight places; list: the fruit in it. top: the last one has a ring (it goes out first). bad: mark this kind with a cross. */
function basketRow(c, x, y, w, list, { size = 30, top = false, bad = '', t = 0, pop = 1, n = SLOTS } = {}) {
  const gap = (w - 14) / n, h = size + 14; P.want('b_apple'); if (got()) K.at(c, x + w / 2, y + h / 2, { sx: w / 318, sy: h / 45 }, () => cf(c, 'trough')); else { K.box(c, x, y, w, h, 13, '#e2b06a', '#7a4a20', 2.6); K.box(c, x + 5, y + 5, w - 10, h - 10, 9, '#fff1d2', '#c08a48', 1.6); }
  for (let i = 0; i < n; i++) { const u = x + 7 + gap * (i + 0.5), v = y + h / 2; if (list[i]) { const last = i === list.length - 1; if (last && top) K.oval(c, u, v, size * 0.58, size * 0.58, 'rgba(242,138,48,.22)', C.orange, 2.4); fruit(c, list[i], u, v, size, { s: last ? K.pop(K.clamp(pop)) : 1 }); if (bad && list[i] === bad) K.cross(c, u + size * 0.34, v - size * 0.3, 8 + Math.sin(t * 5)); } else K.oval(c, u, v, 4, 4, 'rgba(150,100,50,.25)', null); }
}
/** One basket right for the order, in groups: "3 × plum". */
function groups(c, x, y, goal, size = 34) { let u = x; for (const k of [...KINDS, 'key']) if (goal[k]) { K.label(c, `${goal[k]} ×`, u, y, 20, TEXT, { align: 'left' }); u += 34; fruit(c, k, u + size * 0.45, y - 1, size); u += size + 16; } return u; }

// ---------------------------------------------------------------- the picture of the map of levels, the picture of the place
const small = (c, id, x, y, on, s = 1) => K.at(c, x, y, { s }, () => { if (got()) { if (on) K.oval(c, 0, 3, 27, 20, 'rgba(255,226,90,.75)', C.orange, 3); cf(c, on ? 'basket_on' : 'basket', 0, 2, 1.08); return; } K.shape(c, () => { c.moveTo(-17, -8); c.lineTo(17, -8); c.lineTo(12, 13); c.lineTo(-12, 13); }, on ? '#ffd84a' : '#e2b06a', on ? C.orange : '#7a4a20', on ? 3.4 : 2.4); K.line(c, [[-14, -1], [14, -1]], '#a8713a', 1.8); K.line(c, [[-13, 6], [13, 6]], '#a8713a', 1.8); });
/** The table, the ladder, the barrels and the five baskets; on: the basket with a yellow colour. 300 × 92 from (x, y). */
function places(c, x, y, on) {
  P.want('b_apple'); K.at(c, x, y, {}, () => {
    if (cf(c, 'places', 150, 46)) { for (const [id, u, v, s] of [['on', 30, 20, 1], ['under', 78, 66, 0.86], ['gap', 137, 66, 0.86], ['ladder', 194, 68, 0.72], ['barrels', 268, 69, 0.7]]) small(c, id, u, v, on === id, s); return; }
    K.oval(c, 150, 80, 150, 10, 'rgba(120,170,80,.35)', null); K.box(c, 4, 34, 104, 8, 3, '#c98a4a'); for (const u of [10, 96]) K.box(c, u, 42, 7, 38, 2, '#a86c34'); for (const u of [58]) K.box(c, u - 3, 42, 6, 38, 2, '#a86c34'); small(c, 'on', 30, 20, on === 'on'); small(c, 'under', 80, 66, on === 'under', 0.86); small(c, 'gap', 137, 66, on === 'gap', 0.86);
    K.line(c, [[194, 12], [170, 80]], '#8a5630', 6); K.line(c, [[194, 12], [218, 80]], '#a86c34', 6); for (const [a, h] of [[8, 34], [13, 50]]) K.line(c, [[194 - a, h], [194 + a, h]], '#a86c34', 4); small(c, 'ladder', 194, 68, on === 'ladder', 0.72);
    for (const u of [243, 295]) { K.shape(c, () => { c.moveTo(u - 13, 42); c.quadraticCurveTo(u - 19, 61, u - 13, 80); c.lineTo(u + 13, 80); c.quadraticCurveTo(u + 19, 61, u + 13, 42); }, '#b8743a'); K.oval(c, u, 42, 13, 4, '#d8a060'); K.line(c, [[u - 16, 53], [u + 16, 53]], '#6a6e7a', 3); K.line(c, [[u - 16, 70], [u + 16, 70]], '#6a6e7a', 3); } small(c, 'barrels', 269, 68, on === 'barrels', 0.7);
  });
}
// ---------------------------------------------------------------- level 4: the orchard from above; level 5: the guests in their row
/** A picture with round corners inside the frame that is there already, h high. */
function framed(d, name, h) { d.save(); try { K.box(d, 2, 2, TW - 4, h - 4, 11, '#a9da7c', null); d.clip(); if (!P.scene(d, name, 0, 0, TW, TH)) return false; } finally { d.restore(); } K.box(d, 1, 1, TW - 2, h - 2, 12, null, '#6a9a48', 2.4); return true; }
const LAYERS = {}, FAIRS = {}, TW = 512, TH = 142, spotOfZ = (z) => 36 + (z - FENCE.z0) / (FENCE.z1 - FENCE.z0) * 440, spotOf = (i) => { const [x, z] = ALL_TREES[i]; return [spotOfZ(z), 57 + (FENCE.x1 - x) / (FENCE.x1 - FENCE.x0) * 76]; };
/** One tree of the little picture with what is on it. The thing beside the peach and the apple tree is on its left, because another tree stands close on its right. */
function treePic(d, i, s) {
  const at = spotOf(i), tall = i === s.tall, h = tall ? 62 : 40; let [x, y] = at; K.shadow(d, x, y, 20, 5); cf(d, 'tree', x, y - h * 0.5, h / 80) || K.tree(d, x, y, h); if (i === s.both || i === s.ribbon) { const col = i === s.red ? '#ff3048' : '#2a8cff', v = y - h * 0.24; if (cf(d, 'ribbon', x, v + 3, 1, { col })) { onThe(d, i, s, x, y); return; } for (const k of [-1, 1]) K.poly(d, [[x, v], [x + k * 12, v - 7], [x + k * 12, v + 6]], col, INK, 1.4); K.line(d, [[x - 1, v + 1], [x - 6, v + 11]], col, 3); K.line(d, [[x + 1, v + 1], [x + 6, v + 11]], col, 3); K.oval(d, x, v, 3.4, 3.4, '#ffffff', INK, 1.4); }
  onThe(d, i, s, x, y);
}
function onThe(d, i, s, x, y) {
  if ((i === 4 || i === 0) && i !== s.both && i !== s.ladder) { K.at(d, x, y, { flip: true }, () => onTree(d, i, s, 0, 0)); return; } onTree(d, i, s, x, y);
}
function onTree(d, i, s, x, y) {
  if (i === s.both || i === s.ladder) { const u = x - 21; if (!cf(d, 'ladder', u, y - 16)) { K.line(d, [[u - 5, y + 2], [u + 5, y - 32]], '#8a5630', 3); K.line(d, [[u + 6, y + 4], [u + 16, y - 30]], '#8a5630', 3); for (let n = 0; n < 5; n++) K.line(d, [[u - 3 + n * 2, y - 3 - n * 6.4], [u + 8 + n * 2, y - 1 - n * 6.4]], '#c98a4a', 2.4); } }
  if (i === s.swing && !cf(d, 'swing', x + 20.5, y - 11)) { K.line(d, [[x + 14, y - 22], [x + 13, y - 3]], '#6a4420', 1.8); K.line(d, [[x + 27, y - 22], [x + 28, y - 3]], '#6a4420', 1.8); K.line(d, [[x + 8, y - 22], [x + 31, y - 22]], '#8a5630', 3); K.box(d, x + 10, y - 5, 21, 4.6, 1.5, '#ff4a3a', INK, 1.4); }
  if (i === s.kite) { const u = x + 17, v = y - 33; if (!cf(d, 'kite', u, v + 10)) { K.poly(d, [[u, v - 13], [u + 9, v - 2], [u, v]], '#ffd23a', INK, 1.4); K.poly(d, [[u, v - 13], [u - 9, v - 2], [u, v]], '#ff4d6a', INK, 1.4); K.poly(d, [[u + 9, v - 2], [u, v + 14], [u, v]], '#38b8e8', INK, 1.4); K.poly(d, [[u - 9, v - 2], [u, v + 14], [u, v]], '#7ed957', INK, 1.4); K.bend(d, [u, v + 14], [u + 9, v + 20], [u + 3, v + 31], '#ff4d6a', 2.2); } }
  if (i === s.scarecrow) { const u = x + 25; if (cf(d, 'scarecrow', u, y - 18)) return; K.line(d, [[u, y + 3], [u, y - 20]], '#8a5630', 3); K.line(d, [[u - 12, y - 15], [u + 12, y - 15]], '#e8782a', 5.5); K.box(d, u - 6, y - 17, 12, 12, 2, '#e8782a', INK, 1.4); K.oval(d, u, y - 23, 5.4, 5.4, '#f4dca4', INK, 1.4); K.poly(d, [[u - 9, y - 26], [u + 9, y - 26], [u, y - 35]], '#d9a83a', INK, 1.4); }
}
/** The name board of tree i in the little picture; ok: a right tree, its name stays on top of the green ring. */
function board(d, i, ok = false) { const [u, v] = spotOf(i), k = BOARD[i], m = u + [0, 12, 0, 20, -26, 0][i]; d.font = '800 15px sans-serif'; const n = d.measureText(k).width + 9; K.box(d, m - n / 2, v + 3, n, 16.5, 5, ok ? '#c4efb4' : '#fff6dc', ok ? C.good : '#7a4a20', ok ? 2.2 : 1.4); K.label(d, k, m, v + 11.6, 15, TEXT); }
/** The whole orchard, w wide from (x, y): as the child sees it who comes in through the gate, where Hana stands: north is on the left. on: the right trees (a green ring), bad: the tree that was wrong,
 *  bird: where it sits. Without on it is the picture of the order card: it shows everything and marks nothing. */
export function treeMap(c, x, y, w, s, { on = [], bad = -1, bird = -1, t = 0 } = {}) {
  const id = JSON.stringify(s), l = LAYERS[id] || (Object.keys(LAYERS).length > 5 && Object.keys(LAYERS).forEach((k) => delete LAYERS[k]), LAYERS[id] = K.layer(TW, TH, (d) => {
    P.want('b_apple'); const F = [12, 10, TW - 12, TH - 9], gate = [spotOfZ(4), spotOfZ(9)]; K.box(d, 1, 1, TW - 2, TH - 2, 12, '#a9da7c', '#6a9a48', 2.4); if (!framed(d, 'apple_field', TH)) { for (let i = 0; i < 26; i++) K.grass(d, 20 + K.chance(i) * 470, 20 + K.chance(i + 40) * 112, 0.6, '#86bf5e');
    const post = (u, v) => K.line(d, [[u, v - 5], [u, v + 6]], '#ffffff', 3); K.line(d, [[gate[0], F[3]], [F[0], F[3]], [F[0], F[1]], [F[2], F[1]], [F[2], F[3]], [gate[1], F[3]]], '#ffffff', 2.6); for (let u = F[0]; u <= F[2]; u += 19.5) { post(u, F[1]); if (u < gate[0] || u > gate[1]) post(u, F[3]); } for (let v = 32; v < F[3] - 8; v += 22) { post(F[0], v); post(F[2], v); } for (const u of gate) K.box(d, u - 3, F[3] - 16, 6, 24, 2, '#8a5a2a', INK, 1.4); }
    K.portrait(d, HANA, (gate[0] + gate[1]) / 2, TH - 23, 15); for (const i of [2, 4, 1, 3, 0, 5]) { treePic(d, i, s); board(d, i); }
  }, 1.6)); K.at(c, x, y, {}, () => K.at(c, 0, 0, { s: w / TW }, () => {
    l.draw(c); for (const i of on) { const [u, v] = spotOf(i); const R = i === s.tall ? 40 : 30; K.oval(c, u, v - R * 0.55, 37 + Math.sin(t * 4) * 1.5, R, null, C.good, 4.4); K.tick(c, u - 27, v - R * 1.3, 11); } if (on.length) for (let i = 0; i < 6; i++) board(c, i, on.includes(i)); if (bad >= 0) { const [u, v] = spotOf(bad); K.cross(c, u - 14, v - 36, 11); }
    if (bird >= 0) { const [u, v] = spotOf(bird); K.animal(c, 'bird', u - 6, v - (bird === s.tall ? 44 : 26) + Math.sin(t * 3), 26, { t, shade: false }); }
  }));
}
/** The five guests as they look at the fair. */
export const FACES = { tom: { ...K.LOOKS.grandpa, beard: 'full' }, sam: { ...K.LOOKS.dad, hair: K.HAIR.brown, tash: false, top: '#2f5fa8', cut: 'short', hat: 'straw', hatCol: '#f6c81e' }, finn: { ...K.LOOKS.dad, hair: '#b4b2bc', glasses: true, tash: false, top: '#8a5a34', cut: 'short' }, rose: { ...K.LOOKS.mum, hair: K.HAIR.chestnut, cut: 'bob', hat: 'chef', top: '#f08ab0', gold: false }, anna: { ...K.LOOKS.mum, hair: '#d2402a', cut: 'long', top: '#4aa860' } };
/** The table of the fair in a picture, TW × TH: the guests in their places. on: guests who are right, bad: the seat number that was wrong, joy: they eat. */
export function guestRow(c, x, y, w, seats, { on = [], bad = -1, t = 0, joy = false, h = TH } = {}) {
  K.at(c, x, y, {}, () => K.at(c, 0, 0, { s: w / TW }, () => {
    const back = FAIRS[h] || (FAIRS[h] = K.layer(TW, TH, (c) => {
    P.want('b_apple'); K.box(c, 1, 1, TW - 2, h - 2, 12, '#bfe6f4', '#6a9a48', 2.4); if (framed(c, 'apple_fair', h)) return; K.box(c, 3, h * 0.62, TW - 6, h * 0.38 - 4, 9, '#a9da7c', null); K.bend(c, [6, 8], [TW / 2, 30], [TW - 6, 8], '#ffffff', 2); for (let i = 0; i < 17; i++) { const k = (i + 0.5) / 17, u = 6 + k * (TW - 12), v = 8 + 4 * k * (1 - k) * 11; K.poly(c, [[u - 10, v], [u + 10, v], [u, v + 15]], ['#ff5a5a', '#ffd23a', '#4ac06a', '#4aa8f0', '#ff8ad0'][i % 5], INK, 1.2); }
    }, 1.4)); back.draw(c);
    seats.forEach((g, i) => { const u = 56 + i * 100, ok = on.includes(g), hop = joy ? Math.abs(Math.sin(t * 5 + i)) * 4 : 0; if (ok) K.oval(c, u, 66, 38, 38, 'rgba(90,210,80,.35)', C.good, 4.4); K.stampPortrait(c, FACES[g], u, 66 - hop, 31, { t: t + i, mood: joy ? (Math.sin(t * 6 + i * 2) > 0 ? 'glad' : 'happy') : 'happy', back: '#eaf7fb' }); });
    if (!got()) { K.box(c, 8, 101, TW - 16, 15, 3, '#fff6ea', '#a8713a', 1.8); for (let i = 0; i < 24; i++) if (i % 2) K.box(c, 9 + i * (TW - 18) / 24, 102, (TW - 18) / 24, 13, 0, '#f05a5a', null); } seats.forEach((g, i) => { const u = 56 + i * 100; K.box(c, u - 34, 112, 68, 24, 7, on.includes(g) ? '#c4efb4' : '#fff6dc', '#7a4a20', 1.8); K.label(c, GUESTS[g].name, u, 124.5, 18, TEXT); if (on.includes(g)) K.tick(c, u + 31, 42, 11); if (i === bad) K.cross(c, u + 31, 42, 11); if (joy) fruit(c, ['red', 'pear', 'plum', 'green', 'red'][i], u + 26, 96, 22, { r: Math.sin(t * 6 + i) * 0.2 }); });
  }));
}
const MAPGROUND = {};
function mapScene(c, t = 0) {
  if (!MAPGROUND.art) MAPGROUND.art = K.layer(560, 560, (d) => {
    P.want('b_apple'); if (P.scene(d, 'apple_map')) return;
    K.sky(d, 560, 330); K.sun(d, 492, 118, 24); K.hills(d, 560, 190, 22, '#b4dc92', { seed: 4 }); K.hills(d, 560, 218, 14, '#98cc74', { seed: 9 }); K.meadow(d, 560, 230, 330, '#86c662');
    for (const [x, y, h, k] of [[40, 282, 128, 'red'], [150, 206, 78, 'plum'], [412, 206, 78, 'pear'], [524, 284, 128, 'green'], [282, 184, 58, 'red']]) { K.tree(d, x, y, h); for (const [u, v] of [[-0.2, -0.7], [0.14, -0.78], [0.22, -0.56], [-0.05, -0.55]]) fruit(d, k, x + u * h, y + v * h, h * 0.15); }
    for (const [x, y, k] of [[176, 322, 'red'], [388, 322, 'pear']]) { K.item(d, 'basket', x, y, 58); fruit(d, k, x - 8, y - 14, 22); fruit(d, k, x + 9, y - 15, 22); }
  }); MAPGROUND.art.draw(c); K.clouds(c, t, { y: 106, n: 3, s: 0.8 });
  for (let i = 0; i < 4; i++) { const p = ((t * 0.32 + i * 0.27) % 1), x = [16, 112, 443, 546][i]; fruit(c, ['red', 'plum', 'pear', 'gold'][i], x + Math.sin(p * 5) * 4, 190 + p * 100, 20, { a: K.clamp((1 - p) * 6) * K.clamp(p * 8), r: p * 3 }); }
}
export const MAP = { title: TITLE, look: HANA, music: 'apple', scene: mapScene };
/** The apple is played in the orchard, not on the board: game/minigames.js opens it. */
export const deepGame = null;

// ---------------------------------------------------------------- the strip and the cards
const STYLE = 'body.harvest #clue { visibility:hidden } #harvest { position:fixed; left:50%; top:10px; transform:translateX(-50%); z-index:22; width:min(600px, calc(100vw - 580px)); min-width:min(440px, calc(100vw - 20px)); touch-action:manipulation; cursor:default; filter:drop-shadow(0 5px 9px rgba(50,25,0,.28)) } @media (max-width: 1020px) { #harvest { width:min(560px, calc(100vw - 20px)); top:118px } } @media (max-height: 620px) { #harvest { width:min(470px, calc(100vw - 20px)) } }';
const OUT = { x: 500, y: 52, w: 48, h: 28 }, HEAR = { x: 500, y: 14, w: 48, h: 28 }, wide = (b) => ({ x: b.x - 8, y: b.y - 6, w: b.w + 16, h: b.h + 10 }), GO = { x: 190, y: 281, w: 180, h: 50 };
export const BOXES = { out: OUT, hear: HEAR, go: GO };
/** What stands over the orchard. h: the Harvest; o.leave(): the child stops in the middle, o.sfx(name), o.first. */
export class HarvestView {
  constructor(h, { leave = () => {}, sfx = () => {} } = {}) {
    Object.assign(this, { h, leave, sfx }); this.t = 0; this.since = 0; this.popT = 1; this.note = ''; this.noteT = 0; this.fx = new K.Fx(); this.mask = 0; this.dead = false; this.calm = 0; this.mode = ''; this.sound = { line: '' }; this.goT = 0;
    if (typeof document === 'undefined') return;
    const css = this.css = document.createElement('style'), cv = this.cv = document.createElement('canvas'); css.textContent = STYLE; cv.id = 'harvest'; document.head.appendChild(css); document.body.appendChild(cv); document.body.classList.add('harvest'); this.c = cv.getContext('2d');
    cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(); e.preventDefault(); e.stopPropagation(); this.click((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.width); });
    this.onKey = (e) => { if (e.ctrlKey || e.altKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return; if (this.key(e.code, e.repeat)) { e.preventDefault(); e.stopImmediatePropagation(); } }; addEventListener('keydown', this.onKey, true);
    let last = performance.now(), wait = 0; const loop = (n) => { if (this.dead) return; const dt = Math.min(0.1, (n - last) / 1000); last = n; wait += dt; if (wait > 0.024) { this.step(wait); wait = 0; this.paint(); } this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop);
  }
  /** Is a big card open? The orchard waits behind it. */
  get card() { return this.h.phase !== 'play' && !(this.h.phase === 'read' && this.h.trying && this.h.level < 4); }
  get height() { return this.card && this.h.phase !== 'feast' ? CARD : STRIP; }
  dispose() { if (this.dead) return; this.dead = true; stop(); if (!this.cv) return; cancelAnimationFrame(this.raf); removeEventListener('keydown', this.onKey, true); this.cv.remove(); this.css.remove(); document.body.classList.remove('harvest'); }
  tell(s, sec = 2) { this.note = s; this.noteT = sec; }
  /** What the rules report (Harvest on). */
  event(name, d) {
    const { h } = this;
    if (name === 'order') { this.since = 0; this.calm = 0.5; say(this.sound, d.text, 0.88); if (h.n === 0 && this.tried) this.tell(''); }
    else if (name === 'gust') { this.tell('Gió to hơn rồi: quả rụng nhanh hơn đấy!', 3.5); this.sfx('spell_wind'); }
    else if (name === 'shake') { this.tell('Đúng cây rồi! Nó rung đấy, hứng quả đi!', 3); this.sfx('spell_wind'); } else if (name === 'bird') { this.tell('Con chim ăn vụng tới kìa! Bước lại gần để đuổi nó.', 3.5); this.sfx('tick'); }
    else if (name === 'shoo') { this.tell('Nó bay mất rồi! Táo vàng rơi kìa, hứng nhanh lên!', 2.6); this.sfx('swish'); } else if (name === 'peck') this.sfx('tick'); else if (name === 'feast') { this.since = 0; this.calm = 0.8; this.note = ''; this.sfx('fanfare'); say(this.sound, h.level === 5 ? SAY.eat : SAY.gift, 0.9); }
    else if (name === 'catch' && d.kind === 'key') { this.popT = 0; this.sfx('coin'); this.tell('Chìa khoá của cô Hana đây rồi!', 3); }
    else if (name === 'catch') { this.popT = 0; this.sfx(d.gold ? 'coin' : d.kind === 'rotten' ? 'wrong' : 'pickup'); if (d.kind === 'rotten') this.tell('Táo thối rơi vào giỏ! Mang ra đống ủ bỏ đi con nhé.', 3); else if (d.gold) this.tell('Táo vàng! Cô Hana lúc nào cũng nhận, nhưng nó chiếm một chỗ.', 2.4); }
    else if (name === 'full') { this.tell('Giỏ đầy 8 quả rồi! Bỏ bớt ở đống ủ (compost).', 2.4); this.sfx('tick'); } else if (name === 'tip') this.sfx('swish');
    else if (name === 'check') {
      this.since = 0; this.calm = 0.5; this.note = ''; const good = d.kind === 'right'; this.sfx(good ? 'correct' : 'wrong'); if (good && h.trying) this.tried = true;
      say(this.sound, good ? (h.trying ? SAY.tried : d.line) : d.done ? d.why : d.line, 0.9); if (good) for (const x of [56, 504]) this.fx.sparkle(x, 176, 8, 30, '#ffd84a');
    } else if (name === 'over') { this.since = 0; stop(); }
  }
  /** The three stars, over the orchard until the last words are read. note: what core/levels.js says about the level. */
  end(res) { this.res = res; this.mask = levelMask(res); this.since = 0; if (res.goal) for (const x of [38, 522]) this.fx.sparkle(x, 60, 10, 30, '#ffd84a'); }
  press() { if (this.calm > 0) return true; if (!this.card || this.h.phase === 'over') return false; this.calm = 0.35; this.goT = 0.2; stop(); this.h.close(); if (this.h.level === 4 && this.h.phase === 'play') this.calm = 0.9; return true; }      // level 4: a second quick press of E is not yet the choice of a tree
  /** true: the key is ours and the game behind must not hear it. */
  key(code, repeat = false) {
    if (this.dead || this.h.phase === 'over') return false; if (code === 'KeyR') { if (!repeat) again(this.sound); return true; }
    if (this.card) { if (!['Enter', 'NumpadEnter', 'Space', 'KeyE'].includes(code)) return false; if (!repeat) this.press(); return true; }
    if (code !== 'KeyE') return false; if (!repeat && this.calm <= 0) this.h.act(); return true;
  }
  click(x, y) { if (this.dead || this.h.phase === 'over') return; if (inBox(x, y, wide(HEAR))) { again(this.sound); return; } if (this.h.phase === 'feast') { this.press(); return; } if (this.card) { if (inBox(x, y, wide(GO))) this.press(); return; } if (inBox(x, y, wide(OUT))) { this.leave(); return; } if ((this.h.zone || this.h.under >= 0) && this.calm <= 0) this.h.act(); }
  step(dt) {
    this.t += dt; this.since += dt; this.popT = Math.min(1, this.popT + dt * 4); this.noteT -= dt; this.calm = Math.max(0, this.calm - dt); this.goT -= dt; this.fx.update(dt); const chk = this.h.check;
    if (this.h.phase === 'check' && chk && chk.kind === 'right' && this.since > 3.2) { stop(); this.h.close(); }      // praise goes by itself, a mistake waits until it is read
  }
  paint() {
    const { cv, c } = this, hh = this.height, k = Math.min(2.5, Math.max(1, cv.clientWidth / W * (globalThis.devicePixelRatio || 1))), w = Math.round(W * k), n = Math.round(hh * k); if (cv.width !== w || cv.height !== n) { cv.width = w; cv.height = n; cv.style.aspectRatio = `${W} / ${hh}`; } this.k = k;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, hh); this.draw(c, W, hh, this.t);
  }
  draw(c, w, hh, t = this.t) { if (this.h.phase === 'over') this.ending(c, t); else if (this.h.phase === 'check') this.checked(c, t); else if (this.h.phase === 'feast') this.feast(c, t); else if (this.card) (this.h.level > 3 ? this.order2(c, t) : this.order(c, t)); else this.strip(c, t); this.fx.draw(c); }
  /** The six orders as small baskets: right, wrong, now, still to come. */
  dots(c, x, y) { for (let i = 0; i < ORDERS; i++) { const l = this.h.log[i], u = x + i * 23; if (l) { if (l.ok) K.tick(c, u, y, 9); else K.cross(c, u, y, 9); } else K.oval(c, u, y, 8.5, 8.5, i === this.h.n ? C.yellow : '#efe2c4', i === this.h.n ? C.orange : '#b99a68', 2.4); } }
  strip(c, t) {
    const { h } = this, helped = h.helper, low = h.left < 11 && !h.trying; K.card(c, 3, 3, 554, 154, { r: 16 }); K.stampPortrait(c, HANA, 38, 48, 27, { t, mood: low ? 'sad' : 'happy' });
    richText(c, h.o.text, 74, h.level > 3 ? 8 : 10, 416, 76, { max: h.level > 3 ? 20 : 21, min: 15, marks: h.fixed && h.marks && h.marks.length ? h.marks : h.fixed || helped ? h.o.marks : [], style: h.fixed ? 'glow' : 'line' }); K.hearButton(c, HEAR); K.button(c, OUT, 'Thoát', { px: 13, r: 8 });
    basketRow(c, 12, 88, 316, h.basket, { size: 29, top: h.zone === 'compost', bad: h.fixed ? 'rotten' : '', t, pop: this.popT });
    if (h.trying) K.label(c, 'Tập thử, chưa tính giờ', 442, 101, 15, C.good, { max: 210 }); else { K.timeBar(c, 338, 102, 158, h.left / h.all, { h: 14, t }); K.label(c, `${Math.ceil(h.left)} s`, 526, 102, 17, low ? C.bad : TEXT, { max: 48 }); }
    if (!h.trying) this.dots(c, 352, 122); if (!h.trying) { fruit(c, 'gold', 503, 121, 20); K.label(c, `${h.golds}/${GOLD_NEED}`, 532, 122, 15, TEXT); }
    const z = h.zone, ready = z && h.ready(z), who = h.level === 5 && SEATS.includes(z) ? `Đây là ${GUESTS[h.scene.seats[SEATS.indexOf(z)]].name}. ` : '', hint = this.noteT > 0 && this.note ? this.note : h.level > 3 && !z ? this.hint2() : z === 'compost' ? (h.basket.length ? 'Đứng yên: quả trên cùng (viền cam) sẽ được bỏ ra.' : 'Đây là đống ủ. Giỏ của con đang trống.') : ready ? (who ? who + 'Đứng yên để đưa giỏ, hoặc nhấn E.' : 'Đứng yên để đặt giỏ, hoặc nhấn E.') : z ? (h.basket.length ? 'Giỏ này cô xem rồi. Con sửa lại đã nhé!' : who + 'Giỏ đang trống. Con đi hứng quả đã!') : h.basket.length >= SLOTS ? 'Giỏ đầy rồi. Mang đi thôi!' : h.trying && !h.basket.length ? 'Chạy tới bóng tròn trên đất và đứng đó: quả sẽ rơi vào giỏ trên đầu.' : h.level === 3 ? 'Hứng đủ rồi thì đứng yên trước đúng cái giỏ cô nói.' : 'Hứng đủ rồi thì mang lại vòng tròn cạnh cô Hana.';
    K.label(c, hint, 280, 145, 14.5, this.noteT > 0 && this.note ? '#b0501a' : K.SOFT, { max: 530, weight: 700 });
  }
  /** What to do now, levels 4 and 5, outside the rings. */
  hint2() {
    const { h } = this, full = h.basket.length >= SLOTS; if (full) return 'Giỏ đầy rồi. Mang đi, hoặc bỏ bớt ở đống ủ (compost)!'; if (h.level === 5) return h.bird.state === 'down' ? 'Con chim đang ăn vụng: bước lại gần là nó bay.' : h.o.place === 'hana' ? 'Giỏ cuối: hứng đủ rồi thì mang lại cho cô Hana.' : 'Hứng đủ rồi thì mang tới bàn, đứng yên trước mặt đúng người.';
    if (h.under >= 0 && !h.open.includes(h.under)) return h.under === h.spent || h.found ? 'Muốn chọn đúng cây này thì nhấn E. Không thì đi tìm cây khác.' : 'Đứng yên để chọn cây này, hoặc nhấn E. Chưa chắc thì đi tiếp!'; if (h.bird.state === 'down') return 'Con chim đang ăn vụng: bước lại gần là nó bay.';
    return h.open.length ? (h.o.trees.length > h.open.length ? 'Hứng ở cây này xong rồi, còn phải tới cây khác không? Đọc lại nhé!' : h.o.key && !h.basket.includes('key') ? 'Chìa khoá đâu nhỉ? Tìm quanh gốc cây đi con!' : 'Đứng gần cây thì nó rung tiếp. Đủ rồi thì mang lại cho cô Hana.') : 'Cây nào đây? Chạy tới đứng yên dưới gốc cây đó.';
  }
  /** The order card of levels 4 and 5: the sentence, and under it the orchard or the guests, with nothing marked. */
  order2(c, t) {
    const { h } = this, k = K.pop(K.clamp(this.since / 0.28)), { part } = h.o, big = part === 'final' || part === 'key' || part === 'feast', vi = { try: 'Tập thử thôi, chưa tính giờ đâu!', key: 'Đứng yên dưới đúng cây, chìa khoá sẽ rơi ra!', final: 'Đơn lớn! Có khi phải tới hai cây đấy.', sheep: 'Cừu ăn mất rồi! Còn thiếu mấy quả nhỉ?', share: 'Một giỏ cho hai người: đưa ai trong hai cũng được.', feast: 'Giỏ cuối, cho cả bàn: mang lại cho cô Hana!' }[part] || (h.level === 4 ? 'Cây nào đây? Đồng hồ đang chờ con đọc.' : 'Cô nói về ai? Đồng hồ đang chờ con đọc.');
    K.at(c, 280, 170, { s: Math.max(0.02, k) }, () => K.at(c, -280, -170, {}, () => {
      K.card(c, 4, 22, 552, 322, { r: 20, lw: 4 }); K.stampPortrait(c, HANA, 46, 86, 31, { t, mood: this.since < 2.6 ? 'talk' : 'happy' }); K.box(c, 92, 50, 402, 78, 14, '#ffffff', '#6a4420', 2.6); K.poly(c, [[95, 78], [80, 88], [95, 98]], '#ffffff', null); K.line(c, [[92, 77], [79, 88], [92, 99]], '#6a4420', 2.6); K.ribbon(c, h.trying ? 'First try' : `Basket ${h.n + 1} of ${ORDERS}`, 280, 24, { px: 23, col: big ? C.red : C.orange });
      richText(c, h.o.text, 102, 53, 384, 72, { max: 24, min: 16, marks: h.helper ? h.o.marks : [], style: 'line' }); K.hearButton(c, HEAR); if (h.level === 4) treeMap(c, 24, 134, 512, h.scene, { bird: h.o.bird === undefined ? -1 : h.o.bird, t }); else guestRow(c, 24, 134, 512, h.scene.seats, { t }); this.dots(c, 37, 307); K.para(c, vi, 382, 283, 162, 50, { max: 15, min: 13, col: K.SOFT }); K.button(c, GO, 'Go!', { key: 'E', tone: 'green', px: 23, state: this.goT > 0 ? 'pressed' : 'normal' });
      if (part === 'sheep') K.animal(c, 'sheep', 523, 126, 46, { t, mood: 'glad' });
    }));
  }
  /** Level 4: the bird is sorry. Level 5: everybody eats. A strip, so that the orchard behind it is seen. */
  feast(c, t) {
    const { h } = this, k = K.pop(K.clamp(this.since / 0.3)); K.at(c, 280, 80, { s: Math.max(0.02, k) }, () => K.at(c, -280, -80, {}, () => {
      K.card(c, 3, 3, 554, 154, { r: 16, tone: 'good' }); if (h.level === 5) { guestRow(c, 14, 10, 384, h.scene.seats, { t, joy: true }); K.stampPortrait(c, HANA, 478, 42, 30, { t, mood: 'glad' }); K.para(c, SAY.eat, 404, 74, 146, 52, { max: 16, min: 15 }); K.para(c, 'Hội mùa bắt đầu! Nhấn E để xem tiếp.', 14, 122, 384, 28, { max: 15, min: 13, col: K.SOFT }); }
      else { K.animal(c, 'bird', 66, 122, 84, { t, mood: 'glad', hop: Math.abs(Math.sin(t * 4)) * 0.2 }); K.oval(c, 492, 76, 40 + Math.sin(t * 4) * 3, 40, 'rgba(255,226,110,.6)', null); fruit(c, 'gold', 492, 76, 58, { r: Math.sin(t * 3) * 0.12 }); K.para(c, SAY.gift, 128, 22, 310, 66, { max: 24, min: 17 }); K.para(c, 'Chim xin lỗi con và tặng một quả táo vàng! Nhấn E để xem tiếp.', 128, 96, 310, 46, { max: 16, min: 14, col: K.SOFT }); }
    }));
  }
  order(c, t) {
    const { h } = this, k = K.pop(K.clamp(this.since / 0.28)), final = h.o.part === 'final'; K.at(c, 280, 170, { s: Math.max(0.02, k) }, () => K.at(c, -280, -170, {}, () => {
      K.card(c, 4, 22, 552, 322, { r: 20, lw: 4 }); K.ribbon(c, `Basket ${h.n + 1} of ${ORDERS}`, 280, 24, { px: 23, col: final ? C.red : C.orange }); K.stampPortrait(c, HANA, 66, 118, 42, { t, mood: this.since < 2.6 ? 'talk' : 'happy' }); K.box(c, 126, 56, 368, 132, 16, '#ffffff', '#6a4420', 2.6); K.poly(c, [[129, 110], [113, 122], [129, 134]], '#ffffff', null); K.line(c, [[126, 109], [112, 122], [126, 135]], '#6a4420', 2.6);
      richText(c, h.o.text, 138, 62, 342, 120, { max: 26, min: 18, marks: h.helper ? h.o.marks : [], style: 'line' }); K.hearButton(c, HEAR); this.dots(c, 222, 210);
      const vi = final ? 'Đơn lớn! Gió thổi mạnh, quả rụng nhanh hơn. Đọc hết câu rồi hãy chạy.' : 'Con cứ đọc hết câu, đồng hồ đang chờ. Đọc xong thì chạy đi hứng quả!'; K.para(c, vi, 40, 226, 480, 48, { max: 17, min: 14, col: K.SOFT }); K.button(c, GO, 'Go!', { key: 'E', tone: 'green', px: 23, state: this.goT > 0 ? 'pressed' : 'normal' });
    }));
  }
  checked(c, t) {
    const { h } = this, d = h.check, ok = d.kind === 'right', sheep = d.kind === 'sheep' || h.o.part === 'sheep' && d.kind === 'guest', late = h.level > 3, k = K.pop(K.clamp(this.since / 0.28)), third = h.level === 3, [title, col] = ok ? [h.trying ? 'Well done!' : 'Right!', C.good] : !d.done ? ['Look again', C.orange] : d.kind === 'time' ? ['Time is up', C.bad] : ['Not this time', C.bad];
    K.at(c, 280, 170, { s: Math.max(0.02, k) }, () => K.at(c, -280, -170, {}, () => {
      K.card(c, 4, 22, 552, 322, { r: 20, lw: 4, tone: ok ? 'good' : 'paper' }); K.ribbon(c, title, 280, 24, { px: 23, col }); if (d.kind === 'tree') K.at(c, 58, 80, { s: 0.9 }, () => K.animal(c, 'bird', 0, 2, 56, { t, mood: 'glad' })); else if (sheep) K.at(c, 58, 80, { s: 0.78 }, () => K.animal(c, 'sheep', 0, 0, 70, { t, mood: 'talk' })); else K.stampPortrait(c, HANA, 58, ok ? 92 : 66, ok ? 34 : 25, { t, mood: ok ? 'glad' : this.since < 2 ? 'talk' : 'happy' }); K.hearButton(c, HEAR);
      K.para(c, ok && h.trying ? SAY.tried : d.kind === 'lost' && !d.counts.rotten ? 'That was not what I needed.' : d.line, 98, 50, 392, 38, { max: 21, min: 16, align: 'left' });
      if (ok) { K.para(c, h.o.text, 98, 88, 440, 56, { max: 17, min: 15, align: 'left', col: K.SOFT }); basketRow(c, 92, 154, 376, d.basket, { size: 34, t }); if (!h.trying) { K.label(c, `+${d.pts} điểm`, 280, 232, 27, C.good); K.label(c, h.fixed ? 'Đúng sau khi sửa.' : d.gold ? 'Đúng ngay lần đầu, có cả táo vàng!' : 'Đúng ngay lần đầu!', 280, 262, 16, K.SOFT, { weight: 700 }); } else K.para(c, 'Giờ mới tính giờ và tính điểm. Hứng thừa quả thì mang ra đống ủ (compost heap) nhé!', 60, 216, 440, 60, { max: 18, min: 15, col: K.SOFT }); }
      else if (!d.done) { K.box(c, 24, 94, 512, 74, 12, '#fff8e2', '#d8b26a', 2); richText(c, h.o.text, 36, 96, 488, 70, { max: 21, min: 15, marks: d.marks, align: 'center' }); K.label(c, 'Giỏ của con:', 30, 200, 16, K.SOFT, { align: 'left', weight: 700 }); basketRow(c, 134, 178, 394, d.basket, { size: 34, bad: d.counts.rotten ? 'rotten' : '', t }); K.para(c, d.z === 'tree' ? 'Chưa đúng cây rồi. Tìm cây có thứ tô vàng, rồi đứng yên dưới gốc nhé.' : h.level === 5 && h.trying && ![h.o.place].flat().includes(d.z) ? 'Chưa đúng người rồi. Đọc tên trên đầu từng người nhé!' : d.kind === 'rotten' ? 'Mang ra đống ủ: quả trên cùng ra trước, bỏ tới khi hết quả thối.' : 'Con được sửa một lần. Đọc lại những chữ tô vàng, thiếu thì hứng thêm, thừa thì bỏ ở đống ủ.', 34, 232, 492, 48, { max: 16, min: 14, col: K.SOFT }); }
      else {
        K.box(c, 24, late ? 88 : 90, 512, late ? 52 : 54, 12, '#fff8e2', '#d8b26a', 2); richText(c, h.o.text, 34, late ? 88 : 91, 492, late ? 51 : 52, { max: 18, min: 15, marks: d.marks, align: 'center' }); K.para(c, h.o.why, 30, late ? 142 : 146, 500, late ? 43 : 44, { max: late ? 17 : 18, min: 15, col: '#1f7a34' });
        if (late) { K.label(c, h.o.closed ? 'Đáp án:' : 'Ví dụ:', 28, 200, 15, K.SOFT, { align: 'left', weight: 700 }); { const all = [...KINDS, 'key'].map((k) => [k, k === 'key' ? (h.o.key ? 1 : 0) : h.o.goal[k] || 0]).filter((q) => q[1]), two = all.length > 2; all.forEach(([k, n], i) => groups(c, 22 + (i % 2) * 77, two ? 228 + Math.floor(i / 2) * 36 : 234, { [k]: n }, 27)); } if (h.level === 4) treeMap(c, 200, 186, 336, h.scene, { on: h.o.trees, bad: d.kind === 'tree' ? d.tree : -1, bird: h.o.bird === undefined ? -1 : h.o.bird, t }); else guestRow(c, 200, 186, 336, h.scene.seats, { on: h.o.who[0] === 'hana' ? h.scene.seats : h.o.who, bad: d.kind === 'guest' ? SEATS.indexOf(d.z) : -1, t }); }
        else if (third) { K.label(c, h.o.closed ? 'Đáp án:' : 'Ví dụ:', 28, 204, 15, K.SOFT, { align: 'left', weight: 700 }); groups(c, 28, 236, h.o.goal, 28); places(c, 240, 182, h.o.place); } else { K.label(c, 'Giỏ của con', 28, 210, 15, K.SOFT, { align: 'left', weight: 700 }); basketRow(c, 120, 192, 330, d.basket, { size: 24, bad: d.counts.rotten ? 'rotten' : '', t }); K.label(c, h.o.closed ? 'Đáp án' : 'Ví dụ', 28, 254, 15, K.SOFT, { align: 'left', weight: 700 }); groups(c, 124, 254, h.o.goal, 32); K.tick(c, 480, 254, 12); }
      }
      K.button(c, GO, d.done ? 'Go on' : 'Try again', { key: 'E', tone: 'green', px: 21, state: this.goT > 0 ? 'pressed' : 'normal' });
    }));
  }
  ending(c, t) {
    const { res, h } = this; if (!res) return; const five = h.level === 5 && res.goal;
    if (five) { K.bend(c, [4, 6], [280, 58], [556, 6], '#ffffff', 2.4); for (let i = 0; i < 18; i++) { const k = (i + 0.5) / 18, u = 4 + k * 552, v = 6 + 4 * k * (1 - k) * 26; K.poly(c, [[u - 11, v], [u + 11, v], [u + Math.sin(t * 2 + i) * 2, v + 19]], ['#ff5a5a', '#ffd23a', '#4ac06a', '#4aa8f0', '#ff8ad0'][i % 5], INK, 1.4); } [...h.scene.seats, 'hana'].forEach((g, i) => K.stampPortrait(c, FACES[g] || HANA, i % 2 ? 524 : 36, 96 + Math.floor(i / 2) * 78 - Math.abs(Math.sin(t * 4 + i)) * 5, 30, { t: t + i, mood: 'glad' })); }
    else if (h.level === 4 && res.goal) { K.animal(c, 'bird', 36, 290, 66, { t, mood: 'glad', hop: Math.abs(Math.sin(t * 4)) * 0.2 }); fruit(c, 'key', 526, 262, 50, { r: Math.sin(t * 2) * 0.2 }); }
    levelEnd(c, LEVELS[h.level - 1], { title: res.goal ? (five ? 'What a lovely fair!' : 'A great harvest!') : 'Good try!', line: `Hana liked ${res.right} of your ${ORDERS} baskets.`, mask: this.mask, pts: res.pts, k: this.since * 1.6, t, x: 70, y: 40, w: 420, h: 254 }); }
}
/** What Hana says before the fruit falls: short after the first time. */
export function talk(lv) {
  const row = LEVELS[lv.level - 1], how = { 3: LINES.how3, 4: LINES.how4, 5: LINES.how5 }[lv.level] || LINES.how, idea = { en: row.idea.en, vi: row.idea.vi }; return (lv.first ? (lv.level === 1 ? [LINES.hello, how, idea] : lv.level === 4 ? [idea, how, LINES.bird4] : lv.level > 2 ? [idea, how] : [idea, LINES.heap]) : [idea]).map((x) => ({ who: 'Hana', ...x }));
}
