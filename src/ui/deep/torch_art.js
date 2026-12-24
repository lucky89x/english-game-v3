// (24/12, turn 154) Torchlight Tag with levels: the drawing that levels 1 to 3 share, and the map of level 2 (the stream, the hedge, the ways, the things). The
// rules are in core/deep/torch.js, the boards in ui/deep/torch.js. Every picture of Blender has a plain drawing for the time before it is loaded.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { drawFriend } from '../torch.js';
import { richText, hearAt } from '../levels.js';
import { ROBIN, WAYS, OPEN, LINE, STREAM, HEDGE, FIRE } from '../../core/deep/torch.js';

const { TAU, clamp } = K;
export const HOST = { ...K.LOOKS.lily, hair: K.HAIR.chestnut, cut: 'long', top: '#d83a34', kind: 'robe', hat: 'scarf', hatCol: '#e2382f' };
export const AT = { panel: { x: 8, y: 6, w: 544, h: 118 }, strip: { x: 8, y: 502, w: 544, h: 52 }, big: { x: 396, y: 504, w: 152, h: 50 }, left: { x: 12, y: 504, w: 178, h: 50 }, right: { x: 196, y: 504, w: 352, h: 50 } };

// ---------------------------------------------------------------- the night and the light
let dark = null; const lampOn = (d, x, y, r, a = 1, core = 0.6) => { const s = d.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(0,0,0,${a})`); s.addColorStop(core, `rgba(0,0,0,${a * 0.96})`); s.addColorStop(0.86, `rgba(0,0,0,${a * 0.42})`); s.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = s; d.fillRect(x - r, y - r, r * 2, r * 2); };
/** Darkness over the whole board with holes of light in it. lamps: [x, y, r, how bright 0-1]. */
export function night(c, lamps, deep = 0.8) {
  if (typeof document === 'undefined') { c.fillStyle = `rgba(10,16,50,${deep})`; c.fillRect(0, 0, 560, 560); return; }
  if (!dark) { dark = document.createElement('canvas'); dark.width = 560; dark.height = 560; } const d = dark.getContext('2d'); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, 560, 560); d.fillStyle = `rgba(10,16,50,${deep})`; d.fillRect(0, 0, 560, 560); d.globalCompositeOperation = 'destination-out'; for (const [x, y, r, a = 1] of lamps) if (r > 1 && a > 0.01) lampOn(d, x, y, r, a); c.drawImage(dark, 0, 0, 560, 560);
  for (const [x, y, r, a = 1] of lamps) if (a > 0.4) { const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(255,226,140,${0.17 * a})`); s.addColorStop(0.75, `rgba(255,214,110,${0.09 * a})`); s.addColorStop(1, 'rgba(255,210,100,0)'); c.fillStyle = s; c.fillRect(x - r, y - r, r * 2, r * 2); }
}
export const glow = (c, x, y, r, a = 0.5) => { const s = c.createRadialGradient(x, y, 1, x, y, r); s.addColorStop(0, `rgba(255,222,120,${a})`); s.addColorStop(1, 'rgba(255,214,100,0)'); c.fillStyle = s; c.fillRect(x - r, y - r, r * 2, r * 2); };
export function fire(c, x, y, t, s = 1) {
  K.at(c, x, y, { s }, () => { if (!P.pic(c, 'to_logs', 0, 4, 0.9)) for (const a of [0.32, -0.32]) K.at(c, 0, 2, { r: a }, () => K.box(c, -22, -5, 44, 9, 4, '#7a4a26'));
    for (const [k, col, w] of [[1, '#ff7a1e', 15], [0.74, '#ffb02a', 11], [0.44, '#fff0a0', 6]]) { const h = 36 * k, q = Math.sin(t * 9 + k * 5) * 3; c.beginPath(); c.moveTo(-w, -2); c.quadraticCurveTo(-w * 1.2, -h * 0.5, q, -h - Math.abs(Math.sin(t * 7 + k)) * 5); c.quadraticCurveTo(w * 1.25, -h * 0.45, w, -2); c.closePath(); c.fillStyle = col; c.fill(); }
    for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i * 0.35) % 1; c.globalAlpha = 1 - k; K.oval(c, Math.sin(i * 9 + t) * 12, -24 - k * 44, 1.8, 1.8, '#ffd070', null); } c.globalAlpha = 1; });
}
/** Robin: a friend with a red hood. */
export function robin(c, x, y, s, t, o = {}) {
  K.at(c, x, y, { s }, () => { drawFriend(c, ROBIN, t, o); const f = o.face || 1, hop = o.run ? Math.abs(Math.sin(t * 13)) * 5 : o.wave ? Math.abs(Math.sin(t * 6)) * 5 : 0; K.at(c, 0, -hop, { sx: f, sy: 1 }, () => { c.beginPath(); c.moveTo(-24, -44); c.bezierCurveTo(-30, -96, 30, -96, 24, -44); c.lineTo(17, -44); c.bezierCurveTo(21, -84, -21, -84, -17, -44); c.closePath(); c.fillStyle = '#e2382f'; c.fill(); c.lineWidth = 2; c.strokeStyle = K.INK; c.stroke(); }); });
}
export function eyes(c, x, y, t, i, col = '#ffe88a') { const b = (t * 0.23 + i * 0.137) % 1; if (b > 0.82) return; const shut = (t * 0.9 + i * 0.31) % 1 < 0.06; for (const k of [-6, 6]) { K.oval(c, x + k, y, 4.6, shut ? 1 : 5, col, null); if (!shut) K.oval(c, x + k + 0.8, y + 0.6, 1.9, 2.8, '#1c1a3a', null); } }

