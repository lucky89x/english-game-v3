// (22/12, turn 142) Robot Builder, the deeper game: the pictures (the rules of play are in ui/deep/robot.js). The workshop with the shelf of parts, the
// robot that is put together from them, the test track with a station for every part, the parade at the end. Same metal, colours and light as the old
// workshop of ui/art/works_robot.js, which keeps its drawings to itself. Robot units: the ground under the feet is (0, 0), about 300 tall without the
// gadget on the head, 190 wide.
// (23/12) painter(g, late): `late` brings what levels 4 and 5 show in another way (ui/deep/robot_art2.js): room, left, note, outside, scene, spot, parade, tag.
import * as K from '../art/kit.js';
import { HOST_FACES } from '../art/hosts.js';
import { richText, hearAt, levelEnd, levelMask } from '../levels.js';
import * as S from '../../core/deep/robot.js';
import * as A3 from './robot_art3.js';

const { INK } = K, STEEL = '#aab6c6', IRON = '#76839a', PALE = '#dfe6ee', DARK = '#26324a', BARE = '#c3cad4';
export const PAINT = { red: '#e2483e', blue: '#3a7bd5', yellow: '#f2c230', green: '#3aa860', pink: '#f08ab8' };
/** Seconds of a station of the track: the way there, the work. */
export const WALK = 0.8, ACT = 1.35;
/** Where everything stands; ui/deep/robot.js uses the same boxes for the finger. */
export const AT = {
  tile: (r, k) => (r < 3 ? { x: 226 + k * 82, y: 124 + r * 77, w: 79, h: 73 } : { x: 226 + k * 65.4, y: 355, w: 62.4, h: 46 }), test: { x: 330, y: 466, w: 222, h: 62 },
  repair: { x: 16, y: 482, w: 344, h: 64 }, no: { x: 370, y: 482, w: 176, h: 64 }, retry: { x: 130, y: 482, w: 300, h: 64 },
};
export const CARD = { x: 14, y: 8, w: 532, h: 109 }, BOOKAT = { x: 200, y: 409, w: 352, h: 50 }, HOME = [96, 505], GROUND = 428, STEP = 250;

// ---------------------------------------------------------------- the parts
const bolt = (c, x, y, r = 3) => K.oval(c, x, y, r, r, '#e8eef6', INK, 1.5);
/** A painted metal part: light above, shade below and at the right side. */
function shell(c, x, y, w, h, r, col) { const p = () => { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); }; K.box(c, x, y, w, h, r, col, null); K.inside(c, p, () => { K.box(c, x + w * 0.87, y - 4, w * 0.3, h + 8, r * 0.7, K.darker(col, 0.16), null); K.box(c, x - 4, y + h * 0.86, w + 8, h * 0.3, r * 0.5, K.darker(col, 0.16), null); }); K.box(c, x + 9, y + 6, w * 0.5, 5.5, 3, K.lighter(col, 0.55), null); K.box(c, x, y, w, h, r, null, INK, 3); }
/** What sits on the head; (0, 0) is the middle of its foot. on: it works (light, flash, sound, waves). */
const GADGET = {
  lamp: (c, on, t) => {
    if (on) { K.oval(c, 0, -26, 58, 50, 'rgba(255,240,150,.28)', null); K.oval(c, 0, -26, 40, 36, 'rgba(255,244,170,.5)', null); } K.box(c, -15, -9, 30, 11, 4, IRON, INK, 2.6);
    K.shape(c, () => { c.moveTo(-13, -8); c.bezierCurveTo(-30, -26, -18, -48, 0, -48); c.bezierCurveTo(18, -48, 30, -26, 13, -8); }, on ? '#ffe45c' : '#fff2ae', INK, 2.8); K.bend(c, [-13, -24], [-13, -38], [-3, -41], '#ffffff', 3.4); K.line(c, [[-5, -10], [-5, -21], [0, -27], [5, -21], [5, -10]], '#c07a1c', 2.2);
    if (on) for (let i = 0; i < 7; i++) { const a = Math.PI * (1.02 + i * 0.16), r = 36 + Math.sin(t * 9 + i) * 2.4; K.line(c, [[Math.cos(a) * r, -27 + Math.sin(a) * r], [Math.cos(a) * (r + 10), -27 + Math.sin(a) * (r + 10)]], '#ffb21e', 3.4); }
  },
  camera: (c, on) => {
    K.box(c, -8, -8, 16, 10, 3, IRON, INK, 2.4); K.box(c, -29, -43, 58, 37, 8, '#4a566e', INK, 2.8); K.box(c, -24, -39, 26, 5, 2, '#7687a6', null); K.box(c, -20, -51, 20, 10, 3, '#76839a', INK, 2.4); K.oval(c, 20, -36, 4, 4, on ? '#ff5a4a' : '#a8443a', INK, 1.8); K.oval(c, 1, -23, 14.5, 14.5, PALE, INK, 2.6); K.oval(c, 1, -23, 9.6, 9.6, '#2c4a7c', INK, 2); K.oval(c, -2, -27, 3.4, 3, '#cfe6ff', null);
    if (on) K.star(c, -10, -54, 22, '#fffbe0', '#ffb21e', 2.4, 8, 0.42);
  },
  speaker: (c, on, t) => {
    const q = on ? 1 + Math.sin(t * 24) * 0.04 : 1; K.box(c, -8, -8, 16, 10, 3, IRON, INK, 2.4); K.at(c, 0, -28, { s: q }, () => { K.box(c, -34, -23, 68, 44, 8, '#7a4fb0', INK, 2.8); K.box(c, -29, -19, 32, 5, 2, '#b092dc', null); for (const k of [-1, 1]) { K.oval(c, k * 16, 0, 13, 13, '#3c2a5e', INK, 2.4); K.oval(c, k * 16, 0, 7.4, 7.4, '#8f8aa8', INK, 1.8); K.oval(c, k * 16, 0, 2.6, 2.6, '#e8e2f6', null); } });
    if (on) for (const k of [-1, 1]) for (let i = 0; i < 2; i++) K.arc(c, k * 34, -28, 9 + i * 9 + (t * 20) % 5, k > 0 ? -0.7 : Math.PI - 0.7, k > 0 ? 0.7 : Math.PI + 0.7, '#7a4fb0', 3);
  },
  radar: (c, on, t) => {
    K.poly(c, [[-13, 2], [13, 2], [4, -16], [-4, -16]], IRON, INK, 2.6); const s = on ? Math.cos(t * 5) : 0.94; K.at(c, 0, -22, { sx: Math.abs(s) < 0.3 ? 0.3 : s, r: -0.18 }, () => { K.shape(c, () => { c.moveTo(-30, -23); c.quadraticCurveTo(-26, 12, 0, 12); c.quadraticCurveTo(26, 12, 30, -23); c.quadraticCurveTo(0, -8, -30, -23); }, '#e9f1f8', INK, 2.8); K.bend(c, [-20, -13], [-14, 4], [2, 6], '#a9bccf', 2.4); K.line(c, [[0, -6], [0, -27]], INK, 5); K.line(c, [[0, -6], [0, -27]], PALE, 2.2); K.oval(c, 0, -30, 5, 5, '#ff6a4a', INK, 2); });
    if (on) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; K.at(c, 0, -50, { a: 1 - u }, () => K.arc(c, 0, 0, 10 + u * 48, Math.PI * 1.15, Math.PI * 1.85, '#18a06a', 4)); }
  },
};
/** What a hand holds; (0, 0) is the hand, the tool hangs down and points away from the robot (to the right). */
const TOOL = {
  mop: (c, on, t) => { const a = on ? Math.sin(t * 16) * 0.16 : 0; K.at(c, 0, 0, { r: a }, () => { K.limb(c, [[-3, -30], [3, 47]], 6, '#e0a860', INK, 2.4); K.box(c, -13, 43, 33, 9, 4, '#3a7bd5', INK, 2.2); for (let i = 0; i < 6; i++) K.limb(c, [[-11 + i * 5.8, 53], [-15 + i * 7.2, 69]], 5.4, '#fff6e4', INK, 1.7); }); },
  magnet: (c, on, t) => { K.limb(c, [[0, 0], [2, 13]], 8, STEEL, INK, 2.4); K.at(c, 3, 34, {}, () => { K.arc(c, 0, 0, 17, Math.PI, 0, INK, 17); K.line(c, [[-17, 0], [-17, 17]], INK, 17); K.line(c, [[17, 0], [17, 17]], INK, 17); K.arc(c, 0, 0, 17, Math.PI, 0, '#e8443a', 12); for (const k of [-1, 1]) { c.lineCap = 'butt'; K.box(c, k * 17 - 6, -2, 12, 11, 0, '#e8443a', null); K.box(c, k * 17 - 7, 9, 14, 13, 2, '#f4f8fc', INK, 2.4); } K.arc(c, 0, 0, 20, 3.5, 4.5, '#ff9a8c', 3); if (on) for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; K.at(c, 0, 58 - u * 22, { a: Math.sin(u * Math.PI) }, () => K.arc(c, 0, -14, 15, 0.5, Math.PI - 0.5, '#e8443a', 3)); } }); },
  hose: (c, on) => { K.arc(c, -4, 26, 14, 0.4, Math.PI * 1.7, INK, 11); K.arc(c, -4, 26, 14, 0.4, Math.PI * 1.7, '#38b0a0', 6.4); K.at(c, 6, 10, { r: 0.12 }, () => { K.box(c, -10, -9, 24, 17, 5, '#f2a030', INK, 2.6); K.poly(c, [[13, -7], [30, -12], [30, 11], [13, 6]], '#ffd37a', INK, 2.6); K.line(c, [[30, -11], [30, 10]], IRON, 4); }); if (!on) K.shape(c, () => { c.moveTo(38, 18); c.quadraticCurveTo(31, 29, 38, 32); c.quadraticCurveTo(45, 29, 38, 18); }, '#5cb8f0', INK, 1.8); },
  drill: (c, on, t) => { const z = on ? Math.sin(t * 60) * 1.6 : 0; K.at(c, z, 8, {}, () => { K.shape(c, () => { c.moveTo(-6, 6); c.lineTo(8, 6); c.lineTo(5, 34); c.lineTo(-10, 34); }, '#3e4a60', INK, 2.6); K.box(c, -14, -13, 36, 23, 7, '#f2c230', INK, 2.6); K.box(c, -9, -9, 18, 5, 2, '#fff0b0', null); K.box(c, 21, -8, 10, 13, 2, IRON, INK, 2.4); K.poly(c, [[31, -6], [31, 3], [56, -1.5]], PALE, INK, 2.4); for (let i = 0; i < 3; i++) K.line(c, [[35 + i * 6, -5.4 + i], [37 + i * 6, 2.4 - i]], IRON, 2); }); },
};
/** What it moves on. m: { roll, walk (0-1), t, press (0-1, springs) }. The hip is at y = -60. */
const BASE = {
  wheels: (c, m) => { K.box(c, -46, -62, 92, 22, 8, IRON, INK, 2.8); K.line(c, [[-36, -55], [36, -55]], '#a9b6c8', 3); for (const k of [-1, 1]) K.at(c, k * 38, -25, { r: m.roll }, () => { K.oval(c, 0, 0, 25, 25, '#39445a', INK, 3); K.oval(c, 0, 0, 14.5, 14.5, PALE, INK, 2.4); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; K.line(c, [[Math.cos(a) * 13, Math.sin(a) * 13], [-Math.cos(a) * 13, -Math.sin(a) * 13]], IRON, 3); } K.oval(c, 0, 0, 4.4, 4.4, '#f2c230', INK, 2); }); },
  legs: (c, m) => { for (const k of [-1, 1]) { const s = Math.sin(m.t * 11) * m.walk * k, up = Math.max(0, s) * 9, x = k * 27 + s * 9; K.limb(c, [[k * 25, -58], [k * 30 + s * 6, -36 - up * 0.6], [x, -14 - up]], 15, STEEL, INK, 2.8); K.oval(c, k * 30 + s * 6, -36 - up * 0.6, 9.5, 9.5, IRON, INK, 2.4); K.shape(c, () => { c.moveTo(x - 17, -up); c.quadraticCurveTo(x - 20, -20 - up, x - 2, -21 - up); c.quadraticCurveTo(x + 24, -20 - up, x + 25, -up); }, '#f28a30', INK, 2.8); K.line(c, [[x - 15, -3 - up], [x + 22, -3 - up]], '#fff3dd', 4); } K.box(c, -42, -66, 84, 13, 6, IRON, INK, 2.6); },
  boat: (c, m) => { const w = Math.sin(m.t * 2.4) * 1.4; K.at(c, 0, w, {}, () => { K.shape(c, () => { c.moveTo(-88, -48); c.lineTo(88, -48); c.quadraticCurveTo(76, -4, 52, 0); c.lineTo(-52, 0); c.quadraticCurveTo(-76, -4, -88, -48); }, '#c8743a', INK, 3); K.inside(c, () => { c.moveTo(-88, -48); c.lineTo(88, -48); c.quadraticCurveTo(76, -4, 52, 0); c.lineTo(-52, 0); c.quadraticCurveTo(-76, -4, -88, -48); }, () => { K.box(c, -96, -38, 192, 11, 0, '#fff3dd', null); K.line(c, [[-80, -16], [80, -16]], '#9a5526', 2.4); }); K.box(c, -92, -55, 184, 11, 5, '#e79a56', INK, 2.8); K.oval(c, 60, -22, 8.5, 8.5, '#ffffff', INK, 2.4); K.oval(c, 60, -22, 3.6, 3.6, '#4aa0d8', INK, 1.6); }); },
  springs: (c, m) => { const p = m.press, top = -58 + p * 22; K.box(c, -44, top - 8, 88, 12, 5, IRON, INK, 2.6); for (const k of [-1, 1]) { const n = 5, h = (-10 - top) / n, pts = []; for (let i = 0; i <= n; i++) pts.push([k * 26 + (i % 2 ? 13 : -13), top + 4 + i * h * 0.92]); K.line(c, pts, INK, 9); K.line(c, pts, '#5ccf8e', 4.8); K.box(c, k * 26 - 20, -10, 40, 10, 5, '#f28a30', INK, 2.6); } },
};
/** The parts made in Blender, or the flat ones above while those are not there. */
const gadget = (c, id, on, t) => A3.gadget(c, id, on, t) || GADGET[id](c, on, t), tool3 = (c, id, on, t) => A3.tool(c, id, on, t) || TOOL[id](c, on, t), base3 = (c, id, m) => A3.base(c, id, m) || (BASE[id] || stand)(c, m);
/** The wooden stand of a robot without a base. */
const stand = (c) => { K.box(c, -8, -60, 16, 52, 3, '#c98a4a', INK, 2.6); K.box(c, -40, -12, 80, 12, 4, '#c98a4a', INK, 2.8); K.line(c, [[-34, -8], [34, -8]], '#e8b47a', 2.2); };

