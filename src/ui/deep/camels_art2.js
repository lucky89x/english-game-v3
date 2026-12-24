// (24/12, turn 154) Camels Can Read with levels: the pictures of the idea cards (box 420 x 168), the end of a visit, the ground of the level map.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { levelEnd, levelMask, richText } from '../levels.js';
import { camel, building } from '../camels.js';
import { plainCamel, thing, post, bubble, tag, HOST, TOWN, spot, slots, houseSpot, doorSpot, plate } from './camels_art.js';
import { pieces, startOf, GATE0 } from '../../core/deep/camels.js';

const { INK } = K, NONE = { dry: false, hungry: false, water: false, red: false, little: false };
const roads = (c, list) => { for (const [w, col] of [[38, '#b98a52'], [32, '#f8e6c0']]) for (const [a, b, d, e] of list) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } };
const land = (c) => { if (P.scene(c, 'camels_idea', 0, 0, 420, 168)) return; c.fillStyle = '#efca8e'; c.fillRect(0, 0, 420, 168); K.sky(c, 420, 60, '#86ceee', '#c8e8ee', '#fbe8c4'); K.hills(c, 420, 52, 9, '#f3d59a', { seed: 1, deep: 30 }); c.fillStyle = '#efca8e'; c.fillRect(0, 62, 420, 110); };
const board = (c, s, x, y, w) => { K.line(c, [[x, y], [x, y - 34]], '#6a4018', 5); K.box(c, x - w / 2, y - 62, w, 30, 6, '#f0c078', '#5a3412', 2.4); K.label(c, s, x, y - 46.5, 16, K.TEXT, { max: w - 10 }); };
const dots = (c, pts, t, col = '#d8402e') => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [d, e] = pts[i], n = Math.max(1, Math.round(Math.hypot(d - a, e - b) / 15)); for (let k = 0; k < n; k++) { const q = (k + (t * 1.4) % 1) / n; K.oval(c, a + (d - a) * q, b + (e - b) * q, 3, 3, col, null); } } };
export const IDEAS = [
  (c, t) => { land(c); roads(c, [[210, 168, 210, 62], [60, 104, 420, 104]]); building(c, { kind: 'museum' }, 52, 116, 1.15, t); building(c, { kind: 'hotel' }, 372, 90, 1.05, t); dots(c, [[210, 150], [210, 104], [92, 104]], t); camel(c, 1, 210, 160, 1.15, t, { dir: 0, tags: true }); board(c, 'Turn left.', 292, 158, 104); },
  (c, t) => { land(c); roads(c, [[40, 134, 420, 134], [40, 84, 420, 84], [74, 84, 74, 134], [346, 84, 346, 134]]); building(c, { kind: 'hotel' }, 384, 94, 1.05, t); dots(c, [[74, 134], [74, 84], [340, 84]], t); thing(c, 'bread', 246, 90, 1.25, t); thing(c, 'lion', 246, 142, 1.25, t); camel(c, 1, 60, 146, 1.1, t, { dir: 1 }); bubble(c, 'Bread first! No lions!', 106, 66, 'sun'); },
  (c, t) => { land(c); roads(c, [[260, 168, 260, 62], [60, 100, 420, 100]]); dots(c, [[260, 100], [130, 100]], t, '#d8402e'); plainCamel(c, 0, 92, 114, 1.2, t, { ...NONE, dry: true, red: true }, { dir: 3, step: t * 6 }); K.box(c, 104, 22, 50, 36, 17, '#ffffff', '#7a8aa0', 1.8); K.oval(c, 102, 62, 4, 4, '#ffffff', '#7a8aa0', 1.4); K.at(c, 129, 40, { s: 0.95 }, () => { if (!P.pic(c, 'cn_cup')) { K.shape(c, () => { c.moveTo(-8, -9); c.lineTo(8, -9); c.lineTo(6, 10); c.lineTo(-6, 10); }, '#4fb0e4', '#3a7aa0', 1.8); } }); plainCamel(c, 1, 260, 90 - (t * 12) % 14, 1, t, { ...NONE, water: true }, { dir: 0, step: t * 6 }); board(c, 'If you are thirsty, turn left.', 262, 176, 250); },
  (c, t) => { land(c); roads(c, [[330, 168, 330, 62], [150, 126, 420, 126]]); building(c, { kind: 'park', level: 2 }, 384, 118, 1, t); camel(c, 1, 330, 164, 1.05, t, { dir: 0 }); board(c, ' ', 128, 112, 232); K.label(c, 'Turn', 24, 66.5, 17, K.TEXT, { align: 'left' }); K.label(c, 'at the well.', 126, 66.5, 17, K.TEXT, { align: 'left' }); const swap = t % 3 > 1.5, x = 69; K.box(c, x, 54, 50, 24, 6, swap ? '#ffd6c8' : '#c9ecb4', swap ? '#d8402e' : '#3f8a3a', 2.2); K.label(c, swap ? 'right' : 'left', x + 25, 66.5, 16); monkey(c, 238, 166, 1.35, t, { laugh: true }); K.shape(c, () => { c.moveTo(206, 118); c.lineTo(216, 123); c.lineTo(206, 128); }, '#ffe9a0', '#6a4420', 1.8); K.box(c, 138, 110, 70, 26, 9, '#ffe9a0', '#6a4420', 1.8); K.label(c, 'Hee hee!', 173, 123.5, 15); },
  (c, t) => { land(c); roads(c, [[20, 116, 420, 116], [250, 168, 250, 62]]); building(c, { kind: 'café', level: 1 }, 376, 116, 1.1, t); party(c, 376, 116, t); K.card(c, 20, 14, 176, 84, { r: 8 }); ['Turn left.', 'Walk to the well.', 'Go into the house.'].forEach((q, i) => { K.label(c, `${i + 1}`, 34, 33 + i * 23, 16, '#b0602a'); K.label(c, q, 48, 33 + i * 23, 16, K.TEXT, { align: 'left', max: 142 }); }); for (const [i, x, y, d] of [[0, 60, 146, 1], [1, 250, 162, 0], [2, 176, 146, 1]]) camel(c, i, x, y, 0.95, t + i, { dir: d, glasses: 1, step: t * 6 + i }); },
];
/** The end of a visit: the stars, the points, camels that dance. */
export function finish(c, g, t, h = 560) {
  const r = g.result, y = h > 500 ? 78 : 44; K.veil(c, 560, h, 0.36); const good = r.goal, line = good ? ['Every rider is happy. You write clear signs!', 'The riders did everything on the way. Great signs!', 'You always know when to turn!', 'You read signs better than a monkey writes them!', 'Every camel loves your letters. What a party!'][g.level - 1] : 'Good try! Read each line to the end, then come back.';
  levelEnd(c, g.levelRow, { title: good ? 'Well done!' : 'Nearly!', line, mask: levelMask(r), pts: g.pts, k: t / 0.35, t: g.t, x: 70, y, w: 420, h: 250 });
  for (let i = 0; i < 3; i++) { const x = 120 + i * 160, hop = good ? Math.abs(Math.sin(g.t * 5 + i)) * 12 : 0; camel(c, i, x, Math.min(h - 26, y + 410) - hop, h > 500 ? 1.9 : 1.3, g.t + i, { dir: i === 2 ? 3 : i === 1 ? 2 : 1, glasses: good ? 1 : 0.2, rider: i !== 1 }); }
}
/** The ground of the level map: a road through the dunes, tents and the town. */
export function mapGround(c) {
  if (P.scene(c, 'camels_map', 0, 0, 560, 560)) return; K.sky(c, 560, 300, '#6cbfe8', '#bfe4ee', '#fdeecb'); K.sun(c, 470, 96, 24); K.hills(c, 560, 150, 20, '#f6dca4', { seed: 1, deep: 80 }); K.hills(c, 560, 250, 22, '#f1cd8c', { seed: 5, deep: 120 }); c.fillStyle = '#ecc284'; c.fillRect(0, 300, 560, 260); K.hills(c, 560, 350, 16, '#ecc284', { seed: 3, deep: 220 });
  for (const [x, y, k, s] of [[60, 344, 'school', 0.9], [120, 338, 'cinema', 0.9], [440, 338, 'museum', 0.95], [506, 346, 'hotel', 0.9]]) building(c, { kind: k }, x, y, s, 0); for (const [x, y, h] of [[28, 420, 80], [530, 432, 92], [180, 338, 46], [384, 336, 44]]) K.palm(c, x, y, h);
}
export { HOST, INK, post, tag };

