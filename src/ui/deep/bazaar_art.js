// (22/12, turn 142) The pictures of Bazaar Bargain with levels: the street, the stall with six baskets, the tray, the money mat with the coins, the
// morning paper, the notes at noon. Only drawing; the rules are in ui/deep/bazaar.js. What stands still is painted once (K.layer).
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { sayCard, richText, hearAt, levelEnd, levelMask } from '../levels.js';
import * as S from '../../core/deep/bazaar.js';

const { C, INK, TEXT, clamp, ease, chance } = K, DESK = 206, REST = 290, BUY = { x: 74, y: 262, h: 196 };
/** Everything that can be pressed: the same boxes for the finger and for the picture. */
export const AT = {
  good: (i) => ({ x: 7 + i * 91, y: 208, w: 91, h: 134 }), tray: (k) => ({ x: 19 + k * 87.4, y: 362, w: 85, h: 112 }), slot: (k) => ({ x: 132 + k * 137, y: 396, w: 130, h: 84 }),
  coin: (i) => ({ x: 14 + i * 107.2, y: 404, w: 103, h: 80 }), hand: (k) => ({ x: 254 + (k % 6) * 48, y: 288 + Math.floor(k / 6) * 48, w: 46, h: 46 }),
  undo: { x: 14, y: 494, w: 70, h: 56 }, sorry: { x: 94, y: 494, w: 176, h: 56 }, pencil: { x: 94, y: 494, w: 218, h: 56 }, go: { x: 324, y: 494, w: 222, h: 56 },
};
const midGood = (i) => AT.good(i).x + 45.5, round = (x, y, w, h, r) => (c) => { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); };
export const picOf = (id) => (id === 'loaf of bread' ? 'bread' : id), nameOf = (g) => (g.en === 'loaf of bread' ? 'bread' : g.en);

