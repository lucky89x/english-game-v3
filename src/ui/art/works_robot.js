// (22/12) The picture of Robot Builder (ui/landgames.js robotGame): a bright workshop in the Future City, a robot on a belt, paint tanks, a spray arm.
// robotArt(place) gives { update(g, dt), draw(c, g, t) }. update compares the game with the last frame and starts the small motions;
// nothing here changes a colour, the time or the score.
import * as K from './kit.js';
import { HOST_FACES } from './hosts.js';
import * as P from './pics.js';
import * as A3 from '../deep/robot_art3.js';
import { ROBOT_COLOURS, ROBOT_PARTS, PRIZES } from '../../core/landgames.js';

const PAINT = { red: '#e2483e', blue: '#3a7bd5', green: '#3aa860', yellow: '#f2c230', pink: '#f08ab8', '': '#c3cad4' };
const STEEL = '#aab6c6', DARK = '#26324a', BELT = 474;

// ---------------------------------------------------------------- the workshop
function tower(c, x, y, w, h, col, k) { K.box(c, x, y, w, h + 40, 5, col, null); for (let a = 0; a < Math.floor(h / 15); a++) for (let b = 0; b < Math.floor(w / 12); b++) if (K.chance(k * 31 + a * 7 + b) > 0.35) K.box(c, x + 5 + b * 11, y + 8 + a * 14, 5, 7, 1, 'rgba(255,255,255,.6)', null); }
function spanner(c, x, y, s, r) { K.at(c, x, y, { s, r }, () => { K.box(c, -4.5, -18, 9, 40, 4, STEEL); K.shape(c, () => { c.arc(0, -24, 12, -0.95, Math.PI + 0.95); c.lineTo(-4, -21); c.lineTo(4, -21); }, STEEL); K.line(c, [[-1, -12], [-1, 16]], '#e4ebf4', 2.2); }); }
function driver(c, x, y, s, r, col) { K.at(c, x, y, { s, r }, () => { K.box(c, -2.5, -4, 5, 28, 1, '#dbe3ee'); K.box(c, -6.5, -26, 13, 24, 5, col); K.line(c, [[-2, -21], [-2, -8]], K.lighter(col, 0.5), 2); }); }
function hammer(c, x, y, s, r) { K.at(c, x, y, { s, r }, () => { K.box(c, -3.5, -14, 7, 40, 3, K.C.wood); K.box(c, -16, -25, 32, 14, 4, '#7f8ba0'); K.line(c, [[-11, -21], [10, -21]], '#c4cedd', 2.2); }); }
function workshop(c) {
  A3.want(); if (P.scene(c, 'robot_paint', 0, 0, 560, 560)) return;      // (turn 150) made in Blender: tools/boards/scenes_works3.py
  const w = c.createLinearGradient(0, 0, 0, 470); w.addColorStop(0, '#8fcbdc'); w.addColorStop(1, '#c9e9ea'); c.fillStyle = w; c.fillRect(0, 0, 560, 480);
  // the long window with the towers of the city, pale, so that the robot stands out
  K.box(c, 10, 160, 384, 178, 12, '#e9f7fa', '#5d8aa0', 5); K.inside(c, () => c.rect(13, 163, 378, 172), () => {
    K.sky(c, 560, 340, '#a4dcf2', '#cdeef6', '#fdf3dc');
    [[18, 252, 34, 90], [56, 222, 30, 120], [90, 262, 40, 80], [134, 238, 28, 100], [166, 270, 40, 70], [352, 232, 34, 110], [322, 258, 28, 90], [212, 262, 34, 80], [252, 276, 60, 60]].forEach(([x, y, a, b], i) => tower(c, x, y, a, b, ['#b4dcea', '#a6d2e4', '#bfe2ec'][i % 3], i));
    K.oval(c, 71, 219, 23, 6, '#a6d2e4', null); K.line(c, [[71, 214], [71, 192]], '#a6d2e4', 3); K.line(c, [[14, 304], [392, 296]], '#92c4d8', 6); K.box(c, 168, 288, 60, 13, 6, '#f2b29a', null);
    K.poly(c, [[300, 163], [330, 163], [250, 336], [220, 336]], 'rgba(255,255,255,.28)', null); K.poly(c, [[340, 163], [350, 163], [270, 336], [260, 336]], 'rgba(255,255,255,.28)', null);
  });
  // a round light behind the robot
  const q = c.createRadialGradient(280, 330, 20, 280, 330, 170); q.addColorStop(0, 'rgba(255,255,246,.95)'); q.addColorStop(0.6, 'rgba(255,255,246,.6)'); q.addColorStop(1, 'rgba(255,255,246,0)'); c.fillStyle = q; c.fillRect(100, 176, 360, 298);
  // the lower wall and the rail with tools
  c.fillStyle = 'rgba(82,142,164,.3)'; c.fillRect(0, 404, 560, 72); K.line(c, [[0, 404], [560, 404]], 'rgba(60,110,134,.45)', 3); for (let x = 20; x < 560; x += 60) K.line(c, [[x, 412], [x, 472]], 'rgba(60,110,134,.18)', 2);
  K.box(c, 14, 366, 138, 9, 4, '#7f94aa'); spanner(c, 34, 393, 0.62, 0.05); driver(c, 62, 390, 0.72, 0, '#ef7a34'); hammer(c, 91, 394, 0.66, 0.04); driver(c, 119, 390, 0.72, 0, '#9a68cc'); spanner(c, 139, 393, 0.5, -0.05);
  // five paint tanks, their pipe, the cabinet of the spray arm
  K.box(c, 400, 182, 154, 9, 4, '#7f94aa'); K.limb(c, [[418, 264], [536, 264]], 7, STEEL); K.limb(c, [[536, 264], [536, 300]], 7, STEEL);
  ROBOT_COLOURS.forEach((p, i) => { const x = 407 + i * 28.5, col = PAINT[p]; K.limb(c, [[x + 12, 250], [x + 12, 262]], 5, STEEL); K.box(c, x, 188, 25, 62, 9, '#eaf6fa'); K.inside(c, () => c.rect(x, 188, 25, 62), () => { K.box(c, x + 2.5, 206 + K.chance(i + 2) * 8, 20, 50, 7, col, null); K.box(c, x + 5, 194, 4.5, 46, 2, 'rgba(255,255,255,.6)', null); }); K.box(c, x, 188, 25, 62, 9, null); K.box(c, x + 6, 183, 13, 8, 3, '#7f8ba0', K.INK, 2); });
  K.box(c, 466, 292, 84, 116, 10, '#f3a53c'); K.box(c, 470, 296, 76, 8, 4, '#ffd08a', null); K.box(c, 466, 392, 84, 16, 6, '#c97a20'); for (let k = 0; k < 5; k++) K.poly(c, [[474 + k * 15, 394], [481 + k * 15, 394], [476 + k * 15, 406], [469 + k * 15, 406]], '#4a3a2a', null);
  for (const [x, y] of [[487, 324], [529, 324]]) { K.oval(c, x, y, 15, 15, '#fffdf4'); K.arc(c, x, y, 10, Math.PI * 0.85, Math.PI * 1.65, '#5cb85c', 3.4); K.arc(c, x, y, 10, Math.PI * 1.7, Math.PI * 2.15, '#e8583e', 3.4); }
  // the floor and the iron legs of the belt
  c.fillStyle = '#7fa6b4'; c.fillRect(0, 474, 560, 86); c.fillStyle = '#93bac6'; c.fillRect(0, 498, 560, 62); for (let k = 0; k < 9; k++) K.line(c, [[280 + (k - 4) * 60, 498], [280 + (k - 4) * 96, 560]], 'rgba(60,104,124,.22)', 2);
}
/** The belt with rollers; it moves by `run` units. */
function belt(c, run) {
  if (P.has('ro_roll')) { K.inside(c, () => c.rect(0, BELT, 560, 7), () => { for (let k = -1; k < 15; k++) { const x = k * 40 + ((run % 40) + 40) % 40; K.line(c, [[x, BELT + 1], [x - 4, BELT + 6]], 'rgba(196,208,226,.75)', 3); } }); for (let x = 0; x < 560; x += 40) K.at(c, x + 20, BELT + 16, { r: run / 8 }, () => P.pic(c, 'ro_roll')); return; }
  K.box(c, -10, BELT, 580, 26, 12, '#46546c'); K.box(c, -10, BELT + 3, 580, 6, 3, '#6b7b96', null);
  for (let x = 0; x < 560; x += 40) K.at(c, x + 20, BELT + 14, { r: run / 8 }, () => { K.oval(c, 0, 0, 8, 8, '#c6d0de', K.INK, 2); K.line(c, [[-4.5, 0], [4.5, 0]], '#7f8ba0', 2.4); });
  c.save(); c.beginPath(); c.rect(0, BELT, 560, 9); c.clip(); for (let k = -1; k < 15; k++) { const x = k * 40 + ((run % 40) + 40) % 40; K.line(c, [[x, BELT + 2], [x, BELT + 8]], '#8c9cb6', 3); } c.restore();
}

