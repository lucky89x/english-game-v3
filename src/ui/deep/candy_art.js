// (22/12, turn 141) The pictures of Mimi's Sweet Shop (ui/deep/candy.js): the shop with the counter, the jar, the panel that sets it, the tray
// with its striped and wrapped sweets, the strip under the tray. The board is 560 wide and 690 high. Everything that stands still is a kept layer.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { drawTray, candyPic, drawCandyWords, calm } from '../art/classic.js';
import { goOn, spring, stepOf } from '../art/shroom.js';
import { pic, slot } from '../art/shops.js';
import { sayCard, hearAt, levelEnd, levelMask, richText } from '../levels.js';
import { COLOURS, JARS, PAY, reach, nextTo, helpMarks } from '../../core/deep/candy.js';

export const W = 560, H = 690, CELL = 80;
const { C, INK, TEXT } = K, N = 7, MID = (i) => [(i % N + 0.5) * CELL, (Math.floor(i / N) + 0.5) * CELL], colX = (k) => 4 + k * 92;
/** Every place a finger can press, for the rules and for the pictures. */
export const AT = { head: (k) => ({ x: colX(k), y: 414, w: 92, h: 72 }), less: (k) => ({ x: colX(k) + 1, y: 488, w: 44, h: 44 }), more: (k) => ({ x: colX(k) + 47, y: 488, w: 44, h: 44 }), no: (k) => ({ x: colX(k) + 1, y: 538, w: 90, h: 44 }), lid: { x: 150, y: 594, w: 260, h: 56 }, ask: { x: 2, y: 562, w: 88, h: 126 }, shake: { x: 292, y: 634, w: 116, h: 50 }, tip: { x: 94, y: 632, w: 314, h: 52 } };
/** (26/12, turn 164) The same on a phone (g.small), where the board is about half as big: a tap on a sweet chooses the colour, and the four big buttons under the six sweets are for that colour. */
export const AT_S = { ...AT, head: (k) => ({ x: colX(k), y: 414, w: 92, h: 84 }), less: () => ({ x: 8, y: 506, w: 118, h: 80 }), more: () => ({ x: 131, y: 506, w: 118, h: 80 }), no: () => ({ x: 254, y: 506, w: 118, h: 80 }), lid: { x: 382, y: 506, w: 170, h: 80 }, hear: { x: 466, y: 0, w: 94, h: 80 }, shake: { x: 286, y: 626, w: 130, h: 64 } };
const HUE = ['#f0283a', '#ff8c14', '#ffd21a', '#3fcf4a', '#2f7dff', '#b048f0'], INKS = ['#b3172a', '#a8560a', '#80640a', '#1c7a2a', '#1c55b8', '#7a28b0'];
const IMG = typeof Image === 'undefined' ? [] : HUE.map((_, k) => Object.assign(new Image(), { src: `./assets/ui/candy_${k}.png` })), has = (k) => !!(IMG[k] && IMG[k].complete && IMG[k].naturalWidth);
const LAND = { '': { wall: '#ffe3cf', stripe: '#ffd6bd', wood: '#c98a4a', dark: '#8a4f24', sky: ['#8fd0f0', '#e8f7fb'], cloth: C.red }, sky: { wall: '#dcecfb', stripe: '#cde2f7', wood: '#8fb2dc', dark: '#3d68a8', sky: ['#5aa6ea', '#e4f3fd'], cloth: C.blue }, dream: { wall: '#e6d8f6', stripe: '#dacaf0', wood: '#a884cc', dark: '#54408f', sky: ['#37307a', '#a77cc4'], cloth: '#9a68cc' } };

/** The names of the places made in Blender (tools/boards/scenes_harbour.py): '', '_sky' or '_dream' for the land; and the things of b_candy.py. */
const land = (theme) => (LAND[theme] && theme ? '_' + theme : '');
const flat = {}, strip3 = (name, h, paint) => flat[name] || (flat[name] = K.layer(W, h, paint));
/** A balloon on its string; (x, y) is its middle, r how wide it is to each side. */
const balloon = (c, x, y, r, col) => { if (!P.pic(c, 'cy_balloon', x, y, r / 19, { col })) { K.oval(c, x, y, r, r * 1.2, col, INK, 2.2); K.oval(c, x - r / 3, y - r * 0.4, r * 0.23, r * 0.33, 'rgba(255,255,255,.7)', null, 1, 0.5); } };

// ---------------------------------------------------------------- one sweet
/** The size of the sweets of b_candy.py: a sweet that is sz wide on the board. */
const SW = 0.0108, STILL = {};
/** A sweet that stands still on the tray, with its shadow and the light of its colour, kept at the size of the board. */
function onTray(c, k, x, y, sz, soft) {
  const r = CELL * 0.6, id = k + (soft ? 's' : ''); if (!STILL[id]) STILL[id] = K.layer(r * 2, r * 2, (d) => {
    if (soft) { K.oval(d, r + 1, r + CELL * 0.33, CELL * 0.31, CELL * 0.1, 'rgba(30,8,20,.34)', null); const gl = d.createRadialGradient(r, r, CELL * 0.1, r, r, r); gl.addColorStop(0, HUE[k] + '66'); gl.addColorStop(1, HUE[k] + '00'); d.fillStyle = gl; d.fillRect(0, 0, r * 2, r * 2); }
    P.pic(d, 'cy_' + k, r, r, CELL * SW * (k ? 1 : 0.92));
  }); const q = sz / CELL; STILL[id].draw(c, x - r * q, y - r * q, q);
}
/** A sweet of colour k, sz wide, kept as a picture of that size. mark: 'row' or 'col' striped, 'wrap' wrapped. */
function sweet(c, k, x, y, sz, mark = '') {
  const q = Math.round(sz); if (typeof document === 'undefined') { K.oval(c, x, y, sz * 0.36, sz * 0.36, HUE[k], INK, 2); return; }
  pic(`sweet${k}${mark}${has(k)}${q}`, q * 1.2, q * 1.2, (d) => {
    const m = q * 0.6; if (P.has('cy_' + k)) { P.pic(d, `cy_${k}${mark === 'row' || mark === 'col' ? '~' + mark : ''}`, m, m, q * SW * (mark === 'wrap' ? 0.86 : 1) * (k ? 1 : 0.92)); if (mark === 'wrap') P.pic(d, 'cy_wrap', m, m, q * 0.0108); return; } d.imageSmoothingQuality = 'high'; if (has(k)) d.drawImage(IMG[k], m - q / 2, m - q / 2, q, q); else K.oval(d, m, m, q * 0.34, q * 0.34, HUE[k], INK, 2);
    if (mark === 'row' || mark === 'col') { d.globalCompositeOperation = 'source-atop'; for (let i = -3; i < 4; i++) { const a = m + i * q * 0.17; if (mark === 'row') { K.box(d, 0, a - q * 0.035, q * 1.2, q * 0.075, 0, 'rgba(255,255,255,.94)', null); } else K.box(d, a - q * 0.035, 0, q * 0.075, q * 1.2, 0, 'rgba(255,255,255,.94)', null); } d.globalCompositeOperation = 'source-over'; }
    if (mark === 'wrap') { const r = q * 0.4; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) K.poly(d, [[m + u * r * 0.7, m + v * r * 0.95], [m + u * r * 1.42, m + v * r * 1.18], [m + u * r * 1.18, m + v * r * 1.42], [m + u * r * 0.95, m + v * r * 0.7]], '#ffe36e', '#b07a10', 1.8); K.box(d, m - r, m - r, r * 2, r * 2, r * 0.34, 'rgba(255,240,170,.38)', '#e0a820', q * 0.05); K.line(d, [[m - r * 0.62, m - r * 0.1], [m - r * 0.1, m - r * 0.62]], 'rgba(255,255,255,.9)', q * 0.06); K.line(d, [[m - r * 0.62, m + r * 0.24], [m + r * 0.24, m - r * 0.62]], 'rgba(255,255,255,.65)', q * 0.035); }
  }).draw(c, x - q * 0.6, y - q * 0.6);
}
/** The sign that a colour must not come in: a ring with a bar. */
const ban = (c, x, y, r) => { K.oval(c, x, y, r, r, null, '#ffffff', 7); K.oval(c, x, y, r, r, null, C.bad, 4); K.line(c, [[x - r * 0.7, y - r * 0.7], [x + r * 0.7, y + r * 0.7]], '#ffffff', 7); K.line(c, [[x - r * 0.7, y - r * 0.7], [x + r * 0.7, y + r * 0.7]], C.bad, 4); };

// ---------------------------------------------------------------- the jar
/** A glass jar; (x, y) is the middle of its bottom, w × h its size without the lid. count: six numbers, ghost: six numbers still to come (pale),
 *  goal: how many sweets make it full (left out while the child sets the jar: it would tell the answer), cracks, lid: how high the lid is over the jar (0 closed, null: no lid). */
