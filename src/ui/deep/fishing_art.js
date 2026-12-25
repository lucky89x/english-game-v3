// (22/12, turn 143) The pictures of Catch of the Day (the board is ui/deep/fishing.js): a cut through the sea under Barney's pier, with sunlight near the
// surface, rocks half way down and sand at the bottom, eighteen animals drawn by hand, the line, the wet table with the ruler, the food box.
// What an order says must be SEEN: an octopus has eight arms, a starfish five, a mackerel dark stripes, a salmon dark spots, and so on (TRAITS).
import { ideaHunt } from './fishing_art2.js';
import * as K from '../art/kit.js';
import { HOST_FACES } from '../art/hosts.js';
import * as P from '../art/pics.js';
import { SEA, BAITS, BAIT_VI, ROUNDS, nameOf } from '../../core/deep/fishing.js';
import { sayCard, hearAt, levelEnd, levelMask, richText } from '../levels.js';

const { C, INK, TAU } = K;
/** Where the line hangs, the middle of the three depths, the hook above the water, the surface. */
export const X0 = 300, DEPTH = [246, 340, 434], UP_Y = 180, TOP = 200;
export const BOX = { up: { x: 14, y: 492, w: 78, h: 58 }, down: { x: 98, y: 492, w: 78, h: 58 }, pull: { x: 184, y: 488, w: 230, h: 64 }, bait: { x: 424, y: 492, w: 122, h: 58 }, keep: { x: 14, y: 488, w: 262, h: 64 }, free: { x: 284, y: 488, w: 262, h: 64 }, baits: [0, 1, 2, 3].map((i) => ({ x: 14 + i * 134, y: 482, w: 130, h: 72 })) };

/** The big button: wider when no food box stands beside it. */
export const pullBox = (level) => (level === 2 ? BOX.pull : { ...BOX.pull, w: 362 });