// ---------------------------------------------------------------- the street and the stall
/** A house of the desert town: flat or with a dome. */
function mudHouse(c, x, y, w, h, col, { dome = '', door = 0, seed = 0 } = {}) {
  const e = K.darker(col, 0.38);
  if (dome) K.shape(c, () => { c.moveTo(x + w * 0.18, y - h); c.bezierCurveTo(x + w * 0.1, y - h - w * 0.42, x + w * 0.42, y - h - w * 0.4, x + w / 2, y - h - w * 0.62); c.bezierCurveTo(x + w * 0.58, y - h - w * 0.4, x + w * 0.9, y - h - w * 0.42, x + w * 0.82, y - h); }, dome, e, 2);
  K.box(c, x, y - h, w, h + 3, 2, col, e, 2); c.fillStyle = K.darker(col, 0.12); c.fillRect(x + w * 0.72, y - h + 1, w * 0.28 - 1, h); c.fillStyle = K.lighter(col, 0.3); c.fillRect(x + 2, y - h + 2, w - 4, 4);
  for (let i = 0; i < 3; i++) if (chance(seed + i) > 0.25) K.shape(c, () => { const a = x + w * (0.16 + i * 0.27), b = y - h * 0.62; c.moveTo(a, b + 12); c.lineTo(a, b + 3); c.arc(a + 4, b + 3, 4, Math.PI, 0); c.lineTo(a + 8, b + 12); }, '#7a4c34', e, 1.4);
  if (door) K.shape(c, () => { const a = x + w * door; c.moveTo(a, y + 2); c.lineTo(a, y - 20); c.quadraticCurveTo(a, y - 30, a + 9, y - 33); c.quadraticCurveTo(a + 18, y - 30, a + 18, y - 20); c.lineTo(a + 18, y + 2); }, '#6e4630', e, 1.6);
}
/** The town and the street; foot: where the houses stand. */
export function street(c, foot = 176, deep = 60) {
  if (P.scene(c, 'bazaar_town', 0, foot - 328, 560, 730)) return;      // (turn 150) made in Blender: tools/boards/scenes_desert.py
  K.sky(c, 560, foot + 20, '#79c6e8', '#cfeaf0', '#ffe9c0'); K.sun(c, 128, foot - 128, 15); K.cloud(c, 250, foot - 118, 0.7, '#ffffff', '#e4eef2', 0.95); K.cloud(c, 470, foot - 134, 0.6, '#ffffff', '#e4eef2', 0.95);
  K.hills(c, 560, foot - 34, 14, '#f2cf92', { seed: 2, deep: 60 });
  mudHouse(c, -14, foot, 62, 60, '#eec58e', { dome: '#5fb0b8', door: 0.55, seed: 3 }); mudHouse(c, 110, foot, 66, 50, '#f3d4a4', { door: 0.3, seed: 8 }); mudHouse(c, 172, foot, 76, 72, '#e8b884', { dome: '#e08a5a', seed: 12 });
  mudHouse(c, 252, foot, 62, 44, '#f3d4a4', { door: 0.5, seed: 15 }); mudHouse(c, 308, foot, 84, 76, '#ecc18c', { seed: 21 }); mudHouse(c, 388, foot, 64, 48, '#f6dbb0', { door: 0.35, seed: 24 }); mudHouse(c, 448, foot, 120, 66, '#e8b884', { dome: '#5fb0b8', door: 0.7, seed: 30 });
  c.fillStyle = '#f3d6a0'; c.fillRect(0, foot - 2, 560, deep); c.fillStyle = '#e6c088'; c.fillRect(0, foot - 2, 560, 3); for (let i = 0; i < 30; i++) K.oval(c, chance(i) * 560, foot + 8 + chance(i + 50) * (deep - 14), 5 + chance(i + 9) * 7, 1.4, '#e4bd84', null);
  K.palm(c, 16, foot + 14, 122, {}); K.palm(c, 540, foot + 14, 96, {});
}
/** The counter: its top for the baskets, a woven rug, the board under it. */
export function counter(c) {
  if (P.scene(c, 'bazaar_desk', 0, DESK, 560, 356)) return;
  c.fillStyle = '#c58a4e'; c.fillRect(0, DESK, 560, 140); c.fillStyle = 'rgba(80,36,10,.28)'; c.fillRect(0, DESK, 560, 5); for (let i = 1; i < 5; i++) K.line(c, [[0, DESK + i * 22], [560, DESK + i * 22]], '#ac7440', 1.6); K.line(c, [[0, DESK], [560, DESK]], INK, 2.6);
  c.fillStyle = '#b5443a'; c.fillRect(0, 346, 560, 214); c.fillStyle = '#8f2f30'; c.fillRect(0, 346, 560, 7);
  for (const y of [548, 366]) for (let i = 0; i < 24; i++) { const x = i * 24.4; K.poly(c, [[x, y], [x + 12.2, y - 9], [x + 24.4, y], [x + 12.2, y + 9]], i % 2 ? '#f2b84a' : '#3f9a94', null); }
  for (const y of [379, 535]) K.line(c, [[0, y], [560, y]], '#f6deb0', 2.4); for (let i = 0; i < 12; i++) for (const y of [410, 456, 502]) K.star(c, 24 + i * 47 + (y === 456 ? 23 : 0), y, 6, '#c9584a', null, 1, 4, 0.4);
  K.box(c, -6, 341, 572, 12, 4, '#d99d5c');
}
/** How the goods lie in a basket or on a crate: [dx, dy, size, turn]. */
const SHOW = {
  apple: [[-17, -14, 41, -0.2], [17, -14, 41, 0.15], [0, -5, 46, 0]], egg: [[-20, -10, 35, -0.2], [0, -17, 35, 0], [20, -10, 35, 0.2], [-10, -2, 37, -0.1], [11, -2, 37, 0.12]], carrot: [[-19, -12, 53, -0.35], [16, -12, 53, 0.3], [0, -7, 57, 0]], 'loaf of bread': [[-12, -20, 49, -0.12], [13, -18, 49, 0.12], [0, -4, 58, 0]],
  fish: [[2, -18, 57, -0.1], [-3, -1, 62, 0.05]], orange: [[-17, -14, 41, -0.2], [17, -14, 41, 0.2], [0, -5, 46, 0]], lemon: [[-17, -15, 43, -0.5], [17, -14, 43, 0.3], [0, -4, 48, 0]],
}, CRATE = { melon: 62, cake: 60, basket: 62, candle: 56, teapot: 62 };
/** Exactly n things: the baskets of level 3 can be counted. */
const PILE = [[], [[0, -4]], [[-15, -4], [15, -4]], [[-15, -4], [15, -4], [0, -26]], [[-15, -4], [15, -4], [-15, -28], [15, -28]], [[-24, -4], [0, -4], [24, -4], [-13, -28], [13, -28]], [[-24, -4], [0, -4], [24, -4], [-24, -28], [0, -28], [24, -28]]];
function basket(c, x, back) {
  if (P.pic(c, back ? 'bz_basket' : 'bz_basket~front', x, REST + 1)) return;
  if (back) { K.oval(c, x, REST - 21, 40, 9, '#8a5426'); return; }
  const trace = () => { c.moveTo(x - 41, REST - 21); c.quadraticCurveTo(x, REST - 9, x + 41, REST - 21); c.lineTo(x + 34, REST); c.quadraticCurveTo(x, REST + 6, x - 34, REST); };
  K.shape(c, trace, '#d9a35c'); K.inside(c, trace, () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) K.box(c, x - 46 + i * 11 + (j % 2) * 5.5, REST - 17 + j * 8, 7.5, 4.6, 2, '#b67c3c', null); }); K.shape(c, trace, null);
  K.bend(c, [x - 41, REST - 21], [x, REST - 8], [x + 41, REST - 21], INK, 7); K.bend(c, [x - 41, REST - 21], [x, REST - 8], [x + 41, REST - 21], '#eebd78', 3.4);
}
/** A small crate with a cloth over it, 82 wide (s = 1): goods lie on it. False while its picture is not there. */
export const stand = (c, x, y, col, s = 1) => P.pic(c, 'bz_crate', x, y, s, { col });
/** One place on the counter: the goods, the price tag with coin, name and number key. n: how many are left (null: plenty). */
export function place(c, gd, i, { n = null, on = '', best = false } = {}) {
  const x = midGood(i), name = picOf(gd.en), heap = !!SHOW[gd.en]; K.shadow(c, x, REST + 1, 43, 6, 0.25);
  if (heap) { basket(c, x, true); if (n === null) for (const [dx, dy, z, r] of SHOW[gd.en]) K.item(c, name, x + dx, REST - 14 + dy - z * 0.4, z, { r }); else for (const [dx, dy] of [...(PILE[n] || PILE[6])].reverse()) K.item(c, name, x + dx, REST - 26 + dy, 34); basket(c, x, false); }
  else { const col = ['#3f9a94', '#e2873a', '#7a5ab0', '#4a86c0', '#c8506a'][(gd.price + gd.en.length) % 5]; if (!stand(c, x, REST + 1, col)) { K.box(c, x - 37, REST - 17, 74, 18, 3, '#c98f52'); K.shape(c, () => { c.moveTo(x - 41, REST - 19); c.lineTo(x + 41, REST - 19); c.lineTo(x + 38, REST - 9); for (let k = 0; k < 5; k++) c.quadraticCurveTo(x + 38 - (k + 0.5) * 15.2, REST - 1, x + 38 - (k + 1) * 15.2, REST - 9); }, col); K.line(c, [[x - 36, REST - 14.5], [x + 36, REST - 14.5]], K.lighter(col, 0.5), 1.8); }
    if (n === null) { const z = CRATE[gd.en]; if (gd.en === 'candle') { K.item(c, name, x - 17, REST - 42, 50); K.item(c, name, x + 17, REST - 45, 56); } else K.item(c, name, x, REST - 18 - z * 0.45, z); } else for (const [dx, dy] of [...(PILE[n] || PILE[6])].reverse()) K.item(c, name, x + dx, REST - 29 + dy, 32); }
  if (n === 0) K.at(c, x, REST - 42, { r: -0.08 }, () => { K.box(c, -38, -15, 76, 30, 5, '#fff4d8', '#a83a28', 2.6); K.label(c, 'Sold out', 0, 1, 15.5, '#a83a28'); });
  K.box(c, x - 43, 298, 86, 42, 8, on ? '#ffe28a' : '#fffaec', on ? '#c8501e' : INK, on ? 3.4 : 2.2); K.keycap(c, String(i + 1), x - 27, 310, 9.5); K.label(c, String(gd.price), x + 4, 310.5, 21); money(c, 0, x + 26, 310, 8.5); K.label(c, nameOf(gd), x, 330, 15.5, '#5a3410');
  if (n > 0) K.badge(c, n, x + 34, REST - 12, 12, '#3f7a8c'); if (best) { K.star(c, x - 32, REST - 62, 15, C.yellow, INK, 2.6); }
}
/** A toy coin with its number; 0: without a number (a price). */
const METAL = { 0: ['#f0c85a', '#a87820'], 1: ['#d98c56', '#8a4a22'], 2: ['#d5dbe2', '#6f7a86'], 5: ['#f3cd5c', '#a87820'], 10: ['#8fd0c0', '#2f7f70'], 20: ['#c3a4e6', '#6a4a9a'] };
export function money(c, v, x, y, r) { const [a, b] = METAL[v]; if (!v && P.has('bz_coin') && K.item(c, 'coin', x, y, r * 2.3)) return; if (P.pic(c, 'bz_coin', x, y + 0.4, r / 49, { col: a })) { if (v) K.label(c, String(v), x, y + 0.5, r * (v > 9 ? 0.86 : 1.04), '#3a2010', { halo: K.lighter(a, 0.55) }); return; } K.oval(c, x, y + r * 0.14, r, r, b, null); K.oval(c, x, y, r, r, a, INK, Math.max(1.6, r * 0.11)); K.oval(c, x, y, r * 0.76, r * 0.76, K.lighter(a, 0.3), b, Math.max(1, r * 0.07)); if (v) K.label(c, String(v), x, y + 0.5, r * (v > 9 ? 0.82 : 1), '#3a2010'); }
/** The note a customer pays with. */
export function bill(c, n, x, y, r = 0, s = 1) { const col = { 5: '#e8c9a0', 10: '#9ed49a', 20: '#9cc4ea', 50: '#f0b07a' }[n], d = K.darker(col, 0.35); K.at(c, x, y, { r, s }, () => { K.box(c, -43, -23, 86, 46, 6, col); K.box(c, -38, -18, 76, 36, 4, null, d, 1.8); for (const k of [-1, 1]) K.star(c, k * 28, 0, 6, d, null); K.oval(c, 0, 0, 19, 16, '#fffdf0', d, 1.8); K.label(c, String(n), 0, 1, 23); }); }
/** A small pencil. */
export const pencilPic = (c, x, y, s = 1) => K.at(c, x, y, { r: -0.7, s }, () => { K.box(c, -14, -4.5, 22, 9, 1.5, '#f2b434', INK, 2); K.box(c, -19, -4.5, 6, 9, 2, '#e88a9a', INK, 2); K.poly(c, [[8, -4.5], [17, 0], [8, 4.5]], '#ffe6c2', INK, 2); K.poly(c, [[14, -1.6], [17.4, 0], [14, 1.6]], INK, null); });
const boughtOf = (list) => { const m = new Map(); for (const id of list) m.set(id, (m.get(id) || 0) + 1); return [...m]; };

