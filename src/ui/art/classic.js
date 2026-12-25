// (22/12) The pictures of Falling Blocks and Candy Match (the games are in ui/arcade.js: rules there, drawing here).
// Every board keeps its own drawing state in g.art (kept pictures, sparks, when something happened); nothing here changes the game.
// g.theme (set before the first frame) dresses the board for the land it is played in: blocks 'ruins', candy 'sky' and 'dream'.
import * as K from './kit.js';
import { HOST_FACES } from './hosts.js';
import * as BL from '../../core/blocks.js';
import * as B3 from '../deep/blocks_art3.js';

const { C, INK } = K;
/** The drawing state of a board, made at its first frame. make(g) gives the kept pictures. */
export function artOf(g, make) { return g.art || (g.art = { fx: new K.Fx(), at: null, ...make(g) }); }
/** Leaves the brush as the older boards expect it. */
export const calm = (c) => { c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.globalAlpha = 1; };
/** The time since the last frame, for motion that only the drawing knows (at most a tenth of a second). */
export function passed(a, t) { const dt = a.at === null ? 0 : K.clamp(t - a.at, 0, 0.1); a.at = t; a.fx.update(dt); return dt; }

// ---------------------------------------------------------------- Falling Blocks
const CS = 26, OX = 30, OY = 20, BW = BL.W * CS, BH = BL.H * CS;
const BCOL = ['#f0f0f0', '#38b6dc', '#f5bd2a', '#a873e2', '#56b146', '#e4483a', '#3f74d2', '#f0852c'];
/** The sign carved into each colour of block, so that the colours can be told apart without seeing them. */
const SIGN = [null,
  (c, q) => { c.moveTo(13, 6.4); c.bezierCurveTo(16, 10.6, 18.4, 12.8, 18.4, 15.4); c.arc(13, 15.2, 5.3, 0, Math.PI); c.bezierCurveTo(7.6, 12.8, 10, 10.6, 13, 6.4); q(); },
  (c, q) => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.4 : 7; c[i ? 'lineTo' : 'moveTo'](13 + Math.cos(a) * r, 13.6 + Math.sin(a) * r); } q(); },
  (c, q) => { c.moveTo(13, 6.4); c.lineTo(19, 13); c.lineTo(13, 19.6); c.lineTo(7, 13); q(); },
  (c, q) => { c.moveTo(7.2, 19); c.bezierCurveTo(5.6, 11, 11, 6.6, 19.2, 7); c.bezierCurveTo(19.6, 15.4, 14.6, 20.4, 7.2, 19); q(); },
  (c, q) => { c.moveTo(13, 19.4); c.bezierCurveTo(4.6, 13.6, 6.4, 7, 10, 7); c.bezierCurveTo(11.6, 7, 12.6, 8, 13, 9.4); c.bezierCurveTo(13.4, 8, 14.4, 7, 16, 7); c.bezierCurveTo(19.6, 7, 21.4, 13.6, 13, 19.4); q(); },
  (c, q) => { c.moveTo(16.6, 7.4); c.bezierCurveTo(4.6, 4.6, 4.6, 21.4, 16.6, 18.8); c.bezierCurveTo(10.8, 16.4, 10.8, 9.8, 16.6, 7.4); q(); },
  (c, q) => { c.moveTo(13, 6.8); c.lineTo(19.8, 18.6); c.lineTo(6.2, 18.6); q(); },
];
function blockPicture(c, k) {
  if (B3.brick(c, k)) return;      // (turn 150) made in Blender: tools/boards/b_blocks.py
  const col = BCOL[k], hi = K.lighter(col, 0.42), lo = K.darker(col, 0.3), edge = K.darker(col, 0.55);
  K.box(c, 0.9, 0.9, 24.2, 24.2, 5, col, null);
  K.poly(c, [[3, 2], [23, 2], [19.6, 5.4], [6.4, 5.4]], hi, null); K.poly(c, [[2, 3], [5.4, 6.4], [5.4, 19.6], [2, 23]], K.lighter(col, 0.2), null);
  K.poly(c, [[24, 3], [24, 23], [20.6, 19.6], [20.6, 6.4]], K.darker(col, 0.16), null); K.poly(c, [[3, 24], [23, 24], [19.6, 20.6], [6.4, 20.6]], lo, null);
  K.box(c, 5, 5, 16, 16, 3, K.lighter(col, 0.08), null);
  K.at(c, 0.5, 0.9, null, () => { c.beginPath(); SIGN[k](c, () => c.closePath()); c.fillStyle = K.darker(col, 0.34); c.fill(); });
  c.beginPath(); SIGN[k](c, () => c.closePath()); c.fillStyle = K.lighter(col, 0.62); c.fill();
  K.box(c, 0.9, 0.9, 24.2, 24.2, 5, null, edge, 1.5); K.oval(c, 6.4, 5, 2.6, 1.2, 'rgba(255,255,255,.75)', null, 1, -0.5);
}
const BLOCKS = BCOL.map((_, k) => (k ? K.layer(CS, CS, (c) => blockPicture(c, k), 1.4) : null));
const block = (c, k, x, y, s = 1, a = 1) => { if (s >= 0.999 && a >= 1) BLOCKS[k].draw(c, x, y); else K.at(c, x + CS / 2, y + CS / 2, { s: Math.max(0.01, s), a }, () => BLOCKS[k].draw(c, -CS / 2, -CS / 2)); };