// ---------------------------------------------------------------- the animals: about 100 wide around (0, 0), looking right. p: 0-1, one beat of the tail
const sin = (p, d = 0) => Math.sin((p + d) * TAU);
const eye = (c, x, y, r = 5) => { K.oval(c, x, y, r, r * 1.08, '#ffffff', INK, 1.8); K.oval(c, x + r * 0.22, y + r * 0.08, r * 0.56, r * 0.62, '#1f1712', null); K.oval(c, x + r * 0.4, y - r * 0.24, r * 0.2, r * 0.2, '#ffffff', null); };
const smile = (c, x, y, r = 5) => K.arc(c, x, y, r, 0.5, 2.2, INK, 2);
/** A fish. H: half its height, col, low: the belly, fin, tail 'fork' | 'fan', draw(c): stripes and spots inside the body. */
function fishy(c, p, { H = 17, nose = 45, col, low, fin = K.darker(col, 0.12), tail = 'fork', back = null, dorsal = 'long', draw = null, r = 5 }) {
  const w = sin(p); K.at(c, -31, 0, { sx: 0.86 + w * 0.16, r: w * 0.1 }, () => (tail === 'fork' ? K.shape(c, () => { c.moveTo(5, -4); c.quadraticCurveTo(-10, -8, -20, -H * 1.05); c.quadraticCurveTo(-15, -2, -13, 0); c.quadraticCurveTo(-15, 2, -20, H * 1.05); c.quadraticCurveTo(-10, 8, 5, 4); }, fin) : K.shape(c, () => { c.moveTo(6, -4); c.quadraticCurveTo(-6, -H * 0.9, -17, -H * 0.72); c.quadraticCurveTo(-22, 0, -17, H * 0.72); c.quadraticCurveTo(-6, H * 0.9, 6, 4); }, fin)));
  if (dorsal === 'long') K.shape(c, () => { c.moveTo(18, -H * 0.8); c.quadraticCurveTo(4, -H * 1.75, -8, -H * 1.35); c.lineTo(-17, -H * 0.55); }, fin); else K.shape(c, () => { c.moveTo(13, -H * 0.8); c.quadraticCurveTo(4, -H * 1.9, -5, -H * 1.75); c.quadraticCurveTo(0, -H * 1.2, -2, -H * 0.7); }, fin);
  K.shape(c, () => { c.moveTo(0, H * 0.75); c.quadraticCurveTo(-8, H * 1.55, -16, H * 1.3); c.lineTo(-17, H * 0.5); }, fin);
  const body = () => { c.moveTo(nose, 2); c.bezierCurveTo(nose - 9, -H * 1.12, -4, -H * 1.2, -34, -4); c.quadraticCurveTo(-36, 0, -34, 4); c.bezierCurveTo(-4, H * 1.2, nose - 9, H * 1.12, nose, 2); };
  K.shape(c, body, col, null); K.inside(c, body, () => { if (back) K.shape(c, () => { c.moveTo(-40, -H * 1.3); c.lineTo(50, -H * 1.3); c.lineTo(50, -H * 0.2); c.quadraticCurveTo(0, -H * 0.55, -40, -1); }, back, null); if (low) K.oval(c, 6, H * 1.02, 40, H * 0.72, low, null); if (draw) draw(c); K.oval(c, 12, -H * 0.62, 20, H * 0.12, 'rgba(255,255,255,.4)', null, 1, -0.05); }); K.shape(c, body, null);
  K.arc(c, 14, 1, H * 0.72, -0.9, 0.9, K.darker(col, 0.3), 1.8); K.at(c, 8, 4, { r: 0.5 + w * 0.28 }, () => K.oval(c, -7, 0, 9, 4.6, fin, INK, 1.8)); eye(c, nose - 14, -H * 0.2, r); K.line(c, [[nose - 1.5, 3.4], [nose - 8, 5.6]], INK, 2);
}
const legs = (c, p, list, col, w = 4) => list.forEach(([x, y, kx, ky, fx, fy], i) => { const q = sin(p, i * 0.31) * 2.6; K.limb(c, [[x, y], [kx + q * 0.4, ky], [fx + q, fy]], w, col, INK, 1.6); });
/** An arm with suckers that rolls: from (x, y) to (ex, ey), pulled by (bx, by). */
const tentacle = (c, x, y, bx, by, ex, ey, col, w = 8) => { for (const [d, k] of [[w + 3.6, INK], [w, col]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(bx, by, ex, ey); c.strokeStyle = k; c.lineWidth = d; c.lineCap = 'round'; c.stroke(); } };
const claw = (c, x, y, r, s, col, open) => K.at(c, x, y, { r, s }, () => { K.shape(c, () => { c.moveTo(-7, 4); c.quadraticCurveTo(-11, -10, 0, -13); c.quadraticCurveTo(12, -14, 20, -4 - open); c.quadraticCurveTo(10, -5, 6, -1); c.quadraticCurveTo(12, 1, 19, 3 + open); c.quadraticCurveTo(8, 13, -3, 9); }, col); });

const DRAW = {
  sardine: (c, p) => fishy(c, p, { H: 12, col: '#c9d6e0', back: '#7f9cb0', low: '#f2f6f8', fin: '#a9bcc9' }),
  anchovy: (c, p) => fishy(c, p, { H: 8, nose: 47, col: '#b9d3c9', back: '#6f9c94', low: '#f3f7ee', fin: '#9cbcb0', r: 5.4, draw: () => K.line(c, [[-34, 0], [32, 0]], '#f6fbff', 3) }),
  mackerel: (c, p) => fishy(c, p, { H: 14, nose: 48, col: '#9fcbbb', back: '#4f9c8a', low: '#eef5ea', fin: '#5f9f90', draw: () => { for (let i = 0; i < 9; i++) K.bend(c, [30 - i * 7.4, -17], [25 - i * 7.4, -8], [30 - i * 7.4, 0], '#163f3c', 3); } }),
  salmon: (c, p) => fishy(c, p, { H: 16, nose: 47, col: '#e3a9a4', back: '#a99aa6', low: '#fbe9e2', fin: '#b8848c', dorsal: 'one', draw: () => { for (const [x, y] of [[26, -9], [17, -12], [8, -8], [1, -13], [-7, -8], [-14, -4], [-22, -5], [12, -3], [-3, -2], [22, -4], [-28, -1]]) K.oval(c, x, y, 2.1, 2.1, '#43303c', null); } }),
  tuna: (c, p) => fishy(c, p, { H: 21, nose: 48, col: '#3f6fb4', back: '#1f3f7c', low: '#dbe6ef', fin: '#2c559a', dorsal: 'one', r: 4.6 }),
  swordfish(c, p) { K.at(c, -10, 0, { s: 0.8 }, () => { K.shape(c, () => { c.moveTo(38, -3); c.lineTo(78, 1); c.lineTo(38, 6); }, '#5f6f86'); fishy(c, p, { H: 14, nose: 46, col: '#8494a8', back: '#4b5a72', low: '#eef1f4', fin: '#5c6c84', dorsal: 'one', r: 5.6 }); K.shape(c, () => { c.moveTo(14, -10); c.quadraticCurveTo(8, -34, -4, -37); c.quadraticCurveTo(2, -20, -4, -10); }, '#5c6c84'); }); },
  sea_bass: (c, p) => fishy(c, p, { H: 19, nose: 46, col: '#aab2ae', back: '#7c8886', low: '#eceee8', fin: '#8b9693', tail: 'fan' }),
  clownfish: (c, p) => fishy(c, p, { H: 21, nose: 42, col: '#ff8a2a', low: '#ffae5e', fin: '#ff7a14', tail: 'fan', r: 5.6, draw: () => { for (const [x, w] of [[13, 9], [-9, 10], [-28, 6]]) for (const [k, col] of [[w + 4, '#3a1f12'], [w, '#ffffff']]) K.bend(c, [x, -30], [x + 7, 0], [x, 30], col, k); } }),
  pufferfish(c, p) {
    const w = sin(p); K.at(c, -36, 2, { sx: 0.9 + w * 0.18 }, () => K.shape(c, () => { c.moveTo(6, -5); c.quadraticCurveTo(-6, -15, -14, -12); c.quadraticCurveTo(-17, 0, -14, 12); c.quadraticCurveTo(-6, 15, 6, 5); }, '#e8a51e'));
    for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + 0.1, x = Math.cos(a), y = Math.sin(a); if (x > 0.93) continue; K.poly(c, [[x * 34 - y * 4, y * 28 + x * 4], [x * 45, y * 39], [x * 34 + y * 4, y * 28 - x * 4]], '#fff2c0', INK, 1.8); }
    K.oval(c, 0, 0, 37, 30, '#ffd23e'); K.inside(c, () => c.ellipse(0, 0, 36, 29, 0, 0, TAU), () => { K.oval(c, 6, 24, 36, 17, '#fff6d8', null); for (const [x, y, r] of [[-22, -8, 5], [-9, -18, 5.4], [6, -20, 4.4], [-14, -1, 4], [-1, -9, 4.4], [-27, 5, 3.4], [18, -20, 3]]) K.oval(c, x, y, r, r * 0.9, '#7a4a1c', null); });
    K.at(c, 0, 4, { r: 0.3 + w * 0.4 }, () => K.oval(c, -5, 0, 10, 6, '#f2b22a', INK, 1.8)); eye(c, 20, -6, 6.4); K.oval(c, 36, 4, 4, 3.4, '#f08a6a', INK, 1.8);
  },
  seahorse(c, p) {
    const w = sin(p); K.at(c, 0, 0, { r: w * 0.04 }, () => {
      K.at(c, -13, -2, { r: w * 0.35 }, () => K.shape(c, () => { c.moveTo(4, -8); c.quadraticCurveTo(-13, -7, -13, 2); c.quadraticCurveTo(-8, 9, 4, 8); }, '#ffe9a0')); const trace = (d, col) => { c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(-20, 0, 10, 14, -2, 32); c.bezierCurveTo(-8, 44, -22, 38, -17, 28); c.bezierCurveTo(-14, 22, -7, 25, -9, 30); c.strokeStyle = col; c.lineWidth = d; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
      trace(10, INK); trace(6.4, '#ffd83e'); K.shape(c, () => { c.moveTo(-6, -24); c.bezierCurveTo(-18, -8, -10, 14, -2, 20); c.bezierCurveTo(12, 16, 13, -2, 7, -20); }, '#ffd83e'); for (const y of [-10, -2, 6, 13]) K.bend(c, [-10 + Math.abs(y) * 0.1, y], [0, y + 4], [9 - Math.max(0, y) * 0.3, y], '#d29a10', 2);
      K.shape(c, () => { c.moveTo(-9, -22); c.quadraticCurveTo(-13, -41, 2, -43); c.quadraticCurveTo(12, -43, 14, -35); c.lineTo(31, -30); c.quadraticCurveTo(34, -27, 30, -24); c.lineTo(12, -24); c.quadraticCurveTo(8, -18, 0, -17); }, '#ffd83e'); K.shape(c, () => { c.moveTo(-7, -39); c.lineTo(-8, -49); c.lineTo(-1, -45); c.lineTo(3, -50); c.lineTo(6, -42); }, '#f0b41e', INK, 2); eye(c, 5, -33, 4.8); });
  },
  squid(c, p) {
    const w = sin(p), col = '#f0a6c0'; for (let i = 0; i < 8; i++) { const y = -10.5 + i * 3; tentacle(c, 14, y * 0.8, 24, y * 1.5 + w * 2, 34 + (i % 3) * 2, y * 1.7 + w * (i % 2 ? 3 : -3), i % 2 ? col : '#e08fb0', 2.8); } for (const k of [-1, 1]) { tentacle(c, 14, k * 3, 32, k * 4 + w * 4, 47, k * 8 + w * 3, '#f7bfd2', 2.6); K.oval(c, 48, k * 8 + w * 3, 5, 3.4, '#f7bfd2', INK, 1.8, k * 0.4); }
    K.shape(c, () => { c.moveTo(-28, 0); c.quadraticCurveTo(-34, -20 - w * 2, -16, -9); c.lineTo(-16, 9); c.quadraticCurveTo(-34, 20 + w * 2, -28, 0); }, '#e08fb0'); K.shape(c, () => { c.moveTo(-46, 0); c.bezierCurveTo(-30, -14, -8, -13, 6, -10); c.lineTo(6, 10); c.bezierCurveTo(-8, 13, -30, 14, -46, 0); }, col); K.oval(c, -16, -5, 16, 2.4, 'rgba(255,255,255,.5)', null, 1, -0.1); K.oval(c, 10, 0, 9, 11, col); eye(c, 11, -3, 5.4);
  },
  octopus(c, p) {
    const col = '#a866c8', dark = '#8d4cb0'; [[-1, 1], [1, 1]].forEach(([k]) => { for (let i = 0; i < 4; i++) { const w = sin(p, i * 0.22 + (k > 0 ? 0.1 : 0)) * 4, x = k * (5 + i * 5.4), ex = k * (9 + i * 12.6) + w, ey = 41 - i * i * 1.9; tentacle(c, x, 8, k * (6 + i * 13), 24 - i * 1.6 + w, ex, ey, i % 2 ? dark : col, 7.4); K.oval(c, k * (7 + i * 9.6), 26 - i * 1.6, 1.8, 1.8, '#e6c4f2', null); } });
    K.shape(c, () => { c.moveTo(-23, 10); c.bezierCurveTo(-38, -20, -24, -44, 0, -44); c.bezierCurveTo(24, -44, 38, -20, 23, 10); c.quadraticCurveTo(0, 20, -23, 10); }, col); K.oval(c, -10, -31, 9, 5, 'rgba(255,255,255,.35)', null, 1, -0.5); eye(c, -9, -8, 7); eye(c, 10, -8, 7); smile(c, 1, 1, 6);
  },
  jelly(c, p) {
    const w = sin(p), s = 1 + w * 0.05; for (let i = 0; i < 7; i++) { const x = -21 + i * 7; c.beginPath(); c.moveTo(x, -6); c.bezierCurveTo(x + 7 * sin(p, i * 0.1), 10, x - 8 * sin(p, i * 0.1 + 0.1), 24, x + 4 * w, 40 - (i % 2) * 9); c.strokeStyle = i % 2 ? '#f6c9ea' : '#d58fd0'; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); }
    K.at(c, 0, -10, { sx: s, sy: 2 - s }, () => { K.shape(c, () => { c.moveTo(-35, 6); c.bezierCurveTo(-36, -36, 36, -36, 35, 6); for (let i = 0; i < 5; i++) c.quadraticCurveTo(28 - i * 14, 14, 21 - i * 14, 6); }, 'rgba(240,176,226,.92)'); K.oval(c, -12, -14, 12, 6, 'rgba(255,255,255,.6)', null, 1, -0.5); eye(c, -8, -3, 5); eye(c, 9, -3, 5); smile(c, 0.5, 1, 4); });
  },
  crab(c, p) {
    const col = '#e5482f', o = Math.abs(sin(p)) * 3; for (const k of [-1, 1]) legs(c, p, [[k * 18, 10, k * 34, 6, k * 43, 22], [k * 17, 13, k * 32, 14, k * 38, 30], [k * 14, 16, k * 26, 20, k * 30, 36], [k * 10, 18, k * 17, 24, k * 19, 39]], '#cf3a24', 4.4); for (const k of [-1, 1]) K.at(c, k * 22, 0, { flip: k < 0 }, () => { K.limb(c, [[0, 4], [12, -8]], 5.6, '#cf3a24'); claw(c, 15, -17, -0.9, 1, col, o); });
    K.shape(c, () => { c.moveTo(-28, 4); c.bezierCurveTo(-26, -18, 26, -18, 28, 4); c.bezierCurveTo(24, 24, -24, 24, -28, 4); }, col); K.oval(c, -8, -7, 13, 3.4, 'rgba(255,255,255,.35)', null, 1, -0.1); for (const k of [-1, 1]) { K.limb(c, [[k * 8, -10], [k * 9, -19]], 3.6, col); eye(c, k * 9, -22, 5.2); } smile(c, 0, 2, 7);
  },
  lobster(c, p) {
    const col = '#3d63b4', d = '#2c4a92', o = Math.abs(sin(p)) * 2.4; for (const k of [0, 1]) legs(c, p, [0, 1, 2, 3].map((i) => [4 + i * 5, 8, 1 + i * 7 + k * 3, 17, -2 + i * 9 + k * 4, 27 - k * 3]), k ? d : '#24407f', 3); for (const [y, r] of [[-10, -0.3], [-13, -0.52]]) K.bend(c, [32, -5], [44, y - 14], [30, y - 24 - r * 9], '#24407f', 2.2);
    K.at(c, -36, 3, { r: sin(p) * 0.08 }, () => { for (const r of [-0.55, 0.55, 0]) K.at(c, 0, 0, { r }, () => K.oval(c, -8, 0, 9, 5, col, INK, 2)); }); for (let i = 0; i < 5; i++) K.oval(c, -32 + i * 7.4, 2 - i * 0.9, 6.6, 8.6 + i * 0.7, i % 2 ? col : '#4a72c6', INK, 2);
    K.shape(c, () => { c.moveTo(0, -11); c.quadraticCurveTo(22, -15, 36, -2); c.quadraticCurveTo(24, 12, 0, 10); }, col); K.oval(c, 12, -7, 10, 2.2, 'rgba(255,255,255,.35)', null); eye(c, 27, -6, 4.4); K.limb(c, [[28, 4], [36, 10]], 5, d); claw(c, 40, 15, 0.12, 0.86, d, o); K.limb(c, [[24, 6], [30, 16]], 5, col); claw(c, 33, 23, 0.22, 0.98, '#4a72c6', o);
  },
  shrimp(c, p) {
    const col = '#ff9d9d', d = '#e87a80'; legs(c, p + 0.5, [0, 1, 2, 3, 4].map((i) => [8 + i * 5.4, 10, 10 + i * 6.4, 18, 7 + i * 7.6, 25]), '#c45f68', 2.8); legs(c, p, [0, 1, 2, 3, 4].map((i) => [6 + i * 5.4, 10, 5 + i * 6.4, 20, 1 + i * 7.6, 29]), d, 2.8); K.bend(c, [36, -4], [52, -24], [22, -34], d, 2.4); K.bend(c, [36, -2], [56, -14], [44, -34], d, 2.4);
    K.at(c, -31, 22, { r: 1.1 + sin(p) * 0.12 }, () => { for (const r of [-0.45, 0.45]) K.at(c, 0, 0, { r }, () => K.oval(c, 9, 0, 10, 4.6, d, INK, 2)); }); for (const [x, y, r, w, h] of [[-29, 13, -1.1, 7, 8], [-24, 3, -0.8, 7.4, 10], [-15, -4, -0.4, 7.6, 12], [-4, -6, -0.1, 8, 13]]) K.oval(c, x, y, w, h, col, INK, 2, r);
    K.shape(c, () => { c.moveTo(-3, -18); c.bezierCurveTo(16, -20, 32, -10, 42, -4); c.quadraticCurveTo(30, 13, 2, 9); c.quadraticCurveTo(-8, -4, -3, -18); }, col); K.oval(c, 10, -11, 11, 2.4, 'rgba(255,255,255,.5)', null, 1, 0.15); eye(c, 27, -6, 4.8);
  },
  starfish(c, p) {
    const w = sin(p) * 0.05, trace = (k) => () => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5 + w * (i % 2 ? 1 : -1), b = a + TAU / 10, x = Math.cos(a), y = Math.sin(a); if (!i) c.moveTo(Math.cos(a - TAU / 10) * 17 * k, Math.sin(a - TAU / 10) * 17 * k); c.lineTo((x * 40 + y * 6) * k, (y * 40 - x * 6) * k); c.quadraticCurveTo(x * 48 * k, y * 48 * k, (x * 40 - y * 6) * k, (y * 40 + x * 6) * k); c.lineTo(Math.cos(b) * 17 * k, Math.sin(b) * 17 * k); } };
    K.at(c, 0, 3, {}, () => { K.shape(c, trace(1), '#ff8c3a', INK, 2.8); K.shape(c, trace(0.7), '#ffa862', null); eye(c, -7, -4, 5); eye(c, 8, -4, 5); smile(c, 0.5, 2, 6); });
  },
  turtle(c, p) {
    const w = sin(p), skin = '#8fbf6a', shell = '#5c8a4c'; for (const [x, y, r, l, k] of [[-22, 8, 2.3, 17, -1], [14, 9, 1.95, 27, 1]]) K.at(c, x, y, { r: r + w * 0.24 * k }, () => K.shape(c, () => { c.moveTo(0, -7); c.quadraticCurveTo(l * 0.7, -10, l, 0); c.quadraticCurveTo(l * 0.5, 8, 0, 7); }, skin)); K.shape(c, () => { c.moveTo(-32, 0); c.lineTo(-44, 4); c.lineTo(-32, 7); }, skin);
    K.shape(c, () => { c.moveTo(20, -4); c.quadraticCurveTo(30, -18, 42, -14); c.quadraticCurveTo(52, -8, 46, 1); c.quadraticCurveTo(38, 7, 20, 8); }, skin); eye(c, 38, -7, 4.8); smile(c, 43, -3, 4); K.oval(c, -4, 9, 31, 7, '#e8dca0'); const dome = () => { c.moveTo(-36, 8); c.bezierCurveTo(-32, -28, 18, -30, 28, 8); c.quadraticCurveTo(-4, 14, -36, 8); };
    K.shape(c, dome, shell, null); K.inside(c, dome, () => { for (const [x, y, r] of [[-4, -8, 11], [-24, -2, 9], [15, -2, 9], [-14, 9, 8], [6, 9, 8]]) K.poly(c, Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * TAU / 6) * r, y + Math.sin(i * TAU / 6) * r * 0.9]), '#7fae62', '#3f6636', 2); }); K.shape(c, dome, null);
  },
  'plastic bottle': (c) => K.at(c, 0, 0, { r: -0.3 }, () => { K.box(c, -34, -13, 52, 26, 9, 'rgba(206,236,246,.86)'); K.box(c, -20, -13, 20, 26, 1, '#e0533a', INK, 2); K.shape(c, () => { c.moveTo(16, -11); c.quadraticCurveTo(26, -9, 28, -5); c.lineTo(28, 5); c.quadraticCurveTo(26, 9, 16, 11); }, 'rgba(206,236,246,.86)'); K.box(c, 28, -6, 9, 12, 2, '#2f7fc0', INK, 2); K.line(c, [[-28, -8], [-24, -8]], '#ffffff', 3); }),
  'old can': (c) => K.at(c, 0, 0, { r: 0.35 }, () => { K.box(c, -18, -24, 36, 50, 5, '#b9c2cb'); K.box(c, -18, -12, 36, 26, 1, '#d8573e', INK, 2); K.oval(c, 0, -24, 18, 6, '#e6ebf0'); K.oval(c, 0, 26, 17, 5, '#9aa5b0', INK, 2); K.line(c, [[-11, 4], [2, 9]], '#a8743e', 3); }),
  'plastic bag': (c, p) => { const w = sin(p) * 3; K.shape(c, () => { c.moveTo(-20, -14); c.quadraticCurveTo(-30, 10 + w, -22, 32); c.quadraticCurveTo(0, 24 - w, 22, 33); c.quadraticCurveTo(32, 8, 20, -14); }, 'rgba(240,246,250,.9)'); for (const k of [-1, 1]) K.bend(c, [k * 18, -12], [k * 12, -40 + w], [k * 5, -12], INK, 3); K.line(c, [[-9, 0], [-11, 18]], '#b9cad6', 2.4); K.line(c, [[8, 2], [11, 20]], '#b9cad6', 2.4); },
};
/** How wide each one is in the sea. */
const WIDE = { sardine: 48, anchovy: 44, mackerel: 60, salmon: 72, tuna: 86, swordfish: 104, sea_bass: 66, clownfish: 50, pufferfish: 58, seahorse: 62, squid: 72, octopus: 70, jelly: 62, crab: 70, lobster: 80, shrimp: 54, starfish: 58, turtle: 80 }, BEAT = 8;
const FRAMES = new Map();
/** Paints with paint(d) and lets it swim: the picture is cut into thin columns (or rows) and each one is moved a little, move(u) units; u goes from -1 to 1
 *  (left to right, or top to bottom). Only used for kept pictures. rx, ry: half the size of the box round (0, 0). */
