// (22/12, turn 139) Torchlight Tag, the night game of the Forest of Memories. Rules and English: core/torch.js; this file is the board.
// The board is dark but for the beam of the torch. A friend who is lit starts to fill a ring, giggles and dashes to another hiding place;
// only a beam that FOLLOWS the friend fills the ring, so standing still to look at somebody never answers. The first full ring answers.
import { readTime } from './speech.js';
import { layer as kept } from './art/kit.js';
import * as M3 from './art/pics.js';
import { sfx } from '../audio.js';
import { PRIZES } from '../core/landgames.js';
import { rr, text, wrap, inBox, prizeNote, hold, skip, wane, rest, say, again, HEAR_HIT, drawHear } from './landgames.js';
import { CLUES, HALF, SPOTS, SIDE, JOIN, traps, torchHalf, wrongLine, homesFor, level, quiet, stay, BATTERY, LEAST, FLY, LATE, OUT, IN, STILL, CHASE } from '../core/torch.js';

const W = 560, H = 500, R = 76, R_LOW = 46, FIRE = { x: 280, y: 474 }, STEP = 1 / 60, FIRST = 0.4, SECOND = 0.72, TAU = Math.PI * 2;
const TOP = 96, LIT = 54, TALL = 42, INTRO = 5.8, MOVE = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
const INK = '#2b1c14', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k);

// ================================================================ drawing: small helpers
const blob = (c, x, y, rx, ry, col, line = 2) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = col; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };
const poly = (c, pts, col, line = 2) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = col; c.fill(); if (line) { c.lineWidth = line; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); } };
const box = (c, x, y, w, h, r, col, line = 2) => { rr(c, x, y, w, h, r); c.fillStyle = col; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };
const line = (c, pts, w, col) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); };
const limb = (c, pts, w, col) => { line(c, pts, w + 3, INK); line(c, pts, w, col); };
const at = (c, x, y, a, s, fn) => { c.save(); c.translate(x, y); if (a) c.rotate(a); if (s !== 1) c.scale(s, s); fn(); c.restore(); };
const curl = (c, x, y, r, w, col, from, to) => { c.beginPath(); c.arc(x, y, r, from, to); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); };
const note = (c, x, y, col = '#fff2b0') => { line(c, [[x + 4, y], [x + 4, y - 13], [x + 10, y - 10]], 2.6, col); c.beginPath(); c.ellipse(x, y, 4.6, 3.6, -0.3, 0, TAU); c.fillStyle = col; c.fill(); };
const notes = (c, t, x, y, n = 2) => { for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1; c.globalAlpha = Math.sin(k * Math.PI); note(c, x + i * 13 + Math.sin(t * 3 + i) * 3, y - k * 22); } c.globalAlpha = 1; };
/** Letters inside a mirrored figure: turned back so that they can be read. */
const letters = (c, s, x, y, font, col, face) => { c.save(); c.translate(x, y); c.scale(face, 1); text(c, s, 0, 0, font, col); c.restore(); };
const zzz = (c, t, x, y, face) => { for (let i = 0; i < 3; i++) { const k = (t * 0.4 + i / 3) % 1; c.globalAlpha = Math.sin(k * Math.PI); letters(c, 'Z', x + k * 14, y - k * 24, `900 ${13 + k * 7}px sans-serif`, '#cfe4ff', face); } c.globalAlpha = 1; };