function jar(c, x, y, w, h, count, { cracks = 0, lid = null, tilt = 0, ghost = null, col = C.red, shine = 0, goal = 0, keep = null } = {}) {
  K.shadow(c, x, y + 1, w * 0.55, w * 0.09, 0.26); const list = []; count.forEach((n, k) => { for (let i = 0; i < n; i++) list.push([k, 1]); }); if (ghost) ghost.forEach((n, k) => { for (let i = 0; i < n; i++) list.push([k, 0.27]); });
  const inside = (c) => {
    K.box(c, -w / 2, -h, w, h, w * 0.17, 'rgba(235,250,255,.62)', null); const per = goal && goal < 9 ? 2 : 3, sz = w / (per + 0.25), rows = Math.ceil(goal / per), step = rows > 1 ? Math.min(sz * 0.95, (h - 8 - sz) / (rows - 1)) : sz * 0.74, most = 30;
    list.slice(0, most).forEach(([k, a], i) => { const r = Math.floor(i / per), odd = r % 2, u = i % per, over = -7 - r * step - sz / 2 < -h + 4, dx = (u - (per - 1) / 2) * sz * (over ? 0.76 : 0.88) + (odd ? 4 : -4) * w / 120; c.globalAlpha = a; sweet(c, k, dx, -6 * w / 120 - r * step - sz * 0.45, sz * 1.08); }); c.globalAlpha = 1;
    pic(`glass${w}|${h}`, w + 24, h + 24, (d) => { const X = 12, Y = 12; if (P.has('cy_jar')) { K.at(d, X + w / 2, Y + h, { sx: w / 100, sy: h / 105 }, () => P.pic(d, 'cy_jar', 0, -50, 1)); return; } K.box(d, X, Y, w, h, w * 0.17, null, '#5b8296', 3.4); K.box(d, X + 3, Y + 3, w - 6, h - 6, w * 0.14, null, 'rgba(255,255,255,.8)', 2); K.box(d, X + w * 0.09, Y + h * 0.13, w * 0.07, h * 0.6, w * 0.035, 'rgba(255,255,255,.75)', null); K.box(d, X + w * 0.84, Y + h * 0.16, w * 0.035, h * 0.36, 2, 'rgba(255,255,255,.6)', null); K.box(d, X - 4, Y - 6, w + 8, 12, 6, '#d6ecf4', '#5b8296', 3); }).draw(c, -w / 2 - 12, -h - 12);
    for (let i = 0; i < Math.min(4, cracks); i++) { const u = [0.24, -0.27, 0.05, -0.08][i] * w, v = -[0.62, 0.36, 0.2, 0.8][i] * h, q = w / 100, p = [[u, v - 22 * q], [u + 7 * q, v - 9 * q], [u - 4 * q, v], [u + 9 * q, v + 10 * q], [u + 2 * q, v + 24 * q]]; for (const [cl, lw] of [['#ffffff', 5 * q], ['#2f5468', 2.4 * q]]) { K.line(c, p, cl, lw); K.line(c, [p[1], [u + 20 * q, v - 15 * q]], cl, lw); K.line(c, [p[2], [u - 18 * q, v + 6 * q]], cl, lw); K.line(c, [p[3], [u + 22 * q, v + 14 * q]], cl, lw); } }
  };
  K.at(c, x, y, { r: tilt }, () => {
    if (keep) keep(c, `${count}|${ghost}|${cracks}|${has(0)}${P.version()}`, -w * 0.7, -h * 1.7, (d) => K.at(d, w * 0.7, h * 1.7, {}, () => inside(d))); else inside(c);
    if (lid !== null) K.at(c, 0, -h - lid, { r: lid ? Math.sin(lid * 0.13) * 0.3 : 0 }, () => { if (P.pic(c, 'cy_lid', 0, -6 * w / 100, w / 100, { col })) return; K.box(c, -w / 2 - 5, -15 * w / 100, w + 10, 19 * w / 100, 6, col, INK, 2.6); K.box(c, -w / 2, -12 * w / 100, w, 4 * w / 100, 2, 'rgba(255,255,255,.45)', null); K.oval(c, 0, -19 * w / 100, 9 * w / 100, 7 * w / 100, K.lighter(col, 0.2), INK, 2.4); });
    if (shine > 0) { c.globalAlpha = shine; K.box(c, -w / 2 - 6, -h - 6, w + 12, h + 12, w * 0.2, null, '#fff2a8', 6); c.globalAlpha = 1; }
  });
}

// ---------------------------------------------------------------- the shop
function room(c, theme) {
  if (P.scene(c, 'candy_shop' + land(theme), 0, 0, W, 400)) return; const L = LAND[theme] || LAND['']; c.fillStyle = L.wall; c.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { c.fillStyle = L.stripe; c.fillRect(i * 44, 0, 22, 420); }
  // the window with the street, the sky or the night in it
  K.box(c, 14, 150, 158, 148, 12, L.wood, INK, 3); K.inside(c, () => c.rect(24, 160, 138, 128), () => { K.at(c, 24, 160, {}, () => { K.sky(c, 138, 128, L.sky[0], L.sky[1], '#fff6da'); if (theme === 'dream') { K.stars(c, 138, 90, 16); K.moon(c, 106, 30, 13); K.cloud(c, 40, 92, 1, '#c9a8e0', '#a884cc'); } else if (theme === 'sky') { K.cloud(c, 40, 44, 1); K.cloud(c, 104, 96, 1.3); } else { K.cloud(c, 96, 26, 0.7); K.hills(c, 138, 92, 8, '#a4d078', { deep: 60 }); K.tree(c, 20, 118, 60, {}); } }); }); K.line(c, [[93, 158], [93, 290]], L.wood, 6); K.awning(c, 10, 148, 166, 24, { a: L.cloth, n: 7 });
  // shelves behind the owner
  for (const y of [226, 306]) { K.box(c, 392, y, 162, 10, 4, L.wood, INK, 2.4); [[0, 408], [1, 446], [2, 500], [3, 538]].forEach(([i, x]) => { const k = (i + (y > 250 ? 2 : 0)) % 6; K.box(c, x - 13, y - 38, 26, 37, 6, 'rgba(240,250,255,.85)', '#5b8296', 2); for (let j = 0; j < 9; j++) K.oval(c, x - 7 + j % 3 * 7, y - 7 - Math.floor(j / 3) * 8, 3.8, 3.8, HUE[k], K.darker(HUE[k], 0.3), 1); K.box(c, x - 15, y - 44, 30, 8, 3, L.cloth, INK, 1.8); }); }
  // the shelf for the jars of this visit
  K.box(c, 184, 204, 194, 10, 4, L.wood, INK, 2.6); for (const x of [204, 358]) K.poly(c, [[x - 5, 214], [x + 5, 214], [x, 226]], L.dark, INK, 2);
}
const counter = (c, theme) => strip3('counter' + land(theme), 440, (d) => { if (!P.scene(d, 'candy_counter' + land(theme), 0, 374, W, 58)) flatCounter(d, theme); }).draw(c);
const flatCounter = (c, theme) => { const L = LAND[theme] || LAND['']; K.box(c, -6, 386, 572, 44, 4, L.dark, INK, 3); K.box(c, -8, 374, 576, 20, 6, L.wood, INK, 3); K.line(c, [[4, 379], [556, 379]], K.lighter(L.wood, 0.35), 3); };
/** The panel under the counter: paper on wood. */
function panel(c, theme) {
  const L = LAND[theme] || LAND['']; c.fillStyle = L.dark; c.fillRect(0, 400, W, H - 400); K.box(c, 2, 408, 556, 278, 14, K.PAPER, INK, 2.6); for (let k = 0; k < 6; k++) K.box(c, colX(k) + 1, 412, 90, 172, 10, k % 2 ? '#fbf1d6' : '#f6e8c4', null);
}
/** The words of the customer, the jars on the shelf, the two people and the counter. */
function shop(c, g, A, t, { mood = 'happy', arm = 'down', hostMood = 'happy', hostArm = 'down', say = '', tone = 'paper', hop = 0, face = '', name = '', marks = [], style = 'glow' } = {}) {
  A.room.draw(c); g.done4.forEach((d, i) => jar(c, 212 + i * 46, 204, 34, 38, d.got, { goal: d.goal, cracks: d.cracks, lid: 0, col: d.full ? C.red : '#b8ae96', keep: A.shelf[i] }));
  for (let i = g.done4.length; i < JARS; i++) { c.globalAlpha = 0.42; jar(c, 212 + i * 46, 204, 34, 38, [0, 0, 0, 0, 0, 0], { goal: 6, keep: A.shelf[i] }); c.globalAlpha = 1; }
  const inX = K.ease(K.clamp(A.came / 0.45)), phone = g.step && g.step.kind === 'phone';
  if (phone && P.has('cy_phone')) { P.pic(c, 'cy_phone', 100, 338, 1); P.pic(c, 'cy_receiver', 100, 298 - Math.abs(Math.sin(t * 16)) * (t % 1.6 < 0.7 ? 5 : 0), 1); } else if (phone) { K.box(c, 62, 292, 76, 84, 12, '#e4573f', INK, 3); K.oval(c, 100, 336, 23, 23, '#fff6dc', INK, 2.4); for (let i = 0; i < 8; i++) K.oval(c, 100 + Math.cos(i * 0.785) * 15, 336 + Math.sin(i * 0.785) * 15, 3.4, 3.4, INK, null); K.at(c, 100, 290 - Math.abs(Math.sin(t * 16)) * (t % 1.6 < 0.7 ? 5 : 0), {}, () => { K.box(c, -50, -13, 100, 17, 8, '#c23a22', INK, 2.8); for (const s of [-1, 1]) K.box(c, s * 40 - 14, -13, 28, 26, 9, '#e4573f', INK, 2.8); }); }
  else K.stampPerson(c, g.who, (g.phase === 'set' && g.q.seen ? 78 : 96) - (1 - inX) * 190, 412, 206, { mood, arm, hop, lean: inX < 1 ? Math.sin(A.came * 18) * 0.05 : 0 });
  K.stampPerson(c, g.look, g.phase === 'set' && g.q.seen ? 484 : 470, 414, 212, { mood: hostMood, arm: hostArm, flip: true }); counter(c, g.theme);
  sayCard(c, 8, 8, 544, 132, say, { look: face || (phone ? 'mum' : g.who), name, t, tone, right: 62, max: 23, min: 16, marks, style, talk: A.talk > 0, mood }); hearAt(c);
}
const total6 = (a) => a.reduce((x, y) => x + y, 0);