/** The robot. look: happy | glad | oh | sorry | work. o: t, roll, walk, press, on (the part that works now), arm (0-1: both hands up), pop { head, hands, base, colour } 0-1 since it was changed. */
export function robot(c, r, { look = 'happy', t = 0, roll = 0, walk = 0, press = 0, on = '', arm = 0, pop = {} } = {}) {
  const solid = A3.solid(), col = PAINT[r.colour] || BARE, big = (k) => (pop[k] === undefined || pop[k] >= 1 ? 1 : 1 + Math.sin(pop[k] * Math.PI) * 0.12), low = r.base === 'springs' ? press * 22 : 0, bob = Math.abs(Math.sin(t * 11)) * walk * 3 - low;
  K.at(c, 0, -30, { s: big('base') }, () => K.at(c, 0, 30, {}, () => base3(c, r.base, { roll, walk, t, press }))); const up = -60 - bob;
  K.at(c, 0, up, {}, () => {
    // the arms behind the body, the tools in the hands
    const list = r.hands.length > 1 ? r.hands : ['', r.hands[0] || '']; for (const [i, k] of [[0, -1], [1, 1]]) {
      const tool = list[i], busy = tool && tool === on, lift = tool ? (busy ? 0.16 : arm * 0.3) : arm, sx = k * 63, hx = k * (78 + lift * 10), hy = -30 - lift * 96, ex = k * (86 + lift * 6), ey = -56 - lift * 34;
      if (solid) A3.arm(c, sx, -80, ex, ey, hx, hy); else { K.limb(c, [[sx, -80], [ex, ey], [hx, hy]], 13, STEEL, INK, 2.6); K.line(c, [[(sx + ex) / 2 - 5, (ey - 80) / 2], [(sx + ex) / 2 + 5, (ey - 80) / 2 - 1]], IRON, 2); }
      if (tool) K.at(c, hx, hy, { flip: k < 0, s: big('hands') * 0.98 }, () => tool3(c, tool, busy, t)); else if (solid) A3.claw(c, hx, hy, lift > 0.5); else for (const j of [-1, 1]) K.shape(c, () => { const d = lift > 0.5 ? -1 : 1; c.moveTo(hx + j * 3, hy + 2 * d); c.quadraticCurveTo(hx + j * 15, hy + 5 * d, hx + j * 9, hy + 19 * d); c.quadraticCurveTo(hx + j * 3, hy + 14 * d, hx + j * 4, hy + 9 * d); }, PALE, INK, 2.3); if (solid) A3.joints(c, sx, -80, hx, hy); else { K.oval(c, hx, hy, 8.5, 8, IRON, INK, 2.4); K.oval(c, sx, -80, 13, 13, STEEL, INK, 2.6); K.oval(c, sx - 3, -84, 4.4, 3.6, '#e4ebf4', null); }
    }
    if (solid) A3.neck(c); else { K.box(c, -17, -116, 34, 18, 4, IRON, INK, 2.4); K.line(c, [[-12, -107], [12, -107]], STEEL, 2.2); }
    K.at(c, 0, -50, { s: big('colour') }, () => { if (solid) A3.body(c, col); else { shell(c, -58, -52, 116, 104, 20, col); for (const [x, y] of [[-45, -40], [40, -40], [-45, 38], [40, 38]]) bolt(c, x, y); K.box(c, -33, -24, 66, 44, 9, DARK, INK, 2.4); } K.heart(c, -14, -2, 9 + (look === 'glad' ? Math.sin(t * 9) * 1.2 : 0), look === 'glad' || look === 'work'); for (let i = 0; i < 3; i++) { const h = look === 'glad' || look === 'work' ? 8 + Math.abs(Math.sin(t * 7 + i)) * 17 : 6; K.box(c, 5 + i * 8.6, 12 - h, 6, h, 2, ['#6ee08a', '#ffd84a', '#ff9a4a'][i], null); } });
    // the head with its dark screen
    K.at(c, 0, -112, { s: big('head'), r: look === 'glad' ? Math.sin(t * 6) * 0.05 : look === 'sorry' ? 0.07 : 0 }, () => {
      if (r.head) K.at(c, 0, -74, {}, () => gadget(c, r.head, on === r.head, t)); else if (solid) A3.aerial(c); else { K.line(c, [[0, -76], [0, -90]], INK, 6); K.line(c, [[0, -76], [0, -90]], STEEL, 2.6); K.oval(c, 0, -93, 6.5, 6.5, '#e8a03a', INK, 2.4); }
      if (solid) A3.head(c, col); else { for (const k of [-1, 1]) K.box(c, k * 59 - 7, -50, 14, 28, 6, STEEL, INK, 2.4); shell(c, -55, -76, 110, 76, 22, col); K.box(c, -43, -62, 86, 48, 15, DARK, INK, 2.4); K.box(c, -38, -58, 76, 8, 4, 'rgba(255,255,255,.15)', null); }
      const g = '#7ff0ff', shut = t > 0 && t % 3.9 < 0.13; for (const k of [-1, 1]) { const x = k * 20, y = -41; if (look === 'glad') K.bend(c, [x - 8, y + 4], [x, y - 11], [x + 8, y + 4], g, 4.2); else if (shut && look !== 'oh') K.line(c, [[x - 7, y], [x + 7, y]], g, 3.4); else if (look === 'sorry') { for (const j of [-1, 1]) K.line(c, [[x - 6, y - 6 * j], [x + 6, y + 6 * j]], g, 3.2); } else { K.oval(c, x, y, look === 'oh' ? 8.5 : 6.6, look === 'oh' ? 9.5 : 7.8, g, null); K.oval(c, x + 2, y - 3, 2.2, 2.4, '#ffffff', null); } }
      if (look === 'glad') K.shape(c, () => { c.moveTo(-11, -32); c.lineTo(11, -32); c.quadraticCurveTo(9, -19, 0, -19); c.quadraticCurveTo(-9, -19, -11, -32); }, g, null); else if (look === 'oh') K.oval(c, 0, -24, 5, 5.4, g, null); else if (look === 'sorry') K.bend(c, [-9, -21], [0, -30], [9, -21], g, 3); else K.bend(c, [-9, -28], [0, -20], [9, -28], g, 3);
    });
  });
}
/** Copies a finished picture onto whole points of the screen: many times faster than between two points, and sharper. */
export function crisp(c, l, x, y) { const m = c.getTransform && c.getTransform(); if (!m || !m.a || m.b) { l.draw(c, x, y); return; } c.save(); c.setTransform(m.a, 0, 0, m.d, Math.round(m.a * x + m.e), Math.round(m.d * y + m.f)); l.draw(c); c.restore(); }
const keyOf = (r) => [r.head, r.hands.join('+'), r.base, r.colour].join('|'), STILL = new Map();
/** A robot that stands still, kept as a picture h units tall. */
export function still(c, r, x, y, h, look = 'happy') { const id = `${keyOf(r)}|${h}|${look}`, s = h / 300, w = 230 * s, H = 312 * s; let l = STILL.get(id); if (!l) { if (STILL.size > 40) STILL.clear(); STILL.set(id, l = K.layer(w, H, (d) => K.at(d, w / 2, H - 4 * s, { s }, () => robot(d, r, { look, arm: look === 'glad' ? 1 : 0 })))); } crisp(c, l, x - w / 2, y - H + 4 * s); }
/** The picture of one part on the shelf, inside a box of about 64 x 46 with its middle at (x, y). */
export function partPic(c, part, x, y, k = 1) {
  if (S.HEADS.includes(part)) K.at(c, x, y + 21 * k, { s: (part === 'radar' && A3.solid() ? 0.74 : 0.84) * k }, () => gadget(c, part, false, 0)); else if (S.HANDS.includes(part)) { const [dx, dy, s, r] = { mop: [19, -10, 0.52, 1.05], magnet: [-3, -23, 0.72, 0], hose: [-9, -15, 0.76, 0], drill: [-14, -9, 0.74, 0] }[part]; K.at(c, x + dx * k, y + dy * k, { s: s * k, r }, () => tool3(c, part, false, 0)); }
  else K.at(c, x, y + 22 * k, { s: { wheels: 0.57, legs: 0.64, boat: 0.38, springs: 0.64 }[part] * k }, () => K.at(c, 0, part === 'boat' ? -14 : 0, {}, () => base3(c, part, { roll: 0.3, walk: 0, t: 0, press: 0 })));
}