// ---------------------------------------------------------------- things in the hand, drawn round (0, 0)
const P = {
  book(c, t = 0, col = '#3f78c8') {      // open, seen from the front: the cover edge and two white pages
    poly(c, [[-20, -9], [0, -4], [20, -9], [20, 12], [0, 16], [-20, 12]], col); poly(c, [[-17, -11], [0, -6], [0, 12], [-17, 8]], '#fffdf2', 1.4); poly(c, [[17, -11], [0, -6], [0, 12], [17, 8]], '#fffdf2', 1.4);
    for (let i = 0; i < 3; i++) { line(c, [[-14, -5 + i * 4.6], [-4, -2 + i * 4.6]], 1.4, '#8a90a0'); line(c, [[14, -5 + i * 4.6], [4, -2 + i * 4.6]], 1.4, '#8a90a0'); }
    const k = (t * 0.45) % 1; if (k < 0.22) { const x = Math.cos(k / 0.22 * Math.PI) * 16; poly(c, [[0, -6], [x, -13 - Math.sin(k / 0.22 * Math.PI) * 6], [x, 6], [0, 12]], '#ffffff', 1.2); }
  },
  shut(c, col = '#c8443a') { box(c, -15, -10, 30, 21, 3, col); box(c, -13, 6, 26, 4, 1, '#fffdf2', 1); c.fillStyle = '#ffd86a'; c.fillRect(-8, -5, 16, 5); },
  sandwich(c, bite = false) {      // a big triangle: bread, lettuce, tomato, bread
    poly(c, bite ? [[-14, 9], [14, 9], [2, -11], [-2, -6], [-6, -7], [-6, -1], [-11, 0]] : [[-14, 9], [14, 9], [0, -14]], '#f3d08a'); poly(c, [[-14, 9], [14, 9], [14, 4], [-14, 4]], '#6cc04a', 1.2); poly(c, [[-12, 4], [12, 4], [10, 0], [-10, 0]], '#e8483a', 1.2); poly(c, [[-14, 13], [14, 13], [14, 8], [-14, 8]], '#e0b066', 1.4);
  },
  apple(c) { blob(c, -4, 0, 9, 10, '#e23a30', 0); blob(c, 4, 0, 9, 10, '#e23a30', 0); c.beginPath(); c.ellipse(0, 0, 13, 10.5, 0, 0, TAU); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); line(c, [[0, -9], [2, -15]], 2.6, '#5a3418'); c.beginPath(); c.ellipse(8, -14, 6, 3, -0.4, 0, TAU); c.fillStyle = '#5cb848'; c.fill(); blob(c, -10, 2, 5, 6, '#fff4d8', 1.4); },
  violin(c, t = 0) {      // the body, then the neck to the right, and the bow that moves
    line(c, [[14, 0], [36, -4]], 6, INK); line(c, [[14, 0], [35, -4]], 3.4, '#3a2418'); blob(c, 36, -5, 4, 4, '#6a3a18', 1.6);
    blob(c, -7, 0, 10, 11, '#b45a20'); blob(c, 9, -1, 8, 8.5, '#b45a20'); blob(c, 1, 0, 6, 6, '#b45a20', 0); line(c, [[-8, 0], [34, -4]], 1.4, '#ffe9b0'); line(c, [[-6, -6], [-3, -4]], 1.6, INK); line(c, [[-6, 6], [-3, 4]], 1.6, INK);
    const s = Math.sin(t * 7) * 9; line(c, [[-6 + s * 0.5, -24 + s], [12 + s * 0.5, 22 + s]], 3.6, INK); line(c, [[-6 + s * 0.5, -24 + s], [12 + s * 0.5, 22 + s]], 1.8, '#fff6e0');
  },
  guitar(c, broken = false) {
    line(c, [[10, -4], [40, -18]], 8, INK); line(c, [[10, -4], [39, -17.5]], 5, '#6a3a1c'); box(c, 36, -25, 10, 10, 2, '#4a2814'); blob(c, -9, 4, 14, 14, '#e8a040'); blob(c, 8, -3, 10.5, 10.5, '#e8a040'); blob(c, 0, 1, 8, 8, '#e8a040', 0); blob(c, 3, -1, 4.6, 4.6, '#4a2814', 0);
    line(c, [[-12, 3], [38, -18]], 1.3, '#fff6d8'); box(c, -16, -1, 5, 10, 1, '#4a2814', 1);
    if (broken) { curl(c, 8, -18, 6, 2.2, '#fffbe0', 0.4, 5.2); curl(c, 17, -24, 4.5, 2.2, '#fffbe0', 2.4, 7.4); }
  },
  easel(c, t = 0, white = false) {
    line(c, [[-10, 14], [-15, 38]], 4, '#6a4420'); line(c, [[10, 14], [15, 38]], 4, '#6a4420'); box(c, -18, -20, 36, 36, 2, '#fffef6');
    if (!white) { c.fillStyle = '#8ed0f0'; c.fillRect(-15, -17, 30, 17); c.fillStyle = '#6cc04a'; c.fillRect(-15, 0, 30, 13); blob(c, 8, -10, 4.5, 4.5, '#ffd23a', 0); poly(c, [[-11, -2], [-3, -10], [5, -2]], '#d8483a', 1.2); box(c, -9, -2, 12, 9, 0.5, '#fff0c0', 1.2); }
  },
  brush(c, col = '#e8483a') { line(c, [[0, 0], [12, -9]], 5, INK); line(c, [[0, 0], [12, -9]], 2.8, '#d8a050'); line(c, [[12, -9], [16, -12]], 6, col); },
  camera(c, t = 0, flash = true) { box(c, -15, -10, 30, 20, 4, '#4a5260'); box(c, -7, -15, 13, 6, 2, '#4a5260'); blob(c, 0, 0, 8, 8, '#cfd8e4'); blob(c, 0, 0, 5, 5, '#22324a', 1); blob(c, -2, -2, 1.6, 1.6, '#ffffff', 0); c.fillStyle = '#ffd23a'; c.fillRect(8, -7, 5, 4);
    const k = (t * 0.55) % 1; if (flash && k < 0.16) { c.globalAlpha = 1 - k / 0.16; star(c, 11, -8, 24, '#fffef0'); c.globalAlpha = 1; } },
  cake(c, t = 0) { line(c, [[-12, 12], [-12, 32]], 4, '#7a5028'); line(c, [[12, 12], [12, 32]], 4, '#7a5028'); box(c, -21, 8, 42, 6, 2, '#a87038'); box(c, -14, -6, 28, 14, 3, '#f7a8c4'); box(c, -14, 1, 28, 3, 1, '#fff6e8', 0); box(c, -9, -17, 18, 11, 3, '#fff6e8'); blob(c, 0, -20, 3.6, 3.6, '#e23a30', 1.4); for (let i = -1; i < 2; i++) blob(c, i * 9, -5, 3, 2.4, '#fffdf6', 0); },
  glass(c, full = true) { poly(c, [[-8, -12], [8, -12], [6, 12], [-6, 12]], 'rgba(226,244,255,.92)'); if (full) { poly(c, [[-7.2, -7], [7.2, -7], [5.6, 11], [-5.6, 11]], '#ff9a24', 0); } line(c, [[2, full ? 2 : 6], [5, -22], [-3, -25]], 3.4, INK); line(c, [[2, full ? 2 : 6], [5, -22], [-3, -25]], 2, '#f04a5a'); },
  phone(c) { box(c, -6, -13, 12, 25, 3, '#26303e'); box(c, -4, -10, 8, 18, 1, '#7ad0ff', 0); },
  deadPhone(c, t = 0) { box(c, -12, -20, 24, 38, 4, '#26303e'); box(c, -9, -16, 18, 29, 2, '#0e141c', 0); const col = (t * 1.4) % 1 < 0.7 ? '#ff5a48' : '#b8382c'; c.lineWidth = 2.2; c.strokeStyle = col; c.strokeRect(-6, -9, 12, 16); c.fillStyle = col; c.fillRect(-3, -12, 6, 3); c.fillRect(-4, 3, 8, 2.6); },
  hairbrush(c) { line(c, [[0, 4], [0, 18]], 7, INK); line(c, [[0, 4], [0, 17]], 4, '#e060a0'); box(c, -6, -14, 12, 20, 5, '#e060a0'); for (let i = 0; i < 4; i++) line(c, [[-6, -10 + i * 4], [-11, -10 + i * 4]], 1.8, INK); },
  lantern(c, on = true, t = 0) { if (on) { const g = c.createRadialGradient(0, 4, 2, 0, 4, 30 + Math.sin(t * 9) * 2); g.addColorStop(0, 'rgba(255,214,90,.75)'); g.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = g; c.fillRect(-34, -30, 68, 68); } curl(c, 0, -9, 7, 2.6, INK, Math.PI, 0); box(c, -9, -9, 18, 5, 2, '#7a3a2a'); box(c, -8, -4, 16, 18, 2, on ? '#ffe680' : '#39404e'); if (on) { c.beginPath(); c.ellipse(0, 6, 3.4, 6 + Math.sin(t * 11), 0, 0, TAU); c.fillStyle = '#ff8a1e'; c.fill(); } else line(c, [[-4, 10], [4, -1]], 1.6, '#76808e'); box(c, -10, 13, 20, 5, 2, '#7a3a2a'); },
  umbrella(c, col = '#e8483a') { line(c, [[0, 0], [0, 44]], 3.6, '#5a3a20'); curl(c, 4, 44, 4, 3.6, '#5a3a20', 0.2, Math.PI); c.beginPath(); c.arc(0, 4, 33, Math.PI, 0); c.quadraticCurveTo(27, -3, 22, 4); c.quadraticCurveTo(16, -3, 11, 4); c.quadraticCurveTo(5, -3, 0, 4); c.quadraticCurveTo(-5, -3, -11, 4); c.quadraticCurveTo(-16, -3, -22, 4); c.quadraticCurveTo(-27, -3, -33, 4); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); line(c, [[0, -29], [-11, 2]], 1.6, 'rgba(60,20,10,.6)'); line(c, [[0, -29], [11, 2]], 1.6, 'rgba(60,20,10,.6)'); line(c, [[0, -29], [0, -34]], 3, INK); },
  shutUmbrella(c, col = '#e8483a') { line(c, [[0, 14], [0, 22]], 3.6, '#5a3a20'); curl(c, 4, 22, 4, 3.6, '#5a3a20', 0.2, Math.PI); poly(c, [[-5, 12], [5, 12], [2, -28], [-2, -28]], col); line(c, [[-4, 2], [4, 0]], 2, '#fff1c0'); line(c, [[0, -28], [0, -33]], 3, INK); },
  hat(c, col = '#3f8fd8') { c.beginPath(); c.arc(0, 0, 17, Math.PI, 0); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); line(c, [[-11, -6], [-5, -11], [0, -6], [5, -11], [11, -6]], 2.6, '#fff6e0'); box(c, -19, -3, 38, 8, 4, '#fff1d0'); blob(c, 0, -19, 6, 6, '#fff1d0'); },
  map(c) { poly(c, [[-24, -13], [-8, -9], [8, -13], [24, -9], [24, 13], [8, 9], [-8, 13], [-24, 9]], '#f7e6b0'); line(c, [[-8, -9], [-8, 13]], 1.4, '#b89858'); line(c, [[8, -13], [8, 9]], 1.4, '#b89858'); c.setLineDash([4, 4]); line(c, [[-18, 2], [-8, -2], [2, 4], [13, -2]], 2.6, '#d8483a'); c.setLineDash([]); line(c, [[12, -6], [18, 0]], 2.6, '#d8483a'); line(c, [[18, -6], [12, 0]], 2.6, '#d8483a'); blob(c, -15, -5, 4, 3, '#6cb0e0', 0); },
  desk(c) { line(c, [[-15, 2], [-15, 22]], 4, '#7a5028'); line(c, [[15, 2], [15, 22]], 4, '#7a5028'); box(c, -22, -3, 44, 6, 2, '#b88048'); poly(c, [[-14, -4], [2, -4], [6, -16], [-10, -16]], '#fffdf2', 1.6); for (let i = 0; i < 3; i++) line(c, [[-9 + i, -6 - i * 3], [1 + i, -6 - i * 3]], 1.3, '#5a7ac0'); box(c, 11, -14, 8, 11, 2, '#5cb0a0', 1.6); line(c, [[13, -14], [12, -20]], 2.4, '#e8a030'); line(c, [[17, -14], [18, -21]], 2.4, '#d8483a'); },
  radio(c, t = 0) { line(c, [[8, -20], [16, -34]], 2.4, INK); box(c, -16, -21, 32, 21, 4, '#d8583a'); blob(c, -6, -10, 6.5, 6.5, '#ffe9b8'); blob(c, -6, -10, 3 + Math.abs(Math.sin(t * 8)), 3 + Math.abs(Math.sin(t * 8)), '#5a3420', 0); box(c, 4, -17, 9, 6, 1, '#bfe8d0', 1.2); blob(c, 8, -6, 2.4, 2.4, '#ffe9b8', 1.2); },
  balloon(c, t = 0) { blob(c, 0, 0, 14, 17, '#f0456a'); poly(c, [[-4, 20], [4, 20], [0, 15]], '#f0456a', 1.6); c.beginPath(); c.ellipse(-5, -6, 3, 5, 0.4, 0, TAU); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); for (const [x, y] of [[4, 4], [-3, 8], [7, -6]]) { c.beginPath(); c.arc(x, y, 1.9, 0, TAU); c.fillStyle = '#fff1a8'; c.fill(); } },
};
function star(c, x, y, r, col) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, k = i % 2 ? r * 0.36 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.closePath(); c.fillStyle = col; c.fill(); }
function squirrel(c, x, y, t, eat = false) { const b = Math.sin(t * 6) * (eat ? 1.2 : 0.6); at(c, x, y, 0, 1, () => { c.beginPath(); c.moveTo(6, -3); c.bezierCurveTo(24, -4, 20, -34, 7, -31); c.bezierCurveTo(16, -24, 10, -14, 5, -10); c.closePath(); c.fillStyle = '#c8682a'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); blob(c, 0, -9, 8, 9.5, '#d87a34'); blob(c, -1, -7, 4.5, 6, '#ffe2b8', 0); poly(c, [[-9, -27 + b], [-7, -35 + b], [-3, -28 + b]], '#d87a34', 1.6); blob(c, -5, -22 + b, 7.5, 7, '#d87a34'); blob(c, -7, -23 + b, 1.7, 1.9, INK, 0); blob(c, -12, -20 + b, 1.5, 1.2, INK, 0); line(c, [[-3, -13], [-11, -15 + b]], 3.4, '#a85420'); }); }
function rabbit(c, x, y, t, scarf = false) { const b = Math.sin(t * 3) * 0.7; at(c, x, y, 0, 1, () => { blob(c, 9, -5, 4, 4, '#ffffff', 1.6); blob(c, 1, -9, 9.5, 10, '#e8e2dc'); for (const dx of [-8, -1]) { c.save(); c.translate(dx, -29 + b); c.rotate(dx < -4 ? -0.18 : 0.12); blob(c, 0, -8, 3.6, 10, '#e8e2dc'); blob(c, 0, -7, 1.6, 7, '#f4a8b4', 0); c.restore(); } blob(c, -4, -23 + b, 9, 8, '#e8e2dc'); blob(c, -7, -24 + b, 1.8, 2.1, INK, 0); blob(c, -12, -21 + b, 1.7, 1.3, '#e87a8a', 0); if (scarf) band(c, -3, -14, 11, 'stripes', 1, '#d8483a'); else for (let i = 0; i < 2; i++) line(c, [[-17 - i * 4, -26 + i * 5], [-19 - i * 4, -21 + i * 5], [-16 - i * 4, -17 + i * 5]], 1.8, '#a8d8ff'); }); }
function owl(c, x, y, t, s = 1) { at(c, x, y, 0, s, () => { blob(c, 0, -12, 10, 13, '#8a6238'); blob(c, 0, -8, 6, 8, '#e8cfa0', 0); poly(c, [[-9, -21], [-8, -29], [-3, -24]], '#8a6238', 1.6); poly(c, [[9, -21], [8, -29], [3, -24]], '#8a6238', 1.6); const shut = (t * 0.37) % 1 < 0.05; for (const e of [-4.4, 4.4]) { blob(c, e, -18, 4.6, shut ? 1 : 4.6, '#ffe88a', 1.4); if (!shut) blob(c, e, -18, 2, 2.2, INK, 0); } poly(c, [[-2, -14], [2, -14], [0, -10]], '#f0a030', 1); }); }
/** A scarf round a neck: a thick band and a hanging end; stripes or spots, so the pattern tells them apart without colour. */
function band(c, x, y, w, kind, s = 1, col = kind === 'spots' ? '#2f9a78' : '#d8483a') {
  const tail = () => rr(c, x + w * 0.2, y + 1, 9 * s, 21 * s, 3), ring = () => rr(c, x - w, y - 5 * s, w * 2, 10 * s, 5 * s);
  for (const shape of [tail, ring]) { shape(); c.fillStyle = col; c.fill(); c.save(); shape(); c.clip(); c.fillStyle = '#fff6dc'; if (kind === 'stripes') { if (shape === ring) for (let i = -3; i < 4; i++) c.fillRect(x + i * 7.4 * s - 1.8 * s, y - 6 * s, 3.6 * s, 13 * s); else for (let i = 0; i < 4; i++) c.fillRect(x, y + 6 * s + i * 6 * s, 20 * s, 3 * s); } else for (const [dx, dy] of shape === ring ? [[-0.65, -1], [-0.2, 1.4], [0.25, -1.2], [0.7, 1]] : [[0.38, 9], [0.7, 14], [0.34, 18]]) { c.beginPath(); c.arc(x + w * dx, y + dy * s, 2.3 * s, 0, TAU); c.fill(); } c.restore(); shape(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
}
const rain = (c, t, w = 34, top = -112) => { blob(c, -12, top, 15, 9, '#8b9ab4', 0); blob(c, 10, top - 1, 17, 10, '#8b9ab4', 0); blob(c, 0, top - 6, 13, 9, '#9dabc4', 0); for (let i = 0; i < 7; i++) { const k = (t * 1.5 + i * 0.37) % 1, x = -w + i * w / 3; c.globalAlpha = 0.85; line(c, [[x, top + 8 + k * 98], [x - 1.5, top + 16 + k * 98]], 2, '#9fd4ff'); } c.globalAlpha = 1; };
const wind = (c, t) => { for (let i = 0; i < 3; i++) { const k = (t * 0.8 + i * 0.33) % 1, x = -46 + k * 70, y = -78 + i * 24; c.globalAlpha = Math.sin(k * Math.PI) * 0.9; line(c, [[x, y], [x + 16, y - 2], [x + 24, y + 1]], 2.4, '#d8ecff'); curl(c, x + 24, y - 4, 5, 2.4, '#d8ecff', -1.2, 1.6); } c.globalAlpha = 1; };
const cold = (c) => { for (const s of [-1, 1]) line(c, [[s * 25, -70], [s * 28, -65], [s * 25, -60], [s * 28, -55]], 2.2, '#a8d8ff'); };

// ---------------------------------------------------------------- a friend
// hands: [front hand, back hand] from the shoulders; eyes: shut, down, sad; mouth: open, chew, sad, sing; sit; over(c, t, f, face) in front.
const down = [[17, -20], [-17, -20]], ACT = {
  read: { hands: [[24, -27], [-10, -26]], eyes: 'down', over: (c, t) => at(c, 7, -31, 0, 1, () => P.book(c, t)) },
  shy: { hands: [[19, -52], [-19, -52]], over: (c, t) => at(c, 0, -56 + Math.sin(t * 2.2) * 1.4, 0, 1.12, () => { box(c, -20, -13, 40, 28, 3, '#9a50b8'); line(c, [[0, -13], [0, 15]], 2, '#6a2c88'); star(c, 10, 1, 7, '#ffe27a'); star(c, -10, 1, 7, '#ffe27a'); }) },
  eatS: { hands: [[19, -47], [-15, -20]], mouth: 'chew', over: (c, t) => at(c, 19 - Math.max(0, Math.sin(t * 4)) * 5, -51, -0.25, 1, () => P.sandwich(c, true)) },
  eatA: { hands: [[19, -46], [-15, -20]], mouth: 'chew', over: (c, t) => at(c, 20 - Math.max(0, Math.sin(t * 4)) * 5, -51, 0, 1, () => P.apple(c)) },
  share: { hands: [[29, -29], [-17, -30]], over: (c, t) => { at(c, -20, -33, -0.2, 0.8, () => P.sandwich(c)); at(c, 33, -31 + Math.sin(t * 3), 0.15, 0.85, () => P.sandwich(c)); squirrel(c, 47, 0, t, true); } },
  violin: { hands: [[37, -47], [10, -28]], eyes: 'down', over: (c, t) => { at(c, 14, -41, -0.12, 1, () => P.violin(c, t)); notes(c, t, 24, -72); } },
  guitar: { hands: [[33, -40], [2, -23]], over: (c, t) => { at(c, 1, -26, 0, 1, () => P.guitar(c)); blob(c, 0 + Math.sin(t * 10) * 2, -23 + Math.cos(t * 10) * 3, 4, 4, '#ffd9b8', 1.6); notes(c, t, 26, -66); } },
  paint: { hands: [[20, -34], [-17, -20]], over: (c, t) => { at(c, 41, -37, 0, 1, () => P.easel(c, t)); at(c, 18 + Math.sin(t * 5) * 2, -34 + Math.cos(t * 5) * 4, 0.1, 1, () => P.brush(c)); } },
  photo: { hands: [[16, -52], [-10, -52]], over: (c, t) => at(c, 4, -60, 0, 1.05, () => P.camera(c, t)) },
  drink: { hands: [[16, -38], [-16, -20]], over: (c) => at(c, 17, -42, 0.06, 1.05, () => P.glass(c)) },
  phone: { hands: [[21, -52], [-17, -22]], mouth: 'talk', over: (c, t) => { at(c, 20, -58, 0.14, 1.1, () => P.phone(c)); for (let i = 0; i < 2; i++) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6 - i); curl(c, 22, -70, 9 + i * 6, 2.6, '#fff2b0', -1.5, -0.1); } c.globalAlpha = 1; } },
  brush: { hands: [[24, -54], [-17, -20]], over: (c, t) => at(c, 25, -61 + ((t * 1.2) % 1) * 22, 0.12, 1, () => P.hairbrush(c)) },
  lantern: { hands: [[27, -34], [-17, -20]], over: (c, t) => at(c, 28 + Math.sin(t * 2) * 1.5, -19, Math.sin(t * 2) * 0.08, 1.12, () => P.lantern(c, true, t)) },
  bubbles: { hands: [[20, -44], [-16, -22]], mouth: 'o', over: (c, t) => { line(c, [[20, -43], [23, -54]], 3, '#e060a0'); curl(c, 24, -59, 5.5, 3, '#e060a0', 0, TAU); for (let i = 0; i < 4; i++) { const k = (t * 0.35 + i / 4) % 1, r = 4 + k * 6; c.globalAlpha = 1 - k * 0.7; c.beginPath(); c.arc(30 + k * 24 + Math.sin(t * 2 + i) * 4, -60 - k * 26, r, 0, TAU); c.fillStyle = 'rgba(190,232,255,.45)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#e4f6ff'; c.stroke(); blob(c, 28 + k * 24 + Math.sin(t * 2 + i) * 4, -62 - k * 26, 1.6, 1.6, '#fff', 0); } c.globalAlpha = 1; } },
  cake: { hands: [[25, -43], [-16, -22]], eyes: 'down', over: (c, t) => { at(c, 38, -32, 0, 0.98, () => P.cake(c, t)); at(c, 27 + Math.sin(t * 3) * 4, -52, 0.5 + Math.sin(t * 3) * 0.1, 1, () => { poly(c, [[-6, -11], [6, -11], [0, 7]], '#ffffff'); poly(c, [[-6, -11], [6, -11], [3, -16], [-3, -16]], '#8ed0f0', 1.6); }); } },
  juggle: { hands: [[24, -30], [-24, -30]], eyes: 'up', over: (c, t) => { ['#e8483a', '#ffd23a', '#5ab0ff'].forEach((col, i) => { const k = (t * 0.75 + i / 3) % 1, up = k < 0.68, u = up ? k / 0.68 : (k - 0.68) / 0.32, x = up ? mix(-26, 26, u) : mix(26, -26, u), y = up ? -34 - Math.sin(u * Math.PI) * 70 : -31; blob(c, x, y, 6.5, 6.5, col); line(c, [[x - 4, y - 1], [x + 4, y - 1]], 1.8, '#fff'); }); } },
  sleep: { hands: [[8, -20], [-8, -20]], eyes: 'shut', sit: true, tilt: 0.16, over: (c, t, f, face) => { at(c, 0, -21, 0, 1, () => { blob(c, 0, 0, 13, 7, '#8ea8e8'); }); zzz(c, t, 20, -72, face); } },
  homework: { hands: [[24, -24], [6, -22]], eyes: 'down', sit: true, over: (c, t) => { at(c, 22, -20, 0, 1, () => P.desk(c)); const s = Math.sin(t * 9) * 3; line(c, [[17 + s, -27], [24 + s, -40]], 5, INK); line(c, [[17 + s, -27], [24 + s, -40]], 3, '#ffd23a'); } },
  nap: { hands: [[24, -24], [6, -22]], eyes: 'shut', sit: true, tilt: 0.42, over: (c, t, f, face) => { at(c, 22, -20, 0, 1, () => P.desk(c)); zzz(c, t, 26, -76, face); } },
  hat_a: { hands: [[15, -22], [-15, -22]], happy: true }, hat_b: { hands: [[25, -31], [-12, -30]], mouth: 'sad', ears: true, over: (c) => { cold(c); at(c, 28, -30, 0.1, 0.9, () => P.hat(c)); } },
  umbrella_a: { hands: [[17, -42], [-16, -20]], happy: true, under: (c, t) => rain(c, t, 40, -124), over: (c) => at(c, 14, -82, 0.04, 1.02, () => P.umbrella(c)) },
  umbrella_b: { hands: [[24, -26], [-14, -28]], mouth: 'sad', wet: true, over: (c, t) => { rain(c, t, 34, -104); at(c, 27, -27, 0.12, 1.1, () => P.shutUmbrella(c)); } },
  lantern_a: { like: 'lantern' }, lantern_b: { hands: [[27, -34], [-17, -20]], over: (c) => at(c, 28, -19, 0, 1.12, () => P.lantern(c, false)) },
  book_a: { like: 'read' }, book_b: { hands: [[9, -20], [-9, -20]], eyes: 'shut', sit: true, tilt: 0.16, over: (c, t, f, face) => { at(c, 2, -17, -0.08, 1.05, () => P.shut(c)); zzz(c, t, 20, -72, face); } },
  guitar_a: { hands: [[33, -40], [2, -23]], happy: true, over: (c, t) => { at(c, 1, -26, 0, 1, () => P.guitar(c, true)); blob(c, Math.sin(t * 10) * 2, -23 + Math.cos(t * 10) * 3, 4, 4, '#ffd9b8', 1.6); notes(c, t, 26, -74, 3); } },
  guitar_b: { hands: [[25, -36], [-12, -28]], mouth: 'sad', eyes: 'sad', over: (c) => at(c, 26, -14, -1.12, 1, () => P.guitar(c, true)) },
  phone_a: { like: 'phone' }, phone_b: { hands: [[23, -30], [-14, -26]], mouth: 'sad', eyes: 'sad', over: (c, t) => at(c, 25, -35, 0.1, 1.02, () => P.deadPhone(c, t)) },
  sandwich_a: { hands: [[19, -47], [-15, -20]], mouth: 'chew', over: (c, t) => { at(c, 19 - Math.max(0, Math.sin(t * 4)) * 5, -51, -0.25, 1, () => P.sandwich(c, true)); squirrel(c, 42, 0, t); } },
  sandwich_b: { hands: [[27, -28], [-17, -20]], happy: true, over: (c, t) => { at(c, 31, -30 + Math.sin(t * 3), 0.15, 1, () => P.sandwich(c)); squirrel(c, 48, 0, t, true); } },
  scarf_a: { hands: [[15, -22], [-15, -22]], happy: true, over: (c, t) => rabbit(c, 36, 0, t) }, scarf_b: { hands: [[24, -20], [-10, -36]], over: (c, t) => { cold(c); rabbit(c, 36, 0, t, true); } },
  paint_a: { like: 'paint' }, paint_b: { hands: [[8, -44], [-19, -24]], eyes: 'up', mouth: 'sad', over: (c, t, f, face) => { at(c, 41, -37, 0, 1, () => P.easel(c, t, true)); at(c, -20, -23, -1.9, 1, () => P.brush(c, '#c8b088')); letters(c, '?', 24, -84 + Math.sin(t * 2) * 2, '900 22px sans-serif', '#fff2b0', face); } },
  radio_a: { hands: [[25, -56], [-25, -40]], dance: true, happy: true, over: (c, t) => { at(c, 42, 0, 0, 1, () => P.radio(c, t)); notes(c, t, 36, -44, 3); } }, radio_b: { hands: [[13, -18], [-13, -18]], sit: true, over: (c, t) => { at(c, 38, 0, 0, 1, () => P.radio(c, t)); notes(c, t, 32, -44, 2); } },
  glasses_a: { hands: [[15, -22], [-15, -22]], happy: true }, glasses_b: { hands: [[24, -32], [-15, -22]], eyes: 'squint', over: (c) => at(c, 28, -39, 0.12, 1.12, () => specs(c, true)) },
  balloon_a: { hands: [[20, -46], [-16, -20]], happy: true, under: wind, over: (c, t) => { const s = Math.sin(t * 2.4) * 3; line(c, [[20, -46], [25 + s, -72]], 2, '#fff6e0'); at(c, 28 + s, -92, 0.14, 1, () => P.balloon(c)); } },
  balloon_b: { hands: [[22, -60], [-20, -60]], mouth: 'o', eyes: 'up', under: wind, over: (c, t) => { const k = (t * 0.22) % 1, x = 38 + k * 14, y = -98 - k * 10; line(c, [[x, y + 20], [x - 5 + Math.sin(t * 5) * 3, y + 32], [x + Math.sin(t * 5) * 4, y + 44]], 2, '#fff6e0'); at(c, x, y, 0.3, 0.95, () => P.balloon(c)); } },
  drink_a: { like: 'drink' }, drink_b: { hands: [[22, -34], [-16, -22]], mouth: 'sad', eyes: 'sad', over: (c) => at(c, 25, -38, 0.3, 1.2, () => P.glass(c, false)) },
  photo_a: { hands: [[16, -52], [-10, -52]], over: (c, t) => { at(c, 4, -60, 0, 1.05, () => P.camera(c, t)); stump(c, 42); owl(c, 42, -12, t, 0.95); } }, photo_b: { hands: [[17, -18], [-17, -18]], eyes: 'up', over: (c, t) => { line(c, [[-9, -42], [0, -28], [9, -42]], 2.6, '#3a2a1e'); at(c, 0, -24, 0, 0.95, () => P.camera(c, t, false)); stump(c, 42); owl(c, 42, -12, t, 0.95); } },
  coat_a: { hands: [[7, -32], [-7, -32]], cloak: 'blanket' }, coat_b: { hands: [[17, -18], [-17, -18]], cloak: 'coat', happy: true },
};
for (const a of Object.values(ACT)) if (a.like) Object.assign(a, ACT[a.like], { like: null });
function stump(c, x) { box(c, x - 10, -13, 20, 13, 3, '#8a5c34'); blob(c, x, -13, 10, 3.6, '#d8aa70', 1.6); }
function specs(c, solid = false) { for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 8.6, 0, 7.4, 0, TAU); c.fillStyle = solid ? '#d8f0ff' : 'rgba(214,240,255,.55)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1e2a4a'; c.stroke(); } line(c, [[-1.6, -1], [1.6, -1]], 3, '#1e2a4a'); }