// ---------------------------------------------------------------- setting the jar
/** One column of the panel, all but its number: the sweet, its name, less, more, NO. */
function column(c, k, { on, wrong, off, n }) {
  const x = colX(k), h = AT.head(k); if (on || wrong) K.box(c, h.x + 2, h.y, h.w - 4, 170, 10, wrong ? '#ffe9a8' : '#fff', wrong ? C.orange : C.blue, 3);
  c.globalAlpha = off ? 0.55 : 1; sweet(c, k, x + 28, 440, k ? 46 : 44); c.globalAlpha = 1; if (off) ban(c, x + 28, 440, 19);
  K.label(c, COLOURS[k], x + 46, 474, 17, INKS[k]);
  for (const [b, d] of [[AT.less(k), 0], [AT.more(k), 1]]) { const pale = !d && !n; K.box(c, b.x + 1, b.y + 3, b.w - 2, b.h - 3, 10, pale ? '#cfc4a8' : d ? '#25722f' : '#a8662a', null); K.box(c, b.x + 1, b.y, b.w - 2, b.h - 4, 10, pale ? '#ece3cc' : d ? '#5cc065' : '#ffd277', pale ? '#b5a98c' : INK, 2.2); const X = b.x + b.w / 2, Y = b.y + 20, ink = pale ? '#b5a98c' : d ? '#ffffff' : TEXT; K.line(c, [[X - 8, Y], [X + 8, Y]], ink, 4.4); if (d) K.line(c, [[X, Y - 8], [X, Y + 8]], ink, 4.4); }
  const b = AT.no(k); K.box(c, b.x + 1, b.y + 3, b.w - 2, b.h - 3, 10, off ? '#7a1f12' : '#c9b78e', null); K.box(c, b.x + 1, b.y + (off ? 2 : 0), b.w - 2, b.h - 4, 10, off ? '#e4573f' : '#fffaf0', off ? INK : '#a08a5e', 2.2); K.label(c, 'NO', b.x + 45, b.y + (off ? 22 : 20), 19, off ? '#ffffff' : '#8a5a34');
}
/** One sweet of the phone's panel, all but its number. */
function columnS(c, k, { on, wrong, off }) {
  const h = AT_S.head(k); K.box(c, h.x + 2, h.y, h.w - 4, h.h - 1, 12, wrong ? '#ffe9a8' : on ? '#ffffff' : 'rgba(255,255,255,.45)', wrong ? C.orange : on ? C.blue : 'rgba(160,138,94,.6)', on || wrong ? 4 : 2);
  c.globalAlpha = off ? 0.55 : 1; sweet(c, k, h.x + 28, 446, k ? 46 : 44); c.globalAlpha = 1; if (off) ban(c, h.x + 28, 446, 19); K.label(c, COLOURS[k], h.x + 46, 483, 19, INKS[k], { max: 82 });
}
/** The buttons under them: one less, one more, NO, all for the colour that is chosen; its sweet is on each of them. */
function barS(c, k, { n, off, dim }) {
  const x = colX(k) + 46; if (!dim) K.poly(c, [[x - 13, 505], [x, 495], [x + 13, 505]], C.blue, null);
  const key = (b, deep, face, line, down) => { K.box(c, b.x, b.y + 4, b.w, b.h - 4, 14, deep, null); K.box(c, b.x, b.y + (down ? 3 : 0), b.w, b.h - 6, 14, face, line, 3); };
  for (const [b, d] of [[AT_S.less(k), 0], [AT_S.more(k), 1]]) { const pale = dim || (!d && !n), ink = pale ? '#b5a98c' : d ? '#ffffff' : TEXT, X = b.x + 34, Y = b.y + 37; key(b, pale ? '#cfc4a8' : d ? '#25722f' : '#a8662a', pale ? '#ece3cc' : d ? '#5cc065' : '#ffd277', pale ? '#b5a98c' : INK); K.line(c, [[X - 14, Y], [X + 14, Y]], ink, 7); if (d) K.line(c, [[X, Y - 14], [X, Y + 14]], ink, 7); c.globalAlpha = pale ? 0.45 : 1; sweet(c, k, b.x + 82, Y, 50); c.globalAlpha = 1; }
  const b = AT_S.no(k); c.globalAlpha = dim ? 0.6 : 1; key(b, off ? '#7a1f12' : '#c9b78e', off ? '#e4573f' : '#fffaf0', off ? INK : '#a08a5e', off); K.label(c, 'NO', b.x + 34, b.y + (off ? 40 : 37), 28, off ? '#ffffff' : '#8a5a34'); sweet(c, k, b.x + 84, b.y + 38, 44); ban(c, b.x + 84, b.y + 38, 19); c.globalAlpha = 1;
}
function setting(c, g, A, t) {
  const s = g.shown, bad = s && !s.ok, sad = bad ? 'oh' : s && s.ok ? 'glad' : 'happy', trial = g.step.kind === 'trial', phone = g.step.kind === 'phone', marks = g.wrong ? [g.wrong.mark].flat() : g.helper ? helpMarks(g.q) : [];
  const head = g.q.party && !phone; if (head) partySet(c, g, A, t, marks, sad, bad); else shop(c, g, A, t, { say: g.q.text, name: phone ? 'On the phone: once more!' : trial ? 'Try one first!' : `Jar ${Math.min(JARS, g.done4.filter((j) => !j.trial).length + 1)}`, mood: sad, arm: s && s.ok ? 'up' : 'down', hostMood: bad ? 'think' : s ? 'glad' : 'happy', hostArm: s ? 'up' : 'down', marks, style: g.wrong ? 'glow' : 'line' });
  const u = A.lid, burst = bad && u < 1.3 ? Math.sin(Math.min(1, u / 1.3) * Math.PI) * 74 : 0, shut = s ? (s.ok ? Math.max(0, 40 - u * 160) : g.model && u > 1.3 ? 0 : burst + 6) : 34 + Math.sin(t * 2) * 2; const seen = g.q.seen, X = seen ? 334 : 280; if (seen) note(c, g, 148, 236, t);
  jar(c, X, head ? 375 : 384, head ? 92 : 108, head ? 98 : 124, g.set, { keep: A.jar, lid: head ? shut * (g.q.ps ? 0.2 : 0.6) : shut, tilt: bad ? K.shake(K.clamp(u / 0.7), 0.09) : 0, shine: s && s.ok ? K.clamp(1 - u) : 0 });
  if (head && g.q.ps) postScript(c, g, A.came, { marks, style: g.wrong ? 'glow' : 'line' }); A.panel.draw(c); if (head) K.ribbon(c, g.q.jar, 280, 391, { px: 19, col: '#b5525c' }); const sum = total6(g.set);
  for (let k = 0; k < 6; k++) {
    const on = g.sel === k && !s, wrong = g.wrong && (s && !s.ok ? g.wrong.k === k || (g.model && g.wrong.bad.includes(k)) : false), off = g.never[k], n = g.set[k];
    A.cols[k](c, `${g.small ? 'S' : ''}${on}${!!wrong}${off}${n > 0}${has(k)}`, colX(k), 412, (d) => K.at(d, -colX(k), -412, {}, () => (g.small ? columnS : column)(d, k, { on, wrong, off, n }))); const jump = spring(t - (A.num[k] || -9), 0.5);
    K.at(c, colX(k) + 68, g.small ? 446 : 440, { s: 1 + Math.abs(jump) }, () => K.label(c, off ? 'NO' : String(n), 0, 0, off ? 21 : n > 9 ? 29 : 34, off ? C.bad : n ? TEXT : '#a3906c'));
  }
  if (g.small) { barS(c, g.sel, { n: g.set[g.sel], off: g.never[g.sel], dim: !!s }); K.button(c, AT_S.lid, 'Lid on!', { tone: s ? 'cream' : sum ? 'green' : 'cream', state: s ? 'off' : 'normal', px: 32 }); }
  if (s) { const line = s.line; K.card(c, 14, 590, 532, 64, { tone: s.ok ? 'good' : 'sun' }); (s.ok ? K.tick : K.star)(c, 42, 622, s.ok ? 15 : 16); richText(c, line, 68, 594, 466, 54, { max: 23, min: 17 }); K.label(c, bad && !g.model ? 'Con sửa lại rồi bấm Lid on! nhé.' : g.model ? 'Mình đặt lại giúp con rồi đó.' : '', 280, 670, 15, '#6a4a24', { weight: 700 }); }
  else if (g.small) { K.label(c, `${sum}`, 84, 620, 40, sum ? TEXT : '#a3906c'); K.label(c, 'altogether', 84, 654, 20, '#6a4a24', { weight: 700 }); K.para(c, g.hintVi || 'Chạm một màu, rồi chạm + hoặc −. Không tính giờ đâu.', 168, 594, 380, 84, { max: 24, min: 19, col: '#6a4a24' }); }
  else { K.button(c, AT.lid, 'Lid on!', { key: 'Enter', tone: sum ? 'green' : 'cream', px: 26 }); K.label(c, `${sum}`, 104, 616, 30, sum ? TEXT : '#a3906c'); K.label(c, 'altogether', 78, 644, 15, '#6a4a24', { weight: 700 }); if (g.keysHint) { K.keycap(c, '← →', 452, 612, 10); K.label(c, 'màu', 506, 612, 15, '#6a4a24', { weight: 700 }); K.keycap(c, '↑ ↓', 452, 642, 10); K.label(c, 'số viên', 510, 642, 15, '#6a4a24', { weight: 700 }); } K.label(c, g.hintVi || 'Không tính giờ, con cứ đọc kỹ nhé.', 280, 670, 15, '#6a4a24', { weight: 700 }); }
}

/** The letter of the party with the two people and the counter; the P.S. lies over the flags. */
function partySet(c, g, A, t, marks, sad, bad) {
  const s = g.shown, style = g.wrong ? 'glow' : 'line', trial = g.step.kind === 'trial', k = K.ease(K.clamp(A.came / 0.45)); A.party.draw(c); K.stampPerson(c, g.who, 92, 412, g.q.ps ? 150 : 168, { mood: g.q.ps && A.came < 2 && !s ? 'oh' : sad, arm: s && s.ok ? 'up' : 'down', talk: A.talk > 0 }); K.stampPerson(c, g.look, 468, 414, g.q.ps ? 154 : 172, { mood: bad ? 'think' : s ? 'glad' : 'happy', arm: s ? 'up' : 'down', flip: true }); counter(c, g.theme);
  letter(c, g, { marks, style, h: 188 }); if (trial) K.label(c, 'Try one first!', 280, 178, 19, C.good); else if (!g.q.ps && k < 1) { c.globalAlpha = 1 - k; K.box(c, 6, 6, 548, 188, 12, '#ffffff', null); c.globalAlpha = 1; }
}