// ---------------------------------------------------------------- the card at the top, the row at the bottom
/** The sentence of a task. name: who speaks or what to do; marks: words that are underlined; tag: a small sign ('NEW'). */
export function panel(c, name, line, { marks = [], style = 'glow', t = 0, h = AT.panel.h, tone = 'paper', tag = '', face = null, max = 21 } = {}) {
  const b = AT.panel; K.card(c, b.x, b.y, b.w, h, { tone }); hearAt(c, 12); let x = b.x + 16; if (face) { K.inside(c, () => c.arc(b.x + 38, b.y + h / 2, 27, 0, TAU), () => { c.fillStyle = '#ffe2b0'; c.fillRect(b.x + 8, b.y, 60, h); face(b.x + 38, b.y + h / 2); }); K.oval(c, b.x + 38, b.y + h / 2, 27, 27, null, '#6a4420', 2.6); x = b.x + 76; }
  K.label(c, name, x, b.y + 18, 15, '#8a4a14', { align: 'left', max: 360 }); if (tag) { c.font = '800 15px sans-serif'; const w = c.measureText(name).width; K.box(c, x + w + 10, b.y + 8, 44, 20, 8, K.C.orange, null); K.label(c, tag, x + w + 32, b.y + 18.5, 15, '#fff'); }
  const w = b.x + b.w - x - 14; return richText(c, line, x, b.y + 35, w, h - 38, { max, min: 16, marks, style, t });
}
/** How many second tries still count for the goal: two small lamps in the head of the card. */
export function seconds(c, s, left, of = 2) { K.label(c, s, 444, 24.5, 15, '#8a4a14', { align: 'right' }); for (let i = 0; i < of; i++) { const on = i < left, x = 456 + i * 16; if (on) glow(c, x, 24, 11, 0.7); K.oval(c, x, 24, 5.6, 5.6, on ? '#ffd23a' : '#e2dac8', on ? K.INK : '#b9a67e', 1.8); } }
/** What Robin says at the bottom of the board, beside her face. */
export function robinSays(c, line, t, { w = 380, tone = 'paper', mood = 'happy', next = false, talk = false } = {}) { const b = AT.strip; K.card(c, b.x, b.y, w, b.h, { tone, r: 12, lift: 2 }); K.stampPortrait(c, HOST, b.x + 27, b.y + b.h / 2, 21, { mood: talk ? 'talk' : mood, t }); K.para(c, line, b.x + 56, b.y + 3, w - 66 - (next ? 20 : 0), b.h - 6, { max: 17, min: 15, align: 'left' }); if (next) K.arrow(c, b.x + w - 18, b.y + b.h / 2, 9 + Math.sin(t * 5)); }

