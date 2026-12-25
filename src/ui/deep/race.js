// (23/12, turn 143) Kart Race (docs/KE_HOACH_MINI_GAME_SAU.md, 2.19): what lies ON the 3D picture (560 x 373) and the ground of the level map. The race itself is
// ui/race3d.js (it needs the models, so main.js starts it and deepGame stays null), the rules are in core/deep/race.js, the pit in ./race_pit.js,
// the Grand Prix (level 4: briefings, table, podium) in ./race_cup.js.
// While the kart drives there is no English at all (the father's decision): only Vietnamese words and pictures.
import * as K from '../art/kit.js';
import { HOST_FACES } from '../art/hosts.js';
import * as R from '../../core/deep/race.js';
import { W, H, kart, thing, pitBoard, pitReview, NEXT } from './race_pit.js';
import { hearAt, levelEnd, levelMask, HEAR_HIT } from '../levels.js';
import { inBox, say, again } from '../landgames.js';

export { W, H, NEXT, pitBoard, pitReview };
/** null: raceGame3d reads the level itself. */
export const deepGame = null;
/** The colours of a land: grass, road side. '' = the village. */
const LAND = { '': ['#86c662', '#a4d078'], harbor: ['#ecd9a0', '#f4e6ba'], forest: ['#5d9a4c', '#7ab060'], desert: ['#e8cc86', '#f2dca4'], city: ['#76879a', '#92a2b4'], dream: ['#c4b2ee', '#d8caf6'] };
/** The faces of the hosts in kit.js LOOKS. */
export const FACE = { village: 'racer', harbor: HOST_FACES.Marina, forest: HOST_FACES.Rowan, desert: 'hassan', city: HOST_FACES.Turbo, dream: HOST_FACES.Comet };
export const COLS = ['#e8583e', '#3f8ad6', '#f0b43a', '#8a5cc0', '#4f9a4a', '#f08ab4'];