const SHADE = { '#4a2c18': '#6a4426', '#2a201c': '#4c3c34', '#c8622a': '#e88648', '#e8b84a': '#ffdc84', '#7a4a26': '#a06c3e' };
function hairBack(c, f, t) {
  const h = f.hairCol, sway = Math.sin(t * 2) * 1.2;
  if (f.hair === 'straight') { c.beginPath(); c.moveTo(-20, -62); c.quadraticCurveTo(-24, -40, -23 + sway, -20); c.lineTo(23 + sway, -20); c.quadraticCurveTo(24, -40, 20, -62); c.closePath(); c.fillStyle = h; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); for (const x of [-18, -14, 14, 18]) line(c, [[x, -48], [x * 1.08 + sway, -24]], 1.6, SHADE[h]); }
  if (f.hair === 'curly') { const pts = f.sex === 'girl' ? [[-20, -70], [-26, -58], [-25, -44], [-18, -34], [20, -70], [26, -58], [25, -44], [18, -34], [-9, -80], [9, -80], [0, -83]] : [[-18, -72], [-21, -62], [18, -72], [21, -62], [-9, -81], [9, -81], [0, -84]]; for (const [x, y] of pts) blob(c, x, y, 9.5, 9.5, h); }
  if (f.hair === 'plaits') for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) blob(c, s * (22 + i * 0.8) + sway * i * 0.3, -50 + i * 9, 6.6 - i * 0.5, 6, h); poly(c, [[s * 25 - 6, -18], [s * 25 + 6, -12], [s * 25 + 6, -18], [s * 25 - 6, -12]], '#ff5a8a', 1.4); }
}
function hairFront(c, f) {
  const h = f.hairCol, s = SHADE[h];
  if (f.hair === 'curly') { for (const [x, y, r] of [[-14, -73, 7.5], [-6, -77, 8], [3, -77, 8], [12, -74, 7.5]]) blob(c, x, y, r, r * 0.9, h, 1.6); for (const [x, y] of [[-12, -74], [-3, -79], [8, -77]]) curl(c, x, y, 3.2, 1.8, s, 0.5, 4.4); if (f.sex === 'girl') for (const k of [-1, 1]) curl(c, k * 25, -52, 4, 1.8, s, 0.5, 4.4); return; }
  c.beginPath(); c.arc(0, -60, 20, Math.PI * 1.02, -0.02 * Math.PI);
  if (f.hair === 'short') { c.lineTo(18, -66); c.lineTo(12, -70); c.lineTo(8, -65); c.lineTo(1, -71); c.lineTo(-5, -65); c.lineTo(-11, -70); c.lineTo(-18, -64); }
  else { c.quadraticCurveTo(17, -72, 2, -74); c.quadraticCurveTo(-14, -72, -20, -57); }
  c.closePath(); c.fillStyle = h; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  if (f.hair === 'short') { poly(c, [[-6, -79], [0, -87], [3, -79]], h, 1.6); poly(c, [[2, -79], [9, -85], [10, -77]], h, 1.6); } else line(c, [[-10, -76], [3, -78]], 2, s);
}
/** One friend, feet at (0, 0), about 85 high. o: face 1 or -1, run (0-1 while running), happy, wave, blink offset. */
export function drawFriend(c, f, t, o = {}) {
  const face = o.face || 1, a = o.run || o.wave ? { ...(ACT[f.act] || {}), sit: false, tilt: 0 } : ACT[f.act] || {}, seat = a.sit || o.sit ? 9 : 0, ph = t * 13, hop = o.run ? Math.abs(Math.sin(ph)) * 5 : o.wave ? Math.abs(Math.sin(t * 6)) * 5 : 0, dance = a.dance && !o.run ? Math.sin(t * 7) : 0, breathe = Math.sin(t * 2.4 + (f.id || 0)) * 0.6;
  c.save(); c.scale(face, 1); c.fillStyle = 'rgba(10,20,10,.28)'; c.beginPath(); c.ellipse(0, 1, 19, 5, 0, 0, TAU); c.fill();
  if (a.under && !o.wave) a.under(c, t);
  c.translate(dance * 3, seat - hop - Math.abs(dance) * 4); if (dance) c.rotate(dance * 0.09);
  c.save(); if (a.tilt) { c.translate(a.tilt > 0.3 ? 16 : 0, a.tilt > 0.3 ? 10 : 0); c.translate(0, -42); c.rotate(a.tilt); c.translate(0, 42); } hairBack(c, f, t); c.restore();
  // legs
  const skin = f.skin, trousers = f.sex === 'boy' ? '#3a4a78' : '#f2f2f6', shoe = '#7a3b2a';
  if (seat) for (const s of [-1, 1]) { limb(c, [[s * 6, -15], [s * 11 + 6, -9]], 6.5, trousers); blob(c, s * 11 + 10, -8, 5.5, 4, shoe); }
  else for (const s of [-1, 1]) { const k = o.run ? Math.sin(ph + (s > 0 ? Math.PI : 0)) : 0; limb(c, [[s * 6, -16], [s * 6 + k * 7, -4 - Math.max(0, k) * 3]], 6.5, trousers); blob(c, s * 6 + k * 7 + 2, -2 - Math.max(0, k) * 3, 6, 4, shoe); }
  // body
  const arm = a.cloak === 'coat' ? '#6a4a8a' : f.shirt, up = o.wave ? [[24, -64 + Math.sin(t * 12) * 5], [-17, -20]] : a.hands || down, sh = [[10, -37], [-10, -37]];
  limb(c, [sh[1], [(sh[1][0] + up[1][0]) / 2 - 3, (sh[1][1] + up[1][1]) / 2 + 2], up[1]], 6, arm); blob(c, up[1][0], up[1][1], 4, 4, skin, 1.6);
  if (a.cloak === 'coat') { poly(c, [[-11, -43], [11, -43], [19, -8], [-19, -8]], '#6a4a8a'); line(c, [[0, -42], [0, -9]], 2, INK); for (let i = 0; i < 4; i++) blob(c, 4.5, -36 + i * 7.5, 2, 2, '#ffe27a', 1); poly(c, [[-12, -44], [0, -36], [12, -44], [8, -48], [-8, -48]], '#8a66ae'); box(c, -14, -22, 9, 7, 1, '#8a66ae', 1.4); }
  else if (f.sex === 'girl') { poly(c, [[-9, -43 + breathe], [9, -43 + breathe], [18, -13], [-18, -13]], f.shirt); line(c, [[-15, -18], [15, -18]], 3, 'rgba(255,255,255,.75)'); }
  else { box(c, -12, -43 + breathe, 24, 25, 6, f.shirt); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-11, -31, 22, 4); box(c, -12, -21, 24, 9, 3, trousers); }
  if (a.cloak === 'blanket') { c.beginPath(); c.moveTo(-10, -47); c.quadraticCurveTo(-30, -36, -25, -6); c.quadraticCurveTo(0, 2, 25, -6); c.quadraticCurveTo(30, -36, 10, -47); c.quadraticCurveTo(3, -34, 0, -28); c.quadraticCurveTo(-3, -34, -10, -47); c.closePath(); c.save(); c.fillStyle = '#e89a3a'; c.fill(); c.clip(); c.strokeStyle = '#fff1c8'; c.lineWidth = 3; for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(i * 10, -50); c.lineTo(i * 11, 4); c.stroke(); } c.strokeStyle = '#a8482a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-30, -38 + i * 10); c.lineTo(30, -38 + i * 10); c.stroke(); } c.restore(); c.lineWidth = 2; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); }
  // head
  c.save(); if (a.tilt) { c.translate(a.tilt > 0.3 ? 16 : 0, a.tilt > 0.3 ? 10 : 0); c.translate(0, -42); c.rotate(a.tilt); c.translate(0, 42); } c.translate(0, breathe * 0.6);
  for (const s of [-1, 1]) blob(c, s * 19, -58, 4, 5, a.ears ? '#ff8a7a' : skin); blob(c, 0, -60, 19.5, 18.5, skin);
  const blink = (t * 0.31 + (f.id || 0) * 0.137) % 1 < 0.035, eyes = o.happy ? 'happy' : a.eyes, low = eyes === 'down' ? 2 : eyes === 'up' ? -2 : 0;
  for (const s of [-1, 1]) {
    const x = s * 7.4 + 1.6, y = -58 + low;
    if (eyes === 'shut' || blink) curl(c, x, y - 1, 3.6, 2.2, INK, 0.2, Math.PI - 0.2); else if (eyes === 'happy') curl(c, x, y + 2, 3.8, 2.4, INK, Math.PI + 0.2, -0.2); else if (eyes === 'squint') line(c, [[x - 3.5, y], [x + 3.5, y]], 2.6, INK);
    else { blob(c, x, y, 2.9, 3.7, INK, 0); blob(c, x + 1, y - 1.4, 1.1, 1.1, '#fff', 0); }
    if (f.sex === 'girl' && eyes !== 'happy') { line(c, [[x + s * 2.8, y - 0.6], [x + s * 5.4, y - 0.4]], 1.5, INK); line(c, [[x + s * 2, y - 2.8], [x + s * 3.6, y - 5]], 1.5, INK); }
    if (eyes === 'sad') line(c, [[x - s * 3, y - 8], [x + s * 3, y - 5.6]], 2, INK);
    c.beginPath(); c.ellipse(s * 12.5 + 1, -51, 3.6, 2.5, 0, 0, TAU); c.fillStyle = 'rgba(240,110,100,.42)'; c.fill();
  }
  const m = o.happy ? 'laugh' : a.mouth, my = -49.5; if (m === 'laugh') { c.beginPath(); c.arc(1.6, my - 1, 5, 0, Math.PI); c.closePath(); c.fillStyle = '#8a2a2a'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); }
  else if (m === 'sad') curl(c, 1.6, my + 4, 4.2, 2.2, INK, Math.PI + 0.4, -0.4); else if (m === 'o') blob(c, 3, my, 2.6, 3.2, '#8a2a2a', 1.4); else if (m === 'sing' || m === 'talk') blob(c, 1.6, my, 3.8, 1.4 + Math.abs(Math.sin(t * (m === 'talk' ? 10 : 5))) * 3.4, '#8a2a2a', 1.4);
  else if (m === 'chew') blob(c, 4, my, 3 + Math.sin(t * 9), 2.2, '#8a2a2a', 1.4); else curl(c, 1.6, my - 3, 4.6, 2, INK, 0.35, Math.PI - 0.35);
  hairFront(c, f);
  if (a.wet) for (let i = 0; i < 4; i++) { const k = (t * 0.9 + i * 0.27) % 1; c.beginPath(); c.ellipse(-16 + i * 11, -72 + k * 34, 2.2, 3.6, 0, 0, TAU); c.fillStyle = '#9fd8ff'; c.fill(); }
  if (f.glasses && !(f.act === 'photo')) at(c, 1.6, -58, 0, 1, () => specs(c));
  if (f.head === 'cap') { c.beginPath(); c.arc(0, -65, 20.5, Math.PI, 0); c.closePath(); c.fillStyle = '#e0402e'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); box(c, 6, -69, 29, 7, 3.5, '#a82a1c'); blob(c, 0, -85, 2.6, 2, '#a82a1c', 1.4); box(c, -5, -80, 11, 10, 3, '#fff6e0', 1.4); }
  if (f.head === 'hat') at(c, 0, -69, 0, 1.12, () => P.hat(c));
  c.restore();
  if (f.scarf && a.cloak == null) band(c, 0, -41, 15, f.scarf);
  if (f.hair === 'plaits') for (const s of [-1, 1]) for (let i = 1; i < 3; i++) blob(c, s * (22 + i * 0.8), -50 + i * 9, 6.2, 6, f.hairCol);
  // the thing and the front hand
  const hand = () => { limb(c, [sh[0], [(sh[0][0] + up[0][0]) / 2 + 2, (sh[0][1] + up[0][1]) / 2 + 3], up[0]], 6, arm); blob(c, up[0][0], up[0][1], 4, 4, skin, 1.6); };
  if (o.wave) hand(); else { if (f.act !== 'shy') hand(); if (a.over && o.prop !== false) a.over(c, t, f, face); if (f.act === 'shy') for (const h of up) blob(c, h[0], h[1], 4.4, 4.4, skin, 1.6); }
  c.restore();
}
/** Two friends together: 1 left, 2 right, and the thing they share. */
export function drawPair(c, f, t, o = {}) {
  const [p, q] = f.pair, k = f.act, one = { ...p, id: f.id }, two = { ...q, id: f.id + 7 }, X = 21, draw = (d, x, more, face) => { c.save(); c.translate(x, 0); drawFriend(c, d, t + (x > 0 ? 0.4 : 0), { ...o, ...more, face }); c.restore(); };
  const set = (l, r, fl = 1, fr = -1) => { draw({ ...one, act: l }, -X, {}, fl); draw({ ...two, act: r }, X, {}, fr); };
  if (o.run || o.wave) { set('idle', 'idle', o.face || 1, o.wave ? -1 : o.face || 1); if (o.wave) return; }
  else if (k === 'shareS') set('give', 'give'); else if (k === 'shareU' || k === 'twoUmbrella_a') { rain(c, t, 46, -128); set('hug', 'hug'); } else if (k === 'sing') set('sing', 'sing'); else if (k === 'map' || k === 'twoBook_a') set('look', 'look');
  else if (k === 'twoUmbrella_b') { rain(c, t, 48, -126); set('hug', 'wet', 1, 1); } else if (k === 'twoBook_b') set('readB', 'dozeB', -1, 1); else if (k === 'twoTalk_a') set('chat', 'chat'); else if (k === 'twoTalk_b') set('cross', 'cross', -1, 1); else set('idle', 'idle');
  if (k === 'shareS') { const s = Math.sin(t * 3) * 1.5; at(c, -9, -33 + s, -0.15, 1, () => P.sandwich(c)); at(c, 10, -33 - s, 0.15, 1, () => P.sandwich(c)); }
  if (k === 'shareU' || k === 'twoUmbrella_a') at(c, 0, -83, 0, 1.36, () => P.umbrella(c)); if (k === 'twoUmbrella_b') at(c, -26, -84, -0.05, 0.95, () => P.umbrella(c));
  if (k === 'sing') { notes(c, t, -8, -84, 3); at(c, 0, -30, 0, 1, () => { line(c, [[0, 2], [0, 30]], 3.4, '#4a5260'); blob(c, 0, -2, 5.5, 6.5, '#cfd8e4'); }); }
  if (k === 'map') at(c, 0, -28, 0, 1.12, () => P.map(c)); if (k === 'twoBook_a') at(c, 0, -29, 0, 1.18, () => P.book(c, t));
  if (k === 'twoTalk_a') for (const s of [-1, 1]) { const on = Math.sin(t * 2.6) * s > 0; c.globalAlpha = on ? 1 : 0.4; box(c, s * 20 - 15, -114, 30, 20, 8, '#fffdf2'); poly(c, [[s * 20 - 4, -95], [s * 20 + 4, -95], [s * 20, -87]], '#fffdf2', 1.4); for (let i = -1; i < 2; i++) blob(c, s * 20 + i * 7, -104 + (on ? Math.sin(t * 9 + i) * 2 : 0), 2.4, 2.4, INK, 0); c.globalAlpha = 1; }
  if (k === 'twoTalk_b') at(c, 0, -98 + Math.sin(t * 2) * 1.5, 0, 1, () => { blob(c, -9, 0, 9, 7, '#6a7288', 0); blob(c, 9, 0, 10, 8, '#6a7288', 0); blob(c, 0, -5, 9, 8, '#7a839a', 0); poly(c, [[0, 3], [7, 3], [2, 11], [7, 11], [-3, 22], [0, 13], [-5, 13]], '#ffd23a', 1.4); });
}
Object.assign(ACT, { idle: { hands: down }, give: { hands: [[13, -30], [-13, -20]], happy: true, mouth: 'chew' }, hug: { hands: [[14, -34], [-12, -22]], happy: true }, sing: { hands: [[18, -34], [-17, -30]], mouth: 'sing' }, look: { hands: [[14, -24], [-8, -22]], eyes: 'down' }, wet: { hands: [[14, -30], [-14, -30]], mouth: 'sad', eyes: 'sad', wet: true },
  readB: { like: null, hands: [[24, -27], [-10, -26]], eyes: 'down', over: (c, t) => at(c, 7, -31, 0, 1, () => P.book(c, t)) }, dozeB: { hands: [[13, -18], [-6, -18]], eyes: 'shut', sit: true, tilt: 0.18, over: (c, t, f, face) => zzz(c, t, 14, -74, face) }, chat: { hands: [[16, -32], [-15, -20]], mouth: 'talk' }, cross: { hands: [[-6, -31], [7, -29]], mouth: 'sad', eyes: 'sad' } });