/** The place behind the well: a building yard on a sunny day, or old temples in the evening. */
function blocksPlace(c, ruins) {
  if (B3.yard(c, ruins, 470, 0)) return;
  if (ruins) {
    K.sky(c, 560, 470, '#f2a45e', '#f8cf8e', '#fdeccb'); K.sun(c, 520, 60, 34);
    for (const [x, y, w, h] of [[430, 470, 120, 92], [540, 474, 96, 66]]) { K.poly(c, [[x - w, y], [x, y - h], [x + w, y]], '#d99a5c', null); K.poly(c, [[x, y - h], [x + w, y], [x + w * 0.18, y]], '#c07f47', null); for (let i = 1; i < 5; i++) K.line(c, [[x - w * i / 5, y - h * (1 - i / 5)], [x + w * i / 5, y - h * (1 - i / 5)]], 'rgba(120,70,30,.22)', 2); }
    c.fillStyle = '#e8bd7c'; c.fillRect(0, 462, 560, 98); K.hills(c, 560, 478, 16, '#dcab66', { deep: 82, seed: 2 }); for (let i = 0; i < 26; i++) K.oval(c, K.chance(i) * 560, 492 + K.chance(i + 50) * 62, 4 + K.chance(i + 9) * 8, 1.4, 'rgba(150,95,45,.3)', null);
    for (const [x, h] of [[530, 96], [492, 58]]) { K.shadow(c, x, 516, 24, 5); K.box(c, x - 16, 506, 32, 10, 3, '#cfae82'); K.box(c, x - 11, 508 - h, 22, h, 2, '#e2c69c'); for (const q of [-5, 1, 6]) K.line(c, [[x + q, 504], [x + q, 513 - h]], '#b8946a', 1.8); K.box(c, x - 16, 498 - h, 32, 12, 3, '#cfae82'); }
    K.palm(c, 318, 520, 90); K.bush(c, 526, 552, 44, { col: '#8a9a4a' });
  } else {
    K.sky(c, 560, 470, '#7cc6ec', '#c8eaf5', '#fdf2d6'); K.cloud(c, 430, 408, 0.62); K.hills(c, 560, 452, 30, '#b4dc90', { seed: 1, deep: 60 }); K.meadow(c, 560, 470, 90, '#86c65e', 16);
    K.tree(c, 326, 486, 84); K.tree(c, 552, 484, 92, { leaf: 'autumn' });
    // a small house of bricks that is not finished yet, with its ladder
    K.shadow(c, 482, 504, 52, 7); K.box(c, 440, 446, 84, 58, 2, '#e58a58');
    for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) K.box(c, 441 + k * 15 - (r % 2 ? 6 : 0) + (r % 2 && !k ? 6 : 0), 447.5 + r * 11.4, r % 2 && !k ? 8 : 14, 10, 1.5, [K.lighter('#e58a58', 0.12), '#dc7c4a', '#e8956a'][(r * 5 + k) % 3], null);
    K.box(c, 440, 446, 84, 58, 2, null); for (let k = 0; k < 3; k++) K.box(c, 441 + k * 15, 435, 14, 11, 1.5, '#e8956a', INK, 2);
    K.box(c, 470, 470, 24, 34, 3, '#7a4a28'); K.oval(c, 489, 488, 1.8, 1.8, '#ffd84a', null); K.box(c, 502, 458, 16, 16, 2, '#cfeaf4', INK, 2);
    for (const q of [-1, 1]) K.line(c, [[526 + q * 6, 506], [516 + q * 6, 430]], '#a8713c', 3.4); for (let i = 0; i < 6; i++) K.line(c, [[519 - i * 1.6 + 1, 496 - i * 12], [531 - i * 1.6 + 1, 496 - i * 12]], '#a8713c', 3);
  }
}
/** The carved frame around the well. Wood with rosettes, or stone with signs of the old people. */
function blocksFrame(c, ruins) {
  const x = OX - 17, y = 4, w = BW + 34, h = 552, wood = ruins ? '#cdb48c' : '#b87a40', deep = K.darker(wood, 0.28), light = K.lighter(wood, 0.3);
  K.box(c, x + 3, y + 5, w, h, 14, 'rgba(50,24,8,.28)', null); const solid = B3.frame(c, OX + BW / 2, OY + BH / 2, BW / 220, wood); if (!solid) { K.box(c, x, y, w, h, 14, wood, INK, 3); K.box(c, x + 3.4, y + 3.4, w - 6.8, h - 6.8, 11, null, light, 2); }
  const carve = (cx, cy) => { if (ruins) { K.box(c, cx - 4.6, cy - 6, 9.2, 12, 2, deep, null); K.box(c, cx - 3, cy - 4, 6, 3, 1, light, null); K.box(c, cx - 3, cy + 1.4, 6, 3, 1, light, null); } else { K.poly(c, [[cx, cy - 8], [cx + 4.6, cy], [cx, cy + 8], [cx - 4.6, cy]], deep, null); K.poly(c, [[cx, cy - 5], [cx + 2.6, cy], [cx, cy + 5], [cx - 2.6, cy]], light, null); } };
  if (!solid) for (let i = 1; i < 20; i++) { const cy = OY + i * CS; if (i % 2) for (const cx of [x + 8.6, x + w - 8.6]) carve(cx, cy); else for (const cx of [x + 8.6, x + w - 8.6]) K.oval(c, cx, cy, 1.9, 1.9, deep, null); }
  if (!solid) for (let i = 1; i < 13; i++) for (const cy of [y + 8, y + h - 8]) K.oval(c, OX + i * BW / 13, cy, i % 2 ? 3 : 1.7, i % 2 ? 3 : 1.7, i % 2 ? deep : light, null);
  if (!solid) for (const [cx, cy] of [[x + 10, y + 10], [x + w - 10, y + 10], [x + 10, y + h - 10], [x + w - 10, y + h - 10]]) { K.oval(c, cx, cy, 9, 9, ruins ? '#e6d2ac' : '#d99a54', INK, 2.2); K.star(c, cx, cy, 6, '#ffd65a', K.darker('#d99a54', 0.4), 1.2); }
  // the well itself: dark, with quiet squares, so that every block is bright on it
  const g = c.createLinearGradient(0, OY, 0, OY + BH); g.addColorStop(0, ruins ? '#4a3a34' : '#46342a'); g.addColorStop(1, ruins ? '#2f2526' : '#2c1f1a'); c.fillStyle = g; c.fillRect(OX, OY, BW, BH);
  for (let r = 0; r < BL.H; r++) for (let k = 0; k < BL.W; k++) if ((r + k) % 2) { c.fillStyle = 'rgba(255,226,180,.045)'; c.fillRect(OX + k * CS, OY + r * CS, CS, CS); }
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(OX, OY, BW, 6); c.fillRect(OX, OY, 5, BH); K.box(c, OX - 1.5, OY - 1.5, BW + 3, BH + 3, 3, null, INK, 3);
}
/** The signs at the right that never change: where the next block waits, and the plates of the three numbers. */
function blocksSide(c, ruins) {
  const col = ruins ? '#dcc49a' : '#cf9552';
  for (const x of [344, 524]) K.line(c, [[x, -4], [x, 20]], '#7a5230', 4);
  K.box(c, 322, 19, 228, 106, 10, 'rgba(50,24,8,.25)', null); K.plank(c, 320, 14, 228, 106, { col, r: 10 }); K.box(c, 408, 26, 126, 82, 8, '#3a2a22', INK, 2.6); K.box(c, 411, 29, 120, 7, 4, 'rgba(0,0,0,.25)', null);
  K.label(c, 'Next', 364, 56, 24, K.TEXT); K.arrow(c, 364, 86, 13, 'right', '#ffd84a');
  ['Score', 'Lines', 'Speed'].forEach((s, i) => { const x = 320 + i * 78; K.card(c, x, 132, 72, 66, { r: 10, lw: 2.6, lift: 3 }); K.label(c, s, x + 36, 148, 14, '#7a4a1a', { weight: 700 }); });
}
/** What happened when the last block landed: the rows that went away, and how far each row above came down. */
function landing(g, a) {
  const q = g.landed; a.seen = q.id; a.age = 0; a.full = [...q.was]; const cells = BL.cells(q.p).filter((p) => p[1] >= 0); for (const [x, y] of cells) a.full[y * BL.W + x] = q.p.k + 1;
  a.cells = q.n ? [] : cells; a.rows = []; const kept = [];
  for (let y = BL.H - 1; y >= 0; y--) { let all = true; for (let x = 0; x < BL.W; x++) if (!a.full[y * BL.W + x]) all = false; if (all) a.rows.push(y); else kept.push(y); }
  a.drop = new Array(BL.H).fill(0); kept.forEach((y, i) => { a.drop[BL.H - 1 - i] = BL.H - 1 - i - y; });
  for (const [x, y] of cells) if (!cells.some((p) => p[0] === x && p[1] === y + 1) && (y === BL.H - 1 || a.full[(y + 1) * BL.W + x])) a.fx.puff(OX + (x + 0.5) * CS, OY + (y + 1) * CS, 2, '#d8c4a4', 10);
  if (a.rows.length) { const mid = OY + (a.rows[0] + 1 - a.rows.length / 2) * CS; for (const y of a.rows) for (let i = 0; i < 5; i++) a.fx.sparkle(OX + (i * 2 + 1) * CS, OY + (y + 0.5) * CS, 2, 26, i % 2 ? '#fff6c8' : '#ffd84a'); a.fx.word('+' + BL.LINE_SCORE[a.rows.length], OX + BW / 2, mid, '#d9631a', 30); a.joy = 1.6; }
}
export function drawBlocks(c, g, t = 0) {
  const ruins = g.theme === 'ruins'; if (!g.art) B3.want();
  const a = artOf(g, () => ({ back: K.layer(560, 560, (d) => { blocksPlace(d, ruins); blocksFrame(d, ruins); blocksSide(d, ruins); }), seen: 0, age: 9, rows: [], cells: [], full: null, drop: null, joy: 0, end: 0 }));
  const dt = passed(a, t); a.age += dt; a.joy = Math.max(0, a.joy - dt); if (g.over) a.end += dt;
  if (g.landed && g.landed.id !== a.seen) landing(g, a);
  a.back.draw(c);
  // the stack: full rows burst first, then what was above comes down
  const gone = a.rows.length > 0 && a.age < 0.24, down = a.rows.length > 0 && !gone && a.age < 0.4 ? 1 - K.ease((a.age - 0.24) / 0.16) : 0, b = gone ? a.full : g.board;
  let high = false;
  for (let y = 0; y < BL.H; y++) for (let x = 0; x < BL.W; x++) {
    const k = b[y * BL.W + x]; if (!k) continue; if (y < 6) high = true;
    const px = OX + x * CS, py = OY + y * CS;
    if (gone && a.rows.includes(y)) { const q = K.clamp((a.age - Math.abs(x - 4.5) * 0.014) / 0.17); block(c, k, px, py, 1 - q * 0.9); K.box(c, px + 1, py + 1, CS - 2, CS - 2, 5, `rgba(255,250,220,${0.75 * (1 - q)})`, null); }
    else block(c, k, px, py - (down ? a.drop[y] * CS * down : 0));
  }
  if (a.cells.length && a.age < 0.16) for (const [x, y] of a.cells) K.box(c, OX + x * CS + 1, OY + y * CS + 1, CS - 2, CS - 2, 5, `rgba(255,255,255,${0.4 * (1 - a.age / 0.16)})`, null);
  if (!g.over) for (const [x, y] of BL.cells(g.piece)) if (y >= 0) block(c, g.piece.k + 1, OX + x * CS, OY + y * CS);
  // the next block, in the middle of its window
  const nx = BL.cells({ k: g.nextK, r: 0, x: 0, y: 0 }), wide = Math.max(...nx.map((p) => p[0])) + 1, top = Math.min(...nx.map((p) => p[1])), tall = Math.max(...nx.map((p) => p[1])) + 1 - top;
  for (const [x, y] of nx) block(c, g.nextK + 1, 471 + (x - wide / 2) * CS, 69 + (y - top - tall / 2) * CS);
  [g.score, g.lines, Math.floor(g.lines / 3) + 1].forEach((v, i) => K.label(c, String(v), 356 + i * 78, 175, 26, i ? '#2c4f86' : '#b8361c', { max: 62 }));
  // the word won by the last cleared line, and how many words were collected
  const fresh = K.clamp((g.wordT || 0) / 3.5), born = fresh ? K.clamp((1 - fresh) * 3.5 / 0.3) : 1;
  K.at(c, 434, 292, { s: fresh ? 0.86 + 0.14 * K.pop(born) : 1 }, () => {
    K.card(c, -114, -80, 228, 160, { tone: fresh ? 'sun' : 'paper', r: 14 }); K.stamp(c, 'book', -88, -56, 34, { look: { open: true } }); K.label(c, `Words: ${g.words.length}`, -64, -56, 17, '#7a4a1a', { align: 'left' }); K.line(c, [[-98, -36], [98, -36]], '#e2c692', 2);
    if (g.word) { K.para(c, g.word.word, -103, -33, 206, 56, { max: 34, min: 18, col: '#1f4f94' }); K.para(c, g.word.vi, -102, 24, 204, 46, { max: 18, min: 14, col: '#7a3e00' }); }
    else K.para(c, 'Xóa một hàng để nhận từ mới!', -92, -26, 184, 84, { max: 19, min: 15, col: '#7a5a34' });
  });
  const mood = g.over ? 'sorry' : a.joy ? 'glad' : high ? 'oh' : 'happy';
  K.person(c, ruins ? HOST_FACES.Tobias : HOST_FACES.Max, 380, 548, 122, { mood, arm: g.over ? 'down' : a.joy ? 'up' : high ? 'cover' : 'point', t, hop: a.joy ? Math.abs(Math.sin(a.joy * 7)) * 0.35 : 0 });
  for (const [k, x, y] of [[5, 442, 522], [6, 470, 522], [2, 456, 496]]) block(c, k, x, y);
  a.fx.draw(c);
  if (g.over) { K.box(c, OX, OY, BW, BH, 2, `rgba(40,20,10,${0.5 * K.clamp(a.end * 3)})`, null); K.at(c, OX + BW / 2, 262, { s: Math.max(0.01, K.pop(K.clamp(a.end * 3.4))) }, () => { K.card(c, -116, -50, 232, 100, { r: 18, lw: 4 }); K.label(c, 'Game over!', 0, -14, 32, '#c23a22'); K.label(c, `Score ${g.score}`, 0, 22, 20, K.TEXT); }); }
  calm(c);
}