// ---------------------------------------------------------------- the workshop
function tower(c, x, y, w, h, col, k) { K.box(c, x, y, w, h + 40, 5, col, null); for (let a = 0; a < Math.floor(h / 15); a++) for (let b = 0; b < Math.floor(w / 12); b++) if (K.chance(k * 31 + a * 7 + b) > 0.35) K.box(c, x + 5 + b * 11, y + 8 + a * 14, 5, 7, 1, 'rgba(255,255,255,.6)', null); }
export function city(c, y, cols = ['#b4dcea', '#a6d2e4', '#bfe2ec'], x0 = 0, x1 = 560) { for (let i = 0, x = x0; x < x1; i++) { const w = 26 + K.chance(i + 3) * 26, h = 50 + K.chance(i + 9) * 110; tower(c, x, y - h, w, h, cols[i % cols.length], i); x += w + 6 + K.chance(i) * 22; } }
export function workshop(c, board) {
  if (A3.scene(c, board ? 'robot_board' : 'robot_window', 0, 0, 560, 560)) return;      // (turn 150) made in Blender: tools/boards/scenes_works.py
  const w = c.createLinearGradient(0, 0, 0, 470); w.addColorStop(0, '#8fcbdc'); w.addColorStop(1, '#c9e9ea'); c.fillStyle = w; c.fillRect(0, 0, 560, 560);
  if (!board) { K.box(c, 10, 128, 180, 126, 10, '#e9f7fa', '#5d8aa0', 5); K.inside(c, () => c.rect(13, 131, 174, 120), () => { K.sky(c, 560, 260, '#a4dcf2', '#cdeef6', '#fdf3dc'); city(c, 262, undefined, 8, 200); K.poly(c, [[130, 130], [152, 130], [96, 252], [74, 252]], 'rgba(255,255,255,.28)', null); }); }
  const q = c.createRadialGradient(101, 360, 20, 101, 360, 150); q.addColorStop(0, 'rgba(255,255,246,.95)'); q.addColorStop(0.6, 'rgba(255,255,246,.55)'); q.addColorStop(1, 'rgba(255,255,246,0)'); c.fillStyle = q; c.fillRect(0, 206, 230, 300);
  c.fillStyle = 'rgba(82,142,164,.3)'; c.fillRect(0, 440, 560, 62); K.line(c, [[0, 440], [560, 440]], 'rgba(60,110,134,.45)', 3); for (let x = 20; x < 560; x += 60) K.line(c, [[x, 448], [x, 500]], 'rgba(60,110,134,.18)', 2);
  c.fillStyle = '#7fa6b4'; c.fillRect(0, 498, 560, 62); c.fillStyle = '#93bac6'; c.fillRect(0, 534, 560, 26);
  // the belt under the robot
  K.box(c, -12, HOME[1], 206, 25, 12, '#46546c'); K.box(c, -12, HOME[1] + 3, 204, 5, 3, '#6b7b96', null); for (let k = 0; k < 5; k++) { K.oval(c, 16 + k * 40, HOME[1] + 14, 7.5, 7.5, '#c6d0de', INK, 2); K.oval(c, 16 + k * 40, HOME[1] + 14, 2.4, 2.4, '#7f8ba0', null); }
}
const TAB = ['HEAD', 'HAND', 'BASE'], TABS = ['HEAD', 'HANDS', 'BASE'], ROWCOL = ['#f3a53c', '#4a97dc', '#5cae58', '#dd6f9f'];
/** The shelf with all parts. A chosen part has a green face and a tick, so the colour is not the only sign. */
function shelf(c, g) {
  const two = g.q && g.q.hands > 1; for (let r = 0; r < 4; r++) {
    const a = AT.tile(r, 0), here = r === g.row; K.box(c, 200, a.y - 1, 352, a.h + 2, 10, here ? '#fff3cf' : '#eaf6f8', here ? K.C.orange : '#5d8aa0', here ? 3.4 : 2.2); K.box(c, 200, a.y - 1, 24, a.h + 2, 8, ROWCOL[r], INK, 2); if (r < 3) K.at(c, 212, a.y + a.h / 2, { r: -Math.PI / 2 }, () => K.label(c, (two ? TABS : TAB)[r], 0, 0, 15, '#ffffff', { halo: K.darker(ROWCOL[r], 0.5) })); else { for (let k = 0; k < 3; k++) K.oval(c, 212, a.y + 9 + k * 14, 4.6, 4.6, [PAINT.red, PAINT.yellow, PAINT.blue][k], INK, 1.6); }
    S.ROWS[r].list.forEach((part, k) => {
      const b = AT.tile(r, k), mine = r === 1 ? g.robot.hands.includes(part) : g.robot[S.ROWS[r].id] === part, cur = here && k === g.col; K.box(c, b.x + 1, b.y + 5, b.w - 2, b.h - 6, 9, mine ? '#2a8a3e' : '#b9a67e', null); K.box(c, b.x + 1, b.y + 1.5, b.w - 2, b.h - 6, 9, mine ? '#d8f5cc' : '#fffbea', mine ? '#1f7a34' : INK, mine ? 3 : 2);
      if (r < 3) { partPic(c, part, b.x + b.w / 2 + 3, b.y + 28, 0.92); K.label(c, part, b.x + b.w / 2, b.y + b.h - 13.5, 15.5, K.TEXT); } else { K.box(c, b.x + 7, b.y + 6, b.w - 14, 14, 5, PAINT[part], INK, 2); K.box(c, b.x + 11, b.y + 8.5, b.w * 0.4, 3.6, 2, 'rgba(255,255,255,.6)', null); K.label(c, part, b.x + b.w / 2, b.y + 30, 15, K.TEXT); }
      if (here) K.label(c, String(k + 1), b.x + 10, b.y + 12, 13, '#8a5a24', { halo: '#fffbea' }); if (cur) K.box(c, b.x - 0.5, b.y, b.w + 1, b.h - 2, 10, null, K.C.orange, 3.4); if (mine) K.tick(c, b.x + b.w - 11, b.y + 12, 9);
    });
  }
}
const ICON = {
  wet: (c, on, x, y) => { if (on) { K.at(c, x, y - 3, { s: 0.42 }, () => K.cloud(c, 0, 0, 1, '#eef4f8', '#9fb4c4')); for (const k of [-6, 0, 6]) K.line(c, [[x + k + 1, y + 4], [x + k - 1, y + 10]], '#3a86d8', 2.6); } else { K.oval(c, x, y, 7, 7, '#ffd23c', '#c8841c', 1.8); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; K.line(c, [[x + Math.cos(a) * 9, y + Math.sin(a) * 9], [x + Math.cos(a) * 12, y + Math.sin(a) * 12]], '#e8a01c', 2.2); } } },
  night: (c, on, x, y) => { if (on) { K.oval(c, x, y, 11, 11, '#2c3a72', INK, 1.8); K.shape(c, () => { c.arc(x, y, 7, 0.6, 4.4); c.quadraticCurveTo(x + 1, y, x + 5.8, y + 4); }, '#fff0b0', null); } else { K.box(c, x - 11, y - 11, 22, 22, 5, '#bfe6f6', INK, 1.8); K.arc(c, x, y + 7, 7, Math.PI, 0, '#ffb21e', 6); K.line(c, [[x - 10, y + 7], [x + 10, y + 7]], INK, 1.8); } },
  sunday: (c, on, x, y) => { K.box(c, x - 10, y - 9, 20, 19, 3, '#ffffff', INK, 1.8); K.box(c, x - 10, y - 9, 20, 6, 2, on ? '#e5482f' : '#3a7bd5', INK, 1.6); if (on) K.heart(c, x, y + 4, 4.6); else K.line(c, [[x - 5, y + 3], [x + 5, y + 3]], '#8a94a4', 2.6); },
};
/** The weather board on the wall. k: 0-1 while one line turns over. */
function facts(c, g, t) {
  const f = g.q.facts, a = g.turned && g.turnT < 0.5 ? g.turnT / 0.5 : 1, hot = g.turned && g.turnT < 7; K.at(c, 101, 126, { r: a < 1 ? Math.sin(a * 22) * 0.03 * (1 - a) : 0 }, () => {
    K.line(c, [[-60, -8], [-60, 6]], INK, 3); K.line(c, [[60, -8], [60, 6]], INK, 3); K.box(c, -90, 2, 180, 98, 10, '#2f5a50', '#8a5630', 5); K.box(c, -92, 0, 184, 102, 11, null, INK, 2);
    Object.keys(S.FACTS).forEach((k, i) => { const y = 21 + i * 30, mine = hot && g.flip?.includes(k), e = mine && a < 1 ? Math.abs(Math.cos(a * Math.PI)) : 1; if (mine) K.box(c, -84, y - 14, 168, 28, 7, `rgba(255,216,74,${0.32 + Math.sin(t * 6) * 0.12})`, '#ffd84a', 2.4); if (i) K.line(c, [[-78, y - 15], [78, y - 15]], 'rgba(255,255,255,.2)', 1.6); K.at(c, 0, y, { sy: Math.max(0.06, e) }, () => { ICON[k](c, f[k], -66, 0); K.label(c, S.FACTS[k][f[k] ? 0 : 1], -44, 1, 19, '#fffbea', { align: 'left' }); }); });
  });
}
export const spannerPic = (c, x, y, s, r, off = false) => K.at(c, x, y, { s, r, a: off ? 0.3 : 1 }, () => { if (A3.spanner(c, off)) return; K.box(c, -4.5, -15, 9, 38, 4, off ? '#9aa4b2' : '#f28a30', INK, 2.4); K.shape(c, () => { c.arc(0, -21, 12, -0.95, Math.PI + 0.95); c.lineTo(-4, -18); c.lineTo(4, -18); }, off ? '#9aa4b2' : '#ffb25e', INK, 2.4); });