// ---------------------------------------------------------------- the things of the map; (x, y) is the middle of the foot
const TREE = [[0, -40, 23], [-19, -31, 16], [19, -31, 16], [0, -24, 18]];
export function thing(c, kind, x, y, t = 0, i = 0, shake = 0) {
  const s = Math.sin(t * 26) * shake * 2.4; K.at(c, x + s, y, {}, () => {
    K.shadow(c, 0, 1, 34, 7, 0.3); if (P.pic(c, 't2_' + kind, 0, 0)) return;
    if (kind === 'tree') { K.box(c, -7, -26, 14, 27, 4, '#8a5c38'); K.puffs(c, TREE, '#3f9654'); for (const [a, b] of [[-10, -44], [8, -36], [-16, -28]]) K.arc(c, a, b, 5, 3.4, 5.4, '#86d08a', 2); }
    else if (kind === 'bush') { K.puffs(c, [[-23, -13, 14], [23, -13, 14], [-9, -26, 17], [11, -26, 17], [0, -13, 16]], '#4aa85c'); for (const [a, b] of [[-22, -14], [-6, -30], [12, -22], [24, -12]]) K.oval(c, a, b, 3.2, 3.2, '#e8485a', K.INK, 1.2); }
    else if (kind === 'rock') { K.poly(c, [[-33, 2], [-31, -20], [-15, -38], [8, -42], [27, -27], [34, 2]], '#98a0b2'); K.line(c, [[-14, -32], [6, -37]], '#c4cad8', 4); K.line(c, [[10, -24], [17, -12]], '#6a7284', 2); }
    else { K.poly(c, [[-34, 2], [0, -50], [34, 2]], '#f0913a'); K.poly(c, [[-12, 2], [0, -34], [12, 2]], '#7a3f1c'); K.poly(c, [[0, -34], [12, 2], [17, 0]], '#ffc070'); K.line(c, [[0, -50], [0, -57]], K.INK, 3); }
  });
}
/** The ways over the stream (y = STREAM) and through the hedge (y = HEDGE). */
export function opening(c, id, x, y, t = 0) {
  K.at(c, x, y, {}, () => {
    if (P.pic(c, 't2_' + id, 0, 0)) return;
    if (id === 'bridge') { K.poly(c, [[-24, 27], [-19, -25], [19, -25], [24, 27]], '#c8904c'); for (let i = 0; i < 6; i++) K.line(c, [[-22 + i * 0.6, 20 - i * 9], [22 - i * 0.6, 20 - i * 9]], '#8a5a28', 2); for (const k of [-1, 1]) { K.line(c, [[k * 25, 14], [k * 20, -36]], '#6a4020', 5); K.line(c, [[k * 25, 28], [k * 25, 8]], '#6a4020', 6); } }
    else if (id === 'stones') for (const [a, b, r] of [[-7, 21, 13], [8, 5, 12], [-6, -10, 11], [6, -24, 10]]) { K.oval(c, a, b + 3, r, r * 0.55, '#6a7284'); K.oval(c, a, b, r, r * 0.55, '#b4bccb'); }
    else if (id === 'log') { K.at(c, 0, 0, { r: -1.42 }, () => { K.box(c, -34, -10, 68, 20, 9, '#9a6838'); K.line(c, [[-22, -3], [14, -4]], '#c8925a', 2.6); K.line(c, [[-10, 4], [24, 3]], '#6a4422', 2); K.oval(c, -33, 0, 5, 10, '#e8c08a'); }); }
    else if (id === 'gate') { for (const k of [-1, 1]) { K.box(c, k * 27 - 5, -34, 10, 52, 3, '#b87a3c'); K.oval(c, k * 27, -36, 6, 5, '#d89a54'); } K.at(c, -22, 0, { sx: 0.6, sy: 1 }, () => { for (let i = 0; i < 4; i++) K.box(c, i * 9, -24, 7, 38, 2, '#e0ac6a', K.INK, 1.8); K.line(c, [[0, -16], [34, -16]], '#8a5a28', 3); K.line(c, [[0, 6], [34, 6]], '#8a5a28', 3); }); }
    else if (id === 'branch') { K.limb(c, [[-34, 18], [-32, -14], [-22, -34], [6, -40], [38, -34]], 12, '#8a5a34'); K.limb(c, [[8, -40], [16, -52]], 6, '#8a5a34'); K.puffs(c, [[36, -38, 12], [18, -54, 10], [48, -34, 9]], '#4aa85c'); }
    else for (const k of [-1, 1]) { K.line(c, [[k * 25, 18], [k * 25, -26]], K.INK, 7); K.line(c, [[k * 25, 18], [k * 25, -26]], '#5a6078', 4); glow(c, k * 25, -34, 24, 0.5 + Math.sin(t * 3 + k) * 0.06); K.box(c, k * 25 - 8, -44, 16, 20, 4, '#ffe08a'); K.poly(c, [[k * 25 - 11, -44], [k * 25 + 11, -44], [k * 25, -54]], '#5a6078'); }
  });
}
const plainWay = (c) => {
  c.fillStyle = '#5c9a56'; c.fillRect(0, 0, 560, 560); for (const [y, h, col] of [[110, 122, '#4f8c58'], [232, 152, '#5a9a58'], [384, 176, '#68aa5c']]) { c.fillStyle = col; c.fillRect(0, y, 560, h); }
  for (let i = 0; i < 120; i++) { const x = K.chance(i) * 560, y = 126 + K.chance(i + 200) * 370; K.line(c, [[x, y], [x + 2, y - 6]], i % 3 ? '#7cc06a' : '#437a44', 1.8); }
  for (const [k, l] of [[0, LINE[1] + 22], [1, LINE[2] + 20]]) { c.globalAlpha = 0.6; K.box(c, 20, l - 8, 520, 17, 8, '#d4b27c', null); c.globalAlpha = 1; for (const x of OPEN) { c.globalAlpha = 0.6; K.box(c, x - 15, k ? l - 6 : l - 6, 30, 46, 6, '#d4b27c', null); c.globalAlpha = 1; } }
  c.beginPath(); c.moveTo(0, STREAM - 20); for (let x = 0; x <= 560; x += 20) c.lineTo(x, STREAM - 20 + Math.sin(x / 40) * 3); for (let x = 560; x >= 0; x -= 20) c.lineTo(x, STREAM + 22 + Math.sin(x / 34) * 3); c.closePath(); c.fillStyle = '#3f8fd0'; c.fill(); K.line(c, [[0, STREAM + 22], [560, STREAM + 22]], '#2a5a8a', 0.1); for (let i = 0; i < 16; i++) { const x = i * 37 + 8, y = STREAM - 8 + (i * 13) % 24; K.bend(c, [x, y], [x + 8, y - 4], [x + 16, y], '#a8dcf8', 2); }
  for (let x = -10; x < 580; x += 24) if (OPEN.every((o) => Math.abs(x - o) > 36)) K.puffs(c, [[x, HEDGE - 6, 18], [x + 12, HEDGE + 4, 15]], '#2f7c4a', '#1c5030', 2);
};
/** The whole map that stands still: the ground, the ways, the things. Drawn once for a map; light(t) draws what glows above the night. */
export function forest(map) {
  const still = K.layer(560, 560, (c) => { if (!P.scene(c, 'torch_way', 0, 0, 560, 560)) plainWay(c); map.open[1].forEach((id, i) => opening(c, id, OPEN[i], HEDGE)); map.open[0].forEach((id, i) => opening(c, id, OPEN[i], STREAM)); });
  return { draw: (c) => still.draw(c) };
}
/** Small steps of light along a way; k: how much of it (0-1). */
export function steps(c, path, k, t, col = '#ffe27a') {
  let all = 0; const seg = path.slice(1).map((p, i) => { const d = Math.hypot(p[0] - path[i][0], p[1] - path[i][1]); all += d; return d; }), end = all * clamp(k); let run = 0; const n = Math.floor(end / 17);
  for (let j = 1; j <= n; j++) { let d = j * 17, i = 0; run = 0; while (i < seg.length - 1 && d > run + seg[i]) run += seg[i++]; const q = seg[i] ? (d - run) / seg[i] : 0, [ax, ay] = path[i], [bx, by] = path[i + 1], x = ax + (bx - ax) * q, y = ay + (by - ay) * q, r = Math.atan2(by - ay, bx - ax), s = j % 2 ? 4 : -4; c.globalAlpha = 0.95; K.oval(c, x - Math.sin(r) * s, y + Math.cos(r) * s, 5, 3, col, '#7a4a10', 1.4, r); } c.globalAlpha = 1;
}
/** Where somebody is who has gone the part k of a way: [x, y, face]. */
export function along(path, k) { let all = 0; const seg = path.slice(1).map((p, i) => { const d = Math.hypot(p[0] - path[i][0], p[1] - path[i][1]); all += d; return d; }); let d = all * clamp(k), i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++]; const q = seg[i] ? d / seg[i] : 0, a = path[i], b = path[i + 1]; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, b[0] >= a[0] ? 1 : -1, all]; }
/** Somebody small lives where nobody hides. */
export const GUESTS = ['owl', 'frog', 'rabbit', 'hedgehog', 'snail'];
export function guest(c, name, x, y, k, t) { const up = Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) * 22, a = clamp((1 - k) * 4); K.at(c, x, y - up, { a }, () => { if (name !== 'hedgehog') { K.animal(c, name, 0, 14, 40, { t, shade: false }); return; } if (P.pic(c, 't2_hedgehog', 0, 10)) return; K.puffs(c, [[-8, 0, 13], [4, -4, 13]], '#7a5636'); for (let i = 0; i < 9; i++) K.line(c, [[-14 + i * 3, -6 - (i % 3) * 3], [-19 + i * 3.4, -14 - (i % 3) * 3]], '#4a3220', 2); K.oval(c, 15, 3, 8, 7, '#e8c49a'); K.oval(c, 22, 3, 2.4, 2.4, K.INK, null); K.oval(c, 15, 0, 1.8, 2, K.INK, null); }); }
/** The place under the light: a ring and its name. */
export function aim(c, s, name, t, on = true) { const r = 25 + Math.sin(t * 5) * 1.5; K.arc(c, s.x, s.y, r, 0, TAU, 'rgba(30,20,50,.7)', 6); K.arc(c, s.x, s.y, r, 0, TAU, on ? '#fff3b0' : '#b8c0d8', 3); c.font = '800 15px sans-serif'; const w = c.measureText(name).width + 16, x = clamp(s.x, w / 2 + 6, 554 - w / 2), y = s.rel === 'front' || s.y < 172 ? s.y + 36 : s.y - 36; K.box(c, x - w / 2, y - 12, w, 24, 9, '#fff8e2', K.INK, 2); K.label(c, name, x, y + 0.5, 15); }