// ---------------------------------------------------------------- the tray
function tray(c, g, A, t) {
  if (!A.tray) A.tray = K.layer(W, 560, (d) => { if (!P.scene(d, 'candy_tray' + land(g.theme))) drawTray(d, g, 0); }); c.imageSmoothingQuality = 'low'; A.tray.draw(c); const b = g.tray.b, s = g.tray.s, hit = g.anim === 'burst' ? g.burst.hit : null, bow = hit && g.burst.rain, fade = hit ? K.clamp(bow ? (g.pt - 0.45) / 0.4 : g.pt / 0.3) : 0, stay = hit ? new Set(g.burst.made.map((m) => m.i)) : null;
  if (hit) for (const { i, spec } of g.burst.blasts) { if (spec === 'rain' || spec === 'all') continue; const [x, y] = MID(i), a = 1 - fade, w = 26 * a + 6; c.globalAlpha = a; if (spec === 'row') { K.box(c, 8, y - w, 544, w * 2, w, 'rgba(255,240,170,.75)', null); K.box(c, 8, y - w / 3, 544, w / 1.5, w / 3, '#ffffff', null); } else if (spec === 'col') { K.box(c, x - w, 8, w * 2, 544, w, 'rgba(255,240,170,.75)', null); K.box(c, x - w / 3, 8, w / 1.5, 544, w / 3, '#ffffff', null); } else { const r = 40 + fade * 96; K.box(c, x - r, y - r, r * 2, r * 2, 26, 'rgba(255,240,170,.6)', '#ffffff', 7); } c.globalAlpha = 1; }
  const sel = g.pick, spec = sel >= 0 ? s[sel] : '', bows = g.tray.r, cubes = g.tray.ice, broke = hit ? g.burst.broken : []; if (spec && g.anim === 'idle') for (const i of reach(sel, spec)) { const [x, y] = MID(i); K.box(c, x - 37, y - 37, 74, 74, 13, 'rgba(255,246,190,.34)', 'rgba(255,255,255,.7)', 2); }
  for (let i = 0; i < N * N; i++) {
    let [x, y] = MID(i), sz = CELL * 0.98; const k = b[i]; if (g.anim === 'swap' && g.swap && (i === g.swap.a || i === g.swap.b)) { const q = g.swap, u = K.ease(K.clamp(g.pt / 0.16)), o = MID(i === q.a ? q.b : q.a), v = q.back ? Math.sin(u * Math.PI) * 0.45 : 1 - u; x += (o[0] - x) * v; y += (o[1] - y) * v; }
    if (g.anim === 'fall' && g.fall[i]) { const u = K.clamp(g.pt / 0.32), v = 1 - u * u, e = u > 0.8 ? Math.sin((u - 0.8) * 15.7) * 5 : 0; y -= g.fall[i] * CELL * v + e; } if (y < -CELL / 2) continue;
    if (hit && hit.has(i)) { if (stay.has(i)) sz *= 1 + Math.sin(fade * Math.PI) * 0.35; else sz *= 1 + 0.25 * Math.sin(Math.min(1, fade * 2) * Math.PI) - 0.9 * Math.max(0, fade - 0.35); } if (i === sel) sz *= 1.08 + Math.sin(t * 8) * 0.03; if (g.shakeT > 0) { x += Math.sin(t * 46 + i) * 7 * g.shakeT * 2; y += Math.cos(t * 41 + i * 2) * 5 * g.shakeT * 2; }
    if (g.hint && g.anim === 'idle' && (i === g.hint.a || i === g.hint.b)) { const o = MID(i === g.hint.a ? g.hint.b : g.hint.a), u = Math.max(0, Math.sin(t * 4.4)) * 0.2; K.box(c, x - 38, y - 38, 76, 76, 14, 'rgba(255,255,255,.28)', '#fff6b0', 4); x += (o[0] - x) * u; y += (o[1] - y) * u; }
    if (i === sel) { K.box(c, x - 38, y - 38, 76, 76, 15, 'rgba(255,255,255,.3)', '#ffffff', 4.5); }
    if (g.stuck && g.stuck.i === i) x += K.shake(1 - g.stuck.t / 0.5, 9);
    if (bows[i]) { const h = 1 + Math.sin(t * 3 + i) * 0.03; if (g.anim === 'idle' && !cubes[i]) { c.globalAlpha = 0.45 + Math.sin(t * 4) * 0.2; K.oval(c, x, y, 38, 38, 'rgba(255,250,200,.7)', null); c.globalAlpha = 1; } rainbow(c, x, y, Math.abs(sz - CELL * 0.98) < 1 ? 74 * h : sz * 0.94, cubes[i] ? 0 : t * 0.9); }
    else if (s[i]) { sweet(c, k, x, y, Math.abs(sz - CELL * 0.98) < 1 ? 80 : Math.round(sz / 6) * 6, s[i]); const u = (t * 1.3 + i * 0.37) % 1, d = 30 + u * 9; c.globalAlpha = 1 - u; if (s[i] === 'row') for (const q of [-1, 1]) K.poly(c, [[x + q * d, y - 6], [x + q * (d + 7), y], [x + q * d, y + 6]], '#ffffff', null); else if (s[i] === 'col') for (const q of [-1, 1]) K.poly(c, [[x - 6, y + q * d], [x, y + q * (d + 7)], [x + 6, y + q * d]], '#ffffff', null); c.globalAlpha = 1; }
    else if (P.has('cy_' + k)) onTray(c, k, x, y, sz, !(hit && hit.has(i))); else if (has(k)) candyPic(c, k, IMG[k], x, y, sz, hit && hit.has(i) ? '' : HUE[k]); else K.oval(c, x, y, sz * 0.34, sz * 0.34, HUE[k], INK, 2.4);
    if (cubes[i]) ice(c, x, y, 80, broke.includes(i) ? K.clamp(g.pt / 0.3) : 0);
    if (spec && g.q.never[k] && g.anim === 'idle' && reach(sel, spec).includes(i)) ban(c, x + 20, y - 20, 11);
  }
  if (sel >= 0 && bows[sel] && g.anim === 'idle') bowHelp(c, g, nextTo(sel)); if (hit) for (const q of g.burst.blasts) if (q.spec === 'rain' || q.spec === 'all') rays(c, q, K.clamp(g.pt / g.burstT)); if (bow) bowWord(c, g.burst, K.clamp(g.pt / g.burstT), g.q.never);
  if (g.news === 'bow') frost(c, 1.4 - A.fill * 0.8, t);
  if (g.keys && g.anim !== 'burst') { const [x, y] = MID(g.cur); K.box(c, x - 39, y - 39, 78, 78, 15, null, INK, 7); K.box(c, x - 39, y - 39, 78, 78, 15, null, '#fff27a', 4); }
}
/** Where a chip stands in the strip. */
const chipsOf = (g) => COLOURS.map((_, k) => k).filter((k) => g.q.want[k] || g.q.never[k]);
function strip(c, g, A, t) {
  A.strip.draw(c, 0, 560); const list = chipsOf(g), w = Math.min(100, 316 / list.length), fly = COLOURS.map((_, k) => A.fly.filter((f) => f.k === k).length), got = g.got.map((n, k) => Math.max(0, n - fly[k]));
  K.stampPortrait(c, g.who, 46, 602, 34, { mood: A.crack < 1.2 ? 'oh' : g.cheer > 0 ? 'glad' : 'happy', t }); K.hearButton(c, { x: 20, y: 650, w: 52, h: 30 });
  list.forEach((k, i) => { const x = 94 + i * w, no = g.q.never[k], full = !no && got[k] >= g.q.want[k]; K.box(c, x + 2, 570, w - 4, 54, 12, no ? '#ffe2d4' : full ? '#d8f4c8' : K.PAPER, no ? C.bad : full ? C.good : INK, 2.6); sweet(c, k, x + (w > 90 ? 26 : 22), 597, 40); if (no) { ban(c, x + (w > 90 ? 26 : 22), 597, 15); K.label(c, 'NO', x + w - 26, 598, 20, C.bad); } else if (full) K.tick(c, x + w - 24, 597, 14); else { K.at(c, x + w - 30, 598, { s: 1 + Math.abs(spring(t - (A.num[k] || -9), 0.4)) }, () => K.label(c, `${got[k]}/${g.q.want[k]}`, 0, 0, w > 90 ? 22 : 19, TEXT)); } });
  if (g.tip) { K.card(c, 94, 632, 314, 50, { tone: g.tip.bad ? 'bad' : 'sun', r: 11, lw: 2.6, lift: 2 }); K.para(c, g.tip.line, 102, 634, 298, 45, { max: 19, min: 15, col: g.tip.bad ? '#8e2a10' : TEXT }); }
  else { const n = Math.max(0, g.moves), low = n < 4; K.at(c, 130, 659, { s: low ? 1 + Math.sin(t * 6) * 0.06 : 1 }, () => K.label(c, String(n), 0, 0, 38, low ? '#ffd0b8' : '#fff3c4', { halo: INK })); K.label(c, n === 1 ? 'move left' : 'moves left', 160, 660, 19, '#fff3c4', { align: 'left', halo: INK }); K.button(c, AT.shake, 'Shake', { key: 'X', tone: 'cream', px: 18, state: n < 2 ? 'off' : 'normal' }); }
  const need = g.q.want.map((n, k) => Math.max(0, n - got[k])); K.box(c, 418, 568, 134, 116, 12, 'rgba(255,240,214,.2)', null); jar(c, 484, 680, 96, 96, got, { keep: A.small, goal: total6(g.q.want), cracks: g.jarCracks, ghost: need, tilt: A.crack < 0.7 ? K.shake(A.crack / 0.7, 0.12) : spring(t - A.land, 0.05) });
}
/** The words of the customer, read again while the tray is played: over the upper rows, a press closes it. */
const peek = (c, g, t) => { const k = K.pop(K.clamp((g.peekFor - g.peek) / 0.2)); if (g.q.party) { K.at(c, 280, 100, { s: Math.max(0.05, k) }, () => K.at(c, -280, -100, {}, () => { letter(c, g, { h: 188, marks: g.helper ? helpMarks(g.q) : [], style: 'line' }); if (g.q.ps) postScript(c, g, 9); })); return; } K.at(c, 280, 80, { s: Math.max(0.05, k) }, () => sayCard(c, -272, -72, 544, 132, g.q.text, { look: g.who, name: 'The order', t, right: 14, max: 23, min: 16, marks: g.helper ? helpMarks(g.q) : [], style: 'line' })); };