export function swim(d, rx, ry, paint, move, rows = false) {
  const M = d.getTransform(), k = Math.hypot(M.a, M.b) || 1, w = Math.max(1, Math.round(rx * 2 * k)), h = Math.max(1, Math.round(ry * 2 * k)), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const e = cv.getContext('2d'); e.kitScale = k; e.setTransform(k, 0, 0, k, rx * k, ry * k); paint(e);
  const n = rows ? h : w, step = Math.max(1, Math.round(n / 60)); for (let i = 0; i < n; i += step) { const s = Math.min(step, n - i), m = move((i + s / 2) / n * 2 - 1); if (rows) d.drawImage(cv, 0, i, w, s, -rx + m, -ry + i / k, rx * 2, s / k); else d.drawImage(cv, i, 0, s, h, -rx + i / k, -ry + m, s / k, ry * 2); }
}
const LOW = new Set(['jelly', 'octopus', 'seahorse']), WALK = new Set(['crab', 'lobster', 'starfish', 'turtle']);
/** One frame of an animal of tools/boards/b_fish.py. p: 0-1, where it is in its movement. */
function alive(d, sp, p) {
  const name = 'fi_' + sp, pic = (e) => P.pic(e, name, 0, 0, 1); if (WALK.has(sp)) { const a = sp === 'turtle' ? 0.05 : 0.035; K.at(d, 0, sin(p, 0.25) * 1.4, { r: sin(p) * a, sy: 1 + sin(p * 2 % 1) * 0.02 }, () => pic(d)); return; }
  if (LOW.has(sp)) { const a = sp === 'jelly' ? 5 : sp === 'octopus' ? 3.4 : 2.4, k = sp === 'seahorse' ? 0 : sin(p) * 0.035; K.at(d, 0, 0, { sx: 1 - k, sy: 1 + k }, () => swim(d, 62, 62, pic, (u) => a * K.clamp((u + 0.1) / 0.9) * Math.sin((p - u * 0.7) * TAU), true)); return; }
  const a = sp === 'squid' ? 1.6 : sp === 'shrimp' ? 1.8 : sp === 'pufferfish' ? 2.4 : 4.6; swim(d, 62, 62, pic, (u) => a * K.clamp((0.75 - u) / 1.6) ** 1.6 * Math.sin((p + u * 0.42) * TAU));
}
/** One of the eight kept pictures of an animal, w units wide. */
export function creature(c, sp, x, y, w, t = 0, o = {}) {
  const f = Math.floor(((t % 1) + 1) % 1 * BEAT), q = Math.max(16, Math.round(w / 4) * 4), id = `${sp}|${q}|${f}|${P.has('fi_' + sp)}`; let l = FRAMES.get(id); if (!l) { if (FRAMES.size > 420) FRAMES.clear(); l = K.layer(q * 1.24, q * 1.24, (d) => K.at(d, q * 0.62, q * 0.62, { s: q / 100 }, () => (P.has('fi_' + sp) ? alive(d, sp, f / BEAT) : DRAW[sp](d, f / BEAT)))); FRAMES.set(id, l); }
  K.at(c, x, y, { ...o, s: (o.s || 1) * w / q }, () => l.draw(c, -q * 0.62, -q * 0.62));
}
export const wideOf = (a) => { const s = SEA[a.sp]; return WIDE[a.sp] * (s.len && a.len ? K.clamp(a.len / ((s.len[0] + s.len[1]) / 2), 0.5, 1.75) : 1); };
export const tagAt = (c, x, y, s = 1) => K.at(c, x, y, { s, r: 0.2 }, () => { K.line(c, [[0, -9], [0, 0]], INK, 1.8); K.box(c, -6, 0, 12, 15, 3, '#ffe92e', INK, 2); K.oval(c, 0, 4, 1.6, 1.6, INK, null); });
export const SPECIES = Object.keys(DRAW);
/** Where the round hook holds an animal (in its own box, looking right) and how it hangs. */
const HOLD = { swordfish: [40, 2, -1.1], pufferfish: [38, 4, -0.9], seahorse: [31, -27, -0.2], squid: [48, 6, -1.15], octopus: [44, 22, -0.95], jelly: [0, -36, 0], crab: [34, -26, -0.25], lobster: [52, 16, -0.95], shrimp: [40, -2, -0.9], starfish: [0, -40, 0], turtle: [47, -3, -0.95] };
function hung(f, w) { const [px, py, r] = HOLD[f.sp] || [45, 2, -1.05], m = f.dir < 0 ? -1 : 1, a = r * m, x = px * m * w / 100, y = py * w / 100; return { x: -4 - (x * Math.cos(a) - y * Math.sin(a)), y: 9 - (x * Math.sin(a) + y * Math.cos(a)), r: a }; }