// ---------------------------------------------------------------- level 4: signs made of words, the monkey
const NARROW = /[iIl.,'!|]/, SLIM = /[rtfj ]/, BROAD = /[mwMW]/;
/** The width of a text without a canvas: where the words of a sign lie is a rule of the game, not of the picture. */
export const wide = (s, px) => { let n = 0; for (const x of s) n += NARROW.test(x) ? 0.29 : SLIM.test(x) ? 0.36 : BROAD.test(x) ? 0.88 : 0.6; return n * px; };
const FLOW = new Map();
/** (The form belongs to the key: "If you are thirsty, turn left." has other words to change in grades 6-7 than in grades 8-9, and both children may play on one computer.)
 *  The words of a sign in its box: [{ t, slot (or undefined), x, y, w, h, px }], y: the middle of the line. */
export function flow(s, b) {
  const id = s.form + '|' + s.text + b.x + '|' + b.y + '|' + b.w; let out = FLOW.get(id); if (out) return out; const ps = pieces(s), W = b.w - 42;
  for (let px = 17; ; px -= 1) {
    const rows = [[]]; let at = 0; for (const p of ps) { const t = p.t, w = wide(t, px) + (p.slot === undefined ? 0 : 11), tail = p.tail ? wide(p.tail, px) : 0; if (at && at + w + tail > W) { rows.push([]); at = 0; } rows[rows.length - 1].push({ ...p, u: at, w, px }); at += w + tail + px * 0.3; }
    if (px > 15 && (rows.length * px * 1.36 > b.h - 4 || rows.length > 2)) continue; const gap = Math.min(25, (b.h - 2) / rows.length); out = rows.flatMap((r, i) => r.map((p) => ({ ...p, x: b.x + 36 + p.u, y: b.y + b.h / 2 + (i - (rows.length - 1) / 2) * gap, h: Math.min(22, gap - 2) }))); break;
  } if (FLOW.size > 200) FLOW.clear(); FLOW.set(id, out); return out;
}
/** Which word of a sign is meant by a press at (x, y): the nearest one that can be changed. */
export function wordAt(s, b, x, y) { let best = -1, far = 1e9; for (const p of flow(s, b)) if (p.slot !== undefined) { const d = Math.max(0, Math.abs(x - p.x - p.w / 2) - p.w / 2) + Math.abs(y - p.y) * 1.6; if (d < far) { far = d; best = p.slot; } } return best; }
/** One sign: words with a choice stand on little boards; a changed one is blue (green would say that it is right). word: the word that is chosen. */
export function wordBoard(c, b, no, s, { word = -1, changed = [], lit = false, safe = false, t = 0, sel = false } = {}) {
  K.box(c, b.x, b.y + 3, b.w, b.h, 9, 'rgba(70,36,10,.35)', null); K.box(c, b.x, b.y, b.w, b.h, 9, lit ? '#fff0a8' : sel ? '#ffdf92' : '#f0c078', '#6a4018', sel ? 3 : 2.2); K.box(c, b.x + 5, b.y + b.h / 2 - 12, 24, 24, 6, safe ? '#8fd08a' : '#fff6dc', '#6a4018', 1.8); K.label(c, String(no), b.x + 17, b.y + b.h / 2 + 0.5, 17, '#3a200a');
  for (const p of flow(s, b)) { if (p.slot === undefined) { K.label(c, p.t, p.x, p.y, p.px, K.TEXT, { align: 'left' }); continue; } const on = p.slot === word, ch = changed.includes(p.slot); K.box(c, p.x, p.y - p.h / 2, p.w, p.h, 5, ch ? '#bfe2fa' : '#fff8e2', on ? '#d8402e' : ch ? '#2f78c4' : '#b98a4c', on ? 3 : 1.6); K.label(c, p.t, p.x + p.w / 2, p.y + 0.5, p.px, K.TEXT); if (p.tail) K.label(c, p.tail, p.x + p.w + 1.5, p.y, p.px, K.TEXT, { align: 'left' }); }
}
export const WATCH = { x: 412, y: 506, w: 142, h: 47 };
/** Where the camels of a town of level 4 wait (camels at the same gate stand side by side, never behind the card on the right). */
export const waiting = (T) => T.camels.map((k, i) => { const same = T.camels.map((_, j) => j).filter((j) => T.camels[j].gate === k.gate); return (same.length > 1 ? Math.min(TOWN.xs[k.gate], 358) : TOWN.xs[k.gate]) + (same.indexOf(i) - (same.length - 1) / 2) * 60; });
/** The words that can stand in this place: buttons above the signs, a little to the side if a camel stands there. */
export function choices(T, i, k) {
  const s = T.signs[i], b = slots(T)[i], p = flow(s, b).find((q) => q.slot === k), ws = s.opts[k].map((v) => Math.max(58, Math.round(wide(v, 18) + 24))), all = ws.reduce((a, w) => a + w + 5, 5), at = K.clamp(p.x + p.w / 2 - all / 2, 5, 408 - all), free = (q) => waiting(T).every((m) => q + all < m - 27 || q > m + 21), shift = [0, 15, 30, 45, 60, 75, 90].flatMap((d) => [at + d, at - d]).find((q) => q >= 5 && q <= 408 - all && free(q)), x0 = shift === undefined ? at : shift; let x = x0 + 5; const y = 382;
  return { box: { x: x0, y, w: all, h: 50 }, tip: b.y < 450 ? [p.x + p.w / 2, p.y - p.h / 2] : null, items: s.opts[k].map((v, j) => { const o = { v, x, y: y + 3, w: ws[j], h: 44 }; x += ws[j] + 5; return o; }) };
}
export function choiceBubble(c, T, i, k) { const { box, tip, items } = choices(T, i, k), now = T.signs[i].v[k]; const foot = tip && K.clamp(tip[0], box.x + 20, box.x + box.w - 20); if (tip) K.shape(c, () => { c.moveTo(foot - 9, box.y + box.h - 3); c.lineTo(K.clamp(tip[0], foot - 22, foot + 22), Math.min(tip[1], box.y + box.h + 12)); c.lineTo(foot + 9, box.y + box.h - 3); }, '#7a4a20', null); K.box(c, box.x, box.y, box.w, box.h, 13, '#7a4a20', '#3a200a', 2.4); for (const o of items) { K.box(c, o.x, o.y, o.w, o.h, 9, o.v === now ? '#ffd66a' : '#fff8e2', o.v === now ? '#d8402e' : '#6a4018', o.v === now ? 3.2 : 2); K.label(c, o.v, o.x + o.w / 2, o.y + 22.5, 18, K.TEXT, { max: o.w - 8 }); } }
/** What the monkey says, beside its head. */
export function chatter(c, s) { const w = wide(s, 15) + 14; K.shape(c, () => { c.moveTo(52, 402); c.lineTo(43, 407); c.lineTo(52, 412); }, '#ffe9a0', '#6a4420', 1.8); K.box(c, 50, 393, w, 25, 9, '#ffe9a0', '#6a4420', 1.8); K.label(c, s, 50 + w / 2, 406, 15, K.TEXT, { max: w - 6 }); }
export function monkeyCard(c, s, t) { const b = { x: 282, y: 4, w: 272, h: 92 }; K.card(c, b.x, b.y, b.w, b.h, { tone: 'sun', r: 12, lw: 2.6 }); monkey(c, b.x + 30, b.y + 72, 0.95, t, { laugh: true }); richText(c, s, b.x + 58, b.y + 5, b.w - 66, b.h - 10, { max: 17, min: 15 }); }
export const monkeyFace = (c, x, y, r) => { for (const d of [-1, 1]) { K.oval(c, x + d * r, y, r * 0.42, r * 0.46, '#c98a5a', '#4a2a16', 1); } K.oval(c, x, y, r, r * 0.95, '#8a5630', '#4a2a16', 1.2); K.oval(c, x, y + r * 0.2, r * 0.74, r * 0.62, '#efc79a', null); for (const d of [-1, 1]) K.oval(c, x + d * r * 0.32, y - r * 0.08, r * 0.13, r * 0.17, '#2a160a', null); K.arc(c, x, y + r * 0.22, r * 0.34, 0.25, 2.9, '#5a2a10', Math.max(0.9, r * 0.11)); };
/** The monkey, its feet at (x, y), about 46 high. laugh: it holds its tummy and shakes. */
export function monkey(c, x, y, s = 1, t = 0, { laugh = false, flip = false } = {}) {
  K.at(c, x, y, { sx: flip ? -s : s, sy: s * (1 + Math.sin(t * (laugh ? 14 : 2.6)) * (laugh ? 0.03 : 0.012)) }, () => {
    K.shadow(c, 0, 0, 17, 4, 0.22); if (P.pic(c, laugh ? 'cn_monkey~laugh' : 'cn_monkey', 0, 0, 1)) return; K.bend(c, [10, -8], [27, -6], [22, -24], '#7a4a28', 4); for (const d of [-1, 1]) K.limb(c, [[d * 6, -10], [d * 10, -2]], 7, '#8a5630', INK, 1.3); K.oval(c, 0, -15, 11, 12, '#8a5630', INK, 1.6); K.oval(c, 0, -13, 7, 8, '#efc79a', null); for (const d of [-1, 1]) K.limb(c, laugh ? [[d * 9, -21], [d * 15, -14], [d * 5, -11]] : [[d * 9, -21], [d * 17, -25], [d * 16, -34]], 5, '#8a5630', INK, 1.3); monkeyFace(c, 0, -33, 11);
  });
}
/** How many words are wrong and how many the child has changed. */
export function finder(c, T, n, t) { const b = { x: 412, y: 400, w: 142, h: 28 }; K.card(c, b.x, b.y, b.w, b.h, { tone: 'sun', r: 10, lw: 2.2, lift: 2 }); K.label(c, `Find ${T.words} ${T.words === 1 ? 'word' : 'words'}`, b.x + 8, b.y + 14.5, 15, K.TEXT, { align: 'left', max: 98 }); for (let i = 0; i < T.words; i++) K.oval(c, b.x + b.w - 12 - (T.words - 1 - i) * 15, b.y + 14, 6, 6, i < n ? '#5aaee6' : '#ffffff', '#6a4018', 1.8); }
/** Did this camel go into a house at the top? Its last step, beside the house, is not part of the way. */
export const wayOf = (w) => (w.run.end < 3 ? w.pts.slice(0, -1) : w.pts);
/** The way that a camel has walked, as small footprints. */
export function trail(c, i, pts, a = 0.8) { const col = ['#7a48b0', '#2f78c4', '#2f8a58', '#c4622a'][i], off = (i - 1) * 5; K.at(c, 0, 0, { a }, () => { for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], l = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(l / 9); for (let j = 0; j < n; j++) { const q = (j + 0.5) / n; K.oval(c, x0 + (x1 - x0) * q + off * (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? 1 : 0), y0 + (y1 - y0) * q + off * 0.7 * (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? 0 : 1) - 5, 2.2, 2.2, col, null); } } }); }