// ---------------------------------------------------------------- the test track
/** One station. back(c, need): what stands still (kept as a picture 250 wide, the ground at y = 0, y from -250); live(c, u, ok, t, need): what moves; u: 0-1 while the robot works.
 *  way(u, ok): where the robot is: { x, y, r (turned), look, press, hide }. x from -95 (arrives) to 95 (leaves). */
const lin = (a, b, k) => a + (b - a) * K.clamp(k), mark = (c, x, y, u) => { if (u > 0.5) K.at(c, x, y, { s: K.pop(K.clamp((u - 0.5) / 0.18)) + 0.01 }, () => K.badge(c, '?', 0, 0, 13, K.C.orange)); };
const stay = (x) => (u, ok) => ({ x, y: 0, r: 0, look: ok ? (u > 0.6 ? 'glad' : 'work') : u > 0.45 ? 'sorry' : 'work' });
const stairY = (x) => -Math.max(0, Math.min(5, Math.floor((x + 78) / 22))) * 17;
export const TRACK = {
  lamp: {
    back: (c) => { K.shape(c, () => { c.moveTo(-112, 0); c.lineTo(-112, -96); c.bezierCurveTo(-108, -262, 108, -262, 112, -96); c.lineTo(112, 0); }, '#8d97ab', INK, 3); for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8, x = Math.cos(a) * 99, y = -92 + Math.sin(a) * 117; K.at(c, x, y, { r: a + Math.PI / 2 }, () => K.box(c, -17, -11, 34, 22, 5, i % 2 ? '#a9b3c6' : '#9aa5ba', INK, 2)); } for (const k of [-1, 1]) for (let i = 0; i < 3; i++) K.box(c, k * 99 - 12, -30 - i * 28, 24, 26, 4, i % 2 ? '#9aa5ba' : '#a9b3c6', INK, 2); K.shape(c, () => { c.moveTo(-84, 0); c.lineTo(-84, -92); c.bezierCurveTo(-80, -222, 80, -222, 84, -92); c.lineTo(84, 0); }, '#1c2036', INK, 2.6); },
    live: (c, u, ok, t) => { const lit = ok ? K.ease(K.clamp(u / 0.25)) : 0; if (lit) K.inside(c, () => { c.moveTo(-82, 0); c.lineTo(-82, -92); c.bezierCurveTo(-78, -219, 78, -219, 82, -92); c.lineTo(82, 0); }, () => A3.light(c, 0, -104, 128 * lit, 136 * lit, '255,222,120', 0.95)); if (!ok || u < 0.1) for (const [x, y] of [[-46, -150], [44, -120]]) if (t % 2.6 > 0.14) for (const k of [-1, 1]) K.oval(c, x + k * 7, y, 4.4, 5.4, '#ffe27a', null); if (lit > 0.6) { K.animal(c, 'owl', -48, -126, 40, { t, shade: false }); K.item(c, 'chest', 56, -18, 38); } },
    front: (c, u, ok) => { const a = ok ? 0 : 0.72 * K.clamp(u / 0.12 + 0.4); if (a) { K.at(c, 0, 0, { a }, () => K.shape(c, () => { c.moveTo(-82, 0); c.lineTo(-82, -92); c.bezierCurveTo(-78, -219, 78, -219, 82, -92); c.lineTo(82, 0); }, '#14182c', null)); if (u > 0.3) for (let i = 0; i < 5; i++) { const q = u * 9 + i * 1.26; K.star(c, Math.cos(q) * 34, -176 + Math.sin(q) * 9, 6.5, K.C.yellow, INK, 1.8); } } },
    way: (u, ok) => ({ x: lin(-95, 0, u / 0.25), y: 0, r: !ok && u > 0.25 ? Math.sin(u * 30) * 0.06 * (1 - u) : 0, look: ok ? (u > 0.4 ? 'glad' : 'work') : u > 0.3 ? 'sorry' : 'oh' }),
  },
  camera: {
    back: (c) => { K.box(c, 38, -76, 14, 76, 3, K.C.wood, INK, 2.6); K.box(c, 22, -84, 46, 10, 4, '#e0a860', INK, 2.6); K.flower(c, 84, 0, 1.1, K.C.pink); K.flower(c, 12, 0, 0.9, '#ffffff'); },
    live: (c, u, ok, t) => { K.animal(c, 'bird', 45, -84, 58, { t, shade: false, mood: ok ? 'happy' : u > 0.5 ? 'sad' : 'happy', flip: true }); if (ok && u > 0.3 && u < 0.42) K.star(c, 45, -112, 66, 'rgba(255,253,230,.9)', null, 1, 10, 0.5); if (ok && u > 0.42) K.at(c, 40, -196 - K.ease(K.clamp((u - 0.42) / 0.3)) * 10, { s: K.pop(K.clamp((u - 0.42) / 0.2)), r: -0.08 }, () => { K.box(c, -36, -32, 72, 68, 4, '#ffffff', INK, 2.6); K.box(c, -30, -26, 60, 44, 2, '#a6dcf2', INK, 1.8); K.animal(c, 'bird', 0, 17, 40, { shade: false }); }); if (!ok) mark(c, 45, -152, u); }, way: stay(-62),
  },
  speaker: {
    back: (c) => { K.box(c, -4, -32, 114, 9, 4, '#c98a4a', INK, 2.6); for (const x of [6, 90]) K.box(c, x, -24, 9, 24, 2, '#a86a34', INK, 2.4); },
    live: (c, u, ok, t) => { const on = ok && u > 0.2, j = on ? Math.abs(Math.sin(t * 8)) * 9 : 0; K.stampPerson(c, 'vy', 26, -22 - j, 72, { mood: on ? 'glad' : u > 0.4 ? 'sad' : 'happy', arm: on ? 'up' : 'down' }); K.stampPerson(c, 'tom', 78, -22 - (on ? 9 - j : 0), 72, { mood: on ? 'glad' : u > 0.4 ? 'think' : 'happy', arm: on ? 'up' : u > 0.4 ? 'think' : 'down' }); if (on) for (let i = 0; i < 4; i++) { const q = (t * 0.7 + i / 4) % 1; K.at(c, -40 + q * 130, -196 + Math.sin(q * 9 + i) * 16, { a: Math.sin(q * Math.PI), s: 1.3 }, () => { const col = ['#7a4fb0', '#e8443a', '#2a8a5a', '#3a7bd5'][i]; K.oval(c, 0, 6, 6, 4.6, col, INK, 1.8, -0.3); K.line(c, [[5, 5], [5, -13]], INK, 2.8); K.bend(c, [5, -13], [14, -10], [13, -2], INK, 2.8); }); } if (!ok) mark(c, 52, -122, u); }, way: stay(-66),
  },
  radar: {
    back: (c) => { K.bush(c, 20, 0, 66); K.bush(c, 88, 0, 60, { col: '#4a9c46' }); },
    live: (c, u, ok, t) => { const k = ok ? K.ease(K.clamp((u - 0.35) / 0.25)) : 0; if (k > 0) { K.animal(c, 'cat', 56, -8 - k * 24 - Math.abs(Math.sin(t * 7)) * 4 * k, 62, { t, shade: false, mood: 'happy' }); K.bush(c, 56, 2, 74, { col: '#5aae50' }); } else { const w = Math.sin(t * 5) * 6; K.bend(c, [60, -34], [74, -58], [66 + w, -76], INK, 9); K.bend(c, [60, -34], [74, -58], [66 + w, -76], '#f0a03a', 5); K.bush(c, 56, 2, 74, { col: '#5aae50' }); } if (!ok) mark(c, -58, -218, u); }, way: (u, ok) => ({ x: -62, y: 0, r: ok ? 0 : Math.sin(u * 14) * 0.09, look: ok ? (u > 0.5 ? 'glad' : 'work') : u > 0.6 ? 'sorry' : 'oh' }),
  },
  mop: {
    back: () => {},
    live: (c, u, ok, t) => { const a = ok ? 1 - K.clamp((u - 0.15) / 0.55) : 1; if (a > 0 && !A3.mud(c, a)) K.at(c, 0, 0, { a }, () => { K.oval(c, 26, 5, 76, 11, '#8a5a30', '#5e3a1c', 2.4); K.oval(c, 14, 3, 40, 5, '#b07c48', null); for (const [x, y] of [[-34, -3], [84, -2], [62, 1], [-8, -5]]) K.oval(c, x, y, 6, 3, '#8a5a30', null); }); if (ok && u > 0.5) for (const [x, y, q] of [[-20, -14, 0], [30, -26, 1], [74, -12, 2]]) K.star(c, x, y, 9 + Math.sin(t * 9 + q) * 3, '#ffffff', '#4aa8d8', 2, 4, 0.3); if (!ok && u > 0.35) for (let i = 0; i < 5; i++) K.oval(c, -20 + i * 26 + Math.sin(i * 7) * 6, -10 - Math.sin(K.clamp((u - 0.35) / 0.4) * Math.PI) * (30 + i * 7), 5, 5, '#8a5a30', null); },
    way: (u, ok) => (ok ? { x: lin(-80, 10, u * 1.2) + Math.sin(u * 22) * 6, y: 0, r: 0, look: u > 0.6 ? 'glad' : 'work' } : { x: lin(-95, 46, u / 0.35), y: 0, r: -K.ease(K.clamp((u - 0.22) / 0.2)) * 1.45, look: u > 0.3 ? 'sorry' : 'oh', lie: K.clamp((u - 0.22) / 0.2) }),
  },
  magnet: {
    back: () => {},
    live: (c, u, ok, t, n) => { const k = ok ? K.ease(K.clamp((u - 0.2) / 0.4)) : 0; for (let i = 0; i < 6; i++) { const x0 = -4 + i * 18, y0 = 2 - (i % 3) * 5, e = K.clamp(k * 1.5 - i * 0.08), x = lin(x0, -14 + (i % 3) * 8, e), y = lin(y0, -78 + (i % 2) * 8, e); K.at(c, x, y, { r: i * 1.3 + e * 5, s: 1.25 }, () => { if (A3.bits(c, n.pic === 'keys', i)) return; if (n.pic === 'keys') { K.oval(c, -7, 0, 5.4, 5.4, i % 2 ? '#f2c230' : '#dfe6ee', INK, 2); K.oval(c, -7, 0, 1.8, 1.8, '#6a4420', null); K.line(c, [[-1, 0], [10, 0], [10, 5]], INK, 5); K.line(c, [[-1, 0], [10, 0], [10, 5]], i % 2 ? '#f2c230' : '#dfe6ee', 2.4); } else { K.line(c, [[-10, 0], [9, 0]], INK, 5.6); K.line(c, [[-10, 0], [8, 0]], '#c6d0de', 2.8); K.line(c, [[-10, -5], [-10, 5]], INK, 4.4); } }); } if (!ok && u > 0.3) for (let i = 0; i < 4; i++) { const a = -0.5 - i * 0.7; K.line(c, [[20 + Math.cos(a) * 60, -20 + Math.sin(a) * 34], [20 + Math.cos(a) * 80, -20 + Math.sin(a) * 50]], '#e5482f', 4.4); } },
    way: (u, ok) => (ok ? { x: -70 + u * 24, y: 0, r: 0, look: u > 0.6 ? 'glad' : 'work' } : { x: lin(-95, 22, u / 0.3), y: u > 0.3 ? -Math.abs(Math.sin((u - 0.3) * 11)) * 46 * (1.2 - u) : 0, r: u > 0.3 ? Math.sin(u * 24) * 0.12 : 0, look: u > 0.3 ? 'sorry' : 'happy' }),
  },
  hose: {
    back: (c, n) => { if (n.pic === 'wash') return; K.poly(c, [[34, -34], [92, -34], [84, 0], [42, 0]], '#c8683a', INK, 2.8); K.box(c, 30, -44, 66, 13, 4, '#e08a54', INK, 2.8); },
    live: (c, u, ok, t, n) => {
      const k = ok ? K.ease(K.clamp((u - 0.4) / 0.4)) : 0; if (n.pic === 'wash') { K.animal(c, 'dog', 62, 0, 84, { t, mood: k > 0.5 ? 'happy' : 'sad', flip: true }); if (k < 1) K.at(c, 0, 0, { a: 1 - k }, () => { for (const [x, y, r] of [[48, -30, 8], [66, -22, 9], [80, -34, 7], [40, -60, 7], [58, -48, 5]]) K.oval(c, x, y, r, r * 0.8, '#7a4c26', null); }); else for (const [x, y] of [[30, -76], [98, -60]]) K.star(c, x, y, 8 + Math.sin(t * 8) * 2, '#ffffff', '#4aa8d8', 2, 4, 0.3); }
      else { const h = 42 + k * 26, b = 30 * (1 - k); K.bend(c, [63, -40], [63, -40 - h], [63 + b, -40 - h + b * 0.8], INK, 8); K.bend(c, [63, -40], [63, -40 - h], [63 + b, -40 - h + b * 0.8], '#4f9a3e', 4.4); for (const q of [-1, 1]) K.at(c, 63, -56, { r: q * (0.5 + (1 - k) * 0.7) }, () => K.oval(c, q * 15, 0, 13, 5.6, k > 0.5 ? '#5cb04e' : '#a8a050', INK, 2)); K.at(c, 63 + b, -40 - h + b * 0.8, { r: (1 - k) * 2.2, s: 0.8 + k * 0.4 }, () => { if (A3.bloom(c, k > 0.5 ? '#f27aa8' : '#c79a94')) return; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; K.oval(c, Math.cos(a) * 11, Math.sin(a) * 11, 7.4, 7.4, k > 0.5 ? '#f27aa8' : '#c79a94', INK, 1.8); } K.oval(c, 0, 0, 7, 7, '#ffd84a', INK, 1.8); }); }
      if (ok && u > 0.15 && u < 0.86) for (let i = 0; i < 12; i++) { const q = (t * 1.7 + i / 12) % 1; K.oval(c, -22 + q * 88, -70 - Math.sin(q * Math.PI) * 60 + q * 14, 4 + q * 2, 4.6 + q * 2, '#5cb8f0', '#2f86c8', 1.4); } if (!ok && u > 0.4) { const q = K.clamp((u - 0.4) / 0.4); if (q < 1) K.item(c, 'drop', -24, -64 + q * q * 62, 15); }
    }, way: stay(-76),
  },
  drill: {
    back: (c) => { for (let i = 0; i < 4; i++) K.box(c, 10 + i * 24, -168, 24, 168, 2, i % 2 ? '#d39a5a' : '#c98a4a', INK, 2.2); K.box(c, 4, -174, 108, 12, 4, '#a86a34', INK, 2.6); },
    live: (c, u, ok, t) => { const k = ok ? K.clamp((u - 0.1) / 0.4) : 0; if (k <= 0) { K.line(c, [[24, -88], [38, -74]], '#e5482f', 4); K.line(c, [[38, -88], [24, -74]], '#e5482f', 4); } else K.oval(c, 31, -81, 9 * k, 9 * k, '#3a2010', INK, 2.4); if (ok && u > 0.08 && u < 0.52) for (let i = 0; i < 6; i++) { const q = (t * 2.4 + i / 6) % 1; K.box(c, 20 - q * 26 - i, -84 + q * q * 70 + Math.sin(i * 5) * 8, 6, 4, 1, '#e8bf86', INK, 1.2); } if (ok && u > 0.55) K.at(c, 64, -128 + (1 - K.pop(K.clamp((u - 0.55) / 0.25))) * -30, {}, () => { K.box(c, -30, -24, 60, 46, 4, '#f5be2e', INK, 2.6); K.box(c, -23, -17, 46, 32, 2, '#a6dcf2', INK, 1.8); K.inside(c, () => c.rect(-22, -16, 44, 30), () => { K.oval(c, 0, 20, 30, 16, '#7cc254', null); K.oval(c, 11, -7, 5, 5, '#ffd84a', null); }); }); if (!ok && u > 0.3) for (let i = 0; i < 4; i++) { const q = u * 9 + i * 1.57; K.star(c, -46 + Math.cos(q) * 32, -188 + Math.sin(q) * 8, 6.5, K.C.yellow, INK, 1.8); } },
    way: (u, ok) => (ok ? { x: -58, y: 0, r: 0, look: u > 0.55 ? 'glad' : 'work' } : { x: u < 0.3 ? lin(-95, -44, u / 0.24) : lin(-44, -72, (u - 0.3) / 0.2), y: 0, r: u > 0.24 && u < 0.6 ? -Math.sin((u - 0.24) / 0.36 * Math.PI) * 0.22 : 0, look: u > 0.26 ? 'sorry' : 'happy' }),
  },
  wheels: {
    back: (c) => { K.box(c, -124, -4, 248, 30, 0, '#5c6478', null); for (let i = 0; i < 6; i++) K.box(c, -116 + i * 42, 8, 24, 5, 2, '#f6f0dc', null); K.line(c, [[-124, -3], [124, -3]], INK, 2.4); for (const [k, y] of [[0, -170], [1, -150]]) for (let i = 0; i < 4; i++) K.box(c, 62 + i * 13, y, 13, 20, 0, (i + k) % 2 ? '#2a2a34' : '#ffffff', INK, 1.4); K.box(c, 56, -176, 7, 176, 3, '#c98a4a', INK, 2.4); },
    live: (c, u, ok, t) => { const x = ok ? lin(-40, -18, u) : lin(-84, 100, (u - 0.1) / 0.8); K.animal(c, 'snail', x, 8, 46, { t, mood: ok ? 'sad' : 'happy' }); if (ok && u > 0.05 && u < 0.75) for (let i = 0; i < 5; i++) { const q = (t * 3 + i / 5) % 1; K.line(c, [[lin(-95, 95, u / 0.6) - 70 - q * 30, -30 - i * 24], [lin(-95, 95, u / 0.6) - 100 - q * 50, -30 - i * 24]], '#ffffff', 4); } },
    way: (u, ok) => (ok ? { x: lin(-95, 95, K.ease(K.clamp(u / 0.6))), y: 0, r: u < 0.6 ? 0.07 : 0, look: u > 0.6 ? 'glad' : 'work', fast: true } : { x: lin(-95, -30, u), y: 0, r: Math.sin(u * 20) * 0.03, look: u > 0.5 ? 'sorry' : 'oh', lag: true }),
  },
  legs: {
    back: (c) => { for (let i = 0; i < 5; i++) { K.box(c, -56 + i * 22, -17 * (i + 1), 178 - i * 22, 17 * (i + 1), 2, i % 2 ? '#b9c2d2' : '#c9d2e0', INK, 2.4); K.line(c, [[-54 + i * 22, -17 * (i + 1) + 3], [122, -17 * (i + 1) + 3]], '#eef3fa', 2.4); } K.flower(c, 108, -86, 1, K.C.pink); },
    live: (c, u, ok) => { if (!ok && u > 0.45) for (let i = 0; i < 4; i++) { const q = u * 9 + i * 1.57; K.star(c, -92 + Math.cos(q) * 40, -110 + Math.sin(q) * 9, 6.5, K.C.yellow, INK, 1.8); } },
    way: (u, ok) => { if (ok) { const x = lin(-95, 76, u / 0.85); return { x, y: stairY(x) - Math.abs(Math.sin((x + 78) / 22 * Math.PI)) * 6, r: 0, look: u > 0.8 ? 'glad' : 'work' }; } const up = K.clamp(u / 0.28), down = K.clamp((u - 0.32) / 0.4), x = down ? lin(-26, -92, down) : lin(-95, -26, up); return { x, y: down ? lin(-51, 0, down) - Math.abs(Math.sin(down * Math.PI * 3)) * 16 : stairY(x), r: down ? -K.ease(down) * Math.PI * 2 : 0, spin: down > 0 && down < 1, look: down ? 'sorry' : 'happy' }; },
  },
  boat: {
    back: (c) => { K.oval(c, 0, 16, 104, 34, '#c9a06a', INK, 2.6); K.oval(c, 0, 14, 96, 28, '#4ea6cc', '#2f7fa8', 2.4); for (const x of [-96, 98]) { K.bend(c, [x, 12], [x - 3, -14], [x + 2, -38], '#4f9a3e', 4); K.box(c, x - 1, -52, 7, 20, 3.4, '#8a5630', INK, 1.8); } },
    live: (c, u, ok, t) => { for (const [x, y] of [[-46, 8], [34, 22], [56, 6]]) K.bend(c, [x - 12, y + Math.sin(t * 2 + x) * 1.6], [x, y - 5], [x + 12, y + Math.sin(t * 2 + x) * 1.6], '#e4f6fc', 2.6); if (!ok && u > 0.5) K.at(c, 52, -8 - Math.sin(K.clamp((u - 0.5) / 0.4) * Math.PI) * 54, { r: u * 7 - 4 }, () => K.item(c, 'fish', 0, 0, 34)); },
    front: (c, u, ok, t) => { if (!ok && u > 0.24) { K.shape(c, () => { c.moveTo(-84, 8); for (let i = 0; i <= 8; i++) c.quadraticCurveTo(-84 + i * 21 - 10, 1 + Math.sin(t * 3 + i) * 2, -84 + i * 21, 8); c.quadraticCurveTo(70, 41, 0, 42); c.quadraticCurveTo(-70, 41, -84, 8); }, '#4ea6cc', null); for (let i = 0; i < 4; i++) { const q = (t * 0.9 + i / 4) % 1; K.oval(c, -16 + i * 13, 6 - q * 34, 4 + i % 2 * 2, 4 + i % 2 * 2, 'rgba(230,248,255,.85)', '#2f7fa8', 1.6); } } },
    way: (u, ok) => (ok ? { x: lin(-95, 95, u / 0.85), y: 10 * Math.sin(Math.PI * K.clamp(u / 0.85)), r: Math.sin(u * 14) * 0.05, look: u > 0.7 ? 'glad' : 'work' } : { x: lin(-95, 0, u / 0.26), y: K.ease(K.clamp((u - 0.2) / 0.3)) * 104 - Math.sin(u * 16) * 3, r: Math.sin(u * 12) * 0.07, look: u > 0.24 ? 'sorry' : 'happy', sink: true }),
  },
  springs: {
    back: (c, n) => { if (n.pic === 'gap') { K.poly(c, [[-46, -3], [58, -3], [48, 60], [-34, 60]], '#5a3a22', INK, 2.6); K.poly(c, [[-36, 14], [46, 14], [40, 60], [-28, 60]], '#38220f', null); return; } for (let a = 0; a < 5; a++) for (let b = 0; b < 2; b++) K.box(c, -20 + b * 27 - (a % 2 ? 7 : 0), -20 - a * 19, a % 2 ? 31 : 27, 19, 3, (a + b) % 2 ? '#d8805a' : '#c86c48', INK, 2); K.box(c, -32, -106, 74, 11, 4, '#e8b08a', INK, 2.4); },
    live: (c, u, ok) => { if (!ok && u > 0.3) for (let i = 0; i < 4; i++) { const q = u * 9 + i * 1.57; K.star(c, -64 + Math.cos(q) * 34, -186 + Math.sin(q) * 8, 6.5, K.C.yellow, INK, 1.8); } },
    front: (c, u, ok, t, n) => { if (!ok && n.pic === 'gap' && !SKY.pic) { K.poly(c, [[-124, -1], [-46, -1], [-34, 60], [-124, 60]], '#8cc468', null); K.poly(c, [[58, -1], [124, -1], [124, 60], [48, 60]], '#8cc468', null); K.line(c, [[-124, -1], [-46, -1], [-38, 40]], INK, 2.4); K.line(c, [[124, -1], [58, -1], [52, 40]], INK, 2.4); } },
    way: (u, ok, n) => { if (ok) { const k = K.clamp((u - 0.2) / 0.45); return { x: lin(-92, 92, k), y: -Math.sin(k * Math.PI) * 142, r: Math.sin(k * Math.PI * 2) * 0.12, press: u < 0.2 ? K.ease(u / 0.2) : k >= 1 ? Math.sin(K.clamp((u - 0.65) / 0.25) * Math.PI) * 0.8 : 0, look: k > 0.6 ? 'glad' : 'work' }; } if (n.pic === 'gap') return { x: lin(-95, 4, u / 0.24), y: K.ease(K.clamp((u - 0.2) / 0.25)) * 84, r: u > 0.45 ? Math.sin(u * 12) * 0.05 : 0, look: u > 0.24 ? 'sorry' : 'happy', sink: true }; return { x: u < 0.24 ? lin(-95, -72, u / 0.24) : -72 - Math.sin(K.clamp((u - 0.24) / 0.3) * Math.PI) * 22, y: 0, r: u > 0.24 ? -Math.sin(K.clamp((u - 0.24) / 0.4) * Math.PI) * 0.3 : 0, look: u > 0.26 ? 'sorry' : 'happy' }; },
  },
};
const KEPT = new Map(), stationBack = (c, n) => { const id = n.part + n.pic; let l = KEPT.get(id); if (!l) KEPT.set(id, l = K.layer(260, 330, (d) => K.at(d, 130, 262, {}, () => A3.back(d, n) || TRACK[n.part].back(d, n)))); crisp(c, l, -130, -262); };
/** The sky and the ground of the track: sun or rain, day or night. Two pictures wide enough for the longest walk. */
const SKY = new Map();
export function outside(c, f, x, t) {
  A3.want();
  const wet = f && f.wet, night = f && f.night, id = `${!!wet}|${!!night}`; let l = SKY.get(id); if (!l) SKY.set(id, l = [K.layer(700, 430, (d) => { if (A3.scene(d, 'robot_sky_' + (night ? (wet ? 'storm' : 'night') : wet ? 'rain' : 'day'), 0, 0, 700, 430)) return; if (night) { K.sky(d, 700, 430, '#1e2a5c', '#3c4c86', '#7a7fae'); K.stars(d, 700, 300, 46); if (!wet) K.moon(d, 470, 160, 24); } else if (wet) K.sky(d, 700, 430, '#8fa6b8', '#b6c8d2', '#d5dfe2'); else { K.sky(d, 700, 430); K.sun(d, 480, 160, 26); } city(d, 426, night ? ['#3a4a80', '#44558e', '#334274'] : wet ? ['#9db4c2', '#8fa9ba', '#a9bdc8'] : ['#a8d6e8', '#98cade', '#b6deea'], 0, 700); }), K.layer(600, 170, (d) => { SKY.pic = A3.scene(d, 'robot_ground_' + (night ? 'night' : wet ? 'rain' : 'day'), 0, 0, 600, 136); if (SKY.pic) return; const a = night ? '#4f8a58' : wet ? '#74ac62' : '#8ccc68'; d.fillStyle = a; d.fillRect(0, 4, 600, 170); K.line(d, [[-4, 4], [604, 4]], INK, 2.6); K.line(d, [[-4, 8], [604, 8]], K.lighter(a, 0.3), 4); for (let i = 0; i < 15; i++) K.grass(d, 20 + i * 40, 60 + (i * 37) % 90, 1.2, K.darker(a, 0.16)); })]);
  crisp(c, l[0], -Math.min(136, x * 0.12), 0); const q = x % 600; crisp(c, l[1], -q, GROUND - 4); if (q > 38) crisp(c, l[1], 600 - q, GROUND - 4); if (!night) K.clouds(c, t, { y: 150, n: 3, s: 0.8, a: wet ? 0.9 : 0.8, col: wet ? '#c6d2da' : '#ffffff', low: wet ? '#9aabb8' : '#dcecf6' });
}
const at0 = (i) => 330 + i * STEP;