// ---------------------------------------------------------------- the road from above, for the cards and the map
export function road(c, pts, w = 34) { const path = () => { c.beginPath(); pts.forEach(([x, y], i) => { if (!i) c.moveTo(x, y); else { const [a, b] = pts[i - 1], m = (a + x) / 2; c.bezierCurveTo(m, b, m, y, x, y); } }); }; c.lineCap = 'round'; c.lineJoin = 'round'; for (const [q, col, dash] of [[w + 8, K.INK, null], [w + 4, '#fff3e0', null], [w + 4, '#d8503c', [10, 10]], [w - 4, '#6c6976', null], [2.4, '#ffeac1', [9, 9]]]) { path(); c.lineCap = dash ? 'butt' : 'round'; if (c.setLineDash) c.setLineDash(dash || []); c.strokeStyle = col; c.lineWidth = q; c.stroke(); } if (c.setLineDash) c.setLineDash([]); }
export function above(c, x, y, s, col, r = 0) { K.at(c, x, y, { s, r }, () => { K.oval(c, 1, 3, 13, 20, 'rgba(40,20,10,.22)', null); for (const [a, b] of [[-12, -11], [12, -11], [-12, 12], [12, 12]]) K.box(c, a - 4, b - 6, 8, 12, 3, '#3b3a42', K.INK, 1.8); K.box(c, -9, -19, 18, 38, 8, col, K.INK, 2.4); K.oval(c, 0, 3, 6.5, 6.5, '#ffe2c0', K.INK, 2); K.shape(c, () => { c.arc(0, 2, 6.5, Math.PI, 0); }, '#fffdf4', K.INK, 1.8); K.line(c, [[-6, -12], [6, -12]], K.lighter(col, 0.5), 3); }); }
export function cone(c, x, y, s = 1) { K.at(c, x, y, { s }, () => { K.box(c, -14, -5, 28, 6, 2, '#e5682f'); K.poly(c, [[-9, -5], [-3, -30], [3, -30], [9, -5]], '#f28a30'); K.poly(c, [[-7, -12], [-5, -20], [5, -20], [7, -12]], '#fffdf4', null); }); }
const chevrons = (c, x, y, s, t = 0) => K.at(c, x, y, { s }, () => { K.box(c, -17, -26, 34, 52, 4, '#2fc4f2', '#1a7fb0', 2); for (const k of [0, 1, 2]) K.line(c, [[-9, 16 - k * 14 - (t * 14) % 14], [0, 8 - k * 14 - (t * 14) % 14], [9, 16 - k * 14 - (t * 14) % 14]], '#e4fbff', 4); });
/** The shield, the flash, the ball: the things in the item box. */
export function gear(c, name, x, y, s = 1) {
  K.at(c, x, y, { s }, () => {
    if (name === 'boost') K.poly(c, [[4, -22], [-13, 4], [-2, 4], [-6, 22], [13, -6], [2, -6]], K.C.yellow, K.INK, 2.6);
    else if (name === 'shot') { for (const q of [-6, 3]) K.line(c, [[-24, q + 2], [-15, q + 2]], '#ffd15a', 3); K.oval(c, 2, 0, 15, 15, '#f28a30', K.INK, 2.6); K.star(c, 2, 0, 8, '#ffe36e', null); K.oval(c, -3, -7, 4, 2.6, 'rgba(255,255,255,.7)', null, 1, -0.5); }
    else if (name === 'tennis') { for (const q of [-6, 3]) K.line(c, [[-24, q + 2], [-15, q + 2]], '#ffd15a', 3); K.oval(c, 2, 0, 15, 15, '#cfe63a', K.INK, 2.6); K.bend(c, [-7, -11], [2, 0], [-7, 11], '#fffdf4', 3); K.bend(c, [11, -11], [2, 0], [11, 11], '#fffdf4', 3); }
    else if (name === 'rocket') { for (const [k, col] of [[1, '#f28a30'], [0.55, '#ffe36e']]) K.poly(c, [[-13, -7 * k], [-20 - 9 * k, 0], [-13, 7 * k]], col, k > 0.8 ? K.INK : null, 2); for (const q of [-1, 1]) K.poly(c, [[-14, q * 6], [-19, q * 16], [-4, q * 8]], '#e5482f', K.INK, 2.2); K.shape(c, () => { c.moveTo(-14, -8); c.quadraticCurveTo(10, -14, 24, 0); c.quadraticCurveTo(10, 14, -14, 8); }, '#fffdf4', K.INK, 2.6); K.shape(c, () => { c.moveTo(12, -8.6); c.quadraticCurveTo(19, -5, 24, 0); c.quadraticCurveTo(19, 5, 12, 8.6); }, '#e5482f', K.INK, 1.8); K.oval(c, 3, 0, 4.6, 4.6, '#5ab8ee', K.INK, 1.8); }
    else if (name === 'shield') { K.shape(c, () => { c.moveTo(0, -21); c.quadraticCurveTo(10, -15, 18, -15); c.quadraticCurveTo(19, 9, 0, 22); c.quadraticCurveTo(-19, 9, -18, -15); c.quadraticCurveTo(-10, -15, 0, -21); }, '#5ab8ee', K.INK, 2.6); K.shape(c, () => { c.moveTo(0, -15); c.quadraticCurveTo(-7, -11, -13, -10.5); c.quadraticCurveTo(-13, 7, 0, 16); }, '#a4dcf8', null); K.star(c, 0, 0, 7.5, '#fffbe0', K.INK, 1.8); }
  });
}