// ---------------------------------------------------------------- Candy Match: only the tray, the glow and the words over the sweets
const CELL = 80;
const TRAYS = {
  usual: { rim: '#c98a4a', top: '#8a4f24', low: '#5e3416', a: 'rgba(255,226,170,.21)', b: 'rgba(255,226,170,.11)' },
  sky: { rim: '#dfeaf8', top: '#3d68b0', low: '#213f80', a: 'rgba(225,240,255,.22)', b: 'rgba(225,240,255,.11)' },
  dream: { rim: '#e8a8d8', top: '#54408f', low: '#2d2460', a: 'rgba(255,220,250,.22)', b: 'rgba(255,220,250,.11)' },
};
const trayOf = (theme) => TRAYS[theme] || TRAYS.usual;
function tray(c, theme) {
  const T = trayOf(theme), bg = c.createLinearGradient(0, 0, 0, 560); bg.addColorStop(0, T.top); bg.addColorStop(1, T.low); c.fillStyle = T.rim; c.fillRect(0, 0, 560, 560); K.box(c, 6, 6, 548, 548, 16, null, null); c.fillStyle = bg; c.fill();
  const vg = c.createRadialGradient(280, 280, 140, 280, 280, 420); vg.addColorStop(0, 'rgba(255,210,150,.16)'); vg.addColorStop(1, 'rgba(20,8,0,.30)'); K.box(c, 6, 6, 548, 548, 16, null, null); c.fillStyle = vg; c.fill();
  if (theme === 'dream') { K.inside(c, () => c.rect(8, 8, 544, 544), () => { for (let i = 0; i < 40; i++) K.star(c, K.chance(i) * 560, K.chance(i + 70) * 560, 2 + K.chance(i + 7) * 3, 'rgba(255,240,200,.5)', null, 1, 4, 0.3); }); }
  for (let r = 0; r < 7; r++) for (let k = 0; k < 7; k++) {
    const x = k * CELL + (k ? 3 : 10), y = r * CELL + (r ? 3 : 10), w = (k + 1) * CELL - (k < 6 ? 3 : 10) - x, h = (r + 1) * CELL - (r < 6 ? 3 : 10) - y;
    K.box(c, x, y, w, h, 13, (r + k) % 2 ? T.a : T.b, null); K.bend(c, [x + 8, y + h - 2], [x + w / 2, y + h - 0.6], [x + w - 8, y + h - 2], 'rgba(255,255,255,.14)', 2); K.bend(c, [x + 8, y + 2], [x + w / 2, y + 0.8], [x + w - 8, y + 2], 'rgba(20,8,0,.20)', 2);
  }
  K.box(c, 6, 6, 548, 548, 16, null, K.darker(T.rim, 0.42), 2.4); K.box(c, 2.4, 2.4, 555.2, 555.2, 14, null, K.lighter(T.rim, 0.45), 2);
}
/** The tray under the sweets. Every picture on it is already the right size, so the quick way of copying looks the same and costs half. */
export function drawTray(c, g, t = 0) { const a = artOf(g, () => ({ back: K.layer(560, 560, (d) => tray(d, g.theme)) })); passed(a, t); c.imageSmoothingQuality = 'low'; a.back.draw(c); }
const SWEETS = {};
/** A sweet from its picture, kept at the size of the board (a small copy is much cheaper than shrinking the big picture 49 times a frame).
 *  With col it stands still on the tray: its shadow and the soft light of its colour are in the same kept picture. */