// ---------------------------------------------------------------- the painter
const jars4 = (w, h) => Array.from({ length: JARS }, () => slot(w, h));
export function painter(g) {
  P.want('b_candy');
  const A = { last: 0, room: K.layer(W, 420, (c) => room(c, g.theme)), panel: K.layer(W, H, (c) => panel(c, g.theme)), front: K.layer(W, H, (c) => { const L = LAND[g.theme] || LAND['']; c.fillStyle = L.wood; c.fillRect(0, 394, W, H - 394); for (let i = 0; i < 6; i++) { K.box(c, i * 94 - 2, 396, 94, 270, 4, i % 2 ? L.wood : K.lighter(L.wood, 0.12), K.darker(L.wood, 0.3), 2); K.line(c, [[i * 94 + 28, 440], [i * 94 + 30, 560]], K.darker(L.wood, 0.14), 2); } K.box(c, -6, 654, 572, 44, 4, L.dark, INK, 3); K.box(c, -8, 648, 576, 14, 5, K.lighter(L.wood, 0.25), INK, 2.6); }), strip: K.layer(W, 130, (c) => { const L = LAND[g.theme] || LAND['']; if (P.scene(c, 'candy_strip' + land(g.theme), 0, 0, W, 130)) return; c.fillStyle = L.dark; c.fillRect(0, 0, W, 130); K.plank(c, 0, 0, W, 12, { col: L.wood, r: 0, nails: false }); for (let i = 0; i < 6; i++) K.line(c, [[10 + i * 90, 34 + i * 17 % 70], [90 + i * 90, 34 + i * 17 % 70]], K.darker(L.dark, 0.16), 2); }), fx: new K.Fx(), jar: slot(152, 236), jar2: slot(152, 236), small: slot(136, 188), party: K.layer(W, 420, (c) => partyRoom(c, g.theme)), lawn: K.layer(W, H, (c) => partyLawn(c, g.theme)), fill: 0, shelf: jars4(48, 78), last4: jars4(144, 216), cols: Array.from({ length: 6 }, () => slot(92, 178)), num: {}, was: [], came: 0, pop: 0.9, lid: 9, tries: 0, crack: 9, cracks: 0, boom: 0, fly: [], land: -9, talk: 0, q: null, phase: '', end: 0 };
  return (c, t) => {
    const dt = stepOf(A, t); c.lineJoin = 'round'; for (const k of ['came', 'lid', 'crack', 'fill']) A[k] += dt; A.talk = Math.max(0, A.talk - dt);
    if (A.q !== g.q) { A.q = g.q; A.came = 0; A.talk = 2.4; A.tries = 0; A.lid = 9; A.cracks = 0; A.fly = []; A.was = []; }
    if (g.tries !== A.tries) { A.tries = g.tries; A.lid = 0; if (g.wrong) { total6(g.set) && g.set.forEach((n, k) => { if (n) A.fx.splash(280, 262, Math.min(5, n + 1), HUE[k], 1.5); }); } else A.fx.sparkle(280, 320, 14, 70); }
    const nums = g.phase === 'set' ? g.set : g.got; nums.forEach((n, k) => { if (A.was[k] !== undefined && A.was[k] !== n) A.num[k] = t; A.was[k] = n; });
    if (g.jarCracks > A.cracks) { A.crack = 0; A.fx.splash(484, 620, 12, '#d8f2fc', 1); A.fx.word('Crack!', 470, 560, C.bad, 26); } A.cracks = g.jarCracks;
    if (g.boom && g.boom.id !== A.boom) { A.boom = g.boom.id; for (const { i, k } of g.boom.cells) { const [x, y] = MID(i); A.fx.splash(x, y, 3, HUE[k], 0.7); } if (g.boom.broken) for (const i of g.boom.broken) { const [x, y] = MID(i); A.fx.splash(x, y, 7, '#c8ecff', 1); } for (const m of g.boom.made) { const [x, y] = MID(m.i); A.fx.sparkle(x, y, 12, 60); } g.boom.fly.forEach((f, i) => { const [x, y] = MID(f.i); A.fly.push({ k: f.k, x, y, t: -i * 0.05 }); }); }
    if (g.phase !== A.phase) { A.phase = g.phase; A.fill = 0; if (g.phase === 'serve' && g.shown.ok) A.fx.confetti(280, g.party ? 330 : 250, 40); if (g.phase === 'over') { A.end = 0; if (g.result.goal) A.fx.confetti(280, g.party ? 340 : 200, 60, 1.2); } }
    if (g.party && g.phase === 'over' && g.result.goal) { A.pop -= dt; if (A.pop <= 0) { A.pop = 0.9; A.fx.confetti(A.end * 0.9 % 2 < 1 ? 70 : 490, 350, 22, 1); } }
    if (g.phase === 'set') setting(c, g, A, t);
    else if (g.phase === 'fill') { tray(c, g, A, t); strip(c, g, A, t); }
    else if (g.phase === 'serve') { const u = 1.9 - Math.max(0, g.shown.min), ok = g.shown.ok, go = K.ease(K.clamp((u - 0.5) / 0.7)); if (g.party && g.step.kind === 'jar') { feast(c, g, A, t, { n: g.n, u: A.fill }); toast(c, g.shown.line, g.who, t, A.fill < 1.4); K.card(c, 8, 438, 544, 244, { tone: 'sun' }); K.at(c, 0, 12, {}, () => board(c, g, u, t)); }
    else { shop(c, g, A, t, { say: g.shown.line, name: '', mood: ok ? 'glad' : 'happy', arm: ok && u < 1.4 ? 'up' : 'down', hostMood: 'glad', hop: ok ? Math.abs(Math.sin(u * 7)) * 0.3 * K.clamp(2 - u) : 0 }); jar(c, 280 - go * 62, 384, 108, 124, g.got, { keep: A.jar2, goal: total6(g.q.want), cracks: g.jarCracks, lid: Math.max(0, 40 - u * 150), tilt: Math.sin(go * Math.PI) * -0.08, shine: ok ? K.clamp(1.2 - u) : 0 }); K.card(c, 8, 424, 544, 258, { tone: 'sun' }); board(c, g, u, t); } }
    else if (g.party) { A.end += dt; const r = g.result, k = g.endT - 2.8, low = 118 * (1 - K.ease(K.clamp((g.endT - 2.3) / 0.6))); A.lawn.draw(c); K.at(c, 0, low, {}, () => feast(c, g, A, t, { n: JARS, all: true })); toast(c, r.goal ? 'What a party! Thank you for all the sweets!' : 'Thank you! The party was fun. Come again!', g.party.host === g.look ? 'farmer' : g.party.host, t, A.end < 2.4);
      if (k < 0) K.label(c, `${g.right} of ${JARS} orders right, ${g.full} full ${g.full === 1 ? 'jar' : 'jars'}`, 280, 632, 25, '#fff3c4', { halo: INK }); else levelEnd(c, g.levelRow, { title: r.goal ? 'Well done!' : 'Nice try!', line: `${g.right} of ${JARS} orders right, ${g.full} full ${g.full === 1 ? 'jar' : 'jars'}`, mask: levelMask(r), pts: g.pts, k: k * 1.6, t, y: 444, x: 60, w: 440, h: 238 }); }
    else { A.end += dt; const r = g.result; shop(c, g, A, t, { say: r.goal ? 'What a day! Thank you for your help.' : 'Thank you for your help. See you again!', face: g.look, name: g.hostName, mood: 'glad', hostMood: r.goal ? 'glad' : 'happy', hostArm: r.goal ? 'up' : 'down' }); K.veil(c, W, 400, 0.3); A.front.draw(c); g.done4.forEach((d, i) => { const q = K.pop(K.clamp(g.endT * 2.4 - i * 0.5)); if (q > 0) K.at(c, 88 + i * 128, 660, { s: Math.max(0.02, q) }, () => jar(c, 0, 0, 102, 112, d.got, { keep: A.last4[i], goal: d.goal, cracks: d.cracks, lid: 0, col: d.full ? C.red : '#b8ae96' })); }); levelEnd(c, g.levelRow, { title: r.goal ? 'Well done!' : 'Nice try!', line: `${g.right} of ${JARS} orders right, ${g.full} full ${g.full === 1 ? 'jar' : 'jars'}`, mask: levelMask(r), pts: g.pts, k: g.endT * 1.6, t, y: 166, x: 60, w: 440 }); }
    A.fly = A.fly.filter((f) => { f.t += dt * 1.9; if (f.t >= 1) { A.land = t; A.num[f.k] = t; return false; } const u = K.ease(K.clamp(f.t)), x = f.x + (484 - f.x) * u, y = f.y + (612 - f.y) * u - Math.sin(u * Math.PI) * 90; if (g.phase === 'fill') sweet(c, f.k, x, y, f.t < 0.5 ? 60 : 42); return true; });
    A.fx.update(dt); if (g.phase === 'fill') A.fx.draw(c); else { c.save(); c.beginPath(); if (g.party && (g.phase === 'over' || g.phase === 'serve')) c.rect(0, 204 + (g.phase === 'over' && g.endT < 2.3 ? 118 : 0), W, 220); else c.rect(0, g.phase === 'set' && g.q.party ? 262 : 144, W, H - 144); c.clip(); A.fx.draw(c); c.restore(); } if (g.phase === 'fill') { drawCandyWords(c, g); if (g.peek > 0) peek(c, g, t); } goOn(c, g, 662); if (g.card && g.card.open) veilLow(c, g); calm(c);
  };
}
/** The card of a new idea veils the upper square only: here is the rest. */
const veilLow = (c, g) => { c.fillStyle = `rgba(46,24,10,${0.42 * K.clamp(g.card.t / 0.2)})`; c.fillRect(0, 560, W, H - 560); };
/** Under the counter while a jar goes over it: what it was worth. */
function board(c, g, u, t) {
  const last = g.done4[g.done4.length - 1], trial = g.step.kind === 'trial', rows = trial ? [['Now you know how it works!', 0]] : [[last.first ? 'Order right the first time' : 'Order right in the end', last.first ? PAY.right : last.model ? 0 : PAY.mended], [last.full ? 'A full jar' : 'Not quite full', last.full ? PAY.full : 0], ...(g.q.never.some(Boolean) ? [[last.cracks ? 'The glass has a crack' : 'No cracks', last.full && !last.cracks ? PAY.whole : 0]] : []), ...(last.extra ? [[`${last.extra} ${last.extra === 1 ? 'sweet' : 'sweets'} more than you needed`, last.extra * PAY.more]] : [])];
  rows.forEach(([s, n], i) => { const k = K.pop(K.clamp((u - i * 0.25) / 0.25)); if (k <= 0) return; K.at(c, 280, (rows.length > 2 ? 456 : 472) + i * (rows.length > 2 ? 46 : 58), { s: Math.max(0.02, k) }, () => { if (trial) { K.label(c, s, 0, 20, 28, TEXT); return; } (n ? K.tick : K.oval)(c, -206, 0, ...(n ? [16] : [13, 13, '#efe6cf', '#c4b490', 2.4])); K.label(c, s, -178, 0, 23, n ? TEXT : '#7a6440', { align: 'left' }); K.label(c, n ? `+${n}` : '', 220, 0, 25, '#1f7a34', { align: 'right' }); }); });
  if (trial) return; K.line(c, [[40, 592], [520, 592]], '#e2c692', 2); K.label(c, 'Orders', 40, 622, 19, '#6a4a24', { align: 'left' }); K.steps(c, 130, 622, Array.from({ length: JARS }, (_, i) => g.marks[i] || ''), 34, 9);
  if (g.n < JARS) K.label(c, `${g.moves} ${g.moves === 1 ? 'move' : 'moves'} to keep`, 518, 622, 19, '#6a4a24', { align: 'right' });
}