// ---------------------------------------------------------------- the robot
const bolt = (c, x, y, r = 3.2) => { K.oval(c, x, y, r, r, '#e8eef6', K.INK, 1.6); };
/** A picture kept in memory under a name: painted once around its corner (m units of room on each side), then copied pixel by pixel, so letters stay sharp. */
const kept = new Map();
function copy(c, id, x, y, w, h, paint) { const m = 4; let l = kept.get(id); if (!l) { if (kept.size > 90) kept.clear(); kept.set(id, l = K.layer(w + m * 2, h + m * 2, (d) => K.at(d, m, m, {}, () => paint(d)))); } const k = c.canvas && c.canvas.width ? c.canvas.width / 560 : 1; l.draw(c, Math.round((x - m) * k) / k, Math.round((y - m) * k) / k); }
/** A painted metal part: light above, shade below and at the right side. */
const shell = (c, x, y, w, h, r, col) => copy(c, `${w}|${h}|${col}`, x, y, w, h, (d) => paintShell(d, 0, 0, w, h, r, col));
function paintShell(c, x, y, w, h, r, col) { const p = () => { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); }; K.box(c, x, y, w, h, r, col, null); K.inside(c, p, () => { K.box(c, x + w * 0.86, y - 4, w * 0.3, h + 8, r * 0.7, K.darker(col, 0.16), null); K.box(c, x - 4, y + h * 0.86, w + 8, h * 0.3, r * 0.5, K.darker(col, 0.16), null); }); K.box(c, x + 9, y + 6, w * 0.5, 6, 3, K.lighter(col, 0.55), null); K.box(c, x, y, w, h, r, null, K.INK, 3.2); }
/** The question mark on bare metal. */
const ask = (c, x, y, px) => copy(c, '?' + px, x - px, y - px, px * 2, px * 2, (d) => K.label(d, '?', px, px, px, '#6c7788'));
/** paint: { head, body, legs } colour names ('' = bare metal). o: face 'sleep' | 'glad' | 'sorry', wave (0–1), t, k: { head, body, legs } 0–1 since a part was painted. */
function robot(c, paint, { face = 'sleep', wave = 0, t = 0, k = {}, lit = 0 } = {}) {
  const col = (p) => PAINT[paint[p]] || PAINT[''], pop = (p) => { const q = k[p]; return q === undefined || q >= 1 ? 0 : Math.sin(q * Math.PI) * 0.07; }, breath = face === 'sleep' ? Math.sin(t * 1.8) * 1.1 : 0, bare = (p, x, y) => { if (!paint[p]) ask(c, x, y, 26); };
  if (P.has('ro_torso') && A3.solid()) { made(c, paint, face, { col, pop, breath, bare, wave, t, lit }); return; }
  // legs: the hip bar, two tubes, two shoes
  K.at(c, 280, 440, { s: 1 + pop('legs') }, () => K.at(c, -280, -440, {}, () => {
    for (const x of [222, 292]) { shell(c, x, 402, 46, 48, 11, col('legs')); K.box(c, x + 7, 424, 32, 6, 3, K.darker(col('legs'), 0.24), null); shell(c, x - 7 + (x > 280 ? 6 : 0), 445, 54, 29, 13, col('legs')); }
    bare('legs', 245, 415); bare('legs', 315, 415); }));
  // arms: a ball, a grey hose, a claw
  for (const side of [-1, 1]) { const up = side > 0 ? wave : wave * 0.35, sx = 280 + side * 90, hand = [sx + side * (9 + up * 17 + Math.sin(t * 10) * 8 * wave), 384 - up * 138], el = [sx + side * (14 + up * 11), 344 - up * 26];
    K.limb(c, [[sx, 318], el, hand], 13, STEEL, K.INK, 2.8); for (let q = 1; q < 4; q++) { const f = q / 4, x = sx + (el[0] - sx) * f, y = 318 + (el[1] - 318) * f; K.line(c, [[x - 6, y], [x + 6, y]], '#76839a', 2); }
    K.at(c, hand[0], hand[1], { r: up > 0.5 ? Math.PI : 0 }, () => { for (const j of [-1, 1]) K.shape(c, () => { c.moveTo(j * 3, 2); c.quadraticCurveTo(j * 15, 4, j * 9, 19); c.quadraticCurveTo(j * 3, 14, j * 4, 9); }, '#dfe6ee', K.INK, 2.4); K.oval(c, 0, 2, 8, 7, '#76839a', K.INK, 2.4); }); K.oval(c, sx, 316, 14, 14, STEEL, K.INK, 2.8); K.oval(c, sx - 3, 312, 5, 4, '#e4ebf4', null); }
  K.box(c, 258, 276, 44, 18, 4, '#76839a', K.INK, 2.6); K.line(c, [[262, 284], [298, 284]], '#aab6c6', 2.4);
  // the body with its panel
  K.at(c, 280, 343, { s: 1 + pop('body') }, () => K.at(c, -280, -343, {}, () => { shell(c, 195, 288, 170, 110, 22, col('body')); for (const [x, y] of [[211, 303], [342, 303], [211, 380], [342, 380]]) bolt(c, x, y);
    K.box(c, 232, 318, 92, 46, 9, DARK, K.INK, 2.6); K.box(c, 236, 322, 84, 38, 6, '#35466a', null); const on = lit > 0; K.heart(c, 253, 341, 9 + (on ? Math.sin(t * 9) * 1.4 : 0), on); for (let q = 0; q < 4; q++) { const h = on ? 9 + Math.abs(Math.sin(t * 7 + q)) * 16 : 5; K.box(c, 271 + q * 11, 355 - h, 7, h, 2, on ? ['#6ee08a', '#ffd84a', '#ff9a4a', '#6ad4f4'][q] : '#6c7da0', null); }
    if (!paint.body) ask(c, 280, 304, 24); }));
  // the head: ears, aerial, a dark screen with a face
  K.at(c, 280, 278, { s: 1 + pop('head'), r: face === 'glad' ? Math.sin(t * 6) * 0.05 : 0 }, () => K.at(c, -280, -278 + breath, {}, () => {
    K.line(c, [[280, 198], [280, 184]], K.INK, 6); K.line(c, [[280, 198], [280, 184]], STEEL, 2.6); if (on3(lit, t)) K.oval(c, 280, 180, 15, 15, 'rgba(255,216,74,.4)', null); K.oval(c, 280, 181, 7.5, 7.5, lit > 0 ? '#ffd84a' : '#e8a03a', K.INK, 2.6); K.oval(c, 278, 179, 2.4, 2, '#fff6d0', null);
    for (const x of [203, 343]) { K.box(c, x, 222, 14, 32, 6, STEEL, K.INK, 2.6); K.line(c, [[x + 7, 229], [x + 7, 247]], '#76839a', 2.4); }
    shell(c, 215, 196, 130, 84, 24, col('head')); K.box(c, 230, 213, 100, 50, 16, DARK, K.INK, 2.6); K.box(c, 234, 217, 92, 9, 5, 'rgba(255,255,255,.16)', null); if (!paint.head) ask(c, 280, 205, 17);
    const glow = face === 'sleep' ? '#6f9ab4' : '#7ff0ff'; for (const s of [-1, 1]) { const x = 280 + s * 23, y = 235;
      if (face === 'sleep') K.bend(c, [x - 8, y], [x, y + 7], [x + 8, y], glow, 3.4); else if (face === 'glad') K.bend(c, [x - 9, y + 4], [x, y - 13], [x + 9, y + 4], glow, 4.4); else { K.oval(c, x, y + 1, 7, 8, glow, null); K.oval(c, x + 2, y - 2, 2.4, 2.6, '#ffffff', null); K.line(c, [[x - 8, y - (s < 0 ? 9 : 14)], [x + 8, y - (s < 0 ? 14 : 9)]], glow, 2.8); } }
    if (face === 'glad') { K.shape(c, () => { c.moveTo(268, 244); c.lineTo(292, 244); c.quadraticCurveTo(290, 258, 280, 258); c.quadraticCurveTo(270, 258, 268, 244); }, glow, null); for (const s of [-1, 1]) K.oval(c, 280 + s * 39, 247, 5, 3.4, '#ff9ab8', null); } else if (face === 'sleep') K.line(c, [[274, 252], [286, 252]], glow, 3); else K.bend(c, [271, 254], [280, 246], [289, 254], glow, 3);
  }));
}
/** The same robot from the pictures made in Blender (ro_…: tools/boards/scenes_works3.py; rb_…: the parts of the deeper game). */
function made(c, paint, face, { col, pop, breath, bare, wave, t, lit }) {
  P.pic(c, 'ro_hip', 280, 404); K.at(c, 280, 474, { s: 1 + pop('legs') }, () => { for (const k of [-1, 1]) K.at(c, k * 35, 0, { flip: k < 0 }, () => P.pic(c, 'ro_leg', 0, 0, 1, { col: col('legs') })); }); bare('legs', 245, 415); bare('legs', 315, 415);
  for (const k of [-1, 1]) { const up = k > 0 ? wave : wave * 0.35, sx = 280 + k * 90, hx = sx + k * (9 + up * 17 + Math.sin(t * 10) * 8 * wave), hy = 384 - up * 138; A3.arm(c, sx, 318, sx + k * (14 + up * 11), 344 - up * 26, hx, hy); K.at(c, hx, hy, { s: 1.1 }, () => A3.claw(c, 0, 0, up > 0.5)); A3.joints(c, sx, 316, hx, hy); }
  K.at(c, 280, 398, { s: 1.12 }, () => A3.neck(c));
  K.at(c, 280, 343, { s: 1 + pop('body') }, () => {
    P.pic(c, 'ro_torso', 0, 0, 1, { col: col('body') }); const on = lit > 0; K.heart(c, -27, -2, 9 + (on ? Math.sin(t * 9) * 1.4 : 0), on); for (let q = 0; q < 4; q++) { const h = on ? 9 + Math.abs(Math.sin(t * 7 + q)) * 16 : 5; K.box(c, -8 + q * 11, 12 - h, 7, h, 2, on ? ['#6ee08a', '#ffd84a', '#ff9a4a', '#6ad4f4'][q] : '#6c7da0', null); } }); bare('body', 280, 303);
  K.at(c, 280, 280 + breath, { s: 1.14 * (1 + pop('head')), r: face === 'glad' ? Math.sin(t * 6) * 0.05 : 0 }, () => {
    if (on3(lit, t)) A3.light(c, 0, -95, 24, 24, '255,216,74', 0.9); A3.aerial(c); A3.head(c, col('head')); const g = face === 'sleep' ? '#6f9ab4' : '#7ff0ff';
    for (const s of [-1, 1]) { const x = s * 20, y = -41; if (face === 'sleep') K.bend(c, [x - 7, y], [x, y + 6], [x + 7, y], g, 3); else if (face === 'glad') K.bend(c, [x - 8, y + 4], [x, y - 11], [x + 8, y + 4], g, 4); else { K.oval(c, x, y + 1, 6.4, 7.4, g, null); K.oval(c, x + 2, y - 2, 2.2, 2.4, '#ffffff', null); K.line(c, [[x - 7, y - (s < 0 ? 8 : 12)], [x + 7, y - (s < 0 ? 12 : 8)]], g, 2.6); } }
    if (face === 'glad') K.shape(c, () => { c.moveTo(-11, -32); c.lineTo(11, -32); c.quadraticCurveTo(9, -19, 0, -19); c.quadraticCurveTo(-9, -19, -11, -32); }, g, null); else if (face === 'sleep') K.line(c, [[-5, -24], [5, -24]], g, 2.8); else K.bend(c, [-8, -21], [0, -29], [8, -21], g, 2.8);
  }); if (!paint.head) ask(c, 280, 203, 17);
}
const on3 = (lit, t) => lit > 0 && Math.sin(t * 6) > -0.4;