/** The picture of a new idea, 250 x 196. */
export function ideaPic(level, c, t) {
  const g = (col) => { c.fillStyle = col; c.fillRect(0, 0, 250, 196); };
  if (level === 1) { g('#8ccb68'); c.fillStyle = '#6c6976'; c.fillRect(48, 0, 154, 196); for (const x of [40, 202]) for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff3e0' : '#d8503c'; c.fillRect(x, i * 24 - (t * 60) % 48, 8, 24); } for (let i = 0; i < 6; i++) { c.fillStyle = '#ffeac1'; c.fillRect(99, i * 48 - (t * 60) % 48, 3, 24); c.fillRect(149, i * 48 - (t * 60) % 48, 3, 24); }
    const x = 75 + 50 * K.ease(K.clamp((t % 4) - 1)) - 50 * K.ease(K.clamp((t % 4) - 3.2) / 0.8); chevrons(c, 125, 62, 1, t); cone(c, 75, 70, 1.1); cone(c, 176, 110, 1); above(c, x, 146, 1.25, COLS[0], K.clamp(((t % 4) > 1 && (t % 4) < 2 ? 0.25 : 0))); if (t % 4 > 1.8) for (const k of [-8, 8]) K.poly(c, [[x + k - 5, 172], [x + k, 190 + Math.sin(t * 40) * 4], [x + k + 5, 172]], '#ffd15a', '#f28a30', 2); K.arrow(c, 100, 128, 13, 'right'); return; }
  if (level === 2) { K.sky(c, 250, 120); K.hills(c, 250, 96, 8, '#a4d078', { seed: 2 }); c.fillStyle = '#84c260'; c.fillRect(0, 110, 250, 40); c.fillStyle = '#8c8894'; c.fillRect(0, 128, 250, 68); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff3e0' : '#d8503c'; c.fillRect(i * 34, 125, 34, 5); } K.cloud(c, 182, 34, 1.15, '#8c98a8', '#6d7a8c'); for (let i = 0; i < 5; i++) { const y = 54 + ((t * 60 + i * 17) % 44); K.line(c, [[158 + i * 13, y], [155 + i * 13, y + 9]], '#7cc4ea', 2.6); } K.sun(c, 40, 34, 14); kart(c, 78, 168, 1.05, { col: COLS[0], look: 'nam', up: 9, t }); K.box(c, 62, 160, 32, 9, 3, '#6a6f80'); thing(c, 'grooved', 168, 142, 60, t); thing(c, 'fan', 220, 146, 44, t); return; }
  g('#8ccb68'); road(c, [[-20, 160], [120, 60], [270, 60]], 66); for (const k of [-7, 7]) K.bend(c, [26, 142 + k], [66, 116 + k], [96, 82 + k], 'rgba(40,36,50,.55)', 5); const q = Math.sin(t * 30) * 2; for (const [x, y, r] of [[52, 128, 6], [66, 120, 5], [40, 140, 5]]) K.star(c, x + q, y, r * 1.5, K.C.orange, null, 1, 4, 0.35, t * 5); above(c, 104, 82, 1.2, COLS[0], 0.55);
  K.at(c, 196, 62, {}, () => above(c, 0, 0, 1.1, COLS[1], 1.57)); K.oval(c, 196, 62, 35 + Math.sin(t * 4), 33 + Math.sin(t * 4), 'rgba(110,215,250,.32)', '#e4fbff', 3); const b = t % 1.6, bx = b < 0.8 ? 126 + b * 44 : 161 - (b - 0.8) * 60; gear(c, 'shot', bx - 2, 62 - (b > 0.8 ? (b - 0.8) * 50 : 0), 0.55); K.keycap(c, '↓', 26, 28, 13); K.label(c, '+', 48, 28, 19); K.keycap(c, '→', 70, 28, 13); gear(c, 'shield', 218, 160, 1.05);
}
/** The card of a new idea on this wide board (ui/levels.js ideaCard is made for a square one): the same keys, the same rest. */
export function wideCard(row, level, { look = '', name = '', pic = (c, t) => ideaPic(level, c, t) } = {}) {
  const b = { x: 352, y: 304, w: 160, h: 52 }, o = { open: true, t: 0, line: '' }, close = () => { if (o.t > 0.4) o.open = false; }; o.key = (code) => { if (['Enter', 'NumpadEnter', 'Space'].includes(code)) close(); }; o.click = (x, y) => { if (inBox(x, y, b)) close(); else if (inBox(x, y, HEAR_HIT)) again(o); }; o.hear = () => again(o); o.update = (dt) => { if (!o.t) say(o, row.idea.en, 0.85); o.t += dt; };
  o.draw = (c, t) => { K.veil(c, W, H, 0.42 * K.clamp(o.t / 0.2)); K.at(c, W / 2, H / 2, { s: Math.max(0.02, K.pop(K.clamp(o.t / 0.3))) }, () => K.at(c, -W / 2, -H / 2, {}, () => {
    K.card(c, 12, 18, 536, 346, { r: 22, lw: 4 }); K.ribbon(c, `Level ${level}: ${row.en}`, 266, 24, { px: 21, col: K.C.orange }); K.box(c, 28, 56, 250, 196, 14, '#e3f4d8', '#6a4420', 2.6); K.inside(c, () => { c.moveTo(29.5, 57.5); c.lineTo(276.5, 57.5); c.lineTo(276.5, 250.5); c.lineTo(29.5, 250.5); }, () => K.at(c, 28, 56, {}, () => pic(c, o.t))); K.box(c, 28, 56, 250, 196, 14, null, '#6a4420', 2.6);
    if (look) K.stampPortrait(c, look, 316, 88, 27, { mood: o.t < 2.4 ? 'talk' : 'happy', t }); K.label(c, `${name} says…`, 352, 88, 16, '#6a4420', { align: 'left', max: 120 }); hearAt(c); K.para(c, row.idea.en, 292, 120, 240, 136, { max: 23, min: 17, align: 'left' }); K.para(c, row.idea.vi, 30, 262, 306, 92, { max: 16.5, min: 14, col: K.SOFT, align: 'left' }); K.button(c, b, "Let's try!", { key: 'Enter', tone: 'green', px: 21 });
  })); };
  return o;
}

// ---------------------------------------------------------------- on the road
const chip = (c, x, y, w, text, icon = null) => { K.box(c, x, y, w, 25, 9, 'rgba(46,34,58,.84)', '#ffffff', 1.8); if (icon) icon(x + 14, y + 12.5); K.label(c, text, x + (icon ? 25 : 8), y + 13, 15, '#fff6dc', { align: 'left', max: w - (icon ? 31 : 14) }); };
/** The two corners a finger holds to slide (level 3), and the box with the thing in it. */
export const CORNER = { left: { x: 52, y: 318, r: 40 }, right: { x: 508, y: 318, r: 40 } }, BAG = { x: 10, y: 40, w: 64, h: 64 };
/** Everything on the picture while the karts drive. s: the race (raceSim). o: { level, t, kmh, finger, draw map(c, x, y, size), flash, pop, look, best }. */
export function hud(c, s, o) {
  const { t, level } = o; let x = 8; if (!o.trial) for (const [w, text, icon] of [[96, `Vòng ${s.lap()}/${s.laps || R.LAPS}`], [96, `Hạng ${s.place()}/4`], [62, String(s.coins), (a, b) => K.star(c, a, b, 8, K.C.yellow, K.INK, 1.8)], [84, o.clock, (a, b) => { K.oval(c, a, b, 8, 8, '#fffdf4', K.INK, 1.8); K.line(c, [[a, b - 5], [a, b], [a + 3.6, b + 1]], K.INK, 1.8); }]]) { chip(c, x, 8, w, text, icon); x += w + 5; }
  const b = BAG, on = s.shieldT > 0, pulse = s.item === 'shield' && s.danger ? 1 + Math.sin(t * 16) * 0.08 : 1; if (!o.trial) K.at(c, b.x + 32, b.y + 32, { s: pulse }, () => { K.box(c, -32, -32, 64, 64, 14, 'rgba(46,34,58,.84)', s.item ? K.C.yellow : '#c9bfd4', s.item ? 3.4 : 2); if (s.item) { gear(c, s.cup && s.item === 'shot' ? 'tennis' : s.item, 0, -6, 0.98); K.label(c, o.finger ? 'Chạm' : 'Space', 0, 24, 12, '#fff6dc'); } else { K.label(c, '?', 0, -4, 30, 'rgba(255,255,255,.45)'); K.label(c, 'ô tím', 0, 22, 12, '#d8cce4'); } });
  K.box(c, W - 110, 8, 102, 14, 7, 'rgba(46,34,58,.84)', '#ffffff', 1.8); K.box(c, W - 107, 11, Math.max(6, 96 * K.clamp(s.speed / s.V.boost)), 8, 4, s.boostT > 0 ? '#38d0ff' : K.C.yellow, null); if (o.map) o.map(c, W - 100, 28, 92);
  if (level >= 3 && !s.over) {
    if (s.drift || s.burn) { const k = R.sparks(s.charge), on = s.drift ? K.clamp(s.charge / R.DRIFT.two) : 1; K.box(c, 200, H - 26, 160, 15, 7, 'rgba(46,34,58,.84)', '#ffffff', 2); K.box(c, 203, H - 23, Math.max(6, 154 * on), 9, 4, (s.drift ? k : s.burn) > 1 ? '#ff9a2e' : (s.drift ? k : s.burn) ? '#49c8ff' : '#cfc6da', null); const m = 203 + 154 * R.DRIFT.one / R.DRIFT.two; K.line(c, [[m, H - 24], [m, H - 13]], '#ffffff', 2); if (s.drift && k) K.label(c, k > 1 ? 'Thả ra!' : 'Thả được rồi…', 280, H - 38, 16, k > 1 ? '#ffd07a' : '#c4f0ff', { halo: '#2e223a' }); }
    if (o.finger) for (const [k, q] of Object.entries(CORNER)) { const on = o.finger === 'drift-' + k; K.oval(c, q.x, q.y, q.r, q.r, on ? 'rgba(255,180,70,.85)' : 'rgba(46,34,58,.55)', '#ffffff', 2.6); K.arrow(c, q.x, q.y - 8, 15, k, '#ffffff'); K.label(c, 'Trượt', q.x, q.y + 19, 14, '#ffffff'); }
  }
  if (s.danger) { const front = s.danger.gap > 0, k = 1 - s.danger.t / R.WARN, a = 0.55 + 0.45 * Math.sin(t * 18), y = 137, text = on ? 'Khiên đang bật' : s.item === 'shield' ? o.finger ? 'Chạm ô khiên!' : 'Bật khiên! Space' : s.danger.aimed ? 'Bóng đuổi! Cần khiên' : 'Bị ngắm! Đổi làn', col = on ? '40,130,190' : '200,40,30'; K.at(c, 280, y, { s: 1 + (on ? 0 : 0.06 * Math.sin(t * 18)) }, () => { K.box(c, -114, -18, 228, 36, 12, `rgba(${col},${0.76 + a * 0.18})`, '#ffffff', 2.8); gear(c, s.cup ? 'tennis' : 'shot', -87, 0, 0.7); K.label(c, text, 2, 0.5, 17, '#ffffff', { max: 146 }); K.arrow(c, 95, 0, 11, front ? 'up' : 'down', '#ffe36e'); }); K.box(c, 200, y + 22, 160 * (1 - k), 5, 2, '#ffe36e', null); }
  if (s.fit && !s.over && !s.cup) { K.box(c, 10, 110, 68, 36, 10, 'rgba(255,251,234,.92)', '#6a4420', 2); thing(c, s.fit.tyre, 28, 127, 27); thing(c, s.fit.part, 58, 128, 24, t); }
  if (o.trouble) { const [text, name] = o.trouble; K.box(c, 10, 152, 138, 30, 10, 'rgba(200,60,40,.9)', '#ffffff', 2); K.oval(c, 27, 167, 13, 13, '#fffbea', null); thing(c, name, 26, 167, 19, 0); K.label(c, text, 45, 167.5, 14, '#ffffff', { align: 'left', max: 98 }); }
  if (o.pop > 0 && o.flash) K.at(c, W / 2, 92, { s: 0.85 + 0.15 * K.pop(K.clamp((o.popFor - o.pop) / 0.2)), a: K.clamp(o.pop * 5) }, () => K.label(c, o.flash, 0, 0, o.flash.length > 14 ? 30 : /^\+/.test(o.flash) ? 28 : 40, '#ffffff', { halo: '#3a2430', max: 520 }));
}
/** While it counts 3, 2, 1: how to steer, with the keys or with a finger. */
export function steerHint(c, finger, t) {
  if (finger) for (const [dir, x] of [['left', 0], ['right', 310]]) { K.box(c, x + 8, 150, 234, 128, 18, `rgba(255,255,255,${0.16 + 0.08 * Math.sin(t * 5)})`, '#ffffff', 2); K.arrow(c, x + 125, 200, 24, dir, '#ffffff'); }
  K.box(c, 130, 312, 300, 42, 14, 'rgba(255,251,234,.95)', '#6a4420', 2.6); if (finger) { K.label(c, 'Giữ nửa trái, nửa phải để lái', 280, 333.5, 17, K.TEXT, { max: 280 }); return; } K.keycap(c, '←', 196, 333, 14); K.keycap(c, '→', 232, 333, 14); K.label(c, 'Giữ để lái xe', 258, 333.5, 18, K.TEXT, { align: 'left', max: 160 });
}
/** The garage: which kart. */
export function garage(c, { name, best = 0, t, note = '' }) {
  K.card(c, 120, 10, 320, best ? 84 : 66, { r: 16 }); K.label(c, `Chọn xe: ${name}`, 280, 32, 21); K.label(c, 'Phím ← → hoặc bấm mũi tên', 280, 56, 14.5, K.SOFT, { weight: 700 }); if (best) { K.item(c, 'trophy', 196, 77, 20); K.label(c, `Kỷ lục đường này: ${best}`, 210, 78, 14, K.SOFT, { align: 'left', weight: 700 }); }
  for (const [k, b] of Object.entries(SIDE)) { const q = Math.sin(t * 4) * 2 * (k === 'left' ? -1 : 1); K.oval(c, b.x + b.w / 2, b.y + b.h / 2, 26, 26, 'rgba(255,251,234,.92)', '#6a4420', 2.6); K.arrow(c, b.x + b.w / 2 + q, b.y + b.h / 2, 16, k); }
  K.button(c, GO, note || 'Vào đua', { key: 'Enter', tone: 'green', px: 21 });
}
export const SIDE = { left: { x: 24, y: 158, w: 56, h: 56 }, right: { x: 480, y: 158, w: 56, h: 56 } }, GO = { x: 200, y: 310, w: 160, h: 54 };
/** The last card: the stars of the level. */
export function finale(c, row, r, k, t) { K.veil(c, W, H, 0.34 * K.clamp(k)); levelEnd(c, row, { title: r.title || (r.place === 1 ? 'Hạng nhất!' : r.goal ? 'Hạng nhì, đạt rồi!' : `Về đích · hạng ${r.place}`), line: r.line, mask: levelMask(r), pts: r.pts, k, t, x: 70, y: 46, w: 420, h: 262 }); K.button(c, END, 'OK', { key: 'Enter', tone: 'green', px: 19 }); }
export const END = { x: 216, y: 318, w: 128, h: 48 };

// ---------------------------------------------------------------- the level map
function track(c, theme) {
  const [grass, light] = LAND[theme] || LAND[''], night = theme === 'dream' || theme === 'city'; K.sky(c, 560, 300, night ? '#5a5aa8' : '#74c2ec', night ? '#a898de' : '#c4e9f4', night ? '#f0d8f0' : '#fff0cf'); if (night) K.stars(c, 560, 150, 26, 0); else K.sun(c, 486, 116, 22); K.hills(c, 560, 150, 16, K.mix(light, '#ffffff', 0.25), { seed: 3 }); K.meadow(c, 560, 166, 394, grass);
  road(c, [[-20, 344], [120, 330], [300, 336], [440, 326], [590, 338]], 26); road(c, [[-30, 190], [90, 176], [230, 184], [390, 170], [590, 182]], 24);
  for (const [x, y] of [[142, 302], [500, 300]]) { K.line(c, [[x, y], [x, y - 46]], K.INK, 4); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.fillStyle = (i + j) % 2 ? '#ffffff' : '#3b3640'; c.fillRect(x + 2 + i * 8, y - 46 + j * 8, 8, 8); } K.box(c, x + 2, y - 46, 32, 24, 1, null, K.INK, 2); }
  if (theme !== 'city') for (const [x, y, h] of [[80, 172, 44], [330, 166, 44], [546, 172, 38]]) { if (theme === 'desert' || theme === 'harbor') K.palm(c, x, y, h * 1.2); else if (theme === 'forest') K.pine(c, x, y, h * 1.2); else K.tree(c, x, y, h); } cone(c, 236, 304, 0.6); cone(c, 446, 306, 0.6);
}
const grounds = new Map();
export const MAP = { title: '🏎 Kart Race', look: 'racer', faceOf: (theme) => ({ name: R.HOST[theme || 'village'] || R.HOST.village, look: FACE[theme || 'village'] || FACE.village }), music: 'race', scene(c, t, theme = '') {
  const id = LAND[theme] ? theme : ''; if (!grounds.has(id)) grounds.set(id, K.layer(560, 560, (d) => track(d, id))); grounds.get(id).draw(c); [0, 1, 2].forEach((i) => { const x = ((t * (62 + i * 7) + i * 190) % 700) - 70; K.at(c, x, 180 + Math.sin(x * 0.02) * 4 - i % 2 * 3, {}, () => above(c, 0, 0, 0.62, COLS[i], Math.PI / 2)); });
} };