// ---------------------------------------------------------------- the card of a new idea, and the map
/** The picture on the card of the idea: 420 × 168. */
export function idea(level, c, t) {
  P.want('b_candy');
  let shop = false; K.inside(c, () => c.rect(0, 0, 420, 168), () => { shop = P.scene(c, 'candy_shop', -40, -196, 560, 400) && P.scene(c, 'candy_counter', -40, 138, 560, 58); });
  if (shop) { c.fillStyle = 'rgba(255,240,226,.62)'; c.fillRect(0, 0, 420, 139); } else { c.fillStyle = '#ffe3cf'; c.fillRect(0, 0, 420, 168); for (let i = 0; i < 10; i++) { c.fillStyle = '#ffd6bd'; c.fillRect(i * 44, 0, 22, 168); } K.box(c, -6, 146, 432, 30, 4, '#c98a4a', INK, 3); } const n = [1, 2, 3, 4, 5, 6, 6, 6][Math.floor(t * 1.8) % 8];
  if (level > 3) { idea2(level, c, t); return; } const zero = [0, 0, 0, 0, 0, 0], put = (o) => zero.map((_, k) => o[k] || 0);
  if (level === 1) { K.bubble(c, 12, 16, 190, 62, 70, 96, {}); K.label(c, 'six red sweets', 107, 48, 22); K.stampPortrait(c, 'lily', 52, 118, 28, { t }); jar(c, 262, 146, 80, 92, put({ 0: n }), { goal: 6, lid: n === 6 ? 0 : 22 }); for (let i = 0; i < 3; i++) sweet(c, 0, 330 + i * 30, 66 + Math.sin(t * 3 + i) * 3, 34); K.arrow(c, 326, 104, 13, 'left', C.orange); K.label(c, `${n}`, 368, 114, 40, '#b3172a'); return; }
  if (level === 2) { K.bubble(c, 12, 14, 196, 56, 66, 90, {}); K.label(c, 'but no green ones!', 110, 43, 20, '#b3172a'); K.stampPortrait(c, 'ben', 52, 116, 28, { t }); sweet(c, 3, 132, 112, 56); ban(c, 132, 112, 25); const u = t % 3.2; if (u < 1.5) for (let i = 0; i < 4; i++) sweet(c, 4, 240 + i * 42, 52 + (i === 2 ? (1 - K.ease(K.clamp(u))) * 32 : 0), 42); else { sweet(c, 4, 324, 52, 66, 'row'); K.at(c, 0, 0, { a: K.clamp(1 - (u - 1.7) * 1.2) }, () => K.box(c, 226, 46, 190, 12, 6, 'rgba(255,240,170,.9)', null)); } K.label(c, '4 = striped', 320, 116, 20); return; }
  ['nam', 'zoe', 'tom', 'mia'].forEach((l, i) => { const x = 44 + i * 58; K.stampPortrait(c, l, x, 112, 24, { t: t + i }); if (n > i) for (const d of [-11, 11]) sweet(c, 4, x + d, 66, 30); }); K.bubble(c, 26, 8, 178, 36, 60, 56, {}); K.label(c, 'two blue ones each', 115, 27, 17); K.label(c, `${Math.min(8, n * 2)}`, 268, 88, 44, '#1c55b8'); const u = t % 3; if (u < 1.6) for (const [x, y] of [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]]) sweet(c, 5, 324 + x * 32, 36 + y * 32, 34); else sweet(c, 5, 356, 66, 66 + Math.sin(u * 8) * 4, 'wrap'); K.label(c, '5 = wrapped', 350, 129, 17);
}
/** The ground of the level map: the street in front of the shop. */
export function scene(c, t = 0, theme = '') { P.want('b_candy'); const L = LAND[theme] || LAND['']; if (!MAPS[theme]) MAPS[theme] = K.layer(560, 560, (d) => street(d, theme, L)); MAPS[theme].draw(c); K.clouds(c, t, { y: 88, n: 3, s: 0.9, a: 0.85, ...(theme === 'dream' ? { col: '#c9a8e0', low: '#a884cc' } : {}) }); }
const MAPS = {};
function street(c, theme, L) {
  if (!P.scene(c, 'candy_street' + land(theme))) flatStreet(c, theme, L);
  [[44, 9, 0], [516, 9, 4]].forEach(([x, n, k]) => { const a = COLOURS.map((_, i) => (i === k ? n : i === (k + 1) % 6 ? 5 : 0)); jar(c, x, 508, 72, 88, a, { lid: 0, col: L.cloth }); });
}
function flatStreet(c, theme, L) {
  K.sky(c, 560, 560, L.sky[0], L.sky[1], '#fff6da'); if (theme === 'dream') { K.stars(c, 560, 240, 50); K.moon(c, 480, 110, 24); } if (theme === 'sky' || theme === 'dream') for (const [x, y, s] of [[60, 330, 3], [250, 352, 3.4], [450, 330, 3.2]]) K.cloud(c, x, y, s, theme === 'dream' ? '#d8c0ec' : '#ffffff', theme === 'dream' ? '#b698d6' : '#dcecf6'); else { K.hills(c, 560, 250, 14, '#b9dd8e', { deep: 340 }); K.hills(c, 560, 292, 10, '#a4d078', { deep: 300, seed: 1.4 }); K.tree(c, 40, 340, 96, {}); K.tree(c, 526, 340, 104, {}); }
  K.box(c, -10, 330, 580, 240, 0, L.wall, INK, 3); for (let i = 0; i < 14; i++) { c.fillStyle = L.stripe; c.fillRect(i * 44, 332, 22, 230); } K.awning(c, 0, 330, 560, 44, { a: L.cloth, n: 14 }); K.box(c, -10, 506, 580, 60, 4, L.wood, INK, 3); K.line(c, [[4, 513], [556, 513]], K.lighter(L.wood, 0.35), 3);
}