/** The brass tray, 544 wide from (8, 354). */
function trayPic(c) {
  K.shadow(c, 280, 484, 262, 8, 0.3); if (P.pic(c, 'bz_tray', 280, 417)) return;
  K.box(c, 8, 358, 544, 124, 24, '#c98a2e'); K.box(c, 8, 354, 544, 124, 24, '#f0bc52'); K.box(c, 19, 364, 522, 104, 17, '#ffe39a', '#b07a26', 2.2); for (let i = 0; i < 26; i++) K.oval(c, 28 + i * 20.2, 359.5, 2, 2, '#a86f1e', null);
}
/** The hooks of the feast (level 6, bazaar_art2.js): g.cardName over the card, g.streetArt(c, t) instead of the queue, g.paperArt(c) instead of the bill, g.paperKey. */
export function painter(g) {
  P.want('b_bazaar');
  const back = K.layer(560, 240, (c) => street(c)), desk = K.layer(560, 356, (c) => { c.translate(0, -204); counter(c); }), fx = new K.Fx(), A = { last: 0, sh: null, shT: 0, q: null, qT: 0, phase: '', phT: 0, wares: '', tray: '', paper: '', coins: '', waves: 0, over: false };
  const wares = K.layer(560, 142, (c) => { c.translate(0, -204); g.shelf.forEach((gd, i) => place(c, gd, i, { n: g.left && g.phase !== 'news' ? g.left[gd.en] : null, on: g.picks.includes(gd.en) && (g.phase === 'news' || g.phase === 'star' || g.phase === 'noon') ? 'on' : '', best: g.best === gd.en && g.phase !== 'news' && g.phase !== 'star' })); });
  const things = (c, id, n, x, y) => { const z = n > 4 ? 32 : n > 2 ? 37 : n > 1 ? 43 : 54, p = n > 6 ? [...PILE[6], [-12, -44], [12, -44]].slice(0, n) : PILE[n]; for (const [dx, dy] of [...p].reverse()) K.item(c, picOf(id), x + dx * (n > 4 ? 1 : 1.1), y - z * 0.45 + dy + 4, z); };
  const empty = K.layer(560, 146, (c) => { c.translate(0, -350); trayPic(c); }), tray = K.layer(560, 146, (c) => { c.translate(0, -350);
    trayPic(c);
    const list = A.model || g.tray, all = boughtOf(list); if (!all.length) { if (!g.shown) K.label(c, 'Bấm vào món hàng để xếp lên khay', 280, 416, 17, '#8a5a1c', { weight: 700 }); return; }
    all.forEach(([id, n], k) => { const b = AT.tray(k), x = b.x + b.w / 2; K.oval(c, x, 452, 38, 8, 'rgba(120,70,10,.22)', null); things(c, id, n, x, 450); K.badge(c, n, x + 30, 380, 13, C.orange); });
  });
  /** The bill: what was bought and the note. */
  const paper = K.layer(236, 188, (c) => { c.translate(-6, -210); if (g.paperArt) { g.paperArt(c); return; } const all = boughtOf(g.sold), rows = all.length, gap = rows > 3 ? 21 : 25; K.at(c, 0, 0, {}, () => { K.box(c, 13, 218, 222, 176, 4, 'rgba(60,30,10,.25)', null); K.box(c, 10, 214, 222, 176, 4, '#fffdf2', '#8a6a3a', 2); for (let i = 0; i < 12; i++) K.oval(c, 20 + i * 18.4, 214, 4, 4, '#c58a4e', null); });
    K.label(c, 'The bill', 121, 233, 17, '#8a5a24'); all.forEach(([id, n], i) => { const gd = S.good(id), y = 257 + i * gap; K.item(c, picOf(id), 34, y, 24); K.label(c, `${n} × ${gd.price}`, 58, y + 0.5, 19, TEXT, { align: 'left' }); K.label(c, n > 1 ? S.kind(gd) : nameOf(gd), 124, y + 0.5, 15.5, '#8a5a24', { align: 'left' }); });
    const y = 262 + rows * gap; K.line(c, [[24, y - 5], [218, y - 5]], '#8a6a3a', 2); if (g.pencil) { K.label(c, `Total: ${g.q.total}`, 121, y + 12, 21, '#2f5f9a'); } else K.label(c, 'Total: ?', 121, y + 12, 21, TEXT); K.label(c, `${g.pay.note} − ${g.pencil ? g.q.total : '?'} = ?`, 121, y + 36, 20, g.pencil ? '#2f5f9a' : TEXT); });
  const cart = K.layer(440, 104, (c) => { const n = g.phase === 'noon' ? S.KINDS : 3, made = P.pic(c, 'bz_cart3', 216, 54); if (!made) { for (const x of [70, 350]) { K.oval(c, x, 90, 13, 13, '#8a5426', INK, 2.6); K.oval(c, x, 90, 4, 4, '#f0bc52', INK, 1.6); } K.box(c, 4, 64, 420, 22, 5, '#b67c3c'); } for (let k = 0; k < 3; k++) { if (k >= n) break; const x = AT.slot(k).x - 126; if (!made) K.box(c, x, 4, 126, 74, 10, '#ffe9b8', '#8a5a2c', 2.4); const id = g.picks[k]; if (id) { K.item(c, picOf(id), x + 63, 34, 48); K.label(c, nameOf(S.good(id)), x + 63, 66, 16, '#5a3410'); } else K.label(c, '?', x + 63, 42, 34, '#c89a50'); } });
  const buys = () => g.phase === 'sale' || g.phase === 'pay' || (g.over && false), party = (x, y) => { fx.sparkle(x, y, 10, 60, '#ffd24a'); fx.love(x, y - 10, 3); };
  function follow(t) {
    const dt = clamp(t - A.last, 0, 0.1); A.last = t; fx.update(dt); if (g.q !== A.q) { A.q = g.q; A.qT = 0; } if (g.phase !== A.phase) { A.phase = g.phase; A.phT = 0; } A.qT += dt; A.phT += dt;
    if (g.shown !== A.sh) { A.sh = g.shown; A.shT = 0; A.done = false; if (A.sh && A.sh.ok) { if (A.sh.phase === 'news' || A.sh.phase === 'star' || A.sh.phase === 'noon') fx.sparkle(330, 440, 14, 110, '#ffd24a'); else party(BUY.x + 30, 150); } } A.shT += dt;
    if (g.over && !A.over && g.result.goal) for (const x of [60, 500]) fx.confetti(x, 420, 20, 1); A.over = g.over;
  }
  /** Things that change only now and then: painted again when the key changes. */
  const stills = {}, still = (c, id, w, h, x, y, key, paint) => { const o = stills[id] || (stills[id] = { key: null, l: K.layer(w, h, (d) => { d.translate(-x, -y); o.paint(d); }) }); if (o.key !== key) { const old = o.key; o.key = key; o.paint = paint; if (old !== null) o.l.redraw(); } o.l.draw(c, x, y); };
  /** The counter with everything that stands still on it, as one picture. */
  const front = (c, key, paint) => still(c, 'front', 560, 356, 0, 204, `${g.phase}|${A.wares}|${key}`, (d) => { desk.draw(d, 0, 204); paint(d); });
  /** Bubble with the words of a customer. */
  function order(c, t) {
    const pay = g.phase === 'pay' || (g.shown && g.shown.phase === 'pay'), s = pay ? g.pay.text : g.q.text, sh = g.shown, name = g.cardName ? g.cardName : g.step.trial ? 'Just a try, no points' : g.step.extra ? 'Once more, for extra points' : g.step.part === 'note' ? 'I wrote you a note!' : pay ? 'And here is the money' : `Customer ${g.n + 1 - (g.level === 2 ? (g.n > 4 ? 2 : 1) : 0)}`, bad = g.fault && g.fault.mark;
    const marks = bad ? [g.fault.mark] : g.helper && !(sh && sh.ok) ? (pay ? [g.pay.mark] : S.helpMarks(g.q)) : [];
    still(c, 'order', 440, 142, 120, 4, `${name}|${s}|${marks}|${bad}`, (c) => {
    K.card(c, 148, 10, 404, 132, { tone: 'paper' }); K.poly(c, [[151, 84], [122, 100], [151, 106]], '#fffbea', null); K.line(c, [[149, 84], [121, 100], [149, 107]], '#6a4420', 2.8); K.label(c, name, 164, 31, 16, '#8a5a24', { align: 'left', max: 300 }); richText(c, s, 164, 50, 376, 86, { max: 22, min: 15, marks, style: bad ? 'glow' : 'line' }); hearAt(c); });
  }
  /** What somebody answers, over the street. */
  const line = (c, s, tone = 'paper', x = 150, y = 150, w = 400, h = 48, tip = [126, 168]) => K.at(c, tip[0], tip[1], { s: Math.max(0.05, K.pop(clamp((g.shown ? A.shT : 1) / 0.22))) }, () => K.at(c, -tip[0], -tip[1], {}, () => { K.bubble(c, x, y, w, h, tip[0], tip[1], { tone }); K.para(c, s, x + 8, y + 2, w - 16, h - 4, { max: 19, min: 15, col: tone === 'good' ? '#145a28' : TEXT }); }));
  function buyer(c, t) {
    const sh = g.shown, k = ease(clamp(A.qT / 0.5)), gone = sh && sh.last ? ease(clamp((A.shT - (sh.ok ? 1.15 : 3.6)) / 0.35)) : 0, over = sh && (sh.kind === 'more' || sh.kind === 'many' || sh.kind === 'extra');
    const mood = sh ? (sh.ok ? 'glad' : over ? 'oh' : 'sorry') : A.qT < 3 || (g.phase === 'pay' && A.phT < 2) ? 'talk' : 'happy', arm = sh ? (sh.ok ? 'up' : over ? 'stop' : 'think') : g.phase === 'pay' ? 'give' : A.qT < 2.2 ? 'wave' : 'down', x = BUY.x - (1 - k) * 150 - gone * 160;
    K.person(c, g.face, x, BUY.y, g.level === 6 && g.face === 'chef' ? 176 : BUY.h, { mood, arm, t, walk: k < 1 || gone > 0 ? 1 : 0, shade: false, hop: sh && sh.ok ? Math.abs(Math.sin(A.shT * 8)) * 0.12 : 0 });
    // the ones fall through the hole in the pocket
    if (sh && !sh.ok && sh.kind === 'wish' && g.pay.rule && g.pay.rule.min) for (let i = 0; i < 3; i++) { const u = clamp((A.shT - 0.3 - i * 0.22) / 1.1); if (u > 0 && u < 1) money(c, 1, 88 + u * 60 + i * 6, 166 + Math.min(1, u * 2.4) * 40 - Math.abs(Math.sin(u * 9)) * 12 * (1 - u), 10); }
  }
  function queue(c, t) { const n = Math.min(5, S.TASKS - g.n - 1); for (let i = n - 1; i >= 0; i--) K.stampPerson(c, ['omar', 'woman', 'farmer', 'grandma', 'man'][(i + g.n) % 5], 186 + i * 74, 203, 54, { hop: Math.max(0, Math.sin(t * 1.7 + i * 2.1) - 0.93) * 1.6, flip: i % 2 > 0 }); }
  const frameSel = (c, b) => K.box(c, b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3, 12, null, C.orange, 3);
  /** A cat that lives under the counter takes what nobody wanted. */
  function thief(c) { const sh = g.shown; if (!sh || sh.ok || sh.phase !== 'sale' || sh.kind !== 'extra' || A.shT < 0.5) return; const u = clamp((A.shT - 0.5) / 2), i = g.shelf.findIndex((x) => x.en === sh.bad), x = 600 - 760 * u, y = 478 - Math.abs(Math.sin(u * 16)) * 16; K.animal(c, 'cat', x, y + 8, 78, { flip: true, mood: 'happy', t: u * 9 }); if (i >= 0 && sh.last) K.stamp(c, picOf(sh.bad), x - 4, y - 74, 42, { r: Math.sin(u * 20) * 0.12 }); }
  function saleBoard(c, t) {
    const sh = g.shown, model = sh && !sh.ok && sh.last && A.shT > 1.3 ? Object.entries(g.q.want).flatMap(([k, n]) => new Array(n).fill(k)) : null, id = `${g.tray}|${model}`; if (id !== A.tray) { A.tray = id; A.model = model; tray.redraw(); }
    const on = g.tray.length > 0, done = !!(sh && sh.ok), hands = !sh || !sh.last;
    front(c, `${id}|${done}|${hands}`, (d) => { wares.draw(d, 0, 204); if (!done) tray.draw(d, 0, 350); if (hands) saleHands(d, on); }); if (!sh) frameSel(c, AT.good(g.sel)); if (g.drop) { const b = AT.good(g.drop.i), u = 1 - g.drop.t / 0.24, k = [...new Set(g.tray)].indexOf(g.drop.id), e = AT.tray(Math.max(0, k)); K.stamp(c, picOf(g.drop.id), b.x + 45 + (e.x + 42 - b.x - 45) * u, 260 + 160 * u - Math.sin(u * Math.PI) * 30, 44); }
    if (sh && sh.ok) { empty.draw(c, 0, 350); flying(c); gain(c, sh); }
    if (model) { K.box(c, 116, 482, 328, 30, 9, '#e9f7dc', '#4f8a3a', 2.4); K.label(c, `Layla: ${g.q.total ? cap(S.inWords(g.q.want)) : 'Say "Sorry!" this time'}.`, 280, 497.5, 17, '#145a28', { max: 316 }); }
    thief(c);
  }
  const saleHands = (c, on) => { K.button(c, AT.undo, '', { tone: 'cream', state: on ? 'normal' : 'off', icon: (d) => K.arrow(d, 0, -2, 14, 'left', on ? C.orange : '#cfc4a4', on ? INK : '#a89c80') }); if (g.level === 3) K.button(c, AT.sorry, 'Sorry!', { key: '0', tone: 'pink', px: 22 }); K.button(c, AT.go, 'Here you are!', { key: 'Enter', tone: 'green', px: 21, state: on ? 'normal' : 'off' }); };
  /** What was bought flies to the customer. */
  const flying = (c, u0 = A.shT) => g.sold.forEach((id, i) => { const u = ease(clamp((u0 - i * 0.05) / 0.5)); if (u > 0 && u < 1) K.stamp(c, picOf(id), 200 + i * 30 + (BUY.x + 20 - 200 - i * 30) * u, 420 - 240 * u - Math.sin(u * Math.PI) * 50, 42, { r: u * 2 }); });
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  /** The points of a task, and a good word for the fewest coins. */
  function gain(c, sh) { const k = K.pop(clamp((A.shT - 0.25) / 0.3)); if (!sh.gain || k <= 0.02) return; K.at(c, 280, 420, { s: k }, () => { K.card(c, -130, -34, 260, 66, { tone: 'good', r: 18 }); K.label(c, `+${sh.gain}`, sh.thrift ? -84 : 0, 0, 32, '#145a28'); if (sh.thrift) { K.label(c, 'Ít đồng xu nhất!', 34, -9, 17, '#145a28'); K.label(c, `${g.thrift} / ${S.THRIFT}`, 34, 13, 16, '#145a28'); } }); }
  const mat = (c) => { if (P.pic(c, 'bz_mat', 396, 302)) return; K.box(c, 244, 218, 304, 176, 14, 'rgba(60,20,20,.3)', null); K.box(c, 244, 214, 304, 176, 14, '#2f7f7a'); K.box(c, 251, 221, 290, 162, 9, null, '#f2d48a', 1.8); };
  const coinRow = (c) => S.COINS.forEach((v, i) => { const b = AT.coin(i); K.button(c, b, '', { tone: 'cream', r: 14 }); K.keycap(c, String(i + 1), b.x + 17, b.y + 16, 9.5); money(c, v, b.x + b.w / 2 + 6, b.y + 36, 14 + [6, 9, 11, 13, 15][i]); });
  function payBoard(c, t) {
    const sh = g.shown, id = `${g.pencil}|${g.sold}|${g.pay.note}${g.paperArt ? `|${g.coins}` : ''}`; if (id !== A.paper) { A.paper = id; paper.redraw(); } front(c, `${id}|pay`, (d) => { paper.draw(d, 6, 210); mat(d); coinRow(d); });
    // the mat: the customer's note, the coins of the child
    bill(c, g.pay.note, 304, 254, -0.05 + Math.sin(t * 2) * 0.01);
    const model = sh && !sh.ok && sh.last && A.shT > 1.3 ? S.waysOf(g.pay.due, g.pay.rule).sort((a, b) => a.length - b.length)[0] || [] : null, list = model || g.coins, sum = list.reduce((a, b) => a + b, 0);
    K.label(c, model ? 'Layla: like this!' : 'The change:', 446, 238, 16, '#fff2c8'); K.box(c, 410, 248, 72, 32, 9, '#fffbea', INK, 2.2); K.label(c, String(sum), 446, 264.5, 23, model ? '#145a28' : TEXT);
    if (!list.length && !(sh && sh.ok)) K.label(c, model ? 'Nothing: it is all for you!' : 'Bấm vào đồng xu bên dưới', 396, 334, 17, '#d5efe8', { weight: 700 });
    if (!(sh && sh.ok && A.shT > 0.3)) list.forEach((v, k) => { const b = AT.hand(k); money(c, v, b.x + 23, b.y + 23, 21); }); else list.forEach((v, k) => { const b = AT.hand(k), u = clamp((A.shT - 0.3 - k * 0.04) / 0.4), e = ease(u); if (u < 1) money(c, v, b.x + 23 + (BUY.x + 40 - b.x - 23) * e, b.y + 23 - (b.y - 150) * e, 21 - 6 * e); });
    if (!sh) frameSel(c, AT.coin(g.sel));
    if (sh && sh.ok) { gain(c, sh); return; } if (sh && sh.last) return; const on = g.coins.length > 0;
    still(c, 'hands', 560, 72, 0, 488, `pay|${on}|${g.pencil}|${g.tips}|${sum}`, (c) => {
    K.button(c, AT.undo, '', { tone: 'cream', state: on ? 'normal' : 'off', icon: (d) => K.arrow(d, 0, -2, 14, 'left', on ? C.orange : '#cfc4a4', on ? INK : '#a89c80') });
    K.button(c, AT.pencil, '', { tone: 'sun', state: g.pencil ? 'off' : 'normal' }); const b = AT.pencil; pencilPic(c, b.x + 30, b.y + 26, 1.1); K.label(c, 'Tính giúp', b.x + 98, b.y + 18, 16, g.pencil ? '#8d8064' : TEXT); K.keycap(c, 'P', b.x + 158, b.y + 17, 9); for (let i = 0; i < Math.min(6, g.tips); i++) money(c, 0, b.x + 66 + i * 17, b.y + 38, 7.5); K.label(c, g.helper ? 'miễn phí' : `${g.tips} xu`, b.x + (g.helper ? 98 : 188), b.y + (g.helper ? 38 : 38), 15, g.pencil ? '#8d8064' : '#7a4a14', { weight: 700 });
    K.button(c, AT.go, on ? `Give ${sum}` : 'Give nothing', { key: 'Enter', tone: 'green', px: 21 }); });
    if (!g.helper && g.level === 1 && !g.step.trial) K.label(c, `Ít đồng xu nhất: ${g.thrift}/${S.THRIFT}`, 396, 372, 15, '#d5efe8', { weight: 700 });
  }
  // ---- the morning and the noon
  const news = (c, t) => {
    const q = g.q, sh = g.shown, m = g.fault ? g.fault.mark : sh && !sh.ok ? sh.mark : ''; still(c, 'news', 540, 200, 12, 4, `${q.text}|${m}|${sh && sh.ok}`, (c) => { K.box(c, 18, 14, 532, 186, 3, 'rgba(60,30,10,.3)', null); K.box(c, 14, 8, 532, 188, 3, '#f7f1e0', '#5a4a34', 2.4); K.line(c, [[26, 43], [534, 43]], '#5a4a34', 2.4); K.line(c, [[26, 47], [534, 47]], '#5a4a34', 1.2);
    K.label(c, g.step.trial ? 'The Morning News: just a try' : 'The Morning News', 250, 27, 21, '#3a2c1c'); K.box(c, 28, 60, 74, 74, 4, '#e2ecec', '#5a4a34', 1.8); K.item(c, q.pic, 65, 97, 58); K.label(c, 'Today', 65, 150, 16, '#7a6a50');
    richText(c, q.text, 114, 51, 420, 142, { max: 21, min: 15, col: '#2a2016', marks: m ? [m] : g.helper && !(sh && sh.ok) ? Object.entries(q.why).filter(([k]) => !q.want.includes(k) || k === q.star).map(([, w]) => w) : [], style: m ? 'glow' : 'line' }); hearAt(c, 14); });
  };
  const NOTES = [[19, 15, -0.012], [258, 15, 0.01], [19, 106, 0.012], [258, 106, -0.008]];
  const notes = (c0) => still(c0, 'notes', 556, 208, 2, 0, `${g.noon.notes[0].text}|${g.shown && !g.shown.ok && g.shown.note}`, (c) => { K.box(c, 8, 4, 544, 196, 8, '#a8703a'); K.box(c, 15, 11, 530, 182, 4, '#d6a56a', '#8a5426', 1.8); const sh = g.shown; g.noon.notes.forEach((q, i) => { const [x, y, r] = NOTES[i], hot = sh && !sh.ok && sh.note === i; K.at(c, x + 116, y + 42, { r }, () => { K.box(c, -113, -38, 232, 86, 3, 'rgba(60,30,10,.25)', null); K.box(c, -116, -42, 232, 86, 3, hot ? '#ffe98a' : ['#fffbe0', '#e4f4ff', '#ffeef0', '#eaf8dc'][i], '#8a6a3a', 1.6); K.oval(c, 0, -38, 5, 5, C.red, INK, 1.6); K.stampPortrait(c, q.who, -88, 0, 21, {}); K.para(c, q.text, -62, -34, 172, 74, { max: 18, min: 15 }); }); }); K.hearButton(c, { x: 495, y: 20, w: 46, h: 28 }); });
  function pickBoard(c, t) {
    const sh = g.shown, noon = g.phase === 'noon'; if (noon) notes(c); else news(c, t); front(c, 'pick', (d) => wares.draw(d, 0, 204)); if (!sh) frameSel(c, AT.good(g.sel));
    if (sh && !sh.ok) { const right = noon ? g.noon.right : g.q.want; g.shelf.forEach((x, i) => { const p = g.picks.includes(x.en); if (g.phase === 'star') { if (x.en === g.q.star && A.shT > 1) K.star(c, midGood(i), 240, 20, C.yellow, INK, 2.8); return; } if (p && !right.includes(x.en) && (sh.last || x.en === sh.bad)) K.cross(c, midGood(i) + 28, 226, 14, true, clamp(A.shT / 0.3)); if (sh.last && right.includes(x.en) && A.shT > 1) K.tick(c, midGood(i) + 28, 226, 14, true, clamp((A.shT - 1) / 0.3)); }); }
    if (sh && sh.ok) for (const id of g.phase === 'star' ? [g.star] : g.picks) K.tick(c, midGood(g.shelf.findIndex((x) => x.en === id)) + 28, 226, 14, true, clamp(A.shT / 0.3));
    const id = `${g.phase}|${g.picks}`; if (id !== A.cart) { A.cart = id; cart.redraw(); } const roll = sh && sh.ok && g.phase !== 'news' ? ease(clamp((A.shT - 0.9) / 0.8)) * 480 : 0; cart.draw(c, 126 + roll, 392);
    if (g.phase === 'star') { const k = g.picks.indexOf(g.star); if (k >= 0) K.star(c, AT.slot(k).x + 108 + roll, 404 + Math.sin(t * 4) * 1.5, 18, C.yellow, INK, 2.8); }
    K.stampPerson(c, 'amina', 62, 486, 116, { mood: sh ? (sh.ok ? 'glad' : 'calm') : 'happy', arm: sh ? (sh.ok ? 'up' : 'think') : 'point' }); if (sh && sh.ok && sh.gain) K.at(c, 150, 528, { s: K.pop(clamp((A.shT - 0.2) / 0.3)) + 0.01 }, () => K.label(c, `+${sh.gain}`, 0, 0, 38, '#ffffff', { halo: '#1f7a3a' }));
    const ask = noon ? 'My cart has room for two kinds. What do they need?' : g.phase === 'star' ? 'Which one will sell best? Put the star on it!' : 'What will people buy today? Choose three!', s = sh ? sh.line : g.tip ? g.tip.line : ask; line(c, s, sh && sh.ok ? 'good' : 'paper', 118, 350, 430, 40, [88, 384]);
    if (sh) return; const on = g.phase === 'star' ? !!g.star : g.picks.length > 0, full = g.phase === 'star' ? !!g.star : g.picks.length === (noon ? 2 : 3); still(c, 'hands', 560, 72, 0, 488, `${g.phase}|${on}|${full}`, (c) => { K.button(c, AT.undo, '', { tone: 'cream', state: on ? 'normal' : 'off', icon: (d) => K.arrow(d, 0, -2, 14, 'left', on ? C.orange : '#cfc4a4', on ? INK : '#a89c80') }); K.button(c, AT.go, noon ? 'Go, cart!' : g.phase === 'star' ? 'Open the stall' : 'Buy these', { key: 'Enter', tone: 'green', px: 21, state: full ? 'normal' : 'off' }); });
  }
  /** Where to press in the very first try. */
  function guide(c, t) { if (!g.step || !g.step.trial || g.shown || g.level !== 1) return; const b = Math.sin(t * 5) * 4, at = g.phase === 'sale' ? (g.tray.length ? AT.go : AT.good(g.shelf.findIndex((x) => x.en === 'apple'))) : g.phase === 'pay' ? (g.coins.length ? null : AT.coin(1)) : null; if (at) K.hand(c, at.x + at.w * 0.62, at.y + at.h * (g.phase === 'sale' && !g.tray.length ? 0.26 : 0.5) + b, 0.95); }
  return (c, t = 0) => {
    follow(t); back.draw(c);
    if (g.over) { ending(c, t); return; } if (g.phase === 'start' || !g.q) { desk.draw(c, 0, 204); return; }
    const w = `${g.shelf.map((x) => x.en)}|${g.phase}|${g.left ? Object.values(g.left) : ''}|${g.picks}|${g.best}`; if (w !== A.wares) { A.wares = w; wares.redraw(); }
    if (!buys()) { pickBoard(c, t); fx.draw(c); return; }
    if (g.streetArt) g.streetArt(c, t); else queue(c, t); buyer(c, t); if (g.phase === 'pay') payBoard(c, t); else saleBoard(c, t); if (g.phase === 'pay' && !g.shown && A.phT < 0.8) flying(c, A.phT);
    fx.draw(c); order(c, t); if (g.shown) line(c, g.shown.line, g.shown.ok ? 'good' : 'paper'); else if (g.tip) line(c, g.tip.line, 'sun'); K.steps(c, 14, 14, Array.from({ length: S.TASKS }, (_, i) => g.marks[i] || (i === g.n && !g.step.extra && !g.step.trial ? 'now' : '')), 16, 5); guide(c, t);
  };
  function ending(c, t) {
    const goal = g.result.goal; desk.draw(c, 0, 204); ['amina', 'omar', 'woman', 'grandma', 'farmer', 'hassan'].forEach((n, i) => K.stampPerson(c, n, 48 + i * 93, 470 + (i % 2) * 14, 128, { mood: goal ? 'glad' : 'happy', arm: goal ? (i % 2 ? 'up' : 'wave') : 'wave', hop: goal ? Math.abs(Math.sin(t * 4 + i * 1.3)) * 0.25 : 0 }));
    fx.draw(c); levelEnd(c, g.levelRow, { title: `${g.right} / ${S.TASKS}`, line: goal ? 'What a day at the bazaar! Everybody is happy.' : 'A long day! Come and try again.', mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t, y: 60 });
  }
}