/** The spray arm: a base on the cabinet, two bars, a nozzle at (x, y) that looks to the left. */
function sprayer(c, x, y, col) {
  const bx = 508, by = 368, L = 74, dx = x + 14 - bx, dy = y - by, d = Math.min(L * 1.98, Math.hypot(dx, dy)), a = Math.atan2(dy, dx) + Math.acos(d / 2 / L), ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L;
  if (P.has('ro_bar')) { const rod = (x0, y0, x1, y1, w) => K.at(c, x0, y0, { r: Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2, sx: w, sy: Math.hypot(x1 - x0, y1 - y0) / 74 }, () => P.pic(c, 'ro_bar')); rod(bx, by, ex, ey, 1); rod(ex, ey, x + 14, y, 0.85); P.pic(c, 'ro_joint', bx, by, 1.2); P.pic(c, 'ro_joint', ex, ey, 0.9); P.pic(c, 'ro_nozzle', x - 5, y, 1, { col: col || '#dfe6ee' }); return; }
  K.limb(c, [[bx, by], [ex, ey]], 11, '#f7f3ea'); K.limb(c, [[ex, ey], [x + 14, y]], 9, '#f7f3ea'); K.oval(c, bx, by, 14, 14, '#76839a'); K.oval(c, bx, by, 5, 5, '#dfe6ee', K.INK, 1.8); K.oval(c, ex, ey, 9, 9, '#76839a'); K.oval(c, ex, ey, 3, 3, '#dfe6ee', null);
  K.box(c, x + 4, y - 10, 20, 20, 5, '#76839a'); K.poly(c, [[x + 5, y - 6], [x + 5, y + 6], [x - 7, y + 3.5], [x - 7, y - 3.5]], col || '#dfe6ee', K.INK, 2.2);
}