// ---------------------------------------------------------------- the painter
const IDEA_ROBOT = { head: 'speaker', hands: ['mop'], base: 'legs', colour: 'blue' };
let IDEA = null; export const ideaBack = (c) => { if (!IDEA) IDEA = K.layer(420, 168, (d) => { K.sky(d, 420, 150, '#a4dcf2', '#d4f0f8', '#fdf3dc'); if (A3.scene(d, 'robot_sky_day', -30, 145 - 294, 480, 294.9)) { A3.scene(d, 'robot_ground_day', 0, 140, 600, 136); return; } K.at(d, 0, 66, { s: 0.58 }, () => city(d, 134, undefined, 0, 730)); d.fillStyle = '#8ccc68'; d.fillRect(0, 142, 420, 30); K.line(d, [[-4, 142], [424, 142]], INK, 2.2); }); IDEA.draw(c); };
export const IDEAS = [
  (c, t) => { ideaBack(c); K.at(c, 266, 143, { s: 0.7 }, () => A3.back(c, { part: 'legs' }) || TRACK.legs.back(c)); K.at(c, 78, 142, { s: 0.42 }, () => robot(c, IDEA_ROBOT, { look: t % 4 > 2 ? 'glad' : 'happy', t, walk: 0.5 })); K.bubble(c, 128, 12, 170, 44, 102, 40); K.label(c, 'climb the stairs', 213, 34, 17); K.arrow(c, 178, 100, 15); },
  (c, t) => { ideaBack(c); K.at(c, 92, 142, { s: 0.45 }, () => robot(c, { head: 'camera', hands: ['mop', 'hose'], base: 'wheels', colour: 'yellow' }, { look: 'glad', t, roll: 0.3 })); K.at(c, 300, 128, { s: 0.42 }, () => A3.back(c, { part: 'boat' }) || TRACK.boat.back(c)); K.at(c, 300, 88, { s: K.pop(K.clamp((t - 0.5) / 0.3)) + 0.01 }, () => { partPic(c, 'boat', 0, -10, 1.2); K.cross(c, 34, -26, 14); }); K.label(c, 'not near the pond', 300, 40, 17, K.TEXT, { halo: '#fffbea' }); },
  (c, t) => { ideaBack(c); const wet = t % 4 < 2; K.at(c, 12, -104, {}, () => facts(c, { q: { facts: { wet, night: false, sunday: true } }, turned: 1, turnT: (t % 2) + 0.01, flip: 'wet' }, t)); K.at(c, 298, 142, { s: 0.42 }, () => robot(c, { head: 'lamp', hands: ['magnet', 'drill'], base: wet ? 'boat' : 'wheels', colour: 'red' }, { look: 'happy', t, pop: { base: K.clamp((t % 2) / 0.3) } })); if (wet) K.rain(c, 420, 140, t, 16, 'rgba(70,120,170,.5)'); },
];
/** The level map: the city with the ground of the track. */
export const MAPBACK = { l: null, pic: false };
export function scene(c, t = 0) {
  A3.want(); if (!MAPBACK.l) MAPBACK.l = K.layer(560, 560, (d) => {
    MAPBACK.pic = A3.scene(d, 'robot_map', 0, 0, 560, 560); if (MAPBACK.pic) return;
    K.sky(d, 560, 200); K.sun(d, 500, 112, 20); K.at(d, 0, 0, { s: 0.7 }, () => city(d, 212, undefined, -4, 800)); d.fillStyle = '#8ccc68'; d.fillRect(0, 146, 560, 210); K.line(d, [[-4, 146], [564, 146]], INK, 2.4); K.line(d, [[-4, 150], [564, 150]], '#b4e494', 4); for (let i = 0; i < 16; i++) K.grass(d, 16 + i * 36, 170 + (i * 53) % 160, 1.1, '#74b252');
    K.at(d, 446, 172, { s: 0.3 }, () => TRACK.legs.back(d)); K.at(d, 206, 172, { s: 0.3 }, () => TRACK.springs.back(d, { pic: '' })); K.at(d, 352, 170, { s: 0.3 }, () => TRACK.boat.back(d)); for (const [x, y] of [[20, 334], [220, 334], [342, 336], [548, 334]]) K.flower(d, x, y, 1, K.C.pink);
  });
  if (!MAPBACK.pic) { c.fillStyle = '#8ccc68'; c.fillRect(0, 340, 560, 220); } MAPBACK.l.draw(c); K.clouds(c, t, { y: 98, n: 3, s: 0.55, a: 0.8 });
  K.shadow(c, 170, 337, 22, 4, 0.24); still(c, { head: 'lamp', hands: ['mop'], base: 'wheels', colour: 'yellow' }, 170, 336 - Math.max(0, Math.sin(t * 3)) * 4, 70, 'glad'); K.shadow(c, 391, 337, 22, 4, 0.24); still(c, { head: 'radar', hands: ['drill'], base: 'legs', colour: 'red' }, 391, 336 - Math.max(0, Math.sin(t * 3 + 2)) * 4, 66);
}