// (23/12) Levels 4-6: the rainbow sweet and the ice, the note with a jar to compare with, the letter of the party, the party itself, the cards of the three ideas.
// ---------------------------------------------------------------- the tray: rainbow sweets and ice
/** A ball with all six colours, sz wide; turn: how far it is turned. */
function rainbow(c, x, y, sz, turn = 0) {
  const q = Math.round(sz); if (P.has('cy_bow')) { K.at(c, x, y, { r: turn }, () => pic(`bow3d${q}`, q * 1.2, q * 1.2, (d) => P.pic(d, 'cy_bow', q * 0.6, q * 0.6, q * SW)).draw(c, -q * 0.6, -q * 0.6)); K.oval(c, x - sz * 0.13, y - sz * 0.19, sz * 0.12, sz * 0.06, 'rgba(255,255,255,.7)', null, 1, -0.5); return; }
  const paint = (d) => {
    const m = q * 0.6, r = q * 0.38; for (let i = 0; i < 6; i++) { const a = i * K.TAU / 6; d.beginPath(); d.moveTo(m, m); d.arc(m, m, r, a, a + K.TAU / 6 + 0.02); d.closePath(); d.fillStyle = HUE[i]; d.fill(); }
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) * K.TAU / 6; K.oval(d, m + Math.cos(a) * r * 0.66, m + Math.sin(a) * r * 0.66, r * 0.13, r * 0.13, 'rgba(255,255,255,.85)', null); }
    K.oval(d, m, m, r * 0.3, r * 0.3, '#ffffff', null); K.star(d, m, m, r * 0.3, C.yellow, null); K.oval(d, m, m, r, r, null, '#ffffff', q * 0.07); K.oval(d, m, m, r * 1.1, r * 1.1, null, INK, q * 0.03);
  };
  if (typeof document === 'undefined') { K.at(c, x, y, { r: turn }, () => K.at(c, -q * 0.6, -q * 0.6, {}, () => paint(c))); return; }
  K.at(c, x, y, { r: turn }, () => pic(`bow${q}`, q * 1.2, q * 1.2, paint).draw(c, -q * 0.6, -q * 0.6));
  K.oval(c, x - sz * 0.13, y - sz * 0.19, sz * 0.13, sz * 0.07, 'rgba(255,255,255,.75)', null, 1, -0.5);
}
/** An ice cube in front of what stands at (x, y). crack: 0-1 while it breaks. */
function ice(c, x, y, sz, crack = 0) {
  const q = Math.round(sz), u = q * 0.6, h = q * 0.45; c.globalAlpha = 1 - crack * 0.8; K.at(c, x, y, { s: 1 + crack * 0.25 }, () => pic(`ice${q}`, q * 1.2, q * 1.2, (d) => {
    if (P.pic(d, 'cy_ice', u, u, q / 100)) return;
    K.box(d, u - h, u - h, h * 2, h * 2, q * 0.15, 'rgba(196,234,255,.36)', '#5fa6d2', q * 0.035); K.box(d, u - h + q * 0.045, u - h + q * 0.045, h * 2 - q * 0.09, h * 2 - q * 0.09, q * 0.11, null, 'rgba(255,255,255,.85)', q * 0.03);
    K.poly(d, [[u - h * 0.8, u - h * 0.12], [u - h * 0.12, u - h * 0.8], [u + h * 0.2, u - h * 0.8], [u - h * 0.8, u + h * 0.2]], 'rgba(255,255,255,.55)', null); K.line(d, [[u + h * 0.2, u + h * 0.76], [u + h * 0.76, u + h * 0.2]], 'rgba(255,255,255,.7)', q * 0.03);
    K.puffs(d, [[u - h * 0.62, u - h * 0.98, q * 0.09], [u - h * 0.2, u - h * 1.02, q * 0.11], [u + h * 0.26, u - h * 1, q * 0.1], [u + h * 0.68, u - h * 0.96, q * 0.08]], '#ffffff', '#8fc4e4', q * 0.02);
  }).draw(c, -q * 0.6, -q * 0.6)); if (crack > 0) for (const [cl, lw] of [['#ffffff', 5], ['#4a90bf', 2.2]]) { K.line(c, [[x - h * 0.7, y - h * 0.5], [x - h * 0.1, y - h * 0.1], [x - h * 0.2, y + h * 0.8]], cl, lw); K.line(c, [[x - h * 0.1, y - h * 0.1], [x + h * 0.8, y + h * 0.1]], cl, lw); } c.globalAlpha = 1;
}
/** The word over a rainbow burst, away from the middle, so that the rays can be seen: two of them leave the colours that must not come in (never). k: 0-1. */
const bowWord = (c, burst, k, never) => K.at(c, 280, burst.blasts[0] && burst.blasts[0].i < 21 ? 506 : 54, { s: Math.max(0.05, K.pop(K.clamp(k / 0.25))), a: K.clamp((1 - k) * 4) }, () => K.ribbon(c, burst.rain < 2 ? 'Rainbow!' : never.some(Boolean) ? `Everything but ${COLOURS.filter((_, i) => never[i]).join(' and ')}!` : 'Everything!', 0, 0, { px: burst.rain > 1 && never.some(Boolean) ? 30 : 36, col: '#7a34b8' }));
/** The light of a rainbow sweet while it bursts: a ray to every sweet of the colour; two of them: rings over the whole tray. k: 0-1. */
function rays(c, blast, k) {
  const [x, y] = MID(blast.i); if (blast.spec === 'all') { for (let i = 0; i < 6; i++) { const r = 620 * K.clamp(k * 1.5 - i * 0.09); if (r <= 0) continue; c.globalAlpha = (1 - k) * 0.7; K.oval(c, x, y, r, r, null, HUE[i], 22); } c.globalAlpha = 1; return; }
  const u = K.ease(K.clamp(k / 0.5)), a = K.clamp((1 - k) * 2.4); for (const [n, i] of blast.cells.entries()) { const [p, q] = MID(i), e = [x + (p - x) * u, y + (q - y) * u]; c.globalAlpha = a; K.line(c, [[x, y], e], '#ffffff', 9); K.line(c, [[x, y], e], HUE[n % 6], 4.5); if (u >= 1) { c.globalAlpha = a * 0.7; K.oval(c, p, q, 36, 36, 'rgba(255,255,255,.55)', '#ffffff', 4); } } c.globalAlpha = 1;
}
/** A rainbow sweet is chosen: which neighbour it could be swapped with, and which of those would break the jar. */
function bowHelp(c, g, near) {
  const t = g.tray, sel = g.pick; for (const i of near) { if (t.ice[i]) continue; const [x, y] = MID(i), bad = !t.r[i] && g.q.never[t.b[i]]; K.box(c, x - 37, y - 37, 74, 74, 14, null, bad ? C.bad : '#fff6b0', 5); if (bad) ban(c, x + 22, y - 22, 12); }
  const [x, y] = MID(sel); K.box(c, x - 38, y - 38, 76, 76, 15, null, '#ffffff', 4.5);
}
/** Cold air over the tray that comes out of the freezer. k: 1 at first, 0 when it is gone. */
function frost(c, k, t) { if (k <= 0) return; c.globalAlpha = Math.min(0.5, k * 0.6); const s = c.createLinearGradient(0, 0, 0, 560); s.addColorStop(0, '#eaf8ff'); s.addColorStop(1, '#a8dcf6'); c.fillStyle = s; c.fillRect(0, 0, W, 560); c.globalAlpha = 1; K.snowfall(c, W, 560, t, 46, `rgba(255,255,255,${Math.min(0.95, k * 1.4)})`); }

// ---------------------------------------------------------------- the note on the counter: a jar to compare with
/** (x, y) is the top left corner; 132 wide. */
function note(c, g, x, y, t) {
  const s = g.q.seen, list = COLOURS.map((_, k) => k).filter((k) => s.set[k]), h = 46 + list.length * 42, w = 132, own = s.kind === 'own', last = s.kind === 'last', hot = g.wrong;
  K.at(c, x + w / 2, y + h / 2, { r: Math.sin(t * 1.1) * 0.012 - 0.02 }, () => K.at(c, -w / 2, -h / 2, {}, () => {
    if (last) { const p = [[0, 0], [w, 0], [w, h]]; for (let i = 8; i >= 0; i--) p.push([i * w / 8 - w / 16 < 0 ? 0 : i * w / 8 - w / 16, h + (i % 2 ? 0 : 7)]); K.poly(c, p.map(([a, b]) => [a + 2, b + 4]), 'rgba(58,28,10,.22)', null); K.poly(c, p, hot ? '#fff3b0' : '#fffdf4', INK, 2.6); }
    else { K.box(c, 2, 4, w, h, 11, 'rgba(58,28,10,.22)', null); K.box(c, 0, 0, w, h, 11, hot ? '#fff3b0' : '#e9f6ff', INK, 2.6); }
    if (s.kind === 'friend') { K.stampPortrait(c, s.name.toLowerCase(), 21, 21, 17, { t }); K.label(c, `${s.name}'s jar`, 40, 22, 16.5, TEXT, { align: 'left', max: w - 42 }); } else K.label(c, own ? 'In it now' : 'Last time', w / 2, 21, 18, TEXT);
    K.line(c, [[8, 41], [w - 8, 41]], '#c9b48c', 1.8); list.forEach((k, i) => { sweet(c, k, 23, 63 + i * 42, 36); K.label(c, `${s.set[k]}`, 52, 64 + i * 42, 29, INKS[k]); K.label(c, COLOURS[k], 66, 66 + i * 42, 15.5, TEXT, { align: 'left' }); });
  }));
}