// ---------------------------------------------------------------- the pictures of the idea cards (420 x 168)
const nightBox = (c, name) => { if (!P.scene(c, name, -20, -150, 460, 460)) { c.fillStyle = '#5a9a58'; c.fillRect(0, 0, 420, 168); } c.fillStyle = 'rgba(12,18,54,.52)'; c.fillRect(0, 0, 420, 168); };
const spotLight = (c, x, y, r) => { const s = c.createRadialGradient(x, y, 4, x, y, r); s.addColorStop(0, 'rgba(255,236,160,.75)'); s.addColorStop(0.7, 'rgba(255,226,130,.4)'); s.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = s; c.fillRect(x - r, y - r, r * 2, r * 2); };
const F = (o) => ({ sex: 'girl', hair: 'curly', hairCol: '#7a4a26', skin: '#ffd9b8', shirt: '#e070a0', head: null, scarf: null, glasses: false, act: 'idle', id: 3, ...o });
const PIC1 = [F({ act: 'eatS', id: 1 }), F({ sex: 'boy', hair: 'short', shirt: '#3f8fd8', act: 'read', glasses: true, id: 2 }), F({ sex: 'boy', hair: 'curly', hairCol: '#2a201c', shirt: '#4fae5a', act: 'guitar', id: 5 })];
export function idea1(c, t) { P.want('b_torch'); nightBox(c, 'wood_torch'); const k = Math.floor(t / 1.6) % 3; spotLight(c, 80 + k * 130, 96, 62); PIC1.forEach((f, i) => K.at(c, 80 + i * 130, 142, { s: 1.05, a: i === k ? 1 : 0.45 }, () => drawFriend(c, f, t, { happy: i === 1 && k === 1 }))); K.bubble(c, 118, 8, 184, 32, 210, 50); K.label(c, 'He is reading a book.', 210, 24.5, 16.5); if (k === 1) K.tick(c, 262, 66, 13); }
export function idea2(c, t) {
  P.want('b_torch2'); K.at(c, 0, 0, {}, () => { if (!P.scene(c, 'torch_way', -70, -250, 560, 560)) { c.fillStyle = '#5a9a58'; c.fillRect(0, 0, 420, 168); c.fillStyle = '#3f8fd0'; c.fillRect(0, 112, 420, 44); } }); c.fillStyle = 'rgba(12,18,54,.3)'; c.fillRect(0, 0, 420, 168); opening(c, 'bridge', 210, 134, t);
  const k = clamp((t % 4.4) / 2.6), path = [[210, 164], [210, 112], [96, 108], [96, 80]]; thing(c, 'tree', 96, 78, t); thing(c, 'tent', 324, 78, t); steps(c, path, k, t); const [x, y, f] = along(path, k); K.at(c, x, y, { s: 0.6 }, () => drawFriend(c, PIC1[0], t, { run: k < 1 ? 1 : 0, face: f, happy: k >= 1 }));
  K.arrow(c, 166, 88, 14, 'left', '#ffd23a'); K.box(c, 122, 10, 92, 28, 9, '#fff8e2'); K.label(c, 'her LEFT', 168, 24.5, 16.5); K.box(c, 270, 126, 118, 28, 9, '#fff8e2'); K.label(c, 'the bridge', 329, 140.5, 16.5);
}