export function painter(g, late = null) {
  A3.want();
  const fx = new K.Fx(), room = [K.layer(560, 560, (c) => (late && late.room ? late.room(c, g) : workshop(c, false))), K.layer(560, 560, (c) => workshop(c, true))], parts = K.layer(560, 290, (c) => K.at(c, 0, -118, {}, () => shelf(c, g)));
  const A = { t: 0, key: '', q: null, qT: 0, robot: null, pop: {}, phase: '', pT: 0, roll: 0, said: 0, trk: null, st: -1, end: 0, bot: '', t0: 0 };
  const follow = (t) => {
    const dt = K.clamp(t - A.t, 0, 0.1); A.t = t; if (g.q && (!A.q || A.q.text !== g.q.text)) { A.q = g.q; A.qT = 0; A.robot = null; } const bot = g.q && g.q.bot !== undefined ? `${g.act}|${g.q.bot}` : ''; if (bot !== A.bot) { A.bot = bot; A.robot = g.robot; A.pop = {}; } A.qT += dt; if (g.phase !== A.phase) { A.phase = g.phase; A.pT = 0; } A.pT += dt; fx.update(dt); for (const k of Object.keys(A.pop)) A.pop[k] = Math.min(1, A.pop[k] + dt / 0.3);
    if (g.robot !== A.robot) { const o = A.robot || S.bare(), n = g.robot; if (A.robot) for (const [k, x, y] of [['head', 96, 280], ['hands', 150, 430], ['base', 96, 482], ['colour', 96, 390]]) if (String(o[k]) !== String(n[k])) { A.pop[k] = 0; if (String(n[k])) fx.sparkle(...(late && late.spot ? late.spot(g, x, y) : [x, y]), 7, 46, k === 'colour' ? PAINT[n.colour] || '#fff2a8' : '#fff2a8'); } A.robot = n; }
    const k = `${bot}|${g.row}|${g.col}|${keyOf(g.robot)}|${g.q ? g.q.id + g.q.hands : ''}`; if (k !== A.key) { A.key = k; parts.redraw(); }
    if (g.trk && g.trk !== A.trk) { A.trk = g.trk; A.st = -1; } if (g.phase === 'tell' && g.shown && A.said !== g.shown) { A.said = g.shown; if (g.shown.ok) { fx.confetti(170, 300, 20); fx.confetti(420, 300, 20); fx.love(330, 250, 5); } }
    if (g.over && !A.end) { A.end = 1; if (g.result.goal) { fx.confetti(60, 420, 20, 0.7); fx.confetti(500, 420, 20, 0.7); } } return dt;
  };
  /** The order at the top; lit: the words that glow. */
  const order = (c, t, lit) => {
    const q = g.q, note = g.trial ? 'Just a try!' : g.extra ? 'Once more!' : late && late.note ? late.note(g) : '', sh = g.shown, ok = sh && sh.ok, slim = q.text.length > 160 && !!late, sad = g.phase === 'fail' || (sh && !ok); K.card(c, CARD.x, CARD.y, CARD.w, CARD.h); K.stampPortrait(c, q.who, slim ? 42 : 50, 63, slim ? 23 : 30, { t, mood: ok ? 'glad' : sad ? 'sorry' : A.qT < 2.4 && g.phase === 'build' ? 'talk' : 'happy' });
    richText(c, q.text, slim ? 71 : 90, 13, slim ? 402 : 382, slim ? 101 : 97, { max: 21, min: 15, marks: lit || (g.helper && g.phase === 'build' ? S.helpMarks(q) : []), style: lit ? 'glow' : 'line' }); hearAt(c); if (note) K.at(c, 509, 92, {}, () => K.para(c, note, -34, -20, 66, 38, { max: 15, min: 15, col: '#8a4a1c' }));
  };
  const book = (c, t) => {
    const b = BOOKAT, tip = g.tip, hot = tip && !/^What/.test(tip.line), over = g.my >= 0 ? S.ROWS.flatMap((r, i) => r.list.map((p, k) => [p, AT.tile(i, k)])).find(([, q]) => g.mx >= q.x && g.mx <= q.x + q.w && g.my >= q.y && g.my <= q.y + q.h) : null, p = (over && S.BOOK[over[0]] && over[0]) || (S.BOOK[g.book] ? g.book : ''); K.card(c, b.x, b.y, b.w, b.h, { tone: hot ? 'sun' : 'sky', r: 11, lw: 2.4, lift: 3 });
    if (tip) { K.at(c, b.x + 20, b.y + 25, { s: 1 + Math.sin(t * 7) * 0.06 }, () => K.badge(c, '!', 0, 0, 12, K.C.orange)); K.para(c, tip.line, b.x + 38, b.y + 3, b.w - 48, b.h - 6, { max: 18, min: 15, align: 'left', col: '#6e2c10' }); return; }
    if (p) { partPic(c, p, b.x + 36, b.y + 26, 0.86); K.para(c, S.BOOK[p], b.x + 74, b.y + 3, b.w - 84, b.h - 6, { max: 18, min: 15, align: 'left' }); } else { K.item(c, 'book', b.x + 28, b.y + 25, 38, { col: '#3a7bd5' }); K.para(c, (late && late.hint && late.hint(g)) || 'Choose the parts. This book tells you what they can do.', b.x + 56, b.y + 3, b.w - 64, b.h - 6, { max: 17, min: 15, align: 'left' }); }
  };
  const spanners = (c, x, y) => { K.box(c, x, y, 122, 57, 11, '#fffbea', INK, 2.4); const all = S.SPARES[g.level - 1]; for (let i = 0; i < all; i++) spannerPic(c, x + (all < 2 ? 36 : 25) + i * 27, y + 27, 0.92, 0.35, i >= g.spares); K.label(c, `${g.spares} left`, x + 92, y + 29, 16); };
  function building(c, t) {
    room[g.q.facts ? 1 : 0].draw(c); if (g.q.facts) facts(c, g, t); if (!late || !late.left) K.shadow(c, HOME[0], HOME[1] + 1, 66, 6, 0.3); const all = !S.missing(g.robot, g.q.hands), inn = K.ease(K.clamp(A.qT / 0.45));
    if (late && late.left) late.left(c, g, t, A); else K.at(c, HOME[0] - (g.fixing ? 0 : (1 - inn) * 210), HOME[1], { s: 0.8 }, () => robot(c, g.robot, { t, look: all ? 'glad' : 'happy', pop: A.pop, roll: (1 - inn) * -8, arm: all ? 0.35 : 0 }));
    if (g.fixing && !late) { K.at(c, 28, 236, { r: Math.sin(t * 5) * 0.12 }, () => spannerPic(c, 0, 0, 1.1, 0.4)); }
    crisp(c, parts, 0, 118); book(c, t); spanners(c, 200, 468); const hover = g.my >= 0 && g.mx >= AT.test.x && g.mx <= AT.test.x + AT.test.w && g.my >= AT.test.y && g.my <= AT.test.y + AT.test.h;
    K.button(c, AT.test, 'Test it!', { key: 'Enter', tone: all ? 'green' : 'cream', px: 24, state: g.press === 'test' ? 'pressed' : hover ? 'hover' : 'normal' }); K.steps(c, 304, 545, Array.from({ length: S.ROUNDS }, (_, i) => g.marks[i] || (i === g.marks.length && !g.trial && !g.extra ? 'now' : '')), 29, 7.5); order(c, t, g.fixing && g.trk && g.trk.need ? [g.trk.need.mark] : null);
    const p = g.guide(); if (p === AT.test) K.hand(c, p.x + p.w * 0.72, p.y + p.h * 0.55 + Math.abs(Math.sin(t * 4)) * 7, 0.95); else if (p) K.at(c, p.x + p.w * 0.6 + Math.abs(Math.sin(t * 4)) * 7, p.y + Math.min(p.h * 0.42, 32), { r: -Math.PI / 2 }, () => K.hand(c, 0, 0, 0.95)); fx.draw(c);
  }
  function track(c, t, dt) {
    const k = g.trk, n = k.list[k.i], last = !n, failing = g.phase === 'fail' || (g.phase === 'tell' && !g.shown.ok), act = K.clamp((k.u - WALK) / (ACT * (k.i === k.bad ? 1.25 : last ? 0.7 : 1))), good = k.i !== k.bad, S0 = 0.58;
    const from = k.i ? at0(k.i - 1) + (exit(k.list[k.i - 1])) : 60, spot = last ? { x: -30, y: 0, r: 0, look: good ? 'glad' : act > 0.3 ? 'sorry' : 'happy' } : TRACK[n.part].way(act, good, n), start = last ? spot : TRACK[n.part].way(0, good, n), base = at0(k.i), w = K.ease(K.clamp(k.u / WALK)), moving = k.u < WALK;
    let x = moving ? from + (base + start.x - from) * w : base + spot.x, y = moving ? fall(k, w) : spot.y; const cam = Math.max(0, x - 215); A.cam = A.st < 0 ? cam : A.cam + (Math.max(0, base - 270) - A.cam) * Math.min(1, dt * 5 * (g.fast || 1)); A.st = k.i;
    const f = late && late.facts ? late.facts(g) : g.q.facts; outside(c, f, A.cam, t); if (late && late.behind) late.behind(c, g, A.cam, t); A.roll += moving || (n && n.part === 'wheels') ? dt * 7 * (g.fast || 1) : 0;
    K.at(c, -A.cam, GROUND, {}, () => {
      k.list.forEach((m, i) => { if (Math.abs(at0(i) - A.cam - 280) > 420) return; K.at(c, at0(i), 0, {}, () => { stationBack(c, m); TRACK[m.part].live(c, i < k.i ? 1 : i === k.i ? act : 0, i === k.bad ? false : i <= k.i, t, m); }); });
      const fin = at0(k.list.length); if (fin - A.cam < 640) { const u = last ? act : 0, sad = last && !good && u > 0.25, glad = last && good && u > 0.15; if (!A3.goal(c, fin)) { K.box(c, fin + 96, -178, 7, 178, 3, '#c98a4a', INK, 2.4); K.poly(c, [[fin + 103, -176], [fin + 152, -160], [fin + 103, -142]], '#e5482f', INK, 2.4); } K.person(c, g.q.who, fin + 66, 0, 124, { t, flip: true, mood: sad ? 'sad' : glad ? 'glad' : 'happy', arm: sad ? 'cover' : glad ? 'up' : 'wave', hop: glad ? Math.abs(Math.sin(t * 8)) * 0.16 : 0 }); }
      if (y > -20 && !spot.sink) K.shadow(c, x, 1, 46, 5, 0.22); const lie = moving ? 0 : spot.lie || 0, r = moving ? 0 : spot.r;
      if (!(g.phase === 'tell' && !g.shown.ok)) sunk(c, !moving && spot.sink ? n : null, base, () => K.at(c, x, y - (spot.spin && !moving ? 70 : 0) - lie * 26, { s: S0, r }, () => K.at(c, 0, spot.spin && !moving ? 120 : 0, {}, () => robot(c, turned(g.robot, n), { t, roll: A.roll, walk: moving || (n && n.part === 'legs' && good && act < 0.85) || spot.fast ? 1 : 0, look: moving ? 'happy' : spot.look, press: moving ? Math.abs(Math.sin(t * 9)) * 0.5 : spot.press || 0, on: !moving && good && n && act > 0.08 && act < 0.95 ? n.part : '', arm: (last || spot.look === 'glad') && good && !moving ? 0.6 : 0 }))));
      if (late && late.tag) late.tag(c, g, x, moving ? 0 : spot.sink ? 1 : 0, t);
      if (n && !moving && TRACK[n.part].front) K.at(c, base, 0, {}, () => TRACK[n.part].front(c, act, good, t, n));
      for (let i = 0; i < k.i; i++) K.tick(c, at0(i), 26, 13); if (!moving && good && !last && act > 0.8) K.tick(c, base, 26, 13, true, K.clamp((act - 0.8) / 0.2)); if (failing && !moving) K.cross(c, last ? base - 30 : base, 26, 13);
    });
    if (f && f.wet) K.rain(c, 560, 440, t, 34, f.night ? 'rgba(190,214,250,.5)' : 'rgba(235,246,255,.75)'); if (f && f.night) { const v = c.createLinearGradient(0, 210, 0, 330); v.addColorStop(0, 'rgba(24,30,80,0)'); v.addColorStop(1, 'rgba(24,30,80,.22)'); c.fillStyle = v; c.fillRect(0, 210, 560, 350); }
    if (g.phase === 'track') { const m = last ? g.q.needs.find((q) => !q.part) : n; order(c, t, m && !moving ? [m.mark] : []); K.label(c, 'bấm một phím: chạy nhanh hơn', 280, 536, 14, '#24401a', { weight: 700, halo: 'rgba(240,255,232,.8)' }); fx.draw(c); return; }
    fx.draw(c); const need = k.need; order(c, t, need ? [need.mark] : []);
  }
  /** The tool that works at this station is in the hand on that side. */
  const turned = (r, n) => (n && r.hands.length > 1 && r.hands[0] === n.part ? { ...r, hands: [r.hands[1], r.hands[0]] } : r);
  /** A robot that goes down in the pond or in the hole does not show below its edge. */
  function sunk(c, n, x, fn) { if (!n) { fn(); return; } c.save(); c.beginPath(); c.rect(x - 280, -420, 560, 420 + (n.part === 'boat' ? 14 : 0)); if (n.part === 'boat') c.ellipse(x, 14, 96, 27, 0, 0, Math.PI * 2); else { c.moveTo(x - 46, -3); c.lineTo(x + 58, -3); c.lineTo(x + 48, 58); c.lineTo(x - 34, 58); } c.clip(); fn(); c.restore(); }
  /** Where a robot leaves a station, and how it comes down from it on its way to the next one. */
  const exit = (n) => TRACK[n.part].way(1, true, n).x, fall = (k, w) => { const p = k.i && k.list[k.i - 1]; return p && p.part === 'legs' ? -85 * (1 - K.ease(K.clamp(w * 1.8))) : 0; };
  function failed(c) {
    const s = K.pop(K.clamp(A.pT / 0.25)); K.at(c, 280, 150, { s: Math.max(0.05, s) }, () => K.at(c, -280, -150, {}, () => { K.card(c, 60, 126, 440, 46, { tone: 'bad', r: 12, lw: 2.6 }); K.para(c, g.line2, 70, 128, 420, 42, { max: 20, min: 15, col: '#6e2210' }); }));
    if (g.trial) K.button(c, AT.retry, 'Try again!', { key: '1', tone: 'green', px: 22 }); else { K.button(c, AT.repair, `Repair it (${g.spares} left)`, { key: '1', tone: 'orange', px: 21, iconW: 40, icon: (d, x, y) => spannerPic(d, x, y - 1, 0.86, 0.5) }); K.button(c, AT.no, 'No, go on', { key: '2', tone: 'cream', px: 19 }); }
  }
  function told(c, t) {
    const sh = g.shown, s = K.pop(K.clamp(A.pT / 0.25)); if (sh.ok) { K.at(c, 280, 500, { s: Math.max(0.05, s) }, () => { K.card(c, -210, -30, 420, 56, { tone: 'good', r: 14 }); K.para(c, sh.line, -196, -27, g.gain ? 318 : 392, 50, { max: 21, min: 16, col: '#145a28' }); if (g.gain) { K.box(c, 136, -19, 64, 34, 17, K.C.good, INK, 2.4); K.label(c, `+${g.gain}`, 168, -1, 20, '#ffffff'); } }); return; }
    K.at(c, 280, 300, { s: Math.max(0.05, s) }, () => K.at(c, -280, -300, {}, () => { K.card(c, 176, 150, 208, 266, { tone: 'sky', r: 18 }); K.ribbon(c, g.modelName ? `${g.modelName}: like this!` : 'Like this!', 280, 152, { px: g.modelName ? 18 : 20, col: K.C.good }); K.at(c, 280, 398, { s: 0.68 }, () => robot(c, g.model, { t, look: 'glad' })); }));
    K.card(c, 24, 438, 512, 104, { r: 14 }); K.para(c, sh.line, 40, 444, 480, 58, { max: 20, min: 15 }); const own = g.model, l = [sh.need && sh.need.part ? sh.need.part : own.colour]; l.forEach((p) => { if (S.BOOK[p]) { partPic(c, p, 250, 518, 0.8); K.label(c, p, 288, 519, 18, K.TEXT, { align: 'left' }); } else { K.oval(c, 252, 518, 11, 11, PAINT[p], INK, 2.4); K.label(c, p, 272, 519, 18, K.TEXT, { align: 'left' }); } });
  }
  function parade(c, t) {
    outside(c, null, 60, t); if (!A3.belt(c, 280, 499)) K.box(c, -6, 498, 572, 16, 6, '#f28a30', INK, 2.6); const n = g.album.length; g.album.forEach((r, i) => { const x = n < 2 ? 280 : 62 + i * 436 / (n - 1), hop = Math.max(0, Math.sin(t * 5 + i * 1.1)) * 10; if (late && late.owner) late.owner(c, r, x, t, i); K.shadow(c, x, 499, 30, 4, 0.25); still(c, r, x, 498 - hop, 134, i % 2 === Math.floor(t * 1.2) % 2 ? 'glad' : 'happy'); }); if (!n) K.stampPerson(c, HOST_FACES.Nova, 280, 498, 110, { mood: 'happy', arm: 'wave' }); fx.draw(c);
    levelEnd(c, g.levelRow, { title: `${g.right} / ${S.ROUNDS}`, line: g.result.goal ? 'What a team of robots! Well done!' : 'Good work! The next robots will be even better!', mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t, y: 74, h: 250 }); K.label(c, n ? 'Đội robot của con' : 'Lần sau con sẽ có cả một đội robot!', 280, 538, 17, '#24401a', { halo: '#f0ffe8' });
  }
  return (c, t) => { const dt = follow(t); if (g.over) { if (late && late.parade) late.parade(c, g, t, fx); else parade(c, t); return; } if (late && late.scene && late.scene(c, g, t, A, order, fx)) return; if (!g.q) { room[0].draw(c); return; } if (g.phase === 'build') building(c, t); else { track(c, t, dt); if (g.phase === 'fail') failed(c, t); else if (g.phase === 'tell') told(c, t); } };
}