export function candyPic(c, v, img, x, y, sz, col = '') {
  const r = CELL * 0.55, id = v + col; if (typeof document === 'undefined') { c.drawImage(img, x - sz / 2, y - sz / 2, sz, sz); return; }
  if (!SWEETS[id]) SWEETS[id] = K.layer(r * 2, r * 2, (d) => {
    if (col) { K.oval(d, r + CELL * 0.04, r + CELL * 0.36, CELL * 0.34, CELL * 0.1, 'rgba(42,10,48,.28)', null); const gl = d.createRadialGradient(r, r, CELL * 0.1, r, r, r); gl.addColorStop(0, col + '55'); gl.addColorStop(1, col + '00'); d.fillStyle = gl; d.fillRect(0, 0, r * 2, r * 2); }
    d.imageSmoothingQuality = 'high'; d.drawImage(img, r - CELL / 2, r - CELL / 2, CELL, CELL);
  }); const k = sz / CELL; SWEETS[id].draw(c, x - r * k, y - r * k, k);
}
/** The points and the big words that rise from a match; they stay inside the board. */
export function drawCandyWords(c, g) {
  for (const p of g.pop) { const k = 0.9 - p.t; K.at(c, K.clamp(p.x, 70, 490), Math.max(26, p.y - k * 60), { s: Math.max(0.01, K.pop(K.clamp(k / 0.2))), a: K.clamp(p.t * 2) }, () => K.label(c, p.text, 0, 0, 30, '#ffe38a', { halo: '#4a2208' })); }
  for (const p of g.words) { const k = 1.2 - p.t; K.at(c, 280, 240, { s: Math.max(0.01, K.pop(K.clamp(k / 0.22))) * (p.big ? 1.2 : 1), a: K.clamp(p.t * 2.5) }, () => { K.ribbon(c, p.text, 0, 0, { px: 32, col: p.big ? '#8a4ac0' : '#d8487a' }); for (const s of [-1, 1]) K.star(c, s * 104, -24, 12, C.yellow, INK, 2, 5, 0.48, s * 0.3); }); }
  calm(c);
}