/** The tag of a part: its number, its name, its colour as a stripe and as a word. */
function plate(c, p, i, name, col) {
  K.box(c, 0, 2, 146, 48, 9, 'rgba(30,60,80,.28)', null); K.box(c, 0, 0, 146, 48, 9, '#fffdf4', K.INK, 2.6); K.inside(c, () => c.rect(1, 1, 19, 46), () => { K.box(c, 1.5, 1.5, 40, 45, 8, col, null); K.box(c, 5, 6, 4, 36, 2, 'rgba(255,255,255,.45)', null); }); K.line(c, [[20, 1], [20, 47]], K.INK, 2);
  K.label(c, `${i + 1}. ${p}`, 28, 12, 14, '#4a5a6c', { align: 'left' }); K.label(c, name || '?', 28, 32, 21, K.TEXT, { align: 'left' });
}

/** place: { BOX: { head, body, legs }, BUILD, ROUNDS } — the places the game listens to. */
export function robotArt(place) {
  const { BOX, BUILD, ROUNDS } = place, fx = new K.Fx(), back = K.layer(560, 560, workshop), track = K.layer(560, 32, (c) => K.at(c, 0, 3 - BELT, {}, () => belt(c, run))), log = [];
  const at0 = { head: '', body: '', legs: '' }, k = {}, arm = { x: 432, y: 300, col: '', to: null, t: 9 }; let last = { ...at0 }, mine = null, q = null, gone = null, slide = 1, run = 0, shown = null, age = 0, press = 9, end = 0;
  // the order card with its fitted sentence, painted again only for a new order
  const order = K.layer(560, 180, (c) => { K.card(c, 14, 10, 532, 158, { tone: 'sky' }); if (q) K.para(c, q.text, 112, 16, 422, 144, { max: 24, min: 16, align: 'left' }); });
  const art = { fx };
  art.update = (g, dt) => {
    if (g.q !== q) { if (q) gone = { paint: shown && !shown.ok ? { ...q.want } : { ...last }, glad: !!(shown && shown.ok) }; q = g.q; order.redraw(); slide = 0; last = { ...at0 }; mine = null; for (const p of ROBOT_PARTS) delete k[p]; }
    if (slide < 1) { const was = K.ease(slide); slide = Math.min(1, slide + dt / 0.5); run += (K.ease(slide) - was) * 420; track.redraw(); if (slide >= 1) gone = null; }
    if (g.shown && g.shown !== shown) { shown = g.shown; age = 0; if (g.left > 0) press = 0; mine = { ...g.got }; log.push(g.shown.ok ? 'right' : 'wrong'); if (g.shown.ok) { for (const x of [172, 392]) fx.confetti(x, 262, 18); fx.sparkle(280, 260, 14, 130); fx.love(330, 214, 5); } else for (const p of ROBOT_PARTS) if (g.q.want[p] !== mine[p]) { k[p] = 0; for (const x of [BOX[p].x + 6, BOX[p].x + BOX[p].w - 6]) fx.puff(x, BOX[p].y + BOX[p].h * 0.6, 4, PAINT[g.q.want[p]], 60); } }
    if (!g.shown && g.q && !g.over) for (const p of ROBOT_PARTS) if (g.got[p] !== last[p]) { last[p] = g.got[p]; k[p] = 0; const b = BOX[p]; Object.assign(arm, { to: [b.x + b.w + 40, b.y + b.h * 0.5], col: PAINT[last[p]], t: 0, x: arm.x + (b.x + b.w + 40 - arm.x) * 0.6, y: arm.y + (b.y + b.h * 0.5 - arm.y) * 0.6 }); fx.puff(b.x + b.w - 8, b.y + b.h * 0.5, 7, PAINT[last[p]], 48); }
    if (!g.shown) shown = g.over ? shown : null; for (const p of ROBOT_PARTS) if (k[p] !== undefined && k[p] < 1) k[p] = Math.min(1, k[p] + dt / 0.28);
    age += dt; press += dt; arm.t += dt; const [ax, ay] = arm.t < 0.9 && arm.to ? arm.to : [436, 300 + Math.sin(g.t * 1.3) * 5], f = Math.min(1, dt * (arm.t < 0.9 ? 16 : 5)); arm.x += (ax - arm.x) * f; arm.y += (ay - arm.y) * f; end = g.over ? end + dt : 0; fx.update(dt);
  };
  const tag = (c, p, i, name, mark) => { const b = BOX[p], y = b.y + b.h / 2, col = PAINT[name] || '#e6ebf0';
    copy(c, `tag|${p}|${name}`, 10, y - 25, 146, 50, (d) => plate(d, p, i, name, col)); if (mark === 'ok') K.tick(c, 139, y + 5, 10, true, K.clamp(age / 0.3));
    // a wrong part: the colour that was chosen, struck through; the big word is the right one
    if (mark === 'no') { K.box(c, 10, y - 25, 146, 48, 9, null, K.C.orange, 3.4); if (mine[p]) { c.font = '700 14px sans-serif'; const w = c.measureText(mine[p]).width; K.label(c, mine[p], 146, y - 13, 14, '#a83418', { align: 'right', weight: 700 }); K.line(c, [[143 - w, y - 11.5], [149, y - 11.5]], '#a83418', 1.4); } } };
  art.draw = (c, g, t) => {
    back.draw(c); if (!g.q) { order.draw(c); return; }
    const sh = g.shown, wrong = sh && !sh.ok, right = sh && sh.ok, low = g.left < g.time * 0.25 && !sh && !g.over;
    // the needles of the two dials: the time, and how much of the robot has paint
    const full = ROBOT_PARTS.filter((p) => g.got[p]).length / 3; for (const [x, v] of [[487, full], [529, K.clamp(g.left / g.time)]]) { const a = Math.PI * (0.85 + 1.3 * v) + Math.sin(t * 9 + x) * 0.03; K.line(c, [[x, 324], [x + Math.cos(a) * 10, 324 + Math.sin(a) * 10]], K.INK, 2.6); K.oval(c, x, 324, 2.6, 2.6, K.INK, null); }
    for (let i = 0; i < 3; i++) K.oval(c, 480 + i * 12, 350, 4, 4, Math.floor(t * 1.6) % 3 === i ? ['#ff6a4a', '#ffe27a', '#7fe08a'][i] : '#a8692a', K.INK, 1.6);
    sprayer(c, arm.x, arm.y, arm.t < 1.2 ? arm.col : ''); track.draw(c, 0, BELT - 3);
    const paint = wrong ? g.q.want : g.got, e = K.ease(slide), hop = right ? Math.abs(Math.sin(age * 8)) * 12 : 0;
    if (slide >= 1) for (const p of ROBOT_PARTS) { const b = BOX[p], y = b.y + b.h / 2; K.line(c, [[150, y], [b.x + 14, y]], K.INK, 5); K.line(c, [[150, y], [b.x + 14, y]], '#ffffff', 2.2); }
    if (gone && slide < 1) K.at(c, e * 420, 0, {}, () => robot(c, gone.paint, { face: gone.glad ? 'glad' : 'sorry', wave: gone.glad ? 1 : 0, t, lit: gone.glad ? 1 : 0 }));
    K.shadow(c, 280 - (1 - e) * 420, BELT + 1, 74 - hop, 6, 0.3);
    K.at(c, -(1 - e) * 420, -hop, {}, () => robot(c, paint, { face: right || (g.over && g.right >= PRIZES.robot.score) ? 'glad' : wrong ? 'sorry' : 'sleep', wave: right ? K.ease(K.clamp(age / 0.25)) : 0, t, k, lit: right ? 1 : 0 }));
    ROBOT_PARTS.forEach((p, i) => tag(c, p, i, paint[p], wrong && mine ? (mine[p] === g.q.want[p] ? 'ok' : 'no') : right ? 'ok' : ''));
    if (!sh && !g.over && slide >= 1) { const z = (t * 0.45) % 1; K.at(c, 352 + z * 16, 206 - z * 24, { s: 0.6 + z * 0.5, a: Math.sin(z * Math.PI) }, () => K.line(c, [[-5, -5], [5, -5], [-5, 5], [5, 5]], '#3f6f88', 3)); }
    // the order, told by the owner of the workshop
    order.draw(c); K.stampPortrait(c, HOST_FACES.Nova, 62, 89, 36, { t, mood: right ? 'glad' : wrong ? 'sad' : low ? 'oh' : 'happy' });
    const state = sh || g.over ? (press < 0.16 ? 'pressed' : 'off') : g.mx >= BUILD.x && g.mx <= BUILD.x + BUILD.w && g.my >= BUILD.y && g.my <= BUILD.y + BUILD.h ? 'hover' : 'normal'; copy(c, 'build|' + state, BUILD.x, BUILD.y, BUILD.w, BUILD.h, (d) => K.button(d, { x: 0, y: 0, w: BUILD.w, h: BUILD.h }, 'BUILD', { key: 'Enter', tone: 'green', px: 22, state }));
    if (sh) { const s = K.pop(K.clamp(age / 0.25)); K.at(c, 280, 517, { s: Math.max(0.01, s) }, () => { const w = right ? 170 : 296; K.card(c, -w / 2, -15, w, 30, { tone: right ? 'good' : 'paper', r: 13, lw: 2.6, lift: 2 }); K.tick(c, -w / 2 + 20, 0, 9); K.label(c, right ? 'Perfect!' : 'This is the right robot', 12, 1, 19, right ? '#144a22' : K.TEXT); }); }
    else K.steps(c, 280 - (ROUNDS - 1) * 13, 517, Array.from({ length: ROUNDS }, (_, i) => log[i] || (i === g.k ? 'now' : '')), 26, 8);
    K.timeBar(c, 34, 546, 492, g.left / g.time, { t, h: 11 }); fx.draw(c);
    if (g.over) { const o = K.clamp(end / 0.35), won = g.right >= PRIZES.robot.score; K.veil(c, 560, 560, 0.42 * o); K.endCard(c, `${g.right} / ${ROUNDS}`, won ? 'The workshop loves you!' : 'Read the order again!', { x: 90, y: 180, w: 380, h: 200, got: won ? 3 : g.right >= 3 ? 2 : g.right >= 1 ? 1 : 0, k: o, t }); }
  };
  return art;
}