// ---------------------------------------------------------------- the pictures of the idea cards, the ground of the map
const small = (c, id, x, y, z, n = 1) => { for (let i = n - 1; i >= 0; i--) K.item(c, picOf(id), x + (i - (n - 1) / 2) * z * 0.72, y, z); };
export function idea(level, c, t) {
  c.fillStyle = '#fbe6bd'; c.fillRect(0, 0, 420, 168); K.awning(c, 0, 0, 420, 20, { n: 14, a: '#e2503a', b: '#fff3dc' }); c.fillStyle = '#c58a4e'; c.fillRect(0, 136, 420, 32); K.line(c, [[0, 136], [420, 136]], INK, 2.4); const u = t % 5;
  if (level === 1) {
    K.stampPortrait(c, 'woman', 38, 76, 27, { t, mood: 'talk' }); K.bubble(c, 74, 34, 150, 56, 64, 74, {}); K.para(c, 'Two eggs, but no cake!', 82, 36, 134, 52, { max: 19, min: 16 });
    K.box(c, 84, 112, 130, 34, 14, '#f0bc52'); if (u > 1) small(c, 'egg', 149, 112, 34, 2); bill(c, 10, 292, 74, -0.05); if (u > 2.2) { K.arrow(c, 292, 112, 10, 'down', C.orange); [5, 2, 1].forEach((v, i) => { if (u > 2.5 + i * 0.4) money(c, v, 256 + i * 38, 142, 16); }); K.label(c, 'change', 376, 76, 17); }
  } else if (level === 2) {
    K.at(c, 116, 86, { r: -0.03 }, () => { K.box(c, -92, -54, 184, 104, 3, '#f7f1e0', '#5a4a34', 2.2); K.label(c, 'The Morning News', 0, -38, 16, '#3a2c1c'); K.line(c, [[-82, -26], [82, -26]], '#5a4a34', 1.8); K.para(c, 'Very hot today! Everybody wants lemons.', -84, -22, 168, 66, { max: 18, min: 16 }); });
    K.arrow(c, 234, 88, 13); for (const [id, x] of [['lemon', 292], ['candle', 366]]) { K.item(c, picOf(id), x, 98, 56); if (id === 'candle' && u > 2) K.cross(c, x + 24, 66, 12); } if (u > 1.4) K.star(c, 322, 62, 15 + Math.sin(t * 5), C.yellow, INK, 2.6);
  } else {
    K.stampPortrait(c, 'omar', 38, 80, 27, { t, mood: 'talk' }); K.bubble(c, 74, 30, 158, 66, 64, 78, {}); K.para(c, "If you haven't got any oranges, two lemons!", 81, 32, 144, 62, { max: 18, min: 16 });
    for (const [id, x, n] of [['orange', 282, 0], ['lemon', 368, 2]]) { K.oval(c, x, 118, 36, 8, '#8a5426'); if (n) small(c, id, x, 100, 38, n); K.shape(c, () => { c.moveTo(x - 37, 117); c.quadraticCurveTo(x, 128, x + 37, 117); c.lineTo(x + 30, 142); c.lineTo(x - 30, 142); }, '#d9a35c'); if (!n) K.at(c, x, 96, { r: -0.08 }, () => { K.box(c, -38, -15, 76, 30, 5, '#fff4d8', '#a83a28', 2.6); K.label(c, 'Sold out', 0, 1, 16, '#a83a28'); }); } if (u > 1.6) K.tick(c, 398, 74, 13, true, clamp((u - 1.6) * 3));
  }
}
let GROUND = null;
/** The ground of the level map: the square of the desert town. */
export function scene(c, t = 0) {
  if (!GROUND) GROUND = K.layer(560, 560, (d) => { if (P.scene(d, 'bazaar_map', 0, 0, 560, 560)) return; street(d, 160, 400); for (const [x, y, z, id] of [[166, 314, 46, 'melon'], [134, 322, 42, 'orange'], [346, 318, 40, 'teapot'], [262, 320, 42, 'basket']]) { K.shadow(d, x, y + z * 0.42, z * 0.5, 5, 0.2); K.item(d, picOf(id), x, y, z); } });
  GROUND.draw(c); K.stampPerson(c, 'omar', 304, 338, 60, { arm: 'wave' }); K.stampPerson(c, 'woman', 24, 262, 62, { flip: true, hop: Math.max(0, Math.sin(t * 2) - 0.9) });
}