// ---------------------------------------------------------------- what stands still: the harbour, the pier, the sea bed (painted once)
export const rock = (c, x, y, w, h, col, seed) => { const n = 7, q = (i) => 0.86 + 0.22 * K.chance(seed + i), pts = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI + i / n * Math.PI; return [x + Math.cos(a) * w * q(i), y + Math.sin(a) * h * q(i + 9)]; }); K.poly(c, pts, col, '#2b3f55', 2.6); K.poly(c, [[pts[2][0] + 3, pts[2][1] + 5], [pts[4][0], pts[4][1] + 5], [x + w * 0.1, y - h * 0.45], [x - w * 0.4, y - h * 0.4]], K.lighter(col, 0.16), null); };
export const coral = (c, x, y, s, col) => K.at(c, x, y, { s }, () => { for (const pts of [[[0, 0], [0, -24], [-3, -40]], [[0, -12], [-13, -20], [-15, -34]], [[0, -16], [13, -24], [13, -38]], [[-13, -20], [-22, -27]], [[13, -25], [22, -30]]]) K.limb(c, pts, 6, col, K.darker(col, 0.5), 1.8); });
export const fan = (c, x, y, s, col) => K.at(c, x, y, { s }, () => { for (let i = -3; i <= 3; i++) K.bend(c, [0, 0], [i * 6, -16], [i * 10, -36 + Math.abs(i) * 5], col, 3.6); K.arc(c, 0, 4, 30, -2.4, -0.74, col, 2.4); });
export const shellAt = (c, x, y, s, col, r = 0) => K.at(c, x, y, { s, r }, () => { K.shape(c, () => { c.moveTo(-3, 4); c.quadraticCurveTo(-15, -4, -8, -10); c.quadraticCurveTo(0, -16, 8, -10); c.quadraticCurveTo(15, -4, 3, 4); }, col, INK, 1.8); for (const k of [-4, 0, 4]) K.line(c, [[k * 0.3, 2], [k * 1.4, -9]], K.darker(col, 0.24), 1.6); });
/** Bait: what lies in the food box and hangs on the hook. */
const FOODS = { seaweed: ['fi_weed', 0.62], mussel: ['fi_mussel', 0.92], shrimp: ['fi_shrimp', 0.5], fish: ['fi_sardine', 0.52], worm: ['fi_worm', 0.4] };
export function food(c, name, x, y, s = 1) {
  K.at(c, x, y, { s }, () => {
    const [n, k] = FOODS[name] || FOODS.worm; if (P.pic(c, n, 0, 0, k)) return;
    if (name === 'seaweed') for (const [r, h, col] of [[-0.42, 34, '#3f9a4c'], [0.4, 33, '#358644'], [0, 42, '#62bd58']]) K.at(c, 0, 19, { r }, () => K.shape(c, () => { c.moveTo(-3, 0); c.bezierCurveTo(-13, -h * 0.3, 5, -h * 0.5, -5, -h * 0.8); c.lineTo(1, -h); c.bezierCurveTo(12, -h * 0.6, -3, -h * 0.4, 5, 0); }, col, INK, 2));
    else if (name === 'mussel') { for (const [d, col] of [[7, '#31406e'], [-3, '#46599a']]) K.shape(c, () => { c.moveTo(-22, 11 + d * 0.3); c.bezierCurveTo(-20, -20 + d, 14, -24 + d, 23, -4 + d); c.bezierCurveTo(24, 10 + d * 0.6, 0, 17, -22, 11 + d * 0.3); }, col, INK, 2.2); K.bend(c, [-14, 2], [-2, -13], [16, -7], '#8fa0dc', 2.4); }
    else if (name === 'shrimp') DRAW_AT(c, 'shrimp', 0.5); else if (name === 'fish') DRAW_AT(c, 'sardine', 0.52); else { K.oval(c, 0, 0, 9, 7, '#e98aa0', INK, 2); K.oval(c, -3, -2, 3, 1.6, '#ffd0da', null); }
  });
}
/** An animal that does not move, looking right, 100 wide round (0, 0). */
const lying = (c, sp) => { if (!P.pic(c, 'fi_' + sp, 0, 0, 1)) DRAW[sp](c, 0.25); };
const DRAW_AT = (c, sp, s) => K.at(c, 0, 0, { s }, () => DRAW[sp](c, 0));
function still(c) {
  if (P.scene(c, 'fish_sea')) return;
  K.sky(c, 560, TOP + 4, '#7cc8f0', '#c8eaf6', '#fff1d2'); K.sun(c, 508, 134, 17); K.cloud(c, 420, 136, 0.7); K.cloud(c, 40, 126, 0.6);
  for (const [x, w, h, col] of [[470, 120, 26, '#a7d0c4'], [360, 80, 17, '#bcdcd6']]) K.shape(c, () => { c.moveTo(x - w, TOP + 2); c.bezierCurveTo(x - w * 0.4, TOP - h * 1.5, x + w * 0.4, TOP - h * 1.4, x + w, TOP + 2); }, col, null);
  K.at(c, 330, TOP - 10, { s: 0.62 }, () => { K.poly(c, [[-7, 4], [-5, -36], [5, -36], [7, 4]], '#fffdf4', INK, 2); for (const y of [-30, -14]) K.poly(c, [[-5.4, y], [5.4, y], [6, y + 8], [-6, y + 8]], '#e4553a', null); K.box(c, -6, -45, 12, 9, 2, '#ffe88a', INK, 2); K.poly(c, [[-8, -45], [0, -54], [8, -45]], '#e4553a', INK, 2); });
  const g = c.createLinearGradient(0, TOP, 0, 560); g.addColorStop(0, '#a4e8e6'); g.addColorStop(0.1, '#6fd0de'); g.addColorStop(0.3, '#3fa9cc'); g.addColorStop(0.62, '#2b80b2'); g.addColorStop(1, '#225f92'); c.fillStyle = g; c.fillRect(0, TOP, 560, 360);
  for (const [x, w, d] of [[70, 26, 60], [180, 34, 90], [330, 22, 70], [430, 40, 100], [520, 20, 50]]) { const q = c.createLinearGradient(0, TOP, 0, 440); q.addColorStop(0, 'rgba(255,255,226,.3)'); q.addColorStop(1, 'rgba(255,255,226,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(x, TOP); c.lineTo(x + w, TOP); c.lineTo(x + w + d * 0.5, 440); c.lineTo(x - w * 0.6 + d * 0.3, 440); c.fill(); }
  // far away: a reef and a school of fish as shadows
  c.fillStyle = 'rgba(28,92,136,.55)'; c.beginPath(); c.moveTo(0, 470); for (let x = 0; x <= 560; x += 20) c.lineTo(x, 402 - 26 * Math.sin(x * 0.017 + 1) - 14 * K.chance(x)); c.lineTo(560, 470); c.fill();
  // the rocks half way down, at both sides, and one ledge behind the line
  rock(c, 30, 402, 92, 104, '#5f7590', 3); rock(c, 104, 402, 60, 58, '#71879e', 14); rock(c, 542, 402, 96, 112, '#5a708c', 23); rock(c, 456, 402, 58, 50, '#71879e', 31); rock(c, 206, 402, 34, 26, '#657b95', 44); rock(c, 392, 402, 32, 22, '#657b95', 52);
  coral(c, 40, 306, 0.8, '#f2779a'); fan(c, 92, 347, 0.7, '#c48ae6'); coral(c, 524, 296, 0.86, '#ffa04e'); fan(c, 470, 357, 0.66, '#f58ab0'); coral(c, 128, 354, 0.46, '#ffc14e'); fan(c, 556, 300, 0.6, '#c48ae6');
  // the sand
  K.shape(c, () => { c.moveTo(-4, 404); c.bezierCurveTo(120, 384, 200, 408, 300, 400); c.bezierCurveTo(400, 390, 470, 408, 564, 396); c.lineTo(564, 564); c.lineTo(-4, 564); }, '#e9cd8e', '#b8935a', 2.6); K.shape(c, () => { c.moveTo(-4, 452); c.bezierCurveTo(160, 436, 380, 462, 564, 446); c.lineTo(564, 564); c.lineTo(-4, 564); }, '#f4dfa8', null);
  for (let i = 0; i < 46; i++) K.oval(c, K.chance(i) * 560, 412 + K.chance(i + 60) * 60, 1.8, 1.2, i % 3 ? '#cda866' : '#fff4d0', null); for (let i = 0; i < 6; i++) K.bend(c, [40 + i * 92, 424 + (i % 3) * 14], [58 + i * 92, 418 + (i % 3) * 14], [78 + i * 92, 425 + (i % 3) * 14], '#d6b271', 2.4);
  shellAt(c, 246, 462, 0.8, '#ffb3a4', -0.2); shellAt(c, 380, 416, 0.6, '#f3d6ff', 0.3); shellAt(c, 28, 458, 0.7, '#ffe2b0', 0.2); shellAt(c, 532, 460, 0.8, '#ffb3a4', 0.1);
  // the pier: posts down to the sand, planks, the glass tank for what Barney keeps
  for (const x of [22, 236]) { K.box(c, x - 7, 188, 14, 214, 3, '#7d5434', '#3a2618', 2.4); K.line(c, [[x - 2, 200], [x - 2, 396]], '#a06f46', 2.6); for (const y of [246, 296, 352]) K.oval(c, x + 4, y, 4, 6, 'rgba(70,150,96,.8)', null); } c.fillStyle = 'rgba(16,60,96,.16)'; c.fillRect(0, TOP + 2, 262, 26);
  K.box(c, -8, 178, 276, 15, 3, '#c08650', INK, 2.6); for (let i = 0; i < 7; i++) K.line(c, [[24 + i * 36, 180], [24 + i * 36, 191]], '#8a5a34', 2); K.line(c, [[0, 181.5], [262, 181.5]], '#e4b57c', 2);
}
/** Kelp on the sand and on the stones; its top moves with the water. */
function weeds(c, t) { for (const [x, y, h, col, k] of [[40, 474, 84, '#3fae6a', 0], [70, 478, 58, '#7cc84e', 1], [530, 474, 88, '#3fae6a', 2], [503, 479, 60, '#7cc84e', 3], [216, 406, 34, '#3d9a8c', 4], [402, 404, 32, '#3d9a8c', 5]]) { c.save(); c.translate(x, y); c.transform(1, 0, -Math.sin(t * 1.1 + k) * 0.09, 1, 0, 0); P.pic(c, k % 2 ? 'fi_kelp~2' : 'fi_kelp', 0, 0, h / 104, { col }); c.restore(); } }
function school(c, t) { const x = ((t * 16) % 760) - 100; c.fillStyle = 'rgba(24,84,128,.34)'; c.beginPath(); for (let i = 0; i < 9; i++) { const a = x + (i % 3) * 22 - i * 4, y = 286 + Math.floor(i / 3) * 12 + Math.sin(t * 2 + i) * 2; c.moveTo(a + 8, y); c.ellipse(a, y, 8, 3.2, 0, 0, TAU); c.moveTo(a - 7, y); c.lineTo(a - 13, y - 3.6); c.lineTo(a - 13, y + 3.6); } c.fill(); }
function bubbles(c, t) { c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 12; i++) { const q = (t * (0.09 + (i % 4) * 0.02) + i * 0.37) % 1, x = [56, 356, 536, 150][i % 4] + (i * 7) % 20 + Math.sin(t * 2 + i) * 4, y = 450 - q * 236, r = 2 + (i % 3) * 1.2 + q; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.stroke(); }
function surface(c, t) { for (const [k, col, w] of [[0, 'rgba(255,255,255,.85)', 3], [5, 'rgba(255,255,255,.35)', 2.4]]) { c.beginPath(); for (let x = 0; x <= 560; x += 10) { const y = TOP + k + Math.sin(x * 0.05 + t * 1.5 + k) * 1.9; if (x) c.lineTo(x, y); else c.moveTo(x, y); } c.strokeStyle = col; c.lineWidth = w; c.stroke(); } }
function dolphin(c, k) { const a = k * Math.PI, x = 560 - k * 150, y = 206 - Math.sin(a) * 40; K.at(c, x, y, { s: 0.62, flip: true, r: 0.75 - k * 1.5 }, () => { if (P.pic(c, 'fi_dolphin', 0, 0, 1.12)) return; K.shape(c, () => { c.moveTo(-40, 6); c.quadraticCurveTo(-10, -26, 28, -14); c.quadraticCurveTo(34, -8, 46, -5); c.quadraticCurveTo(40, 0, 28, 3); c.quadraticCurveTo(0, 16, -40, 6); }, '#7fa6cf'); K.shape(c, () => { c.moveTo(-36, 5); c.lineTo(-58, -8); c.lineTo(-50, 6); c.lineTo(-56, 18); }, '#7fa6cf'); K.shape(c, () => { c.moveTo(-2, -17); c.quadraticCurveTo(-12, -32, -20, -28); c.lineTo(-14, -14); }, '#6a92bd'); K.oval(c, 6, 4, 22, 5, '#e8f1f8', null); eye(c, 24, -7, 4); }); }
/** Barney's glass tank on the pier: what stays is in it. */
function tank(c, list, t) {
  const g = c.createLinearGradient(0, 138, 0, 176); g.addColorStop(0, '#c4f1f8'); g.addColorStop(0.16, '#7fdcec'); g.addColorStop(1, '#3fb2d6'); K.box(c, 35, 134, 94, 42, 4, g, null); K.box(c, 36, 169, 92, 8, 3, '#f0d795', null); P.pic(c, 'fi_kelp', 47, 172, 0.24, { col: '#3fae6a' }); P.pic(c, 'fi_kelp~2', 118, 172, 0.2, { col: '#7cc84e' });
  const n = list.length; list.forEach((sp, i) => { const x = 82 + (i - (n - 1) / 2) * Math.min(24, 74 / Math.max(1, n - 1)) + Math.sin(t * 0.8 + i * 2) * 3; creature(c, sp, x, 158 + (i % 2 ? -4 : 5), 28, t * 0.7 + i * 0.2, { flip: i % 2 === 1 }); }); P.pic(c, 'fi_tank', 82, 153.4, 0.98);
}
/** Barney's hook: round and soft. */
function hook(c, x, y, bait) { P.pic(c, 'fi_hook', x, y + 3, 0.286); food(c, bait, x - 5, y + 8, bait ? 0.62 : 0.8); }

// ---------------------------------------------------------------- the board
/** The wet table with the catch; level 3: a ruler under it that begins at the nose. */
function table(c, g, t) {
  const f = g.fish[g.catch], q = g.q, ruler = g.level === 3 && f && f.len, k = K.pop(K.clamp(g.phaseT / 0.25)); if (!f) return;
  K.at(c, 280, 330, { s: Math.max(0.05, k) }, () => K.at(c, -280, -330, {}, () => { kept(c, 'table', `${f.sp}|${q.text}|${f.len}`, (d) => tableTop(d, g, f, q, ruler)); if (!ruler) creature(c, f.sp, 280, 300 + Math.sin(t * 3) * 2, Math.min(176, WIDE[f.sp] * 2.3), t * 0.8, { r: Math.sin(t * 5) * 0.03 }); }));
}
/** A part of the picture that only changes now and then: painted again when its key is another one. */
const KEPT = {}; let shownNo = 0;
function kept(c, name, key, paint, y = 0, h = 560) { const k = KEPT[name] || (KEPT[name] = { l: K.layer(560, h, (d) => K.at(d, 0, -y, {}, () => KEPT[name].paint(d))) }); k.paint = paint; if (k.key !== key) { k.key = key; k.l.redraw(); } k.l.draw(c, 0, y); }
function tableTop(c, g, f, q, ruler) {
    K.box(c, 52, 220, 456, 232, 18, 'rgba(12,44,76,.35)', null); K.plank(c, 50, 212, 460, 232, { r: 18, col: '#d8a36a' }); K.box(c, 66, 228, 428, ruler ? 112 : 148, 14, '#bfe6ec', '#5f8fa4', 2.6); K.oval(c, 150, 248, 46, 7, 'rgba(255,255,255,.65)', null); K.oval(c, 430, ruler ? 324 : 358, 40, 6, 'rgba(255,255,255,.5)', null);
    const name = nameOf(f.sp), y = ruler ? 410 : 396; if (ruler) {
      const top = Math.ceil(Math.max(25, q.len * 1.6, q.n + 5) / 5) * 5, U = 392 / top, w = q.len * U, step = top > 110 ? 20 : top > 60 ? 10 : 5, fine = top > 110 ? 5 : top > 60 ? 2 : 1; K.shadow(c, 84 + w / 2, 328, w * 0.4, 7); K.at(c, 0, 0, {}, () => { const l = (P.has('fi_' + f.sp) && LONG3[f.sp]) || LONG[f.sp] || [47, -51], s = w / (l[0] - l[1]); K.at(c, 84 + l[0] * s, 284, { flip: true, s: 1 }, () => K.at(c, 0, 0, { s, sy: Math.min(1, 46 / ((TALL[f.sp] || 30) * s)) }, () => lying(c, f.sp))); if (q.tag) tagAt(c, 84 + w * 0.62, 262, 1.5); });
      K.line(c, [[84, 240], [84, 344]], '#d8573e', 2.4); K.line(c, [[84 + w, 240], [84 + w, 344]], '#d8573e', 2.4); K.box(c, 74, 342, 412, 38, 5, '#ffe27a', INK, 2.4); for (let i = 0; i <= top; i++) if (i % fine === 0 || i % step === 0) { const x = 84 + i * U, big = i % step === 0; K.line(c, [[x, 343], [x, big ? 357 : i % 5 === 0 ? 353 : 349]], INK, big ? 2.2 : 1.3); } for (let i = 0; i <= top; i += step) K.label(c, String(i), 84 + i * U, 368, 15, K.TEXT);
      K.box(c, 116, 386, 328, 52, 10, '#fffbea', INK, 2.2); K.label(c, `${name}: ${q.len} centimetres`, 280, y - 7, 22, K.TEXT, { max: 312 }); K.label(c, SEA[f.sp].vi, 280, y + 16, 16, '#6a4018', { weight: 700 });
    } else { const w = Math.min(176, WIDE[f.sp] * 2.3); K.shadow(c, 280, 350, w * 0.4, 9); K.box(c, 176, 380, 208, 56, 10, '#fffbea', INK, 2.2); K.label(c, name, 280, y, 25, K.TEXT, { max: 190 }); K.label(c, SEA[f.sp].vi, 280, y + 25, 17, '#6a4018', { weight: 700 }); }
}
/** Nose and tail of an animal in its own box: the ruler measures from one to the other. */
const LONG3 = { sardine: [46, -53.5], anchovy: [48, -53], mackerel: [49.5, -53], salmon: [48, -53.5], tuna: [49.5, -53.5], swordfish: [69, -53], sea_bass: [47.5, -54], clownfish: [43.5, -54], pufferfish: [42, -54], squid: [55.5, -49.5], lobster: [58, -55], shrimp: [41, -45] };
const LONG = { sardine: [45, -52], anchovy: [47, -52], mackerel: [48, -52], salmon: [47, -52], sea_bass: [46, -51], clownfish: [42, -51], pufferfish: [40, -53], squid: [53, -47], lobster: [60, -53], shrimp: [42, -38] };
const TALL = { pufferfish: 41, shrimp: 36, clownfish: 32 };
function tension(c, g, t) {
  const w = g.w, x0 = 34, n = 356, y = 517, m = x0 + w.T * n, hot = w.T > w.hi, slack = w.T < w.lo, good = !hot && !slack; K.card(c, 14, 472, 532, 82, { r: 14 });
  K.label(c, hot ? 'Too tight: let go!' : slack ? 'Too loose: hold!' : w.k > 0.75 ? 'Nearly there!' : 'Just right!', x0, 489, 18, hot ? C.bad : slack ? '#2f6fb0' : C.good, { align: 'left' }); K.label(c, hot ? 'căng quá, thả tay' : slack ? 'chùng quá, giữ phím' : 'giữ trong vùng xanh', x0 + n, 489, 15, K.SOFT, { align: 'right', weight: 700 });
  K.box(c, x0 - 4, y - 12, n + 8, 24, 12, '#5b4a3e', INK, 2.4); K.box(c, x0, y - 8, n * w.lo, 16, 7, '#9cc4e4', null); K.box(c, x0 + n * w.lo, y - 10, n * (w.hi - w.lo), 20, 7, good ? '#4cc864' : '#35a04e', null); K.box(c, x0 + n * w.hi, y - 8, n * (1 - w.hi), 16, 7, '#ee7a5c', null); K.line(c, [[m, y - 17], [m, y + 17]], '#ffffff', 9); K.line(c, [[m, y - 17], [m, y + 17]], INK, 4.6); K.label(c, 'Space: hold and let go', x0, 543, 15, K.SOFT, { align: 'left', weight: 700 });
  // the reel: how much line is in
  K.at(c, 452, 513, {}, () => { K.oval(c, 0, 0, 28, 28, '#e6dcc4'); c.beginPath(); c.arc(0, 0, 22, -Math.PI / 2, -Math.PI / 2 + TAU * K.clamp(w.k)); c.strokeStyle = C.good; c.lineWidth = 9; c.stroke(); K.at(c, 0, 0, { r: w.k * 30 }, () => K.limb(c, [[0, 0], [13, 0]], 5, '#c08650')); K.oval(c, 0, 0, 5, 5, '#fffbea'); }); K.label(c, `${Math.round(K.clamp(w.k) * 100)}%`, 490, 514, 18, K.TEXT, { align: 'left' });
}
const FOLD = 'The order is folded. What did it say?';
export function painter(g) {
  P.want('b_fish');
  const back = K.layer(560, 560, still), fx = new K.Fx(), KID = { ...K.LOOKS.nam, hat: 'straw', top: '#f08a3c' }; let last = 0, was = null, phase = '', tanks = 0;
  const orderCard = (c, t) => {
    const q = g.q; if (!q) return; if (g.folded) { kept(c, 'order', 'folded', (c) => { K.card(c, 14, 6, 532, 104, { tone: 'sun' }); K.label(c, FOLD, 102, 44, 19, K.TEXT, { align: 'left', max: 366 }); K.label(c, 'Bấm R để mở xem lại (đơn này không tính sao kỹ năng).', 102, 74, 15, K.SOFT, { align: 'left', weight: 700, max: 430 }); hearAt(c); }, 0, 118); K.stampPortrait(c, HOST_FACES.Barney, 60, 58, 34, { mood: 'think', t }); return; }
    const s = g.shown, marks = s && !s.ok && s.mark ? [s.mark] : g.helper || (g.step.trial && !s) ? q.parts.flatMap((p) => p.marks) : []; kept(c, 'order', `${q.text}|${marks.join('|')}|${!!s}`, (c) => { sayCard(c, 14, 6, 532, 104, q.text, { look: HOST_FACES.Barney, right: 60, max: 21, min: 15, marks, style: s && !s.ok ? 'glow' : 'line' }); hearAt(c); }, 0, 118); K.stampPortrait(c, HOST_FACES.Barney, 60, 58, 34, { mood: s ? (s.ok ? 'glad' : 'calm') : g.quiet > 3 ? 'talk' : 'happy', t });
  };
  const above = (c, t) => {
    tank(c, g.tank, t); const wind = g.phase === 'wind', pull = wind ? g.w.T : 0; K.stampPerson(c, HOST_FACES.Barney, 162, 179, 60, { mood: g.shown ? (g.shown.ok ? 'glad' : 'oh') : 'happy', arm: g.shown && g.shown.ok ? 'wave' : 'hips', hop: g.shown && g.shown.ok ? Math.abs(Math.sin(t * 7)) * 0.14 : 0 }); const lean = wind ? -0.08 - pull * 0.12 : 0;
    K.stampPerson(c, KID, 214, 179, 54, { mood: g.shown ? (g.shown.ok ? 'glad' : 'sorry') : wind ? 'oh' : 'calm', arm: 'hold', lean }); const hand = [231, 152], tip = [X0 - 4 - pull * 6, 128 + pull * 15]; for (const [w, col] of [[6.6, INK], [3.4, '#d89a4e']]) { c.beginPath(); c.moveTo(hand[0] - 10, hand[1] + 7); c.quadraticCurveTo(262, 116 + pull * 6, tip[0], tip[1]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } K.oval(c, hand[0], hand[1] - 1, 4.6, 4.6, '#fbd7b4', INK, 1.8);
    if (g.phase === 'start' || g.over) return; const jerk = g.jerk > 0 ? Math.sin(g.jerk * 40) * 5 : 0, y = g.hy + jerk, x = X0 + (wind ? Math.sin(t * 9) * 3 * pull : Math.sin(t * 1.3) * 1.6); if (g.phase !== 'land' && g.phase !== 'deck' && !g.shown) { const slack = wind ? K.clamp(1 - pull * 2) * 22 : 5; K.bend(c, tip, [(tip[0] + x) / 2 + slack, (tip[1] + y) / 2], [x, y - 26], pull > 0.86 ? '#ff8a6a' : '#fdfdf6', 2); }
  };
  const animals = (c, t) => {
    const s = g.shown, glow = s && !s.ok && g.q ? g.q.a : -1; for (const f of g.fish) { if (f.st === 'gone' || f.st === 'air') continue; const w = wideOf(f), quick = f.st === 'hook' ? 3 : f.st === 'come' ? 1.6 : 0.8, h = f.st === 'hook' ? hung(f, w) : null, x = f.x + (h ? h.x + Math.sin(t * 9) * 3 * (g.w ? g.w.T : 0) : 0); if (f.i === glow) { const r = w * 0.62 + Math.sin(t * 5) * 4; K.oval(c, x, f.y, r, r, 'rgba(255,240,150,.45)', '#ffe36e', 3); }
      const no = g.guest && g.guest.i === f.i && g.guest.here && !g.guest.takes, yes = g.guest && g.guest.i === f.i && g.guest.here && g.guest.takes, dx = no ? Math.sin(g.guest.t * 14) * 5 : yes ? Math.sin(g.guest.t * 6) * 3 : 0; creature(c, f.sp, x + dx, f.y + (h ? h.y : 0), w, t * quick + f.i * 0.37, { flip: f.dir < 0, r: h ? h.r + Math.sin(t * 7) * 0.08 : 0 }); if (f.tag) tagAt(c, x - f.dir * w * (h ? 0 : 0.12), f.y + (h ? h.y : -w * 0.14), 0.8); }
    if (g.guest && g.guest.i < 0 && g.litter) creature(c, g.litter.name, g.guest.x, DEPTH[g.zone] + 4 + Math.sin(t * 2) * 4, 54, t * 0.4, { r: Math.sin(t) * 0.15 });
  };
  const visitor = (c, t) => {
    const v = g.guest; if (!v || !v.here || g.phase !== 'sea' || g.shown) return; const f = v.i < 0 ? null : g.fish[v.i], s = f ? nameOf(f.sp) : g.litter ? g.litter.name : '', y = DEPTH[g.zone] - (f ? Math.max(30, wideOf(f) * 0.46) : 32) - 14, x = f ? K.clamp(f.x, 80, 480) : X0 + 8, w = s.length * 10.4 + 26, up = y < 214 ? DEPTH[g.zone] + 50 : y; K.box(c, x - w / 2, up - 14, w, 28, 10, v.takes ? '#fffbea' : '#e8dfd2', INK, 2.2); K.label(c, s, x, up + 1, 18, v.takes ? K.TEXT : '#7a6a5a'); if (!v.takes) K.cross(c, x + w / 2 + 2, up - 10, 9);
  };
  const controls = (c, t) => { if (g.phase === 'wind') { tension(c, g, t); return; } if (g.shown || !['bait', 'sea', 'deck'].includes(g.phase)) return; const v = g.guest; kept(c, 'controls', [g.level, g.phase, g.zone, v && v.here && v.takes, g.bait, g.tried.length, g.baitSel].join('|'), (d) => buttons(d), 430, 130); };
  const buttons = (c) => {
    if (g.phase === 'bait') { K.box(c, 6, 474, 548, 92, 14, 'rgba(70,40,16,.92)', INK, 2.6); BAITS.forEach((b, i) => { const off = g.tried.includes(b), q = BOX.baits[i]; K.button(c, q, '', { state: off ? 'off' : 'normal', tone: 'cream' }); K.keycap(c, String(i + 1), q.x + 18, q.y + 17, 11, off); K.at(c, 0, 0, { a: off ? 0.4 : 1 }, () => food(c, b, q.x + 72, q.y + 23, 0.8)); K.label(c, b, q.x + q.w / 2, q.y + 54, 18, off ? '#8d8064' : K.TEXT); if (i === g.baitSel && !off) K.box(c, q.x - 1.5, q.y - 1.5, q.w + 3, q.h + 2, 14, null, C.orange, 3.4); }); return; }
    if (g.phase === 'deck') { K.button(c, BOX.keep, 'Keep it', { key: '1', tone: 'sun', px: 23, icon: (d, x, y) => { K.box(d, x - 17, y - 14, 34, 28, 4, '#bfe8f2', INK, 2.2); K.box(d, x - 14, y - 5, 28, 16, 2, '#56b8d6', null); }, iconW: 40 }); K.button(c, BOX.free, 'Set it free', { key: '2', tone: 'blue', px: 23, icon: (d, x, y) => { for (const k of [0, 8, 16]) K.bend(d, [x - 17, y - 6 + k], [x - 8, y - 14 + k], [x, y - 6 + k], '#2f6fb0', 3.4); K.arrow(d, x + 12, y, 9, 'right', '#8fd2f2'); }, iconW: 42 }); return; }
    if (g.phase !== 'sea') return; const ready = g.guest && g.guest.here && g.guest.takes; for (const [b, d, off] of [[BOX.up, 'up', g.zone < 1], [BOX.down, 'down', g.zone > 1]]) { K.button(c, b, '', { state: off ? 'off' : 'normal', tone: 'cream' }); K.arrow(c, b.x + b.w / 2, b.y + 25, 15, d, off ? '#cfc4aa' : C.orange, off ? '#a89c80' : INK); }
    K.button(c, pullBox(g.level), 'Pull!', { key: 'Space', px: 25, tone: 'green', state: ready ? 'normal' : 'off' }); if (g.level === 2) { const one = g.tried.length > 1; K.button(c, BOX.bait, '', { state: one ? 'off' : 'normal', tone: 'cream' }); food(c, g.bait, BOX.bait.x + 32, BOX.bait.y + 26, 0.62); K.label(c, 'B: đổi', BOX.bait.x + 84, BOX.bait.y + 27, 15, one ? '#8d8064' : K.TEXT, { weight: 700 }); }
  };
  const down = (c, x, y) => K.at(c, x, y, { sy: -1 }, () => K.hand(c, 0, 0, 0.9));
  const guide = (c, t) => {      // the first try: a hand shows what to press, never over a word
    if (!g.step || !g.step.trial || g.shown) return; const b = Math.sin(t * 5) * 4, q = g.q; if (g.phase === 'bait') down(c, BOX.baits[BAITS.indexOf(q.bait)].x + 24, 478 + b); else if (g.phase === 'sea' && g.zone !== q.z) K.hand(c, X0 + 6, DEPTH[q.z] + b, 0.95); else if (g.phase === 'sea' && g.guest && g.guest.here && g.guest.i === q.a) down(c, BOX.pull.x + 190, BOX.pull.y - 2 + b); else if (g.phase === 'deck' && g.phaseT > 1) down(c, q.keep ? 78 : 484, 484 + b);
  };
  const answer = (c, t) => {
    const s = g.shown; if (!s) return; if (s !== shownWas) { shownWas = s; shownNo++; } kept(c, 'answer', shownNo, (d) => answerCard(d, s), 450, 110); if (s.ok) K.tick(c, 44, 476, 14, true, K.clamp((g.t - (s.at || (s.at = g.t))) * 3)); else if (s.i >= 0 && g.phase === 'land') caughtIt(c, g.fish[s.i].sp, t);
  };
  let shownWas = null;
  const caughtIt = (c, sp, t) => { K.card(c, 212, 214, 176, 166, { tone: 'sky' }); creature(c, sp, 300, 280, 104, t, { r: Math.sin(t * 6) * 0.05 }); K.label(c, nameOf(sp), 300, 344, 21, K.TEXT); K.label(c, SEA[sp].vi, 300, 366, 15, K.SOFT, { weight: 700 }); };
  const answerCard = (c, s) => {
    if (s.ok) { const y = 452, h = 102; K.card(c, 14, y, 532, h, { tone: 'good' }); K.label(c, s.line, 68, y + 24, 19, '#14502a', { align: 'left', max: g.gain ? 350 : 460 }); if (g.gain) K.label(c, `+${g.gain}`, 446, y + 24, 21, '#8a4a00'); if (s.star) K.star(c, 500, y + 24, 13); if (s.fact) { K.item(c, 'book', 42, y + 66, 34); K.para(c, s.fact, 68, y + 40, 466, 54, { max: 19, min: 15, align: 'left' }); } return; }
    K.card(c, 14, 466, 532, 86, { tone: 'bad' }); K.cross(c, 46, 508, 15, true, 1); richText(c, s.line, 76, 474, 458, 66, { max: 21, min: 16, marks: s.mark ? [s.mark] : [] });
  };
  const ask = (c) => { if (g.phase !== 'bait' || g.shown) return; K.box(c, 344, 172, 210, 26, 10, '#fffbea', INK, 2.2); K.label(c, g.tried.length ? 'Try another food!' : 'Which food does it want?', 449, 186, 17, K.TEXT, { max: 200 }); };
  const words = (c) => { const n = g.note; if (!n || g.shown || g.phase === 'bait') return; K.card(c, 96, 424, 368, 58, { tone: 'sky' }); K.label(c, n.en, 280, 443, 18, K.TEXT, { max: 344 }); K.label(c, n.vi, 280, 464, 15, K.SOFT, { max: 344, weight: 700 }); };
  const effects = () => {
    const s = g.shown; if (s !== was) { was = s; if (s && s.ok) { fx.sparkle(280, 300, 12, 90); if (!s.keep) fx.splash(420, 206, 14, '#d8f4fc', 1.1); if (g.streak && g.streak % 3 === 0) fx.confetti(280, 250, 26, 0.9); } else if (s && s.kind === 'animal') { const sp = g.q.animals[s.i] && g.q.animals[s.i].sp; if (/squid|octopus/.test(sp)) fx.puff(X0, 214, 16, '#33283f', 60); else fx.splash(X0, 204, 18, '#d8f4fc', 1.2); } }
    if (g.phase !== phase) { if (g.phase === 'land') fx.splash(X0, TOP, 14, '#d8f4fc', 1); if (g.phase === 'wind') fx.splash(X0, g.hy, 6, '#bff0ff', 0.4); phase = g.phase; } tanks = g.tank.length;
  };
  const landing = (c, t) => { if (g.phase !== 'land' || g.shown) return; const k = K.clamp(g.phaseT / 0.95), x = X0 - k * 20, y = 214 - Math.sin(k * Math.PI * 0.8) * 62 + k * 90, sp = g.catch < 0 ? g.catchName : g.fish[g.catch].sp, w = (g.catch < 0 ? 54 : wideOf(g.fish[g.catch])) * (1 + k); creature(c, sp, x, y, w, t * 3, { r: -0.6 + k * 0.6 }); };
  return (c, t) => {
    const dt = K.clamp(t - last, 0, 0.1); last = t; fx.update(dt); effects(); back.draw(c); school(c, t); weeds(c, t); bubbles(c, t); if (g.jump > 0) dolphin(c, 1 - g.jump / 1.8); animals(c, t); above(c, t); if (g.phase !== 'land' && g.phase !== 'deck' && !g.shown && g.phase !== 'start' && !g.over) hook(c, X0 + (g.phase === 'wind' ? Math.sin(t * 9) * 3 * g.w.T : Math.sin(t * 1.3) * 1.6), g.hy + (g.jerk > 0 ? Math.sin(g.jerk * 40) * 5 : 0), g.phase === 'wind' ? '' : g.level === 2 ? g.bait : 'any'); surface(c, t); landing(c, t);
    const deck = g.catch >= 0 && (g.phase === 'deck'); if (deck) table(c, g, t); fx.draw(c); if (g.over) { ending(c, g, t); return; } K.steps(c, 384, 128, Array.from({ length: ROUNDS }, (_, i) => g.marks[i] || (i === g.marks.length && g.step && !g.step.trial ? 'now' : '')), 25, 7);
    if (g.q && g.left < 45 && !g.shown && g.phase !== 'wind') K.timeBar(c, 14, 122, 150, g.left / 45, { t }); visitor(c, t); controls(c, t); ask(c); words(c); answer(c, t); orderCard(c, t); if (g.step && (g.step.trial || g.step.extra) && !g.shown) K.ribbon(c, g.step.trial ? 'Just a try' : 'One more chance', 446, 152, { px: 15, col: C.blue }); guide(c, t);
  };
}
function ending(c, g, t) {
  K.veil(c, 560, 560, 0.32); const row = g.levelRow, goal = g.right >= 5; levelEnd(c, row, { title: goal ? 'Good work!' : 'Nearly there!', line: `You got ${g.right} of ${ROUNDS} orders right.`, mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t }); if (g.endT < 0.9) return; const n = g.newFacts(), all = g.bookN + n;
  K.card(c, 80, 362, 400, 108, { tone: 'sky' }); K.item(c, 'book', 116, 408, 50); K.label(c, "Barney's notebook", 152, 384, 18, K.TEXT, { align: 'left' }); K.label(c, `${all} of ${g.bookAll} facts about sea animals`, 152, 408, 17, K.TEXT, { align: 'left', max: 316 }); K.label(c, n ? `Hôm nay con thêm được ${n} điều mới.` : 'Mỗi đơn đúng: thêm một điều mới.', 152, 430, 15, K.SOFT, { align: 'left', weight: 700, max: 316 }); K.box(c, 152, 444, 308, 12, 6, '#5e4326', INK, 2); K.box(c, 154, 446, Math.max(8, 304 * all / g.bookAll), 8, 4, '#6cb84e', null);
  g.tank.slice(0, 7).forEach((sp, i, l) => creature(c, sp, 280 + (i - (l.length - 1) / 2) * 62, 506 + Math.sin(t * 2 + i) * 4, 48, t + i * 0.2)); if (g.endT > 1.8) K.label(c, 'Bấm Space để đi tiếp', 280, 546, 15, '#ffffff', { halo: '#24465e' });
}

// ---------------------------------------------------------------- the map and the cards of the new ideas
const ground = K.layer(560, 560, (c) => { if (P.scene(c, 'fish_map')) return; K.sky(c, 560, 152, '#7cc8f0', '#c8eaf6', '#fff1d2'); K.sun(c, 478, 112, 16); K.shape(c, () => { c.moveTo(330, 152); c.bezierCurveTo(400, 112, 500, 108, 570, 152); }, '#a7d0c4', null); const g = c.createLinearGradient(0, 150, 0, 560); g.addColorStop(0, '#8be0e4'); g.addColorStop(0.4, '#3fa9cc'); g.addColorStop(1, '#23699c'); c.fillStyle = g; c.fillRect(0, 150, 560, 410); K.shape(c, () => { c.moveTo(-4, 300); c.bezierCurveTo(140, 276, 420, 306, 564, 280); c.lineTo(564, 564); c.lineTo(-4, 564); }, '#efd59a', '#b8935a', 2.6); K.box(c, -8, 140, 168, 13, 3, '#c08650', INK, 2.6); for (const x of [30, 128]) K.box(c, x - 6, 153, 12, 128, 3, '#7d5434', '#3a2618', 2.2); rock(c, 540, 292, 60, 66, '#5f7590', 3); rock(c, 18, 300, 50, 46, '#71879e', 14); coral(c, 470, 292, 0.6, '#f2779a'); coral(c, 26, 260, 0.6, '#ffa04e'); shellAt(c, 100, 326, 0.8, '#ffb3a4', -0.2); shellAt(c, 516, 326, 0.8, '#f3d6ff', 0.3); });
export function mapScene(c, t) { P.want('b_fish'); ground.draw(c); K.stampPerson(c, HOST_FACES.Barney, 60, 141, 38, { arm: 'wave' }); c.beginPath(); for (let x = 0; x <= 560; x += 14) { const y = 154 + Math.sin(x * 0.05 + t * 1.4) * 1.8; if (x) c.lineTo(x, y); else c.moveTo(x, y); } c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.6; c.stroke(); for (const [sp, x, y, w, k, d] of [['clownfish', 210, 176, 34, 1, 30], ['mackerel', 400, 178, 42, -1, 30], ['turtle', 304, 180, 46, 1, 14], ['starfish', 226, 322, 34, 1, 0], ['crab', 408, 324, 38, 1, 10]]) { const q = Math.sin(t * 0.4 * k + x); creature(c, sp, x + q * d, y + Math.sin(t + x) * (d ? 3 : 0), w, t * 0.8 + x, { flip: Math.cos(t * 0.4 * k + x) * k < 0 }); } }
const cut = K.layer(420, 168, (c) => { if (P.scene(c, 'fish_sea', 0, -178, 420, 420)) return; const g = c.createLinearGradient(0, 0, 0, 168); g.addColorStop(0, '#a4e8e6'); g.addColorStop(0.4, '#3fa9cc'); g.addColorStop(1, '#2b80b2'); c.fillStyle = g; c.fillRect(0, 0, 420, 168); rock(c, 20, 116, 74, 52, '#5f7590', 3); rock(c, 404, 116, 74, 56, '#5a708c', 23); coral(c, 36, 66, 0.6, '#f2779a'); K.shape(c, () => { c.moveTo(-4, 124); c.bezierCurveTo(120, 114, 300, 130, 424, 118); c.lineTo(424, 172); c.lineTo(-4, 172); }, '#efd59a', '#b8935a', 2.4); shellAt(c, 330, 152, 0.7, '#ffb3a4', 0.2); });
/** The picture of a new idea, 420 x 168. */
export function ideaPic(c, level, t) {
  P.want('b_fish');
  if (level === 4) { ideaHunt(c, t); return; }
  if (level === 1) { cut.draw(c); const z = Math.floor(t / 1.1) % 3, y = [30, 82, 138][z]; [['sardine', 120, 30, 46], ['tuna', 306, 28, 76], ['clownfish', 122, 82, 46], ['sea_bass', 304, 82, 60], ['crab', 118, 138, 58], ['starfish', 300, 140, 46]].forEach(([s, x, q, w], i) => creature(c, s, x + Math.sin(t + i) * 6, q, w, t + i * 0.3, { flip: i % 2 === 1 })); K.line(c, [[210, 0], [210, y - 22]], '#fdfdf6', 2.4); hook(c, 210, y, 'any'); K.arrow(c, 246, y, 9, 'left'); return; }
  if (level === 2) { cut.draw(c); creature(c, 'turtle', 96, 66 + Math.sin(t * 2) * 4, 104, t * 0.7); K.bubble(c, 158, 14, 92, 60, 168, 92); K.at(c, 0, 0, {}, () => { food(c, 'seaweed', 196, 46, 0.86); K.label(c, '?', 230, 47, 28); }); BAITS.forEach((b, i) => { const on = i === 0; K.box(c, 262 + (i % 2) * 76, 14 + Math.floor(i / 2) * 74, 68, 66, 10, on ? '#c4efb4' : '#fff3cf', INK, 2.2); food(c, b, 296 + (i % 2) * 76, 47 + Math.floor(i / 2) * 74, 0.86); if (on) K.tick(c, 326, 18, 9); }); return; }
  c.fillStyle = '#d8a36a'; c.fillRect(0, 0, 420, 168); K.box(c, 14, 10, 392, 92, 12, '#bfe6ec', '#5f8fa4', 2.4); K.at(c, 24 + 46 * 2.367, 56, { flip: true, s: 2.367, sy: 0.72 }, () => lying(c, 'sea_bass')); K.box(c, 14, 108, 392, 32, 4, '#ffe27a', INK, 2.2); for (let i = 0; i <= 45; i++) { const x = 24 + i * 8.2; K.line(c, [[x, 109], [x, i % 5 ? 115 : 122]], INK, i % 5 ? 1.2 : 2.2); if (i % 10 === 0) K.label(c, String(i), x, 131, 15); } K.line(c, [[24, 14], [24, 109]], '#d8573e', 2.4); K.line(c, [[253.6, 14], [253.6, 109]], '#d8573e', 2.4); K.label(c, '28 centimetres', 330, 56, 18, K.TEXT, { max: 130 }); K.label(c, 'Keep it, or not?', 210, 154, 17, '#fff8e0', { halo: '#6a4018' });
}