export const figure = (c, f, t, o) => (f.pair ? drawPair(c, f, t, o) : drawFriend(c, f, t, o));

// ---------------------------------------------------------------- the forest
function hide(c, kind, x, y, t, shake, i) {
  const s = Math.sin(t * 26) * shake * 2.4, w = Math.sin(t * 0.9 + i) * 1.1; c.save(); c.translate(x, y); c.fillStyle = 'rgba(8,20,12,.3)'; c.beginPath(); c.ellipse(0, 1, 38, 8, 0, 0, TAU); c.fill();
  if (M3.has('to_crown')) { const flip = i % 2 ? -1 : 1; c.scale(flip, 1); if (kind === 'tree') { M3.pic(c, 'to_trunk'); M3.pic(c, 'to_crown', (s + w) * flip, 0); } else M3.pic(c, kind === 'bush' ? 'to_bush' : 'to_rock', s * (kind === 'bush' ? 1 : 0.4) * flip, 0); c.restore(); return; }
  if (kind === 'tree') {
    c.beginPath(); c.moveTo(-24, 3); c.quadraticCurveTo(-15, -18, -16, -62); c.lineTo(16, -62); c.quadraticCurveTo(15, -18, 25, 3); c.quadraticCurveTo(8, -3, 0, 4); c.quadraticCurveTo(-9, -3, -24, 3); c.fillStyle = '#8a5c38'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
    line(c, [[-7, -50], [-9, -20]], 2.4, '#6a4226'); line(c, [[6, -46], [8, -14]], 2.4, '#6a4226'); blob(c, 0, -34, 4.6, 6, '#5a3820', 1.6);
    c.translate(s + w, 0); for (const [dx, dy, r, col] of [[-25, -70, 21, '#2f7a48'], [25, -70, 21, '#2f7a48'], [-12, -86, 22, '#3a8f54'], [14, -86, 22, '#3a8f54'], [0, -72, 21, '#46a262']]) blob(c, dx, dy, r, r * 0.86, col, 0);
    c.lineWidth = 2; for (const [dx, dy] of [[-22, -76], [-4, -92], [16, -84], [2, -70], [27, -66]]) curl(c, dx, dy, 6, 2.2, '#7cc880', Math.PI * 1.1, Math.PI * 1.8);
  } else if (kind === 'bush') {
    c.translate(s, 0); for (const [dx, dy, r, col] of [[-27, -16, 18, '#2f7f44'], [27, -16, 18, '#2f7f44'], [-12, -30, 21, '#3a9650'], [13, -30, 21, '#3a9650'], [0, -16, 22, '#48a85c']]) blob(c, dx, dy, r, r * 0.95, col, 0);
    for (const [dx, dy] of [[-26, -20], [-10, -38], [12, -34], [26, -18], [1, -16]]) { curl(c, dx, dy, 5.5, 2.2, '#86d08a', Math.PI * 1.1, Math.PI * 1.8); blob(c, dx + 6, dy + 8, 3, 3, i % 2 ? '#e8485a' : '#f7a8d0', 1); }
    line(c, [[-42, 1], [42, 1]], 3, '#2a6a3a');
  } else {
    c.beginPath(); c.moveTo(-40, 3); c.quadraticCurveTo(-42, -26, -20, -44); c.quadraticCurveTo(-2, -58, 18, -46); c.quadraticCurveTo(42, -30, 40, 3); c.closePath(); c.fillStyle = '#8b93a4'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
    line(c, [[-20, -36], [-6, -46], [10, -44]], 4, '#b8c0ce'); line(c, [[10, -28], [18, -16], [15, -6]], 2.2, '#626a7c'); c.save(); c.translate(s * 0.4, 0); for (const [dx, dy, r] of [[-24, -4, 9], [-12, -1, 7], [28, -3, 8]]) blob(c, dx, dy, r, r * 0.7, '#5aa858', 0); c.restore();
  }
  c.restore();
}
function drawFire(c, t, big) {
  const { x, y } = FIRE; if (!M3.pic(c, 'to_logs', x, y + 4)) for (const [a, dx] of [[0.32, -2], [-0.32, 2]]) at(c, x + dx, y + 2, a, 1, () => { box(c, -24, -5, 48, 10, 5, '#7a4a26'); blob(c, 24, 0, 4, 5, '#d8a868', 1.6); });
  for (const [k, col, w] of [[1, '#ff7a1e', 17], [0.74, '#ffb02a', 12], [0.44, '#fff0a0', 7]]) { const h = (30 + big * 26) * k, s = Math.sin(t * 9 + k * 5) * 4; c.beginPath(); c.moveTo(x - w, y - 2); c.quadraticCurveTo(x - w * 1.2, y - h * 0.5, x + s, y - h - Math.abs(Math.sin(t * 7 + k)) * 6); c.quadraticCurveTo(x + w * 1.25, y - h * 0.45, x + w, y - 2); c.closePath(); c.fillStyle = col; c.fill(); }
  for (let i = 0; i < 5; i++) { const k = (t * 0.6 + i * 0.21) % 1; c.globalAlpha = 1 - k; blob(c, x + Math.sin(i * 9 + t) * 14, y - 26 - k * 60, 1.8, 1.8, '#ffd070', 0); } c.globalAlpha = 1;
}
/** The jar of the prize: a light for every friend found, a mark at the number that wins it. */
function drawJar(c, x, y, n, need, t) {
  if (n) { const g = c.createRadialGradient(x, y - 18, 4, x, y - 18, 24 + n * 3); g.addColorStop(0, `rgba(255,236,120,${0.2 + n * 0.05})`); g.addColorStop(1, 'rgba(255,230,110,0)'); c.fillStyle = g; c.fillRect(x - 54, y - 72, 108, 108); }
  if (!M3.pic(c, 'to_jar', x, y + 1)) { rr(c, x - 19, y - 41, 38, 43, 9); c.fillStyle = 'rgba(206,232,255,.26)'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#dcefff'; c.stroke(); box(c, x - 15, y - 50, 30, 9, 3, '#b87a3a'); }
  for (let i = 0; i < CLUES; i++) { const px = x - 11 + (i % 3) * 11 + (i > 5 ? 5 : 0), py = y - 6 - Math.floor(i / 3) * 11; if (i < n) { const k = 0.7 + 0.3 * Math.sin(t * 4 + i * 1.7); c.globalAlpha = 0.45; blob(c, px + Math.sin(t * 2 + i) * 1.6, py + Math.cos(t * 2.3 + i) * 1.6, 5.6, 5.6, '#fff08a', 0); c.globalAlpha = k; blob(c, px + Math.sin(t * 2 + i) * 1.6, py + Math.cos(t * 2.3 + i) * 1.6, 3.2, 3.2, '#fffbd0', 0); c.globalAlpha = 1; } else { c.globalAlpha = i < need ? 0.75 : 0.3; c.beginPath(); c.arc(px, py, 2.6, 0, TAU); c.lineWidth = 1.4; c.strokeStyle = '#fff6c0'; c.stroke(); c.globalAlpha = 1; } }
}
/** A heap of autumn leaves over the hidden end of a sentence, from (x, y) to the right. */
function leaves(c, x, y, w, t) {
  rr(c, x, y - 13, w, 27, 9); c.fillStyle = '#ecd9ae'; c.fill(); const cols = ['#e07a2a', '#c8442e', '#e8b030', '#8a9a3a', '#d8602a'], n = Math.round(w / 15);
  for (let i = 0; i < n; i++) at(c, x + 9 + i * (w - 18) / (n - 1), y + (i % 2 ? 4 : -4) + Math.sin(t * 2 + i) * 0.8, (i * 2.4) % 6 + Math.sin(t * 1.4 + i * 2) * 0.12, 1, () => leaf(c, cols[i % 5]));
}
function leaf(c, col, s = 1) { c.beginPath(); c.moveTo(-11 * s, 0); c.quadraticCurveTo(-2 * s, -10 * s, 11 * s, 0); c.quadraticCurveTo(-2 * s, 10 * s, -11 * s, 0); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); line(c, [[-14 * s, 0], [6 * s, 0]], 1.4, INK); }
/** A cream label with ink letters, its middle at (x, y); tail: the point it speaks from. */
function label(c, s, x, y, size = 16, tail = null, col = '#fff8e2') { const font = `800 ${size}px sans-serif`; c.font = font; const w = c.measureText(s).width + 22, h = size + 14, px = clamp(x, w / 2 + 6, W - w / 2 - 6); box(c, px - w / 2, y - h / 2, w, h, 10, col, 2.4); if (tail) { const k = clamp(tail[0], px - w / 2 + 16, px + w / 2 - 16), up = tail[1] < y ? -1 : 1; poly(c, [[k - 7, y + up * (h / 2 - 1)], [k + 7, y + up * (h / 2 - 1)], [k + clamp(tail[0] - k, -8, 8), y + up * (h / 2 + 11)]], col, 0); line(c, [[k - 7, y + up * h / 2], [k + clamp(tail[0] - k, -8, 8), y + up * (h / 2 + 11)], [k + 7, y + up * h / 2]], 2.4, INK); } text(c, s, px, y + 1, font, '#2a1a08'); }
/** The words of a clue that decide: the joining word, or "isn't" and the words about time. */
const hotWords = (q) => (q.join ? [q.join] : [...((q.tests || []).some((x) => x.neg) ? ["isn't"] : []), ...(q.lure && !q.trait ? ['tomorrow', 'now'] : [])]);
/** The most light that was left after a won night since the game was opened: a number to beat. */
let best = 0;
const makeLayer = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };

// ================================================================ the game
/** opt: for the game with levels (ui/deep/torch.js): first: one easy try before the night, slow: the battery lasts longer (1 = as always), end(c, t): another card at the end, ear(c): another loudspeaker button. */
export function torchGame(rnd = Math.random, grade = 6, guest = false, opt = {}) {
  const hard = grade >= 8;
  const g = { title: '🔦 Torchlight Tag', music: 'forest', learn: 'reading', aspect: W / H, big: true, tap: true, directTouch: true,
    help: 'Đọc gợi ý, soi đèn tìm đúng bạn: rê chuột, kéo ngón tay, hoặc phím mũi tên / WASD. Đúng bạn thì ĐUỔI THEO cho đầy vòng tròn; nhầm bạn thì thôi, đừng đuổi. ' + (hard ? 'Lá che cuối câu: đoán nhờ từ nối. ' : '') + 'Bắt đom đóm để thêm pin. Phím R: nghe lại, Space: đi tiếp. ' + prizeNote('torch', guest),
    n: 0, right: 0, q: null, phase: 'intro', pt: 0, half: 0, friends: [], fire: [], beam: { x: FIRE.x, y: 436, r: R }, battery: 1, quiet: 0, late: LATE, dark: 0, chase: null, shown: null, over: false, endT: 0, missed: [], seen: [], used: [], flies: [], pops: [], owl: null, owlDone: false, acc: 0, clock: 0, found: 0, calm: 0, seats: [40, 40], turns: 0, moved: false, light: [], again: null, coach: '', trial: !!opt.first, chased: 0 };
  let clues = [], ptr = null, hover = null, finger = false, runUp = 0, downAt = null, base = null, layer = null, from = null, leafAt = null;
  const mid = (fr) => [fr.x, fr.y - TALL], away = (fr) => Math.hypot(fr.x - g.beam.x, fr.y - TALL - g.beam.y), between = ([a, b]) => a + rnd() * (b - a);
  const place = (fr, i, side = fr.side) => [clamp(SPOTS[i][0] + side * (SIDE + (fr.f.pair ? 14 : 0)), fr.f.pair ? 48 : 34, W - (fr.f.pair ? 48 : 34)), SPOTS[i][1] + 5];
  const EDGE = (i) => (SPOTS[i][0] < 100 ? 1 : SPOTS[i][0] > 460 ? -1 : 0);
  /** The side of a hiding place that keeps a friend clear of the others; both are free: either one. */
  const sideAt = (i, me, others) => { if (EDGE(i)) return EDGE(i); const room = [-1, 1].map((s) => { const [x, y] = place(me, i, s); return Math.min(120, ...others.filter((o) => o !== me).map((o) => { const [a, b] = o.spot === o.home ? place(o, o.home) : [o.x, o.y]; return Math.hypot(a - x, (b - y) * 1.4) - (o.f.pair || me.f.pair ? 16 : 0); })); }); return Math.abs(room[0] - room[1]) < 12 ? (rnd() < 0.5 ? -1 : 1) : room[0] > room[1] ? -1 : 1; };
  /** The side of its home with more room when every friend stands outside. */
  const roomy = (me) => { if (EDGE(me.home)) return EDGE(me.home); const free = (s) => { const [x, y] = place(me, me.home, s); return Math.min(...g.friends.filter((o) => o !== me).map((o) => { const [a, b] = place(o, o.home); return Math.hypot(a - x, (b - y) * 1.4) - (o.f.pair || me.f.pair ? 16 : 0); })); }; return free(-me.side) > free(me.side) + 4 ? -me.side : me.side; };
  const busy = (i, me) => g.friends.some((fr) => fr !== me && (fr.home === i || fr.spot === i));
  const pickOne = (list) => list[Math.floor(rnd() * list.length)];
  const pop = (x, y, kind, n = 10) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, s = 40 + rnd() * 110; g.pops.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, t: 0.5 + rnd() * 0.5, kind }); } };

  // ---------------- the parts of a night
  /** The first try: four friends, one of them fits; the whole clue is shown and the battery waits. */
  const easy = (h) => { const q = h.clues.find((x) => !x.pair) || h.clues[0], me = h.cast.find((f) => f.id === q.target), trap = traps(q, h.cast).slice(0, 1); h.clues = [{ ...q, head: null }]; h.cast = [me, ...trap, ...h.cast.filter((f) => f !== me && !trap.includes(f))].slice(0, 4).sort((a, b) => a.id - b.id); };
  const newHalf = () => {
    const h = torchHalf(g.half, grade, rnd, { missed: g.missed, used: g.used, seen: g.seen, ...(g.half ? { turns: 3 - g.turns } : {}) }), homes = homesFor(h.cast.length, rnd); if (g.trial) easy(h); clues = h.clues; g.turns = h.turns || 0; g.battery = 1; if (!ptr) Object.assign(g.beam, { x: FIRE.x, y: 436 }); if (hard) g.seen.push(...h.clues.map((q) => q.scene));
    for (const fr of g.friends) { fr.mode = 'leave'; fr.to = [fr.x < W / 2 ? -60 : W + 60, fr.y]; fr.out = 1; }
    g.leavers = g.friends; g.friends = h.cast.map((f, k) => { const i = homes[k], fr = { f, home: i, spot: i, side: EDGE(i) || 1, face: 1, ring: 0, dashes: 0, lost: 9, out: 1, show: true, timer: between(OUT) * rnd(), mode: 'arrive', shake: 0 }; const a = (k + 0.5) / h.cast.length * Math.PI; fr.from = [FIRE.x + Math.cos(a) * 150, FIRE.y - 10 - Math.sin(a) * 26]; [fr.x, fr.y] = fr.from; return fr; });
    g.friends.forEach((fr, k) => { fr.side = sideAt(fr.home, fr, g.friends.filter((o, j) => j < k || EDGE(o.home))); }); for (let k = 0; k < 3; k++) for (const fr of g.friends) fr.side = roomy(fr);
    g.phase = 'intro'; g.pt = 0; g.q = null; g.chase = null; say(g, g.trial ? 'Try it once. Four are hiding!' : g.half ? 'New friends are hiding now!' : 'Eight are hiding. Look where they go!');
  };
  const nextClue = () => {
    if (g.n === HALF && !g.half) { g.light.push(g.battery); g.half = 1; newHalf(); return; }
    if (g.n >= CLUES) { finish(); return; }
    if (g.phase === 'intro') for (const fr of g.friends) { fr.show = rnd() < 0.6; fr.timer = between(fr.show ? OUT : IN) * rnd(); }
    g.q = clues[g.n - (g.half ? HALF : 0)]; g.phase = 'seek'; g.pt = 0; g.shown = null; g.battery = Math.max(LEAST, g.battery); g.late = LATE; g.chase = null; g.moved = false; from = hover; g.lv = level(g.n, grade); g.quiet = g.trial ? 1e6 : quiet(g.q.text, readTime(g.q.text)); g.look = g.q.lure && !g.q.trait ? 2.1 : hard || g.q.pair ? 1.9 : STILL;
    for (const fr of g.friends) { fr.ring = 0; fr.dashes = 0; fr.slips = 0; fr.mark = null; if (fr.mode === 'away') { fr.lost = 9; } } g.owlDone = !g.lv.owl; g.owl = null; say(g, g.q.head ? `${g.q.head.replace(/,$/, '')}...` : g.q.text);
  };
  const seats2 = [205, 355, 150, 410, 95, 465];
  const finish = () => {      // everybody comes to the fire; a sentence that was missed is shown once more
    g.light.push(g.battery); g.over = true; g.q = null; g.chase = null; g.left = Math.round((g.light[0] + g.light[1]) * 50); g.record = best; const win = g.right >= PRIZES.torch.score; if (win) best = Math.max(best, g.left);
    g.friends.forEach((fr, i) => { fr.mode = 'toFire'; fr.star = true; fr.back = true; fr.out = 1; fr.pause = 0; fr.to = [seats2[i] ?? 280, FIRE.y - 36]; g.fire.push(fr); }); g.friends = []; g.endStay = g.again ? 1.5 + stay(g.again.text, readTime(g.again.text)) : 4; if (g.again) say(g, g.again.text); sfx(win ? 'fanfare' : 'correct');
  };
  const toFire = (fr, star) => { g.friends = g.friends.filter((x) => x !== fr); fr.mode = 'toFire'; fr.star = star; fr.ring = 0; fr.out = 1; const d = g.seats[0] <= g.seats[1] ? 0 : 1, w = fr.f.pair ? 56 : 39; fr.to = [FIRE.x + (d ? 1 : -1) * (g.seats[d] + w / 2), FIRE.y + 8 - (g.fire.length % 4 > 1 ? 3 : 0)]; g.seats[d] += w; g.fire.push(fr); g.used.push(...(fr.f.pair || [fr.f]).map((p) => p.name)); };
  const target = () => g.friends.find((fr) => fr.f.id === g.q.target);
  const miss = () => { if (g.trial) return; g.missed.push(g.q.kind); g.again = g.again || g.q; };
  const reveal = () => { if (g.q.head && leafAt) for (let i = 0; i < 12; i++) g.pops.push({ x: leafAt[0] + rnd() * leafAt[2], y: leafAt[1], vx: (rnd() - 0.4) * 190, vy: -30 - rnd() * 60, t: 0.9 + rnd() * 0.5, kind: 'leaf', a: rnd() * 6, col: ['#e07a2a', '#c8442e', '#e8b030', '#8a9a3a'][i % 4] }); };
  /** After a mistake the two friends are compared, so nobody may stand in front of the right one. */
  const apart = (who, right) => {
    const [rx, ry] = [right.x, right.y], need = 125 + (who.f.pair ? 14 : 0) + (right.f.pair ? 14 : 0), ok = ([x, y]) => Math.hypot(x - rx, y - ry) >= need; for (const o of g.friends) if (o !== who && o !== right) { o.ring = 0; if (Math.hypot(o.x - rx, o.y - ry) < 105 || Math.hypot(o.x - who.x, o.y - who.y) < 70) o.show = false; }
    if (who === right || ok([who.x, who.y])) return; const list = SPOTS.map((_, i) => i).filter((i) => i === who.home || !busy(i, who)).map((i) => [i, place(who, i, EDGE(i) || (rx > SPOTS[i][0] ? -1 : 1))]).filter(([, q]) => ok(q)).sort((a, b) => Math.hypot(a[1][0] - who.x, a[1][1] - who.y) - Math.hypot(b[1][0] - who.x, b[1][1] - who.y)); if (list.length) { who.mode = 'aside'; who.spot = list[0][0]; who.to = list[0][1]; }
  };
  /** Seconds the end of a sentence stays after a right answer: the leaves blow away first, then every new word is read. */
  const ending = (q) => 1.4 + (q.text.split(' ').length - q.head.split(' ').length) * 0.5;
  const judge = (fr) => {
    const ok = fr.f.id === g.q.target, right = target(); fr.ring = 0; g.chase = null; g.phase = 'shown'; g.shownAt = g.clock; reveal();
    if (ok) { if (!g.trial) g.right += 1; const l = fr.f.pair ? `You found us! We're ${fr.f.name}.` : `You found me! I'm ${fr.f.name}.`; g.shown = { ok, who: fr, ...hold(g.q.head ? 2.6 : 1.9, l) }; if (g.q.head) g.shown.t = Math.max(g.shown.t, ending(g.q)); say(g, l); sfx('correct'); pop(fr.x, fr.y - TALL, 'star', 16); toFire(fr, true); return; }
    miss(); const l = wrongLine(g.q, fr.f); g.shown = { ok, who: fr, right, min: 2.2, t: stay(l, readTime(l)) }; say(g, l); sfx('wrong'); pop(fr.x, fr.y - TALL, 'dust', 8); stepOut(right); apart(fr, right);
  };
  const stepOut = (fr) => { fr.mode = 'wave'; fr.show = true; fr.pause = 0; fr.out = 1; fr.spot = fr.home; [fr.x, fr.y] = place(fr, fr.home); };
  const tooLate = () => { const fr = target(); g.phase = 'shown'; g.shownAt = g.clock; miss(); reveal(); g.chase = null; const l = fr.f.pair ? 'Here we are! Read the clue again and look at us.' : 'Here I am! Read the clue again and look at me.'; g.shown = { ok: false, who: fr, right: fr, min: 2.2, t: stay(`${l} ${g.q.text}`, readTime(l)) }; say(g, l); stepOut(fr); apart(fr, fr); };
  // ---------------- one small step
  const run = (fr, to, v, h) => { const dx = to[0] - fr.x, dy = to[1] - fr.y, d = Math.hypot(dx, dy); if (Math.abs(dx) > 3) fr.face = dx > 0 ? 1 : -1; if (d <= v * h) { fr.x = to[0]; fr.y = to[1]; return true; } fr.x += dx / d * v * h; fr.y += dy / d * v * h; if (rnd() < h * 9) g.pops.push({ x: fr.x - fr.face * 8, y: fr.y - 2, vx: -fr.face * 20, vy: -18, t: 0.4, kind: 'dust' }); return false; };
  const dash = (fr) => {
    // a free place 130 to 300 away and outside the still beam; when all are taken, the free one farthest from the light
    const list = SPOTS.map((_, i) => i).filter((i) => i !== fr.spot && (!busy(i, fr) || i === fr.home)).map((i) => { const side = sideAt(i, fr, g.friends), [x, y] = place(fr, i, side); return { i, side, d: Math.hypot(x - fr.x, y - fr.y), b: Math.hypot(x - g.beam.x, y - TALL - g.beam.y) }; });
    const good = list.filter((o) => o.d >= 130 && o.d <= 300 && o.b >= 115), { i, side } = good.length ? good[Math.floor(rnd() * good.length)] : list.reduce((a, o) => (o.b > a.b ? o : a));
    fr.dashes += 1; if (fr.dashes === 1 && !g.trial && g.q && fr.f.id !== g.q.target && fr.chasedAt !== g.n) { fr.chasedAt = g.n; g.chased += 1; } fr.spot = i; fr.mark = [g.beam.x, g.beam.y]; fr.to = place(fr, i, side); fr.path = [fr.to]; fr.next = side; fr.mode = 'dash'; twist(fr, (fr.slips || 0) < 2 && g.lv.twist[fr.dashes - 1], good.length ? good : list, i); fr.giggle = 0.9; sfx('swish'); pop(fr.x, fr.y - 4, 'dust', 6);
  };
  /** A friend who got away runs a little slower the next time, so nobody is stuck on one clue. */
  const gentle = (fr) => Math.max(0.55, 1 - 0.15 * (fr.slips || 0));
  /** What a runner does on the way: slips behind something and comes out again, or runs one way and doubles back. */
  const twist = (fr, kind, good, i) => {
    if (!kind) return; const far2 = (x, y, q) => Math.hypot(x - q[0], y - q[1]);
    if (kind === 'duck' && !fr.f.pair) { const via = SPOTS.map((_, j) => j).filter((j) => j !== i && j !== fr.spot && !busy(j, fr) && far2(SPOTS[j][0], SPOTS[j][1], [fr.x, fr.y]) > 70 && far2(SPOTS[j][0], SPOTS[j][1], [fr.x, fr.y]) < 250 && far2(SPOTS[j][0], SPOTS[j][1], fr.to) > 85 && far2(SPOTS[j][0], SPOTS[j][1], fr.to) < 290); if (via.length) { const j = pickOne(via); fr.via = j; fr.path = [[SPOTS[j][0], SPOTS[j][1] - 1, true], fr.to]; return; } }
    const other = good.filter((o) => o.i !== i); if (!other.length) return; const [x, y] = place(fr, pickOne(other).i), d = Math.max(1, far2(x, y, [fr.x, fr.y])), k = Math.min(1, clamp(d * 0.5, 60, 105) / d); fr.path = [[mix(fr.x, x, k), mix(fr.y, y, k)], fr.to];
  };
  const live = (fr, h) => {
    if (fr.bye > 0) fr.bye -= h;
    fr.giggle = Math.max(0, (fr.giggle || 0) - h); fr.shake = Math.max(0, fr.shake - h * 2.5); const lit = g.chase === fr;
    if (fr.mode === 'home') {
      if (lit || fr.ring > 0.02 || g.phase !== 'seek') { if (lit) fr.show = true; } else if ((fr.timer -= h) <= 0) { fr.show = !fr.show; fr.timer = between(fr.show ? OUT : IN); fr.shake = 1; if (fr.show && fr.dashes === 0) fr.side = sideAt(fr.home, fr, g.friends); }
      fr.out = clamp(fr.out + (fr.show ? h : -h) / 0.26, 0, 1); const [px, py] = place(fr, fr.home), k = ease(fr.out); fr.x = mix(SPOTS[fr.home][0], px, k); fr.y = mix(SPOTS[fr.home][1] - 2, py, k); if (fr.out > 0.3) fr.face = fr.side;
    } else if (fr.mode === 'dash') {
      if (fr.pause > 0) { fr.pause -= h; fr.out = Math.max(0, fr.out - h / 0.14); if (fr.pause <= 0) { sfx('swish'); fr.giggle = 0.8; pop(fr.x, fr.y - 30, 'leaf', 5); } }
      else { fr.out = Math.min(1, fr.out + h / 0.14); if (run(fr, fr.path[0], g.lv.speed * gentle(fr), h)) { const p = fr.path.shift(); if (!fr.path.length) { fr.mode = 'away'; fr.face = fr.next; fr.shake = 1; } else if (p[2]) fr.pause = 0.8; } }
    } else if (fr.mode === 'aside') { fr.out = 1; if (run(fr, fr.to, 260, h)) { fr.mode = 'away'; fr.face = fr.x < W / 2 ? 1 : -1; } }
    else if (fr.mode === 'back') { if (run(fr, place(fr, fr.home), 190, h)) { fr.mode = 'home'; fr.spot = fr.home; fr.show = true; fr.timer = between(OUT); fr.dashes = 0; fr.ring = 0; } }
    if (g.phase !== 'seek') return;
    fr.lost = lit ? 0 : fr.lost + h; if (!lit && fr.lost > 0.5) fr.ring = Math.max(0, fr.ring - 0.5 * h);
    if (!lit && fr.ring <= 0 && fr.mode === 'home') fr.dashes = 0;
    if (!lit && fr.mode === 'away' && fr.lost > (g.n < 4 ? 1.9 : 1.4)) { fr.mode = 'back'; fr.spot = fr.home; fr.bye = 1.1; fr.slips = (fr.slips || 0) + 1; }
  };
  const moveBeam = (h, held) => {
    let dx = 0, dy = 0; for (const code of held) if (MOVE[code]) { dx += MOVE[code][0]; dy += MOVE[code][1]; } dx = Math.sign(dx); dy = Math.sign(dy); const b = g.beam;
    if (dx || dy) { ptr = null; if (g.phase === 'seek') g.moved = true; if (g.owl) g.owl.back = null; runUp = Math.min(1, runUp + h / 0.32); const v = mix(110, 330, runUp) * (dx && dy ? 0.72 : 1); b.x += dx * v * h; b.y += dy * v * h; }
    else { runUp = 0; const home = g.owl && g.owl.t >= 3.5 && !ptr && g.owl.back; if (home) { const k = 1 - Math.exp(-4 * h); b.x += (home[0] - b.x) * k; b.y += (home[1] - b.y) * k; } if (ptr) { const k = 1 - Math.exp(-22 * h); b.x += (ptr[0] - b.x) * k; b.y += (ptr[1] - b.y) * k; } }
    b.x = clamp(b.x, 16, W - 16); b.y = clamp(b.y, TOP + 6, H - 40); b.r += ((g.battery > 0 || g.phase !== 'seek' ? R : R_LOW) - b.r) * Math.min(1, h * 4);
  };
  const owlStep = (h) => {      // the owl takes the light for a moment and flies it over the forest
    const o = g.owl, b = g.beam; o.t += h; if (o.t > 0.85 && o.t < 0.9 && g.chase && g.chase.dashes) o.t = 0.85;      // it waits politely while a friend is being chased
    if (o.t < 0.9) { const k = ease(o.t / 0.9); o.x = mix(o.from[0], b.x, k); o.y = Math.max(TOP + 38, mix(o.from[1], b.y - 36, k)); return; }
    if (o.t < 3.5) { const k = (o.t - 0.9) / 2.6 * (o.path.length - 1), i = Math.min(o.path.length - 2, Math.floor(k)), u = ease(k - i); b.x = mix(o.path[i][0], o.path[i + 1][0], u); b.y = mix(o.path[i][1], o.path[i + 1][1], u); o.x = b.x; o.y = Math.max(TOP + 38, b.y - 36); return; }
    o.x += 200 * h; o.y -= 150 * h; if (o.t > 5.2) g.owl = null;
  };
  const coachLine = () => { if (g.phase !== 'seek' || g.over || g.n > 1) return ''; const fr = g.chase; return fr && fr.dashes ? 'Right friend? Follow!   Wrong friend? Let go!' : fr ? 'Is this the friend in the clue?' : g.moved ? 'Hold your light on a friend.' : g.q.head ? 'Leaves hide the end. Which friend finishes it?' : 'Read the clue. Then move your light.'; };
  const step = (h, held) => {
    g.clock += h; g.pt += h; rest(g, h); for (const p of g.pops) { p.t -= h; p.x += p.vx * h; p.y += p.vy * h; p.vy += (p.kind === 'dust' ? -10 : p.kind === 'leaf' ? 130 : 90) * h; } g.pops = g.pops.filter((p) => p.t > 0).slice(-90);
    g.found += (g.right - g.found) * Math.min(1, h * 2); const taken = g.owl && g.owl.t >= 0.9 && g.owl.t < 3.5; if (!taken) moveBeam(h, held);
    for (const fr of g.fire) if (fr.mode === 'toFire' && run(fr, fr.to, 230, h)) { fr.mode = 'seat'; fr.face = fr.x < FIRE.x ? 1 : -1; sfx('tick'); }
    for (const fr of g.leavers || []) run(fr, fr.to, 230, h);
    if (g.over) { g.endT += h; g.dark = Math.max(0.28, g.dark - h * 0.6); return; }
    if (g.phase === 'intro') {
      if (g.pt > 0.9) for (const fr of g.friends) { const to = place(fr, fr.home); if (fr.mode === 'arrive') { fr.v = fr.v || Math.hypot(to[0] - fr.x, to[1] - fr.y) / (1.1 + rnd() * 0.6); if (run(fr, to, fr.v, h)) { fr.mode = 'home'; fr.face = fr.side; fr.show = true; fr.shake = 1; } } else live(fr, h); }
      g.dark = g.half && g.pt < 0.7 ? Math.max(0, g.dark - h * 1.6) : g.pt > INTRO - 1.1 ? Math.min(1, g.dark + h) : Math.max(0, g.dark - h); if (g.pt > INTRO) { for (const fr of g.friends) if (fr.mode === 'arrive') { fr.mode = 'home'; [fr.x, fr.y] = place(fr, fr.home); } g.leavers = []; g.dark = g.trial ? 0.6 : 1; nextClue(); } return;
    }
    for (const fr of g.friends) live(fr, h);
    if (g.phase === 'shown') { if (!wane(g, h)) return; const s = g.shown; g.shown = null; if (s.right) toFire(s.right, false); if (!s.ok && s.who !== s.right && s.who.mode !== 'home') { s.who.mode = 'back'; s.who.spot = s.who.home; } if (g.trial) { Object.assign(g, { trial: false, seen: [], used: [], turns: 0, seats: [40, 40] }); newHalf(); g.leavers = [...g.leavers, ...g.fire]; for (const x of g.fire) { x.mode = 'leave'; x.to = [x.x < W / 2 ? -60 : W + 60, x.y]; } g.fire = []; return; } g.n += 1; nextClue(); return; }
    // whose ring fills: the friend being chased keeps the light while near it, else the nearest one who is out
    if (g.owl) owlStep(h); let near = null; if (!taken && g.moved) { let close = LIT; for (const fr of g.friends) if (fr.out > 0.6 && fr.mode !== 'back') { const d = away(fr); if (d < close) { close = d; near = fr; } } const old = g.chase; if (old && old.dashes && old.mode !== 'back' && away(old) < Math.min((g.lv.keep + 5 * Math.min(3, old.slips || 0)) * (g.beam.r / R), near ? close + 24 : W)) near = old; } g.chase = near;
    if (near) {
      near.lost = 0; const still = near.dashes === 0; if (near.out > 0.6) near.ring += h * (still ? FIRST / g.look : (1 - FIRST) / CHASE);
      if (still && near.ring >= FIRST) { near.ring = FIRST; dash(near); } else if (near.dashes === 1 && g.lv.dashes > 1 && near.ring >= SECOND && near.mode === 'away') dash(near);
      if (near.dashes === 1 && g.lv.dashes > 1) near.ring = Math.min(near.ring, 0.9); if (near.mode === 'dash') near.ring = Math.min(near.ring, 0.97); if (near.mark && Math.hypot(g.beam.x - near.mark[0], g.beam.y - near.mark[1]) < 55) near.ring = Math.min(near.ring, 0.95);      // only a light that FOLLOWS answers
      if (near.ring >= 1) { judge(near); return; }
    }
    if (g.quiet > 0) g.quiet -= h; if ((g.quiet <= 0 || (near && near.dashes)) && !g.owl && !g.trial) { g.battery = Math.max(0, g.battery - h / (BATTERY * (opt.slow || 1))); if (!g.owlDone && g.quiet <= 0 && g.pt > 1.5 && !(near && near.dashes)) { g.owlDone = true; const path = [[g.beam.x, g.beam.y]]; for (let k = 0; k < 3; k++) { const s = SPOTS[Math.floor(rnd() * SPOTS.length)]; path.push([s[0], s[1] - TALL]); } g.owl = { t: 0, x: -40, y: 120, from: [-40, 120], path, back: path[0] }; sfx('swish'); } }
    if (g.battery <= 0 && !(near && near.dashes)) { g.late -= h; if (g.late <= 0) tooLate(); }
    for (const f of g.flies) { if (f.wait > 0) { f.wait -= h; if (f.wait <= 0) { f.x = 40 + rnd() * 480; f.y = 130 + rnd() * 270; } continue; } f.a += (rnd() - 0.5) * 6 * h; f.x += Math.cos(f.a) * 26 * h; f.y += Math.sin(f.a) * 18 * h; if (f.x < 24 || f.x > W - 24 || f.y < 116 || f.y > 410) f.a += Math.PI * h * 2.4; f.x = clamp(f.x, 20, W - 20); f.y = clamp(f.y, 112, 414);
      if (g.quiet <= 0 && g.battery < 0.97 && !taken && Math.hypot(f.x - g.beam.x, f.y - g.beam.y) < 40) { g.battery = Math.min(1, g.battery + FLY); g.gain = 1; f.wait = 5 + rnd() * 4; sfx('pickup'); pop(f.x, f.y, 'star', 8); } }
    g.gain = Math.max(0, (g.gain || 0) - h);
  };
  for (let i = 0; i < 4; i++) g.flies.push({ x: 60 + i * 140, y: 140 + rnd() * 250, a: rnd() * TAU, wait: 0 });
  newHalf();

  // ---------------- the board's side
  g.update = (dt, held = new Set()) => { g.acc = Math.min(0.3, g.acc + dt); while (g.acc >= STEP - 1e-9) { g.acc -= STEP; step(STEP, held); } g.coach = coachLine(); };
  g.hear = () => again(g);
  g.info = () => (g.q ? `🔦 ${Math.round(g.battery * 100)}% · ` : '') + `${Math.min(g.n + 1, CLUES)}/${CLUES} · ✔ ${g.right}`;
  const onward = () => { if (g.over) { if (g.endT > 1.5) g.endT = 99; return; } if (g.phase === 'intro') { if (g.pt > 0.8) g.pt = Math.max(g.pt, INTRO); return; } if (g.shown) skip(g); };
  // A mouse moves before it presses; a finger presses out of nowhere. The beam sits above a finger, so the hand does not hide the friend.
  g.drag = (x, y) => { if (downAt === null) finger = false; hover = [x, y]; from = from || hover; if (g.phase === 'seek' && Math.hypot(x - from[0], y - from[1]) > 7) g.moved = true; if (downAt && Math.hypot(x - downAt[0], y - downAt[1]) > 12) downAt[3] = true; ptr = [x, finger ? y - 52 : y]; };
  g.down = (x, y) => { if (!hover || Math.hypot(x - hover[0], y - hover[1]) > 8) finger = true; hover = [x, y]; downAt = [x, y, g.clock, false]; if (!inBox(x, y, HEAR_HIT)) { ptr = [x, finger ? y - 52 : y]; if (g.phase === 'seek') g.moved = true; } };
  g.up = (x, y) => { hover = [x, y]; g.press = downAt; downAt = null; };
  g.click = (x, y) => { const p = g.press; g.press = null; if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (p && (p[3] || (g.shown && p[2] <= g.shownAt))) return; onward(); };      // lifting the finger after a chase is not a press
  g.key = (code) => { if (code === 'Space' || code === 'Enter' || code === 'NumpadEnter') onward(); };
  g.done = () => (g.over && g.endT > g.endStay ? { id: 'torch', score: g.right, right: g.right, asked: CLUES, text: `Torchlight Tag: you found ${g.right} of ${CLUES} in the dark!` } : null);

  // ---------------- drawing
  const ground = () => { const cv = makeLayer(W * 2, H * 2), c = cv.getContext('2d'); c.scale(2, 2); const s = c.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#3c5a86'); s.addColorStop(0.2, '#5f8f78'); s.addColorStop(0.27, '#6fae62'); s.addColorStop(1, '#5a9a50'); c.fillStyle = s; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 22; i++) { const x = i * 27 - 8, k = (i * 37) % 23; c.fillStyle = i % 2 ? '#3f7a58' : '#356a50'; c.beginPath(); c.moveTo(x - 18, 128); c.lineTo(x + 2, 66 + k); c.lineTo(x + 22, 128); c.closePath(); c.fill(); }
    c.fillStyle = '#c8a878'; c.beginPath(); c.moveTo(210, H); c.quadraticCurveTo(300, 420, 250, 350); c.quadraticCurveTo(200, 280, 290, 220); c.quadraticCurveTo(330, 180, 290, 128); c.lineTo(312, 128); c.quadraticCurveTo(364, 184, 320, 232); c.quadraticCurveTo(250, 290, 296, 346); c.quadraticCurveTo(350, 420, 350, H); c.closePath(); c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1;
    for (let i = 0; i < 170; i++) { const x = (i * 97.3) % W, y = 134 + ((i * 61.7) % 350); line(c, [[x, y], [x - 2, y - 6]], 1.8, i % 3 ? '#7cc06a' : '#487f42'); line(c, [[x + 2, y], [x + 5, y - 5]], 1.8, '#7cc06a'); if (i % 13 === 0) { blob(c, x + 9, y - 3, 2.8, 2.8, '#fff3c0', 0); blob(c, x + 9, y - 3, 1.2, 1.2, '#f0a030', 0); } } return cv; };
  const drawFr = (c, fr, t) => { const lit = g.chase === fr, s = 0.95 * (fr.mode === 'home' || fr.mode === 'dash' ? mix(0.62, 1, ease(fr.out)) : 1), walk = ['dash', 'back', 'toFire', 'leave', 'aside'].includes(fr.mode) || (fr.mode === 'arrive' && g.pt > 0.9); c.save(); c.translate(fr.x, fr.y); c.scale(s, s * (lit && fr.giggle > 0 && !walk ? 1 + Math.sin(t * 30) * 0.03 : 1)); figure(c, fr.f, t, { face: fr.face, run: walk ? 1 : 0, happy: walk || (fr.giggle > 0) }); c.restore(); };
  const hearthOf = () => 84 + g.found * 6 + (g.over ? 130 : 0);
  const seen = (fr) => g.dark < 0.9 || g.over || fr.mode === 'wave' || away(fr) < g.beam.r + (fr.f.pair ? 52 : 42) || Math.hypot((fr.x - FIRE.x) / 1.9, (fr.y - TALL - FIRE.y) / 0.72) < hearthOf() + 14 || fr.mode === 'toFire' || (g.shown && g.shown.who === fr);
  const plans = () => g.q && g.q.lure && !g.q.trait;
  /** Only one friend shows a plan at a time: the one who is chased, or the one nearest to the light. */
  const speaker = () => g.chase || g.friends.filter((fr) => fr.out > 0.6 && fr.mode !== 'back').reduce((a, fr) => (!a || away(fr) < away(a) ? fr : a), null);
  const bubble = (c, fr, on = clamp((LIT + 26 - away(fr)) / 20, 0, 1) * fr.out) => {      // what this friend is doing tomorrow, beside the ring; only in the light and only when the clue speaks about a plan
    if (on <= 0) return; const w = 84, h = 62, [mx, my] = mid(fr), side = fr.x < 170 ? 1 : fr.x > 390 ? -1 : -fr.face, y = Math.max(TOP + 36, my - 62), gap = Math.max(0, Math.abs(y - my) - h / 2), x = clamp(mx + side * (w / 2 + Math.sqrt(Math.max(0, 66 * 66 - gap * gap))), 48, W - 48); c.save(); c.globalAlpha = on;
    const a = Math.atan2(y + 12 - my, x - side * w * 0.3 - mx); for (const [r, k] of [[47, 3.4], [58, 4.8]]) blob(c, mx + Math.cos(a) * r, my + Math.sin(a) * r, k, k, '#fffdf2', 1.6);
    box(c, x - w / 2, y - h / 2, w, h, 14, '#fffdf2'); text(c, 'Tomorrow', x, y - 19, '800 15px sans-serif', '#7a3a9a'); const k = { violin: 0.72, guitar: 0.72, easel: 0.66, camera: 0.95, cake: 0.7 }, p = { paint: 'easel', photo: 'camera' }[fr.f.plan] || fr.f.plan; at(c, x + (p === 'guitar' || p === 'violin' ? -7 : 0), y + (p === 'easel' || p === 'cake' ? 6 : 11), 0, k[p], () => (p === 'camera' ? P.camera(c, 0, false) : p === 'guitar' ? P.guitar(c) : P[p](c, 0.3))); c.restore();
  };
  const lamp = (d, x, y, r, a = 1, core = 0.55) => { const s = d.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(0,0,0,${a})`); s.addColorStop(core, `rgba(0,0,0,${a * 0.98})`); s.addColorStop(0.86, `rgba(0,0,0,${a * 0.45})`); s.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = s; d.fillRect(x - r, y - r, r * 2, r * 2); };
  const night = (c, t) => {
    if (typeof document === 'undefined') return;
    layer = layer || makeLayer(W, H); const d = layer.getContext('2d'); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.fillStyle = `rgba(9,14,42,${0.9 * g.dark})`; d.fillRect(0, 0, W, H); d.globalCompositeOperation = 'destination-out';
    const hearth = hearthOf() + Math.sin(t * 7) * 3; d.save(); d.translate(FIRE.x, FIRE.y - 14); d.scale(1.9, 0.72); lamp(d, 0, 0, hearth, 0.95, 0.3); d.restore(); for (const f of g.flies) if (!(f.wait > 0)) lamp(d, f.x, f.y, 20, 0.5, 0.1);
    if (!g.over && g.phase !== 'intro') lamp(d, g.beam.x, g.beam.y, g.beam.r * 1.22, 1, 0.62); const s = g.shown; if (s) for (const fr of new Set([s.right, s.who])) if (fr) lamp(d, fr.x, fr.y - TALL, fr === s.right ? 74 : 62, fr === s.right || s.ok ? 1 : 0.85, 0.6);
    c.drawImage(layer, 0, 0, W, H);
  };
  g.draw = (c, w, h, t) => {
    M3.want('b_torch'); base = base || kept(W, H, (d) => { if (!M3.scene(d, 'wood_torch', 0, 0, W, H) && typeof document !== 'undefined') d.drawImage(ground(), 0, 0, W, H); }); base.draw(c); const list = [];
    SPOTS.forEach(([x, y, kind], i) => { const fr = g.friends.find((f) => f.home === i), shake = Math.max(0, ...g.friends.map((f) => (f.pause > 0 && f.via === i ? 0.8 : f.spot === i ? f.shake : 0))); list.push({ y, f: () => hide(c, kind, x, y, t, shake, i) }); if (fr && fr.mode === 'home' && fr.out > 0.04 && seen(fr)) list.push({ y: fr.out < 0.55 ? y - 1 : y + 6, f: () => drawFr(c, fr, t) }); });
    for (const fr of [...g.friends.filter((x) => x.mode !== 'home'), ...g.fire, ...(g.leavers || [])]) if (seen(fr) && fr.out > 0.04) list.push({ y: fr.mode === 'seat' ? (fr.back ? FIRE.y - 20 : FIRE.y + 6) : fr.out < 0.55 ? fr.y - 1 : fr.y + 6, f: () => (fr.mode === 'seat' ? (c.save(), c.translate(fr.x, fr.y), c.scale(0.6, 0.6), figure(c, { ...fr.f, act: 'idle' }, t + fr.f.id, { face: fr.face, happy: fr.star, sit: !g.over, wave: g.over && fr.star }), c.restore()) : drawFr(c, fr, t)) });
    list.push({ y: FIRE.y, f: () => drawFire(c, t, clamp(g.found / CLUES, 0, 1)) }); list.sort((a, b) => a.y - b.y); for (const o of list) o.f();
    night(c, t); const b = g.beam;
    if (!g.over && g.phase !== 'intro') { const s = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r); s.addColorStop(0, 'rgba(255,226,140,.16)'); s.addColorStop(0.8, 'rgba(255,214,110,.1)'); s.addColorStop(1, 'rgba(255,210,100,0)'); c.fillStyle = s; c.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); }
    if (g.lv && g.lv.mist && !g.over && g.phase !== 'intro') for (let i = 0; i < g.lv.mist * 2; i++) { const x = ((t * (9 + i * 2) + i * 197) % (W + 260)) - 130, y = 150 + (i * 83) % 250, s = c.createRadialGradient(0, 0, 0, 0, 0, 1); s.addColorStop(0, 'rgba(214,226,244,.3)'); s.addColorStop(1, 'rgba(214,226,244,0)'); c.save(); c.translate(x, y); c.scale(125, 32); c.fillStyle = s; c.fillRect(-1, -1, 2, 2); c.restore(); }
    for (const f of g.flies) if (!(f.wait > 0)) { const k = 0.6 + 0.4 * Math.sin(t * 5 + f.a); c.globalAlpha = k * 0.4; blob(c, f.x, f.y, 7, 7, '#e8ff8a', 0); c.globalAlpha = 1; blob(c, f.x, f.y, 2.8, 2.8, '#fbffd0', 0); }
    // the ring of the chase, and a frame round the right friend after a mistake
    for (const fr of g.friends) if (fr.ring > 0.03 && g.phase === 'seek' && fr.out > 0.5) { const [x, y] = mid(fr); curl(c, x, y, 55, 11, 'rgba(20,14,40,.6)', 0, TAU); c.setLineDash([3, 9]); curl(c, x, y, 55, 3, 'rgba(255,246,200,.75)', 0, TAU); c.setLineDash([]); curl(c, x, y, 55, 7, fr.dashes ? '#ffd23a' : '#fff1b0', -Math.PI / 2, -Math.PI / 2 + TAU * clamp(fr.ring, 0, 1)); if (fr.giggle > 0) text(c, 'Hee hee!', clamp(x, 40, W - 40), y + 72, '900 17px sans-serif', '#fff6c0'); }
    if (g.shown && g.shown.right) { const [x, y] = mid(g.shown.right), k = 58 + Math.sin(t * 5) * 3; curl(c, x, y, k, 5, '#8af09a', 0, TAU); star(c, x + k * 0.72, y - k * 0.72, 12, '#fff08a'); } if (g.shown && !g.shown.ok && g.shown.who !== g.shown.right) { const [x, y] = mid(g.shown.who); c.setLineDash([9, 8]); curl(c, x, y, 55, 4, '#ff9a7a', 0, TAU); c.setLineDash([]); }
    const lit = plans() && g.phase === 'seek' && speaker(); if (lit && lit.f.plan) bubble(c, lit); if (plans() && g.shown && !g.shown.ok) for (const fr of new Set([g.shown.right, g.shown.who])) if (fr.f.plan) bubble(c, fr, 1);
    for (const fr of g.friends) if (fr.bye > 0 && seen(fr)) label(c, 'Bye!', fr.x, fr.y - 104, 16, [fr.x, fr.y - 80]);
    const bits = (leafy) => { for (const p of g.pops) if ((p.kind === 'leaf') === leafy) { c.globalAlpha = Math.min(1, p.t * 2.4); if (p.kind === 'star') star(c, p.x, p.y, 7, '#ffe67a'); else if (p.kind === 'leaf') at(c, p.x, p.y, (p.a || 0) + p.t * 5, 1, () => leaf(c, p.col || '#6cb860', p.col ? 1 : 0.6)); else blob(c, p.x, p.y, 5 * (1.2 - p.t), 4 * (1.2 - p.t), '#cbb890', 0); } c.globalAlpha = 1; }; bits(false);
    if (g.owl) { const o = g.owl, k = Math.sin(t * 16); c.save(); c.translate(o.x, o.y); for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate(k * 0.5); poly(c, [[6, -12], [40, -26], [36, -8], [22, -2], [8, -4]], '#a87a48'); c.restore(); } owl(c, 0, 6, t, 1.25); c.restore(); if (o.t > 0.5 && o.t < 3.5) label(c, 'Can I borrow your light?', o.x, b.y > 320 ? o.y - 52 : b.y + 74, 16, [o.x, b.y > 320 ? o.y - 20 : b.y + 40]); }
    drawJar(c, 522, 492, g.right, PRIZES.torch.score, t); panel(c, t); bits(true); talk(c, t); coach(c, t); if (g.over) (opt.end || card)(c, t);
  };
  const words = (c, x0, list, font, size, hot, y, mark) => { let x = x0; for (const word of list) { const key = word.replace(/[^a-z']/gi, '').toLowerCase(), on = hot.includes(key) && !mark.has(key); c.font = font; const wd = c.measureText(word).width; if (on) { if (hot.length === 1) mark.add(key); rr(c, x - 3, y - 12, wd + 6, 24, 6); c.fillStyle = '#ffd86a'; c.fill(); } text(c, word, x, y, font, on ? '#b03a1a' : '#2a1a08', 'left'); x += wd + size * 0.28; } return x; };
  const panel = (c, t) => {
    box(c, 8, 6, 544, 86, 14, '#fff8e2', 3); (opt.ear || drawHear)(c, opt.ear ? undefined : '#8a5a20'); const pic = (s) => (opt.ear ? '' : s); const q = g.q || (g.over && g.again), low = g.quiet <= 0 && g.battery < 0.25, seek = g.phase === 'seek' && !g.over, small = '800 15px sans-serif';
    text(c, g.over ? (q ? pic('🌙 ') + 'Look again at this one:' : pic('🌙 ') + 'The night is over') : q ? `${pic('🔎 ')}${q.head && seek ? 'Who finishes the sentence?' : q.pair ? 'Find two friends' : 'Find this friend'}` : pic('🌙 ') + 'Hide-and-seek', 22, 22, small, '#7a4a1a', 'left');
    if (!q) { text(c, g.over ? 'You found all of your friends!' : g.pt > 2.9 ? 'Remember who is where!' : g.trial ? 'Try it once. Four are hiding!' : g.half ? 'New friends are hiding now!' : 'Eight are hiding. Look where they go!', 22, 58, '800 21px sans-serif', '#2a1a08', 'left'); return; }
    if (seek) {      // the battery: it waits while the clue is read
      const bx = 262, k = g.battery; box(c, bx, 14, 92, 16, 5, '#4a3a2a', 1.6); c.fillStyle = '#4a3a2a'; c.fillRect(bx + 93, 18, 4, 8); if (k > 0 && (!low || (t * 3) % 1 < 0.7)) { rr(c, bx + 3, 17, Math.max(6, 86 * k), 10, 3); c.fillStyle = low ? '#ff6a4a' : k < 0.5 ? '#ffb83a' : '#7ad05a'; c.fill(); }
      if (g.gain > 0) text(c, '+', bx + 112, 22, '900 20px sans-serif', '#3a9a3a'); else if (g.quiet > 0) text(c, 'read first…', bx + 104, 23, '700 15px sans-serif', '#8a6a40', 'left'); else if (k <= 0) text(c, 'low light!', bx + 104, 23, small, '#c8402a', 'left');
    } else if (q.join) text(c, JOIN[q.join], 262, 23, small, '#b03a1a', 'left');
    const hide = seek && q.head, line0 = hide ? q.head : q.text, size = line0.length > 72 ? 18 : 20, font = `800 ${size}px sans-serif`, lines = wrap(c, line0, font, 448), hot = hide ? [q.join] : seek ? [] : hotWords(q), mark = new Set(), wide = 118; let end = 22, two = lines.length > 1; c.font = font; if (hide && c.measureText(lines[lines.length - 1]).width > 434 - wide) { two = true; lines.push(''); }
    lines.forEach((ln, i) => { const y = (two ? 51 : 60) + i * 24; end = words(c, 22, ln.split(' ').filter(Boolean), font, size, hot, y, mark); if (hide && i === lines.length - 1) { leafAt = [end + 8, y, wide]; leaves(c, end + 8, y, wide, t); } });
  };
  const talk = (c, t) => {      // the friend who was found speaks above the head; a mistake is answered in a box over the grass by the fire
    const s = g.shown; if (!s) return; const l = g.line; if (s.ok) { const top = s.who.mode === 'seat' ? 66 : 96; label(c, l, s.who.x, Math.max(TOP + 20, s.who.y - top - 14), 17, [s.who.x, s.who.y - top + 14], '#e4f8d8'); return; }
    const font = '800 17px sans-serif', lines = wrap(c, l, font, 386), hh = 26 + lines.length * 22, y = H - 8 - hh; box(c, 12, y, 478, hh, 14, '#fff1dc', 3);
    c.save(); rr(c, 18, y + 4, 64, hh - 8, 10); c.fillStyle = '#ffd8b0'; c.fill(); c.clip(); { const k = s.who.f.pair ? 0.6 : 0.78; c.translate(50, y + hh / 2 + 64 * k); c.scale(k, k); } figure(c, { ...s.who.f, act: 'idle' }, t, { face: 1 }); c.restore();
    lines.forEach((ln, i) => text(c, ln, 94, y + hh / 2 + (i - (lines.length - 1) / 2) * 22, font, '#2a1a08', 'left')); if (s.min <= 0 && s.t > 0.3) text(c, opt.ear ? 'Space or tap to go on' : 'Space or tap ▶', 486, y - 12, '800 15px sans-serif', '#fff6c0', 'right');
  };
  /** The first two clues: one short line that says what to do at this very moment. */
  const coach = (c, t) => {
    const l = g.coach; if (!l) return; const runs = g.chase && g.chase.dashes;
    const font = '800 16px sans-serif'; c.font = font; const w = c.measureText(l).width + 34; rr(c, W / 2 - w / 2, 97, w, 28, 14); c.fillStyle = runs ? '#ffd86a' : 'rgba(24,30,66,.92)'; c.fill(); c.lineWidth = 2; c.strokeStyle = runs ? INK : '#ffe9a8'; c.stroke(); text(c, l, W / 2, 112, font, runs ? '#5a2408' : '#fff6c0');
  };
  const card = (c, t) => {
    const win = g.right >= PRIZES.torch.score, y = 102; box(c, 104, y, 352, win ? 128 : 100, 20, 'rgba(255,248,226,.97)', 4); text(c, `🔦 ${g.right} / ${CLUES}`, 280, y + 36, '900 38px sans-serif', '#5a3410');
    text(c, win ? (guest ? 'You can see in the dark!' : 'You filled the firefly jar!') : `Find ${PRIZES.torch.score} to fill the jar. Play again!`, 280, y + 74, '800 18px sans-serif', '#5a3410'); if (win) text(c, `Light left: ${g.left}%${g.record ? (g.left > g.record ? ' · a new best!' : ` · best ${g.record}%`) : ' · can you save more?'}`, 280, y + 103, '800 16px sans-serif', '#a85a1a');
  };
  return g;
}