// ---------------------------------------------------------------- the party
const LOOKS_OF = { y1: 'cake', y2: 'basket', y3: 'trophy', y4: 'cake', z1: 'gift', z2: 'house', z3: 'crown', z4: 'tent', t6: 'cake' };
const PROP = (c, id, x, y, s, t) => { const n = LOOKS_OF[id] || 'cake'; if (n === 'tent') { K.poly(c, [[x - s * 0.52, y], [x, y - s * 0.78], [x + s * 0.52, y]], '#f2a23a', INK, 3); K.poly(c, [[x - s * 0.14, y], [x, y - s * 0.42], [x + s * 0.14, y]], '#5a3a1a', INK, 2.4); K.line(c, [[x, y - s * 0.78], [x, y - s * 0.94]], INK, 3); K.poly(c, [[x, y - s * 0.95], [x + s * 0.2, y - s * 0.88], [x, y - s * 0.8]], C.red, INK, 2); } else K.stamp(c, n, x, y - s * 0.42, s, { r: Math.sin(t * 2) * 0.02 }); };
/** Little flags on a string from x0 to x1 at the height y. */
const flags = (c, x0, x1, y, dip = 14) => { if (P.has('cy_flags')) { K.at(c, (x0 + x1) / 2, y, { sx: (x1 - x0) / 260, sy: 1 }, () => P.pic(c, 'cy_flags', 0, 0, 1)); return; } const f = (u) => y + Math.sin(u * Math.PI) * dip, n = Math.round((x1 - x0) / 34); K.bend(c, [x0, y], [(x0 + x1) / 2, y + dip * 2], [x1, y], INK, 2); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = x0 + (x1 - x0) * u; K.poly(c, [[x - 11, f(u - 0.3 / n)], [x + 11, f(u + 0.3 / n)], [x, f(u) + 22]], HUE[i % 6], INK, 1.8); } };
/** The shop while the letter is read: flags and balloons are up already. */
function partyRoom(c, theme) {
  const L = LAND[theme] || LAND['']; if (!P.scene(c, 'candy_shop' + land(theme), 0, 0, W, 400)) { c.fillStyle = L.wall; c.fillRect(0, 0, W, 420); for (let i = 0; i < 14; i++) { c.fillStyle = L.stripe; c.fillRect(i * 44, 0, 22, 420); } }
  flags(c, -8, 282, 206); flags(c, 278, 568, 206); for (const [x, y, k] of [[22, 268, C.red], [40, 292, C.yellow], [540, 268, C.blue], [520, 292, C.pink]]) { K.bend(c, [x, y + 16], [x + 5, y + 50], [x - 2, 390], '#8a6a4a', 1.8); balloon(c, x, y, 16, k); }
}
/** The letter: over the whole width, so that 55 words can be read. */
function letter(c, g, { marks = [], style = 'glow', h = 194 } = {}) {
  const p = g.q.party; K.card(c, 6, 6, 548, h, { tone: ['#fffdf4', '#b5525c'], r: 12 }); K.box(c, 12, 12, 536, h - 12, 8, null, '#f0b9bf', 1.8); K.stamp(c, 'heart', 30, 28, 22); K.label(c, p.title, 48, 28, 19, '#a02c3c', { align: 'left', max: 400 }); K.line(c, [[24, 44], [470, 44]], '#f0b9bf', 1.8);
  richText(c, g.q.text, 24, 48, 512, h - 52, { max: 20, min: 16, marks, style }); hearAt(c, 13);
}
/** The P.S. that comes in the middle of the party. u: seconds since it came. */
function postScript(c, g, u, { marks = [], style = 'glow' } = {}) {
  const k = K.pop(K.clamp(u / 0.5)); K.at(c, 280 + (1 - K.clamp(u / 0.4)) * 420, 230, { s: Math.max(0.05, k), r: (1 - K.clamp(u / 0.5)) * 0.4 }, () => K.at(c, -280, -230, {}, () => { K.card(c, 6, 198, 548, 56, { tone: ['#fff1a6', '#b98a1a'], r: 9 }); richText(c, g.q.ps, 20, 200, 522, 52, { max: 19, min: 16, marks, style }); }));
}
/** Garden, clouds or night: where the party is. */
function ground(c, theme) {
  if (P.scene(c, 'candy_party' + land(theme), 0, 0, W, 430)) return; const L = LAND[theme] || LAND[''], h = 430; K.sky(c, W, h, L.sky[0], L.sky[1], '#fff3d2'); if (theme === 'dream') { K.stars(c, W, 260, 46); K.moon(c, 520, 116, 19); }
  if (theme) { for (const [x, y, s] of [[60, 330, 3.2], [250, 350, 3.6], [450, 330, 3.4], [560, 350, 3]]) K.cloud(c, x, y, s, theme === 'dream' ? '#d8c0ec' : '#ffffff', theme === 'dream' ? '#b698d6' : '#dcecf6'); } else { K.hills(c, W, 266, 14, '#b9dd8e', { deep: 200 }); K.hills(c, W, 300, 9, '#9ccf70', { deep: 200, seed: 1.4 }); K.tree(c, 26, 330, 118, {}); K.tree(c, 536, 330, 124, {}); }
  for (const x of [14, 546]) { K.box(c, x - 4, 150, 8, 200, 3, L.wood, INK, 2.2); K.oval(c, x, 148, 8, 8, L.cloth, INK, 2.2); } flags(c, 14, 280, 158, 16); flags(c, 280, 546, 158, 16);
}
/** What lies under the party in the last picture, and the sky over it. */
function partyLawn(c, theme) { const L = LAND[theme] || LAND['']; c.fillStyle = L.sky[0]; c.fillRect(0, 0, W, 300); if (P.scene(c, 'candy_lawn' + land(theme), 0, 420, W, 270)) return; const col = theme === 'dream' ? '#b698d6' : theme ? '#e6f1fa' : '#8cc864'; c.fillStyle = col; c.fillRect(0, 300, W, 390); if (theme) for (let i = 0; i < 12; i++) K.cloud(c, 20 + (i % 4) * 172 + (i > 7 ? 40 : 0), 470 + Math.floor(i / 4) * 80, 2, theme === 'dream' ? '#c9afe2' : '#ffffff', col); else for (let i = 0; i < 24; i++) (i % 3 ? K.grass : K.flower)(c, 14 + K.chance(i) * 532, 460 + K.chance(i + 50) * 220, 1.1, i % 3 ? '#6fae4c' : i % 2 ? C.pink : '#ffffff'); }
/** The table in front of the guests. */
function table(c, theme) { K.shadow(c, 280, 437, 286, 13, 0.3); if (P.scene(c, 'candy_table' + land(theme), 0, 360, W, 76)) return; const L = LAND[theme] || LAND['']; K.box(c, 8, 366, 544, 70, 8, '#fff8ea', INK, 3); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,0)' : L.cloth; c.globalAlpha = 0.85; c.fillRect(12 + i * 33.6, 388, 33.6, 14); } c.globalAlpha = 1; K.box(c, 2, 360, 556, 16, 7, '#fffdf4', INK, 3); }
/** One guest behind the table, kept as a picture for each way of holding the arms. */
const guest = (c, look, x, y, hop, arm, flip) => { const p = (d, u, v) => K.stampPerson(d, look, u, v, 150, { mood: 'glad', arm, flip }); if (typeof document === 'undefined') p(c, x, y - hop); else pic(`guest${look}${arm}${flip}`, 170, 190, (d) => p(d, 85, 180)).draw(c, x - 85, y - hop - 180); };
/** The party in the box 560 × 430. jars: g.done4, n: how many of them stand on the table, u: seconds since this picture came, all: the last picture. */
function feast(c, g, A, t, { n = 0, u = 9, all = false } = {}) {
  if (!A.ground) { A.ground = K.layer(W, 430, (d) => ground(d, g.theme)); A.table = K.layer(W, 440, (d) => table(d, g.theme)); } A.ground.draw(c); if (g.theme !== 'dream') K.clouds(c, t, { y: 206, n: 3, s: 0.7, a: 0.8 });
  if (all) for (let i = 0; i < 5; i++) { const v = (t * 0.11 + i * 0.23) % 1, x = 60 + i * 110 + Math.sin(t + i) * 14, y = 350 - v * 400; if (y < 150) continue; c.globalAlpha = K.clamp((y - 150) / 60) * 0.95; balloon(c, x, y, 15, HUE[i]); K.bend(c, [x, y + 17], [x + 4, y + 30], [x - 2, y + 44], INK, 1.6); c.globalAlpha = 1; }
  const p = g.party, come = all ? 6 : [0, 2, 3, 5, 6][n], X = [66, 152, 238, 324, 410, 496];
  for (let i = 0; i < come; i++) { const late = !all && i >= [0, 0, 2, 3, 5][n] ? K.pop(K.clamp((u - 1.1 - i * 0.12) / 0.4)) : 1; if (late <= 0.02) continue; const beat = all ? Math.abs(Math.sin(t * 4.2 + i * 1.1)) : Math.max(0, Math.sin(t * 2.6 + i * 1.7)) * 0.3; guest(c, p.guests[[2, 3, 1, 4, 0, 5][i]], X[i], 384 + (1 - late) * 90, beat * (all ? 18 : 12), all ? (Math.floor(t * 1.4 + i) % 2 ? 'up' : 'wave') : i % 2 ? 'wave' : 'down', i > 2); }
  A.table.draw(c); const at = [104, 192, 368, 456];
  for (let i = 0; i < n; i++) { const d = g.done4[i]; if (!d) continue; const fresh = !all && i === n - 1, k = fresh ? K.clamp((u - 0.25) / 0.6) : 1; if (k <= 0) continue; const y = 370 - (fresh ? Math.sin(k * Math.PI) * 60 + (1 - k) * 60 : 0); jar(c, at[i], y, 58, 64, d.got, { keep: A.last4[i], goal: d.goal, cracks: d.cracks, lid: 0, col: d.full ? C.red : '#b8ae96' }); }
  if (n >= 4 || all) { const k = all ? 1 : K.pop(K.clamp((u - 0.9) / 0.4)); if (k > 0.02) K.at(c, 280, 368, { s: k }, () => PROP(c, p.id, 0, 0, 84, t)); }
  K.ribbon(c, p.title, 280, 182, { px: 23, col: g.theme === 'dream' ? '#8a4ac0' : C.red });
}
/** What the letter-writer or the owner says over the party. */
const toast = (c, s, look, t, talk) => sayCard(c, 60, 8, 440, 84, s, { look, t, max: 23, min: 17, mood: 'glad', talk });

// ---------------------------------------------------------------- the cards of the ideas, 420 × 168
const only = (o) => COLOURS.map((_, k) => o[k] || 0);
function idea2(level, c, t) {
  if (level === 4) {
    const u = t % 4, n = 3 + Math.min(3, Math.max(0, Math.floor((u - 0.8) * 2.4))); K.stampPortrait(c, 'tom', 46, 40, 24, { t }); K.label(c, 'Tom has three.', 78, 40, 17, TEXT, { align: 'left' }); jar(c, 96, 146, 66, 76, only({ 0: 3 }), { goal: 6, lid: 0, col: C.blue }); K.label(c, '3', 38, 116, 34, INKS[0]);
    K.arrow(c, 172, 108, 17, 'right', C.orange); K.label(c, 'twice', 172, 78, 18); K.label(c, 'as many', 172, 136, 17); jar(c, 258, 146, 78, 92, only({ 0: n }), { goal: 6, lid: n === 6 ? 0 : 20 }); K.label(c, `${n}`, 326, 108, 44, INKS[0]); if (n === 6) K.label(c, '2 × 3 = 6', 364, 54, 19, TEXT); return;
  }
  if (level === 5) {
    const u = t % 5; if (u < 1.7) for (let i = 0; i < 5; i++) sweet(c, 4, 40 + i * 38, 50 + (i === 2 ? (1 - K.ease(K.clamp(u))) * 34 : 0), 36); else { const s = u > 3 ? K.ease(K.clamp((u - 3) / 0.4)) * 40 : 0; rainbow(c, 96 + s, 50, 48, t); if (u < 3.6) { sweet(c, 0, 144 - s, 50, 38); } } K.label(c, '5 = rainbow', 116, 100, 19); if (u > 3.4) for (let i = 0; i < 3; i++) { const x = 40 + i * 74, a = K.clamp(1 - (u - 4) * 1.6); c.globalAlpha = a; K.star(c, x, 126, 9, '#fff2a8', C.orange, 2); c.globalAlpha = 1; sweet(c, 0, x, 126, 30 * Math.max(0.05, a)); } else for (let i = 0; i < 3; i++) sweet(c, 0, 40 + i * 74, 126, 30);
    K.line(c, [[238, 14], [238, 140]], '#d8a888', 2); const v = t % 3, b = K.clamp((v - 1.3) / 0.4); for (let i = 0; i < 3; i++) sweet(c, 2, 274 + i * 38, 100, 34 * (v > 1.3 ? Math.max(0.05, 1 - b) : 1)); sweet(c, 5, 312, 54, 40); if (b < 1) ice(c, 312, 54, 50, b); K.label(c, 'match beside the ice', 328, 132, 15); return;
  }
  K.card(c, 18, 14, 168, 118, { tone: ['#fffdf4', '#b5525c'], r: 9 }); K.stamp(c, 'heart', 38, 34, 20); K.label(c, "Lily's party", 54, 34, 16, '#a02c3c', { align: 'left' }); const on = Math.floor(t * 0.9) % 4; for (let i = 0; i < 4; i++) { K.box(c, 32, 50 + i * 19, 138, 13, 4, i === on ? '#ffe36e' : '#efe4cc', null); K.line(c, [[38, 56.5 + i * 19], [122 + (i * 37) % 40, 56.5 + i * 19]], '#a08a6a', 3); }
  K.arrow(c, 206, 78, 15, 'right', C.orange); [[0, 8], [1, 5], [3, 6], [5, 8]].forEach(([k, n], i) => jar(c, 246 + i * 48, 146 - (i === on ? 10 : 0), 40, 48, only({ [k]: n }), { goal: 8, lid: 0, col: i === on ? C.orange : C.red })); ['lily', 'mum', 'grandpa', 'ben'].forEach((l, i) => K.stampPortrait(c, l, 246 + i * 48, 52 - (i === on ? 6 : 0), 19, { t: t + i, mood: i === on ? 'glad' : 'happy' }));
}