// ---------------------------------------------------------------- level 5: the letter
export const PAPER = { x: 6, y: 4, w: 548, h: 92 }, ROW = 22, row = (i) => ({ x: PAPER.x + 6, y: PAPER.y + 2 + i * ROW, w: 485, h: ROW }), TRAY5 = 396, cards5 = (T) => T.lines.map((_, i) => ({ x: 6 + (i % 2) * 275, y: TRAY5 + 3.5 + Math.floor(i / 2) * 39.5, w: 273, h: 36.5 })), SEND = { x: 402, y: 520, w: 152, h: 37 }, WHERE = { x: 6, y: 521, w: 266, h: 34 }, LEAST = { x: 275, y: 521, w: 123, h: 34 };
export function paper(c, T, letter, { at = -1, bad = -1, own = -1, stamp = 0, t = 0, drop = -1 } = {}) {
  const b = PAPER; K.box(c, b.x + 2, b.y + 4, b.w, b.h, 6, 'rgba(70,36,10,.35)', null); K.box(c, b.x, b.y, b.w, b.h, 6, '#fffaf0', '#8a5a24', 2.4);
  for (let i = 0; i < 4; i++) { const r = row(i), n = letter[i], y = r.y + ROW / 2; if (i === at) K.box(c, r.x - 3, r.y + 0.5, r.w, ROW - 1, 6, '#ffe36e', '#e0a820', 1.6); else if (i === bad) K.box(c, r.x - 3, r.y + 0.5, r.w, ROW - 1, 6, '#ffd6c8', '#d8402e', 1.6); if (i === drop) K.line(c, [[r.x, r.y], [r.x + r.w, r.y]], '#d8402e', 3); K.line(c, [[r.x + 22, r.y + ROW - 0.5], [r.x + r.w - 8, r.y + ROW - 0.5]], '#cfe0ea', 1.2); K.label(c, String(i + 1), r.x + 8, y, 16, n === undefined ? '#c8a878' : '#b0602a'); if (n !== undefined) K.label(c, T.lines[n].text, r.x + 24, y + 0.5, 17, n === own ? '#2f6a34' : K.TEXT, { align: 'left', max: r.w - 22 }); }
  const x = b.x + b.w - 34, y = b.y + 36; K.box(c, x - 24, y - 28, 48, 56, 3, '#f6e2b8', '#b98a52', 2); for (let i = 0; i < 6; i++) { K.oval(c, x - 20 + i * 8, y - 28, 2, 2, '#fffaf0', null); K.oval(c, x - 20 + i * 8, y + 28, 2, 2, '#fffaf0', null); } camel(c, 1, x, y + 21, 0.86, t, { dir: 2, rider: false, glasses: 1 }); if (stamp > 0) K.at(c, x, y + 4, { s: K.pop(K.clamp(stamp * 3)), r: -0.25 }, () => { K.oval(c, 0, 0, 23, 23, null, 'rgba(192,40,40,.8)', 3); K.label(c, 'SENT', 0, 0, 15, 'rgba(192,40,40,.95)'); });
}
/** One line to choose. In the letter: its place stands under its number, so the words keep the same two lines. */
export function lineCard(c, b, no, s, { place = 0, own = false, t = 0 } = {}) { K.box(c, b.x, b.y + 2.5, b.w, b.h, 8, 'rgba(70,36,10,.35)', null); K.box(c, b.x, b.y, b.w, b.h, 8, place ? '#e2cfa8' : '#fff3d4', own ? '#3f8a3a' : '#6a4018', 2); const y = place ? b.y + 3 : b.y + b.h / 2 - 11.5, d = place ? 19 : 23; K.box(c, b.x + 15.5 - d / 2, y, d, d, 6, own ? '#8fd08a' : '#ffffff', '#6a4018', 1.6); K.label(c, String(no), b.x + 15.5, y + d / 2 + 0.5, place ? 15 : 16, '#3a200a'); richText(c, s, b.x + 33, b.y + 1, b.w - 38, b.h - 2, { max: 16, min: 15, col: place ? '#6a4e2a' : K.TEXT }); if (place) K.badge(c, place, b.x + 15.5, b.y + b.h - 8.5, 8.5, '#b0602a'); }
/** The balloons stand in front of the name of the house above: that name is written again. */
export function nameAbove(c, T) { const e = T.goal, [x, y] = e % 3 && e > 2 && e < 9 ? houseSpot(e - 1) : [0, 0]; if (x) plate(c, T.houses[e - 1], K.clamp(x, 42, 518), y - 5); }
/** A low button with its key beside the words. */
export function lowButton(c, b, s, key, tone) { K.button(c, b, s, { tone, px: 18, align: 'left' }); K.keycap(c, key, b.x + b.w - 33, b.y + (b.h - 5) / 2, 10); }
/** Balloons on the house of the party; (x, y): the foot of the house. */
export function party(c, x, y, t = 0) { const top = y - 56; [['#e8485a', -25, 0], ['#f2c23a', -15, -9], ['#4a9fd8', 25, -2], ['#6cbf5a', 16, -10]].forEach(([col, dx, dy], i) => { const sx = Math.sin(t * 1.7 + i * 1.3) * 2; K.line(c, [[x + dx * 0.8, top + 26], [x + dx + sx, top + dy + 8]], '#6a4018', 1.1); K.oval(c, x + dx + sx, top + dy, 7.4, 9, col, INK, 1.4); K.oval(c, x + dx + sx - 2.4, top + dy - 3, 1.8, 2.6, 'rgba(255,255,255,.75)', null); }); }
/** Where the camels of level 5 stand before they read, and the way they have come. */
export const standing = (from) => { const s = startOf(from), [x, y] = spot(s.x); return { x, y: y + 9, dir: s.h, was: from >= GATE0 ? [TOWN.xs[from - GATE0], TOWN.foot + 14] : doorSpot(from) }; };
export function arrowOf(c, x, y, dir, t) { const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][dir], k = 27 + Math.sin(t * 4) * 2.5; K.arrow(c, x + dx * (k + 4), y - 7 + dy * k, 8, ['up', 'right', 'down', 'left'][dir], '#ffd66a', '#6a4018'); }
export function least(c, min, now) { const b = LEAST; K.box(c, b.x, b.y, b.w, b.h, 10, 'rgba(255,250,234,.95)', '#a8743c', 1.8); K.star(c, b.x + 17, b.y + 17, 9.5, now === min ? K.C.yellow : '#efe2bf', INK, 1.7); K.label(c, `Best: ${min} lines`, b.x + 32, b.y + 17.5, 15, K.TEXT, { align: 'left', max: b.w - 37 }); }
export { houseSpot };
