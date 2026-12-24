// (22/12, turn 139) Quayside Crane: drive the trolley, calm the swinging load, let it go over the place the order names. Rules, sentences and
// the pendulum are in core/crane.js; this file draws and takes keys, mouse and finger. Grades 6-7 furnish a house, grades 8-9 load four boats.
import { rr, text, wrap, inBox, prizeNote, hold, skip, wane, rest, room, say, again, HEAR_HIT, drawHear } from './landgames.js';
import * as P from './art/pics.js';
import * as K from './art/kit.js';
import { readTime } from './speech.js';
import { sfx } from '../audio.js';
import { PRIZES } from '../core/landgames.js';
import { CRANE_ROUNDS, CRANE_STEP, ROPE, craneStep, swingOf, stageOf, THINGS, FAMILY, HOUSE_X, WALL, newHouse, nearestPlace, placeIn, put, houseFits, houseOrder, reaction, houseFacts, CARGO, QUAY, NET, DRIVERS, clock, newFleet, goodFor, fleetOrder, fleetFits, fleetWhy, fleetPraise, fleetShow, amount, height, cranePlan, comeBack } from '../core/crane.js';

const W = 560, RAIL = 102, PIVOT = 122, FLOOR = 330, DECK = 304, SLING = 12, HOME = 58, CROSS = 146;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k), TAU = Math.PI * 2;
const best = { 6: null, 8: null };

// ---------------------------------------------------------------- small drawing helpers
function box(c, x, y, w, h, r, fill, edge = null, lw = 1.5) { rr(c, x, y, w, h, Math.min(r, w / 2, h / 2)); if (fill) { c.fillStyle = fill; c.fill(); } if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.stroke(); } }
function oval(c, x, y, rx, ry, fill, edge = null, lw = 1.5) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.stroke(); } }
function path(c, pts, fill, edge = null, lw = 1.5, open = false) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (!open) c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); } }
const line = (c, x1, y1, x2, y2, col, lw = 2) => path(c, [[x1, y1], [x2, y2]], null, col, lw, true);
function star(c, x, y, r, fill, edge) { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } path(c, p, fill, edge, 1.5); }

// ---------------------------------------------------------------- the family
const LOOK = { Mum: 'mum', Dad: 'dad', Grandma: 'grandma', Grandpa: 'grandpa', Nam: 'nam', Vy: 'vy', Captain: 'captain', Driver: 'builder' }, HEADS = new Map();
/** A head of radius r at (x, y), kept as a finished picture (two of them: eyes open and closed). t makes it blink. */
export function face(c, who, x, y, r, t = 0, happy = true) {
  const blink = t > 0 && (t + who.length * 1.3) % 3.7 < 0.13, id = `${who}|${r}|${+blink}|${+happy}`, h = r * 1.9; let l = HEADS.get(id);
  if (!l) { l = K.layer(h * 2, h * 2, (d) => K.face(d, LOOK[who], h, h, r * 0.94, { mood: happy ? 'happy' : 'sad', wink: blink }), 1.2); HEADS.set(id, l); } l.draw(c, x - h, y - h);
}
/** A whole person standing with the feet at (x, y). h: height. */
function person(c, who, x, y, h, t, walk = 0) { K.person(c, LOOK[who], x, y, h, { t, walk, mood: 'glad' }); }
/** What a person loves, on the bedroom wall and on the first card. */
export function likes(c, what, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (what === 'football') { oval(c, 0, 0, 11, 11, '#fff', '#333', 1.5); path(c, [0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + i * TAU / 5; return [Math.cos(a) * 4.5, Math.sin(a) * 4.5]; }), '#333'); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; line(c, Math.cos(a) * 4.5, Math.sin(a) * 4.5, Math.cos(a) * 10, Math.sin(a) * 10, '#333', 1.4); } }
  else if (what === 'guitar') { c.rotate(0.5); box(c, -2, -24, 4, 22, 1, '#7a4a20'); box(c, -3.5, -29, 7, 7, 2, '#4a2a10'); oval(c, 0, 8, 9, 8, '#e08a34', '#7a4210', 1.5); oval(c, 0, -1, 6.5, 6, '#e08a34'); oval(c, 0, 4, 3, 3, '#4a2a10'); line(c, -1, -22, -1, 12, '#fff3d8', 0.7); line(c, 1, -22, 1, 12, '#fff3d8', 0.7); }
  else { line(c, -13, 9, 10, -12, '#b98a52', 2.4); line(c, 13, 9, -10, -12, '#b98a52', 2.4); oval(c, 0, 2, 10, 10, '#d8587a', '#8a2a4a', 1.5); c.strokeStyle = '#f4a8bc'; c.lineWidth = 1.3; for (const a of [-4, 0, 4]) { c.beginPath(); c.arc(a, 2 - a, 7, 0.6, 2.4); c.stroke(); } }
  c.restore();
}

// ---------------------------------------------------------------- furniture and loads: x is the middle, y the bottom
const WOOD = '#c98a4a', DARK = '#7a4a20', RIM = '#5e3818';
const DRAW = {
  cooker(c, t) { box(c, -21, -40, 42, 40, 3, '#f2efe8', '#7a7468'); box(c, -16, -26, 32, 21, 3, '#3a3a44', '#7a7468'); box(c, -12, -22, 24, 12, 2, '#f0903a'); for (const k of [-13, -4, 5, 14]) oval(c, k, -33, 2.4, 2.4, '#c0463a'); box(c, -21, -43, 42, 4, 1, '#55555f'); box(c, -14, -56, 18, 12, 3, '#d8452f', '#8a2418'); line(c, 4, -52, 13, -54, '#8a2418', 3); for (let i = 0; i < 2; i++) { const k = (t * 0.6 + i * 0.5) % 1; oval(c, -5 + Math.sin(k * 6 + i) * 3, -60 - k * 16, 3 + k * 3, 3 + k * 3, `rgba(255,255,255,${0.5 * (1 - k)})`); } },
  sink(c, t) { box(c, -21, -36, 42, 36, 3, '#8fc3cf', '#4a7a88'); line(c, 0, -30, 0, -3, '#4a7a88', 1.4); oval(c, -5, -18, 1.8, 1.8, '#fff'); oval(c, 5, -18, 1.8, 1.8, '#fff'); box(c, -23, -42, 46, 8, 3, '#ffffff', '#6a8a94'); c.strokeStyle = '#8a98a0'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, -42); c.lineTo(0, -52); c.arc(5, -52, 5, Math.PI, 0); c.stroke(); const k = (t * 0.7) % 1; oval(c, 10, -50 + k * 10, 1.6, 2.2, '#4aa8e0'); },
  table(c) { box(c, -25, -32, 5, 32, 1, DARK); box(c, 20, -32, 5, 32, 1, DARK); box(c, -29, -38, 58, 7, 2, WOOD, RIM); path(c, [[-14, -37], [14, -37], [10, -25], [5, -31], [0, -24], [-5, -31], [-10, -25]], '#e8584a'); },
  sofa(c) { box(c, -38, -44, 76, 34, 9, '#d8654a', '#8a3622'); line(c, 0, -40, 0, -26, '#8a3622', 1.4); box(c, -30, -25, 30, 14, 4, '#ee8266', '#8a3622'); box(c, 0, -25, 30, 14, 4, '#ee8266', '#8a3622'); box(c, -39, -31, 12, 28, 5, '#d8654a', '#8a3622'); box(c, 27, -31, 12, 28, 5, '#d8654a', '#8a3622'); box(c, -28, -11, 56, 8, 2, '#b84e36'); for (const k of [-32, 28]) box(c, k, -4, 5, 4, 1, RIM); },
  tv(c, t) { box(c, -25, -18, 50, 18, 3, WOOD, RIM); line(c, 0, -15, 0, -3, RIM, 1.2); box(c, -4, -23, 8, 6, 1, '#333'); box(c, -26, -57, 52, 35, 4, '#2c2c36', '#15151c'); box(c, -22, -53, 44, 27, 2, ['#5ac0e8', '#6ac8a0', '#e8b85a'][Math.floor(t / 2.4) % 3]); oval(c, Math.sin(t * 1.7) * 11, -39, 6, 6, '#fff3b8'); path(c, [[-22, -26], [-8, -36], [2, -30], [12, -38], [22, -26]], '#3a8a5a'); },
  chest(c) { box(c, -24, -44, 48, 42, 3, '#b8743a', RIM); box(c, -26, -46, 52, 5, 2, '#d8965a', RIM); for (let i = 0; i < 3; i++) { box(c, -20, -38 + i * 12, 40, 10, 2, '#cf8a4c', RIM, 1); oval(c, -8, -33 + i * 12, 1.8, 1.8, '#f4dca0'); oval(c, 8, -33 + i * 12, 1.8, 1.8, '#f4dca0'); } box(c, -22, -3, 5, 3, 0, RIM); box(c, 17, -3, 5, 3, 0, RIM); },
  bath(c, t) { for (const k of [-26, 26]) oval(c, k, -3, 5, 4, '#c8a050'); c.beginPath(); c.moveTo(-40, -30); c.lineTo(40, -30); c.quadraticCurveTo(38, -3, 22, -3); c.lineTo(-22, -3); c.quadraticCurveTo(-38, -3, -40, -30); c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = '#7a94a4'; c.lineWidth = 1.6; c.stroke(); for (let i = 0; i < 7; i++) oval(c, -27 + i * 9, -33 - Math.sin(t * 1.4 + i * 2) * 1.5, 6.5, 5.5, '#eaf8ff', '#a8d4e8', 1); box(c, -42, -33, 84, 6, 3, '#ffffff', '#7a94a4'); path(c, [[-36, -33], [-36, -48], [-28, -48], [-28, -43]], null, '#8a98a0', 3.4, true); path(c, [[14, -39], [22, -40], [24, -34], [12, -34]], '#f6c83a', '#a87a10', 1); oval(c, 23, -42, 4, 4, '#f6c83a', '#a87a10', 1); path(c, [[26, -43], [31, -41], [26, -40]], '#e87a2a'); },
  bed(c) { box(c, -42, -46, 8, 46, 3, WOOD, RIM); box(c, 35, -30, 7, 30, 3, WOOD, RIM); box(c, -36, -16, 73, 8, 1, DARK); box(c, -35, -29, 71, 15, 4, '#fffaf0', '#a89878'); box(c, -34, -35, 20, 10, 5, '#ffffff', '#a8a8b8'); c.save(); rr(c, -14, -30, 50, 19, 4); c.fillStyle = '#5a9ad0'; c.fill(); c.clip(); c.fillStyle = '#fff1b8'; for (let i = 0; i < 10; i++) { c.beginPath(); c.arc(-9 + (i % 5) * 11, -25 + Math.floor(i / 5) * 9, 2, 0, TAU); c.fill(); } c.restore(); rr(c, -14, -30, 50, 19, 4); c.strokeStyle = '#2a5a88'; c.lineWidth = 1.4; c.stroke(); },
  desk(c) { box(c, -27, -34, 5, 34, 1, DARK); box(c, 6, -34, 21, 34, 2, '#b8743a', RIM); for (let i = 0; i < 2; i++) { box(c, 9, -30 + i * 14, 15, 11, 1.5, '#cf8a4c', RIM, 1); oval(c, 16.5, -24.5 + i * 14, 1.6, 1.6, '#f4dca0'); } box(c, -29, -40, 58, 7, 2, '#d8965a', RIM); box(c, -21, -33, 25, 5, 1, '#cf8a4c', RIM, 1); },
  fridge(c) { box(c, -19, -71, 38, 69, 5, '#e6f2f4', '#5a7c88', 1.8); line(c, -18, -46, 18, -46, '#5a7c88', 1.8); box(c, 10, -63, 4, 13, 2, '#8aa4ae'); box(c, 10, -41, 4, 16, 2, '#8aa4ae'); star(c, -8, -57, 5, '#f2b030'); box(c, -14, -38, 12, 14, 1, '#fff6c8', '#c8a840', 1); oval(c, -8, -31, 3, 3, '#e8584a'); box(c, -15, -3, 6, 3, 0, '#456'); box(c, 9, -3, 6, 3, 0, '#456'); },
  chair(c) { box(c, -14, -50, 5, 50, 1.5, '#a8622c', RIM); box(c, 9, -24, 5, 24, 1.5, '#a8622c', RIM); box(c, -13, -47, 7, 16, 2, '#f2c050', '#a87a20'); box(c, -15, -26, 30, 6, 2, '#d8965a', RIM); box(c, -11, -29, 25, 5, 2.5, '#f2c050', '#a87a20'); },
  armchair(c) { box(c, -19, -48, 38, 40, 10, '#4aa088', '#1e5a4a'); box(c, -13, -26, 26, 13, 4, '#6ac4a8', '#1e5a4a'); box(c, -23, -32, 11, 28, 5, '#4aa088', '#1e5a4a'); box(c, 12, -32, 11, 28, 5, '#4aa088', '#1e5a4a'); box(c, -13, -13, 26, 9, 2, '#3a8872'); for (const [a, b] of [[-6, -39], [6, -39], [0, -32]]) oval(c, a, b, 1.6, 1.6, '#1e5a4a'); box(c, -19, -4, 5, 4, 1, RIM); box(c, 14, -4, 5, 4, 1, RIM); },
  dishwasher(c, t) { box(c, -19, -43, 38, 42, 4, '#dfe6ee', '#5a6a80', 1.8); box(c, -19, -43, 38, 9, 3, '#7a90b0', '#5a6a80'); oval(c, 12, -38.5, 2.4, 2.4, '#7af0a0'); box(c, -15, -40.5, 12, 4, 1, '#c8f0ff'); box(c, -14, -30, 28, 25, 4, '#bfe4f4', '#5a6a80'); for (const k of [-7, 1, 9]) { oval(c, k, -16, 3.4, 7, '#fff', '#8aa0b0', 1); } for (let i = 0; i < 3; i++) oval(c, -9 + i * 8, -26 + Math.sin(t * 2 + i) * 1.5, 2, 2, '#ffffff'); },
  bookcase(c) { box(c, -20, -70, 40, 69, 3, '#a8622c', RIM, 1.8); const COL = ['#e8584a', '#4a90d0', '#f2c050', '#5ab070', '#b070c8', '#f09040']; for (let r = 0; r < 3; r++) { box(c, -16, -66 + r * 22, 32, 18, 1, '#6a3a18'); for (let i = 0; i < 6; i++) { const h = 12 + ((i * 5 + r * 3) % 5); box(c, -15 + i * 5, -48.5 + r * 22 - h, 4.4, h, 0.8, COL[(i + r * 2) % 6], 'rgba(0,0,0,.3)', 0.7); } } },
  bike(c) { for (const k of [-14, 14]) { oval(c, k, -10, 9.5, 9.5, null, '#3a3a44', 2.6); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; line(c, k - Math.cos(a) * 8, -10 - Math.sin(a) * 8, k + Math.cos(a) * 8, -10 + Math.sin(a) * 8, '#b8b8c0', 0.7); } } path(c, [[-14, -10], [-6, -24], [9, -24], [0, -10], [-14, -10], [0, -10], [-6, -24]], null, '#e0402e', 3, true); path(c, [[14, -10], [9, -30], [15, -32]], null, '#e0402e', 3, true); line(c, -7, -24, -8, -29, '#444', 2.5); box(c, -14, -32, 12, 4, 2, '#4a2a18'); oval(c, 0, -10, 2.6, 2.6, '#f2c230'); },
  lamp(c) { oval(c, 0, -24, 22, 18, 'rgba(255,232,140,.28)'); oval(c, 0, -2, 9, 3, '#8a5a2a'); box(c, -1.8, -18, 3.6, 16, 1, '#b8803a'); path(c, [[-7, -35], [7, -35], [13, -17], [-13, -17]], '#ffd85a', '#b8801a'); line(c, -8.5, -30, 8.5, -30, '#e8a02a', 2); },
  plant(c, t) { const s = Math.sin(t * 1.5) * 1.5; c.save(); for (const [a, h, col] of [[-0.75, 20, '#3a9a4a'], [0.75, 20, '#3a9a4a'], [-0.35, 25, '#54b85a'], [0.35, 25, '#54b85a'], [0, 27, '#6ccc68']]) { c.save(); c.translate(0, -12); c.rotate(a + s * 0.02); oval(c, 0, -h / 2, 4.4, h / 2, col, '#22702e', 1); c.restore(); } c.restore(); path(c, [[-11, -14], [11, -14], [8, 0], [-8, 0]], '#d8703a', '#8a3a14'); box(c, -12.5, -16, 25, 5, 1.5, '#e8844a', '#8a3a14'); },
  bowl(c) { oval(c, 0, -14, 15, 6, '#fff4cc', '#2a5a98'); c.strokeStyle = '#e8b040'; c.lineWidth = 1.8; for (const k of [-7, 0, 7]) { c.beginPath(); c.arc(k, -13, 4, Math.PI, 0); c.stroke(); } c.beginPath(); c.moveTo(-16, -14); c.quadraticCurveTo(-13, 0, -5, 0); c.lineTo(5, 0); c.quadraticCurveTo(13, 0, 16, -14); c.quadraticCurveTo(0, -5, -16, -14); c.fillStyle = '#4a90d8'; c.fill(); c.strokeStyle = '#2a5a98'; c.lineWidth = 1.5; c.stroke(); for (const k of [-6, 0, 6]) oval(c, k, -5, 1.8, 1.8, '#fff'); line(c, 5, -16, 15, -25, '#8a4a20', 1.8); line(c, 1, -16, 11, -25, '#8a4a20', 1.8); },
  clock(c, t) { for (const k of [-1, 1]) { line(c, k * 7, -4, k * 10, 0, '#8a2a3a', 3); c.save(); c.translate(k * 8, -27); c.rotate(k * 0.6); oval(c, 0, 0, 5, 3.4, '#f0c040', '#a07a10', 1); c.restore(); } oval(c, 0, -14, 12.5, 12.5, '#e8485a', '#8a2a3a'); oval(c, 0, -14, 9.5, 9.5, '#fffdf0'); const a = t * 0.5; line(c, 0, -14, Math.sin(a) * 7, -14 - Math.cos(a) * 7, '#333', 1.5); line(c, 0, -14, 4, -11, '#333', 2); },
  computer(c, t) { box(c, -18, -31, 36, 24, 3, '#3a4250', '#1c222c'); box(c, -15, -28, 30, 18, 1.5, '#7ad0f0'); line(c, -11, -24, -11 + 8 + Math.sin(t * 2) * 5, -24, '#fff', 2); line(c, -11, -19, 2, -19, '#fff', 2); line(c, -11, -14, 7, -14, '#ffe27a', 2); box(c, -3, -8, 6, 5, 0, '#5a6474'); box(c, -12, -4, 24, 4, 1.5, '#8a94a4', '#1c222c', 1); },
  teddy(c) { for (const k of [-1, 1]) { oval(c, k * 8, -30, 4, 4, '#b87a3c', '#6a3e14', 1.2); oval(c, k * 11, -12, 4, 6, '#b87a3c', '#6a3e14', 1.2); oval(c, k * 7, -3, 5, 4, '#b87a3c', '#6a3e14', 1.2); } oval(c, 0, -10, 9.5, 10, '#c98a4a', '#6a3e14', 1.2); oval(c, 0, -23, 10.5, 9.5, '#c98a4a', '#6a3e14', 1.2); oval(c, 0, -9, 5.5, 6, '#f0d0a0'); oval(c, 0, -20, 4.6, 3.6, '#f0d0a0'); oval(c, 0, -21.5, 1.8, 1.3, '#3a2010'); for (const k of [-4.5, 4.5]) oval(c, k, -25, 1.5, 1.8, '#2a1a10'); path(c, [[0, -14], [-6, -17], [-6, -11]], '#e0402e'); path(c, [[0, -14], [6, -17], [6, -11]], '#e0402e'); },
  cat(c, t) { const w = Math.sin(t * 2.4) * 5; c.strokeStyle = '#e8923a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(12, -5); c.quadraticCurveTo(21, -8, 16 + w * 0.4, -20 + w * 0.3); c.stroke(); oval(c, 2, -9, 13, 9, '#f0a04a', '#8a4a10', 1.3); for (const k of [0, 5, 10]) line(c, k, -17.5, k + 1, -12, '#c86f1e', 1.8); path(c, [[-16, -22], [-15, -31], [-8, -26]], '#f0a04a', '#8a4a10', 1.3); path(c, [[2, -22], [1, -31], [-6, -26]], '#f0a04a', '#8a4a10', 1.3); oval(c, -7, -19, 9.5, 8.5, '#f0a04a', '#8a4a10', 1.3); const b = t % 3.1 < 0.15; for (const k of [-10.5, -3.5]) { if (b) line(c, k - 2, -20, k + 2, -20, '#2a1a10', 1.5); else oval(c, k, -20, 1.7, 2.2, '#2a5a2a'); } oval(c, -7, -16.5, 1.4, 1, '#d8506a'); oval(c, -8, -2, 4, 2.6, '#fff3dc'); oval(c, 3, -2, 4, 2.6, '#fff3dc'); },
  cake(c, t) { oval(c, 0, -2, 16, 3, '#f4f0e8', '#a89a80', 1); box(c, -13, -16, 26, 14, 3, '#f2b8c8', '#a85a72'); box(c, -13, -10, 26, 3, 0, '#fff4e0'); box(c, -14, -19, 28, 6, 3, '#fffaf4', '#c8a090', 1); for (const k of [-8, 0, 8]) { box(c, k - 1.2, -26, 2.4, 7, 0.5, '#5aa0e0'); oval(c, k, -28 + Math.sin(t * 9 + k) * 0.5, 1.6, 2.8, '#ffb02a'); } oval(c, -5, -18, 1.8, 1.8, '#e0302e'); oval(c, 5, -18, 1.8, 1.8, '#e0302e'); },
  box(c) { box(c, -15, -28, 30, 28, 2, '#d8a058', RIM, 1.8); line(c, -13, -26, 13, -2, '#a8703a', 3); line(c, 13, -26, -13, -2, '#a8703a', 3); box(c, -15, -28, 30, 5, 1, '#e8b870', RIM, 1); box(c, -15, -5, 30, 5, 1, '#e8b870', RIM, 1); },
  // cargo of the canal
  sack(c) { c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(-12, -7, -8, -12); c.quadraticCurveTo(0, -15, 8, -12); c.quadraticCurveTo(12, -7, 9, 0); c.closePath(); c.fillStyle = '#ecd6a0'; c.fill(); c.strokeStyle = '#7a5a20'; c.lineWidth = 1.5; c.stroke(); oval(c, 0, -6, 3.4, 3.6, '#5a9a4a'); line(c, 0, -9, 0, -3, '#e8f4d0', 1); },
  crate(c) { box(c, -12, -17, 24, 17, 2, '#dca05c', RIM, 2.2); line(c, -9, -3.5, 9, -13.5, '#a86a30', 3); box(c, -12, -17, 24, 17, 2, null, RIM, 2.2); for (const [a, b] of [[-9, -14], [9, -14], [-9, -3], [9, -3]]) oval(c, a, b, 1, 1, RIM); },
  pig(c, t, mood) { oval(c, 4, -11, 15, 11, '#f4a8b4', '#a85064'); for (const k of [-5, 12]) box(c, k, -5, 5, 5, 1.5, '#e08a9a', '#a85064', 1); c.strokeStyle = '#a85064'; c.lineWidth = 1.8; c.beginPath(); c.arc(20, -14, 3, 0, 5); c.stroke(); path(c, [[-15, -20], [-14, -28], [-8, -22]], '#e88a9c', '#a85064', 1.2); path(c, [[-4, -22], [-1, -28], [2, -20]], '#e88a9c', '#a85064', 1.2); oval(c, -8, -14, 10, 9, '#f8b8c2', '#a85064'); oval(c, -13, -11, 4.6, 3.6, '#e88a9c', '#a85064', 1); oval(c, -14.5, -11, 0.9, 1.2, '#6a2a3a'); oval(c, -11.5, -11, 0.9, 1.2, '#6a2a3a'); if (mood === 'awake') { oval(c, -10, -17, 2.6, 2.8, '#fff', '#6a2a3a', 1); oval(c, -4, -17, 2.6, 2.8, '#fff', '#6a2a3a', 1); oval(c, -10, -17, 1.1, 1.3, '#2a1a10'); oval(c, -4, -17, 1.1, 1.3, '#2a1a10'); } else { line(c, -12, -17, -8, -16.5, '#6a2a3a', 1.6); line(c, -5, -17, -1, -16.5, '#6a2a3a', 1.6); for (let i = 0; i < 2; i++) { const k = (t * 0.5 + i * 0.5) % 1; text(c, 'z', 3 + k * 9, -28 - k * 13, `800 ${8 + k * 5}px sans-serif`, `rgba(60,60,120,${1 - k})`); } } },
  ducks(c, t) { for (const [k, s] of [[-9, 0], [9, 1.6]]) { const b = Math.abs(Math.sin(t * 2.2 + s)) * 1.5; oval(c, k, -11 - b, 8.5, 6.5, '#fffdf4', '#a89868', 1.2); oval(c, k - 5, -20 - b, 5, 4.8, '#fffdf4', '#a89868', 1.2); path(c, [[k - 9, -21 - b], [k - 15, -19 - b], [k - 9, -17.5 - b]], '#f0902a', '#a85a10', 1); oval(c, k - 6, -21 - b, 1, 1.3, '#222'); } box(c, -20, -9, 40, 9, 3, '#d8a058', RIM); for (let i = -16; i < 18; i += 6) line(c, i, -7, i + 3, -2, RIM, 1); },
  goat(c, t) { const m = Math.sin(t * 5) * 0.8; for (const k of [-6, 0, 9, 14]) line(c, k, -9, k, -1, '#c8bca8', 3.4); oval(c, 4, -14, 14, 8, '#f8f4ea', '#8a7c68', 1.3); path(c, [[-14, -30], [-16, -36], [-10, -31]], '#a8906a'); path(c, [[-9, -31], [-7, -37], [-5, -30]], '#a8906a'); oval(c, -10, -24, 7, 7, '#f8f4ea', '#8a7c68', 1.3); oval(c, -14, -20 + m * 0.4, 4, 3.4, '#f0e4d4', '#8a7c68', 1); line(c, -13, -17 + m, -13, -12 + m, '#c8bca8', 2.2); oval(c, -11, -25, 1.4, 1.7, '#222'); line(c, -3, -25, 1, -23, '#d8ccb8', 3); line(c, 17, -18, 20, -21, '#f8f4ea', 3); },
  hay(c) { box(c, -18, -26, 36, 26, 5, '#eec24e', '#9a7212'); for (const [a, b] of [[-14, -21], [-6, -17], [3, -22], [9, -14], [-12, -9], [0, -8], [10, -5]]) line(c, a, b, a + 6, b + 2, '#c8982a', 1.4); for (const k of [-7, 7]) line(c, k, -26, k, 0, '#a8402a', 2.4); line(c, -16, -26, -20, -30, '#e8b83a', 1.6); line(c, 12, -26, 17, -31, '#e8b83a', 1.6); },
  milk(c) { for (const k of [-9, 9]) { box(c, k - 8, -20, 16, 20, 4, '#c8d4de', '#5a6a78'); box(c, k - 5, -26, 10, 7, 2, '#c8d4de', '#5a6a78'); box(c, k - 6.5, -30, 13, 5, 2, '#8a9cac', '#5a6a78'); box(c, k - 8, -14, 16, 6, 0, '#4a90d8'); line(c, k - 4, -17, k - 4, -4, 'rgba(255,255,255,.7)', 1.6); } },
  eggs(c) { for (const [a, b] of [[-9, -14], [0, -15], [9, -14], [-5, -19], [5, -19], [0, -22]]) oval(c, a, b, 4.6, 5.8, a ? '#fff6e8' : '#f4d8b0', '#a88a60', 1); c.beginPath(); c.moveTo(-17, -13); c.lineTo(17, -13); c.quadraticCurveTo(15, 0, 9, 0); c.lineTo(-9, 0); c.quadraticCurveTo(-15, 0, -17, -13); c.fillStyle = '#c07a38'; c.fill(); c.strokeStyle = RIM; c.lineWidth = 1.5; c.stroke(); for (const y of [-9, -4.5]) line(c, -14, y, 14, y, '#8a5020', 1.3); },
  fruit(c) { for (const [a, b, col] of [[-10, -15, '#e8402e'], [-1, -16, '#f2a02a'], [9, -15, '#e8402e'], [-6, -21, '#f2a02a'], [4, -22, '#7ac04a']]) { oval(c, a, b, 5.5, 5.5, col, 'rgba(60,20,0,.5)', 1); line(c, a, b - 5, a + 1, b - 8, '#5a3a14', 1.4); } box(c, -18, -13, 36, 13, 2, '#d8a058', RIM); line(c, -16, -6.5, 16, -6.5, RIM, 1.2); },
};
/** The picture of a thing from tools/boards/b_crane.py; the animals breathe a little. False while it is not there. */
const ALIVE = { pig: 1.6, goat: 2.4, ducks: 3, cat: 2 };
function model(c, kind, t, mood) {
  if (!P.has('cr_' + kind)) return false; const k = ALIVE[kind] ? Math.sin(t * ALIVE[kind]) * 0.022 : 0, name = kind === 'pig' && mood === 'awake' ? 'cr_pig~awake' : 'cr_' + kind; if (k) c.scale(1 - k * 0.6, 1 + k); P.pic(c, name, 0, 0, 1);
  if (kind === 'pig' && mood !== 'awake') for (let i = 0; i < 2; i++) { const q = (t * 0.5 + i * 0.5) % 1; text(c, 'z', 3 + q * 9, -28 - q * 13, `800 ${8 + q * 5}px sans-serif`, `rgba(60,60,120,${1 - q})`); } return true;
}
export function thing(c, kind, x, y, t = 0, mood = null, sx = 1, sy = 1) { c.save(); c.translate(x, y); if (sx !== 1 || sy !== 1) c.scale(sx, sy); if (!model(c, kind, t, mood)) DRAW[kind](c, t, mood); c.restore(); }
/** A piece that repeats (its left end is its 0) from x0 to x1; from, to: what can be seen. */
export function row(c, name, x0, x1, y, len, from = -1e4, to = 1e4) {
  const n = Math.max(1, Math.round((x1 - x0) / len)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + i * w; if (x > to || x + w < from) continue; c.save(); c.translate(x, y); c.scale(w / len, 1); P.pic(c, name, 0, 0, 1); c.restore(); }
}
const sizeOf = (kind) => THINGS[kind] || CARGO[kind] || { w: 30, h: 28 };

// ---------------------------------------------------------------- the house
const ROOMS = { kitchen: ['#ffe2a8', '#f6cf84'], living: ['#f8cbb0', '#f0b898'], bathroom: ['#bfe6f0', '#a4d6e6'], bedroom: ['#d9cdf2', '#c8b8ea'], bedroom2: ['#cfe8c4', '#b9dcac'] };
const TOP = 222;
export function wall(c, house, r, t, named) {
  const q = house.rooms[r], x0 = q.x0, x1 = q.x1, w = x1 - x0, m = (x0 + x1) / 2, second = q.owner && q.owner === house.owners[1], [a, b] = ROOMS[second ? 'bedroom2' : q.id];
  const tag = () => { if (named) { box(c, m - 40, TOP - 14, 80, 20, 6, '#fffbea', '#6a4a20', 2); text(c, q.owner, m, TOP - 3.5, '800 15px sans-serif'); } };
  if (P.has('cr_wall_' + (second ? 'bedroom2' : q.id))) {
    c.save(); c.beginPath(); c.rect(x0, TOP, w, FLOOR - TOP); c.clip(); P.pic(c, 'cr_wall_' + (second ? 'bedroom2' : q.id), m, FLOOR, 1); if (q.owner) { face(c, q.owner, m - 27, TOP + 31, 12, t); likes(c, FAMILY[q.owner].likes, m + 26, TOP + 32, 1.1); } c.restore(); tag(); return;
  }
  c.save(); c.beginPath(); c.rect(x0, TOP, w, FLOOR - TOP); c.clip(); c.fillStyle = a; c.fillRect(x0, TOP, w, FLOOR - TOP); c.fillStyle = b;
  if (q.id === 'kitchen') for (let i = 0; i * 12 < w; i++) for (let j = 0; j < 4; j++) { if ((i + j) % 2) c.fillRect(x0 + i * 12, 282 + j * 12, 12, 12); }
  else if (q.id === 'bathroom') { c.strokeStyle = '#eafaff'; c.lineWidth = 1.4; for (let x = x0; x < x1; x += 14) line(c, x, TOP, x, FLOOR, '#e2f6fc', 1.4); for (let y = TOP; y < FLOOR; y += 14) line(c, x0, y, x1, y, '#e2f6fc', 1.4); }
  else if (q.id === 'living') for (let x = x0 + 6; x < x1; x += 20) c.fillRect(x, TOP, 9, FLOOR - TOP);
  else if (second) for (let i = 0; i < 40; i++) { oval(c, x0 + 8 + (i % 10) * 24 + (Math.floor(i / 10) % 2) * 12, TOP + 10 + Math.floor(i / 10) * 26, 3.4, 3.4, b); }
  else for (let i = 0; i < 40; i++) star(c, x0 + 8 + (i % 10) * 24 + (Math.floor(i / 10) % 2) * 12, TOP + 12 + Math.floor(i / 10) * 26, 4.6, b);
  // what hangs there tells which room it is
  if (q.id === 'kitchen') { line(c, m - 40, TOP + 14, m + 40, TOP + 14, '#7a5a38', 2.6); for (const [k, col] of [[-28, '#c0563a'], [-4, '#55606c'], [20, '#d8a030']]) { line(c, m + k, TOP + 14, m + k, TOP + 20, '#7a5a38', 1.6); oval(c, m + k, TOP + 27, 8, 7.5, col, 'rgba(0,0,0,.35)', 1.2); line(c, m + k + 7, TOP + 30, m + k + 14, TOP + 36, 'rgba(60,40,20,.8)', 2.6); } }
  else if (q.id === 'bathroom') { oval(c, m, TOP + 27, 15, 18, '#f4fdff', '#c8a050', 3); line(c, m - 6, TOP + 32, m + 4, TOP + 17, '#cfeef8', 3); line(c, x0 + 14, TOP + 14, x0 + 44, TOP + 14, '#8a98a0', 2.4); box(c, x0 + 18, TOP + 14, 20, 26, 2, '#f08a6a', '#a84a2e', 1); line(c, x0 + 18, TOP + 32, x0 + 38, TOP + 32, '#fff', 2); }
  else if (q.id === 'living') { box(c, m - 30, TOP + 8, 60, 40, 3, '#b8783a', '#6a3e18', 2); box(c, m - 26, TOP + 12, 52, 32, 1, '#aee2f4'); oval(c, m + 14, TOP + 20, 5, 5, '#ffe27a'); path(c, [[m - 26, TOP + 44], [m - 10, TOP + 26], [m + 4, TOP + 38], [m + 12, TOP + 30], [m + 26, TOP + 44]], '#5aa86a'); }
  else {
    box(c, m - 46, TOP + 6, 38, 44, 3, '#c8923e', '#6a3e18', 2); box(c, m - 42, TOP + 10, 30, 36, 1, '#fff4da'); face(c, q.owner, m - 27, TOP + 30, 12.5, t); box(c, m + 6, TOP + 8, 40, 40, 3, '#fffaf0', '#8a6a48', 1.6); likes(c, FAMILY[q.owner].likes, m + 26, TOP + 29, 1.15);
  }
  c.fillStyle = q.id === 'bathroom' ? '#8fc4d4' : q.id === 'kitchen' ? '#d8a868' : '#c89058'; c.fillRect(x0, FLOOR - 5, w, 5); c.restore();
  tag();
}
function flatFrame(c, house) {
  c.fillStyle = '#fff3dc'; c.strokeStyle = '#a87848'; c.lineWidth = 1.5;
  for (const x of [HOUSE_X, ...house.rooms.map((q) => q.x1)]) { c.fillStyle = '#fff3dc'; c.fillRect(x, TOP - 6, WALL, FLOOR - TOP + 6); c.strokeRect(x, TOP - 6, WALL, FLOOR - TOP + 6); box(c, x - 3, TOP - 11, WALL + 6, 7, 2, '#e07a4a', '#8a3a1a'); }
  c.fillStyle = '#a8703a'; c.fillRect(HOUSE_X - 6, FLOOR, house.end - HOUSE_X + 12, 9); c.fillStyle = '#8a5828'; for (let x = HOUSE_X; x < house.end; x += 46) c.fillRect(x, FLOOR, 2, 9);
}
function drawHouse(c, house, t, o = {}) {
  for (let r = 0; r < house.rooms.length; r++) wall(c, house, r, t, (o.named || []).includes(house.rooms[r].owner));
  if (P.has('cr_post')) { row(c, 'cr_floor', HOUSE_X - 6, house.end + 6, FLOOR, 92); for (const x of [HOUSE_X, ...house.rooms.map((q) => q.x1)]) P.pic(c, 'cr_post', x + WALL / 2, FLOOR, 1); }
  else flatFrame(c, house);
  for (const s of house.slots) { const j = o.squash && o.squash.i === s.i ? o.squash.k : 0, sx = 1 + j * 0.16, sy = 1 - j * 0.2; if (s.item) { oval(c, s.x, FLOOR, THINGS[s.item].w / 2 + 2, 3, 'rgba(60,30,10,.22)'); thing(c, s.item, s.x, FLOOR, t + s.i, null, s.top || !j ? 1 : sx, s.top || !j ? 1 : sy); } if (s.top) thing(c, s.top, s.x, FLOOR - THINGS[s.item].seat, t + s.i, null, j ? sx : 1, j ? sy : 1); }
}
const surface = (s, load) => (placeIn(s, load) === 'top' ? FLOOR - THINGS[s.item].seat : FLOOR);

// ---------------------------------------------------------------- the boats
const HULL = { red: ['#e0503c', '#8a2214', '#ffd8cc'], blue: ['#3f8ad0', '#174a80', '#d4ecff'], green: ['#46a45c', '#1a5a2c', '#dcf6d0'], ferry: ['#f6efe0', '#8a6a30', '#f0a030'] };
const crateX = (b, p) => b.x0 + 34 + p * 26, sackAt = (b, n) => [b.x0 + 31 + (n % 3) * 21 + (Math.floor(n / 3) % 2) * 5 - 4, DECK - Math.floor(n / 3) * 13], loadX = (b, i) => b.x0 + 114 + i * 42;
const heapX = (b, good) => (good === 'crate' ? crateX(b, 0) : b.x0 + 50);
const sway = (b, t) => Math.sin(t * 1.3 + b.x0 * 0.02) * 1.7;
export function drawBoat(c, b, good, t, o = {}) {
  const x0 = b.x0, x1 = x0 + b.len, [col, dark, mark] = HULL[b.id]; c.save(); c.translate(b.dx || 0, sway(b, t) + (o.dy || 0));
  if (b.id === 'ferry') { box(c, x1 - 20, DECK - 34, 11, 36, 2, '#f0a030', dark); box(c, x1 - 21, DECK - 34, 13, 7, 2, '#5a4a40'); } else { line(c, x1 - 13, DECK, x1 - 13, DECK - 34, '#7a5a38', 2.6); const f = Math.sin(t * 5 + x0) * 2; path(c, [[x1 - 13, DECK - 34], [x1 + 5, DECK - 30 + f], [x1 - 13, DECK - 23]], col, dark, 1.2); }
  const hull = () => { c.beginPath(); c.moveTo(x0, DECK - 3); c.lineTo(x1 + 7, DECK - 7); c.quadraticCurveTo(x1 + 1, DECK + 28, x1 - 20, DECK + 38); c.lineTo(x0 + 12, DECK + 38); c.quadraticCurveTo(x0 + 1, DECK + 26, x0, DECK - 3); c.closePath(); };
  if (P.has('cr_hull_' + b.id)) { c.save(); c.translate(x0 + b.len / 2, DECK); c.scale(b.len / 172, 1); P.pic(c, 'cr_hull_' + b.id, 0, 0, 1); c.restore(); } else {
  hull(); c.fillStyle = col; c.fill(); c.save(); hull(); c.clip(); c.fillStyle = mark; c.strokeStyle = mark;
  if (b.id === 'red') { c.lineWidth = 6; for (let x = x0 - 20; x < x1 + 20; x += 22) line(c, x, DECK + 40, x + 26, DECK - 6, mark, 6); } else if (b.id === 'blue') for (let i = 0; i * 13 < b.len + 10; i++) oval(c, x0 + 6 + i * 13, DECK + 5 + (i % 2) * 15, 3.6, 3.6, mark);
  else if (b.id === 'green') { const p = []; for (let i = 0; i * 11 < b.len + 20; i++) p.push([x0 - 4 + i * 11, DECK + (i % 2 ? 6 : 20)]); path(c, p, null, mark, 4.5, true); } else for (let i = 0; i * 12 < b.len + 14; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) c.fillRect(x0 + i * 12, DECK + 14 + j * 10, 12, 10);
  c.restore(); hull(); c.strokeStyle = dark; c.lineWidth = 2; c.stroke(); line(c, x0 + 2, DECK - 1, x1 + 5, DECK - 4, dark, 3.4); }
  if (!o.mini) { const label = b.id.toUpperCase(), lw = label.length * 9 + 11; box(c, x0 + 8, DECK + 6, lw, 18, 5, '#fffdf2', dark, 1.6); text(c, label, x0 + 8 + lw / 2, DECK + 15.5, '800 13px sans-serif', '#2a1a08');
  const hot = o.show && o.ids.includes(b.id) && o.attr === 'time', tx = x1 - 64; box(c, tx, DECK + 5, 53, 20, 6, hot ? '#ffe27a' : '#eef6ff', hot ? '#c0301e' : '#3a4a68', hot ? 2.6 : 1.5); oval(c, tx + 10, DECK + 15, 6, 6, '#fff', '#3a4a68', 1.4); line(c, tx + 10, DECK + 15, tx + 10, DECK + 11, '#3a4a68', 1.4); line(c, tx + 10, DECK + 15, tx + 13, DECK + 15, '#3a4a68', 1.4); text(c, clock(b.time), tx + 34, DECK + 15.5, '800 13px sans-serif', '#1c2a48'); }
  const pop = o.squash && o.squash.boat === b.id ? o.squash.k : 0;
  if (good === 'crate') b.piles.forEach((n, p) => { for (let i = 0; i < n; i++) { const last = !p && i === n - 1 && pop; thing(c, 'crate', crateX(b, p), DECK - i * 17 - 3, t, null, last ? 1 + pop * 0.2 : 1, last ? 1 - pop * 0.2 : 1); } }); else for (let i = 0; i < b.piles[0]; i++) { const [x, y] = sackAt(b, i), last = i === b.piles[0] - 1 && pop; thing(c, 'sack', x, y - 3, t, null, last ? 1 + pop * 0.2 : 1, last ? 1 - pop * 0.25 : 1); }
  b.loads.forEach((l, i) => { const last = i === b.loads.length - 1 && pop; if (l.gone) return; const pull = l.ok && o.strain ? -o.strain * 16 + Math.sin(t * 46) * Math.abs(o.strain) * 3 : 0; thing(c, l.kind, loadX(b, i) + pull, DECK - 3, t, l.mood, last ? 1 + pop * 0.16 : 1, last ? 1 - pop * 0.2 : 1); if (l.ok) { const w = CARGO[l.kind].w / 2, x = loadX(b, i); c.strokeStyle = '#8a5a20'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - w, DECK - 3); c.quadraticCurveTo(x + pull * 1.6, DECK - 17, x + w, DECK - 3); c.stroke(); } });
  // after a mistake the picture measures what the sentence was about
  if (o.show && o.ids.includes(b.id)) {
    const right = o.ids[0] === b.id, k = right ? '#1e8a3a' : '#c0501e';
    if (o.attr === 'len' || o.also === 'len') { const y = DECK - 62; path(c, [[x0, y - 6], [x0, y + 6]], null, k, 3, true); path(c, [[x1, y - 6], [x1, y + 6]], null, k, 3, true); line(c, x0, y, x1, y, k, 3); }
    if (o.attr === 'amount' || o.attr === 'height' || o.also === 'amount') { const n = o.attr === 'height' ? height(b) : amount(b), x = x0 + 48, y = DECK - 16 - (good === 'crate' ? height(b) * 17 : Math.ceil(b.piles[0] / 3) * 13); if (o.attr === 'height') line(c, x0 + 14, y + 13, x0 + 86, y + 13, k, 3); const tall = good === 'crate' && height(b) > 4, nx = tall ? crateX(b, b.piles.length - 1) + 30 : x, ny = tall ? DECK - 64 : Math.max(y, 222); oval(c, nx, ny, 13, 13, k, '#fff', 2.4); text(c, String(n), nx, ny + 1, '800 16px sans-serif', '#fff'); }
    if (right) { const y = DECK - 88 + Math.sin(t * 6) * 4, x = b.x + 18; path(c, [[x - 13, y], [x + 13, y], [x, y + 17]], '#2aa84a', '#fff', 2.4); }
  }
  c.restore();
}
export function water(c, x0, x1, y, h, t, lift = null) {
  const top = (x, k) => y + k * 9 + Math.sin(x * 0.045 + t * (1.5 - k * 0.3) + k * 2) * 2.4 - (lift ? lift(x) : 0);
  const wave = (k, d) => { c.beginPath(); c.moveTo(x0, d ? top(x0, k) : y + h); for (let x = x0; x <= x1 + 8; x += 8) c.lineTo(x, top(x, k)); if (!d) { c.lineTo(x1 + 8, y + h); c.closePath(); } };
  const deep = c.createLinearGradient(0, y, 0, y + Math.max(60, h * 0.7)); deep.addColorStop(0, '#3db4d6'); deep.addColorStop(0.45, '#2590c0'); deep.addColorStop(1, '#17659a');
  for (let k = 0; k < 3; k++) { c.fillStyle = ['rgba(142,226,232,.9)', 'rgba(84,196,220,.92)', deep][k]; wave(k); c.fill(); c.strokeStyle = ['rgba(255,255,255,.85)', 'rgba(236,252,255,.55)', 'rgba(214,246,255,.5)'][k]; c.lineWidth = 2 - k * 0.3; wave(k, true); c.stroke(); }
  // short lights that drift on the water
  c.strokeStyle = 'rgba(206,244,255,.4)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < (x1 - x0) / 34; i++) { const v = y + 30 + (i * 29) % Math.max(20, h - 34), x = x0 + ((i * 97 + t * (6 + i % 3 * 3)) % (x1 - x0)), n = 7 + (v - y) * 0.06; c.moveTo(x, v); c.quadraticCurveTo(x + n, v - 3, x + n * 2, v); } c.stroke();
}

// ---------------------------------------------------------------- the game
/** opt (level 1 of ui/deep/crane.js): { hear: a drawn loudspeaker, plain: no end card of its own, calm: more time and no wind }. */
export function craneGame(rnd = Math.random, grade = 6, guest = false, opt = {}) {
  P.want('b_crane');
  const hard = grade >= 8, plan = cranePlan(grade, rnd), back = new Map(), said = new Set();
  // the board of the boats is a little higher: a band for the timetable (or the needle) between the water and the small map
  const H = hard ? 452 : 420, LOW = H - 62, DROP = { x: 428, y: LOW, w: 124, h: 56 }, DROP2 = { x: 428, y: LOW, w: 60, h: 56 }, DONE = { x: 492, y: LOW, w: 60, h: 56 }, STRIP = { x: 8, y: LOW, w: 412, h: 56 }, BAND = { x: 6, y: 344, w: 548, h: 42 }, SCALE = { x: 20, w: 520 };
  const g = { title: '🏗️ Quayside Crane', help: (hard ? 'Phím ⬅ ➡ (A, D) lái cần cẩu, Space thả hàng. Chất bao, thùng: thả từng cái, đủ thì bấm Enter (DONE). Bấm giữ gần xe cẩu thì chạy chậm, giữ xa thì chạy nhanh. ' : 'Phím ⬅ ➡ (A, D) lái cần cẩu, Space thả đồ. ') + 'Phanh sớm, chờ đồ bớt đung đưa rồi thả. Chuột hoặc ngón tay: bấm giữ chỗ muốn tới, nút DROP để thả. R: nghe lại. ' + prizeNote('crane', guest),
    music: 'harbor', learn: 'reading', aspect: W / H, big: true, directTouch: true,
    ph: 'meet', k: -1, right: 0, stars: 0, rough: 0, over: false, endT: 0, q: null, shown: null, calm: 0, line: '', left: 0, limit: 1, cam: 0, s: { x: HOME, v: 0, a: 0, w: 0 }, plan, named: [], parts: [], misses: [], results: [], n: 0, clear: true, wait: 0, tries: 0, gear: 0.55, hands: false, spots: { DROP, DROP2, DONE, STRIP, BAND } };
  let fleet = null, house = null, t0 = 0; const fleets = [], cargo = Object.keys(CARGO).map((k) => [rnd(), k]).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
  if (hard) { fleet = newFleet(goodFor(plan.slice(0, 3), rnd), rnd); fleets.push(fleet); } else house = newHouse(rnd);
  g.house = house; Object.defineProperty(g, 'fleet', { get: () => fleet });
  const width = () => (hard ? fleet.width : house.width), edge = hard ? QUAY + 8 : HOUSE_X - 12, stage = () => stageOf(Math.max(0, g.k)), rope = () => ROPE[g.k < 0 ? 0 : stage()].rope;
  const drive = () => ({ ...ROPE[g.k < 0 ? 0 : stage()], top: hard ? 330 : 390, acc: g.q && g.q.m && g.q.m.how === 'speed' ? 190 : 470, brake: g.q && g.q.m && g.q.m.how === 'speed' ? 330 : 640, min: 44, max: width() - 34 });
  const gulls = [0.3, 0.62, 0.86].map((k, i) => ({ x: k * width(), t: 0, d: i % 2 ? 1 : -1 }));
  const loadAt = (h = 0) => ({ x: g.s.x + Math.sin(g.s.a) * (rope() + SLING + h / 2), y: PIVOT + Math.cos(g.s.a) * (rope() + SLING + h) });
  const boatAt = (x) => fleet.boats.reduce((b, q) => { const d = (o) => Math.max(o.x0 - x, x - o.x0 - o.len, 0); return d(q) < d(b) ? q : b; }), byId = (id) => fleet.boats.find((b) => b.id === id);
  const puff = (x, y, n, col, up = 60) => { for (let i = 0; i < n; i++) { const a = Math.PI + (i + 0.5) / n * Math.PI; g.parts.push({ x, y, vx: Math.cos(a) * (50 + (i * 37) % 50), vy: Math.sin(a) * up * (0.5 + ((i * 53) % 50) / 60), t: 0.55 + (i % 3) * 0.12, life: 0.8, col, r: 3 + (i % 3) * 1.6 }); } };
  const sparks = (x, y) => { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; g.parts.push({ x, y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120 - 60, t: 0.8, life: 0.8, col: ['#ffd84a', '#ff8a5a', '#7ae0ff'][i % 3], r: 4, star: true }); } };
  const meet = () => { g.line = hard ? 'These are the crane drivers. Grandpa is slow and gentle. Dad is fast.' : `This is our new house! ${house.owners.map((o) => FAMILY[o].line).join(' ')}`; g.shown = { min: 1.2, t: Math.max(11, readTime(g.line) + 5) }; say(g, g.line); };
  /** The trolley is back at the start with the next load; k = -1 is the practice box. */
  const next = () => {
    g.fall = null; g.fly = null; g.drop = null; g.squash = null; g.shown = null; g.goal = null; g.hold = null; g.n = 0; g.over2 = { Grandpa: 0, Dad: 0 }; g.peak = 0; g.broke = null; g.more = false; g.slide = false; g.gear = 0.55; g.gust = { t: 2.2 + rnd() * 2, dir: rnd() < 0.5 ? -1 : 1 };
    if (g.k >= CRANE_ROUNDS) { finale(); return; }
    if (g.k < 0) g.boxAt = undefined; if (g.k < 0) g.q = { kind: 'practice', load: 'box', text: 'Practice first: drop the box on the red cross.', by: hard ? 'Captain' : 'Dad' };
    else if (hard) {
      if (g.k && stageOf(g.k) !== stageOf(g.k - 1)) { g.leaving = { fleet, t: 0 }; fleet = newFleet(goodFor(g.plan.slice(g.k, g.k === 3 ? 6 : 8), rnd), rnd); fleets.push(fleet); }
      const kind = g.plan[g.k]; g.q = fleetOrder(fleet, kind, g.k, cargo[g.cargo = (g.cargo || 0) % cargo.length], rnd); g.q.by = 'Captain'; if (g.q.load) g.cargo += 1; else g.q.load = fleet.good;
    } else { g.q = houseOrder(house, g.plan[g.k], g.k, rnd); house.used.push(g.q.load); }
    const T = g.k < 0 ? 40 : hard ? 30 + (g.q.count ? 12 : 0) + (g.q.m ? 8 : 0) : 32;
    g.left = g.limit = Math.max(room(T, g.q.text), readTime(g.q.text) + 16) * (opt.calm ? 1.5 : 1); g.ph = 'drive'; g.s = { x: HOME, v: 0, a: 0, w: 0 }; g.hookT = 0; g.wait = 0; say(g, g.q.text);
  };
  /** Praise stays long enough to be read without the voice too; a press after `min` still moves on. */
  const reply = (ok, lineText, min, more = {}) => {
    g.ph = 'shown'; g.lineOf = lineText; g.shown = { ok, ...hold(min, lineText, 7), ...more }; if (ok && g.k >= 0) g.shown.t = Math.max(g.shown.t, 1 + lineText.length * 0.04); g.t2 = 0; sfx(ok ? 'correct' : g.k < 0 ? 'tick' : 'wrong'); say(g, lineText);
    if (g.k < 0) return; g.results.push({ k: g.k, kind: g.q.kind, ok, text: g.q.text }); if (ok) g.right += 1; else comeBack(g.plan, g.k, g.q.kind, back);
  };
  const soft = (x) => { const s = g.drop.swing < 7 && Math.abs(g.drop.v) < 45; if (s) { g.stars += 1; g.starT = 1.4; sparks(x, g.fall ? g.fall.y - 50 : 240); } return s; };

  // ---- letting go
  const note = (s, t = 2.2) => { g.tip = { s, t }; sfx('tick'); };
  const drop = () => {
    if (skip(g)) return; if (g.ph !== 'drive' || g.hookT < 0.35 || g.fall || g.wait > 0) return;
    const kind = g.q.load, h = g.q.count ? 17 : sizeOf(kind).h, p = loadAt(h);
    if (g.k >= 0 && p.x < edge) { note(hard ? 'Drive to the boats first!' : 'Drive to the house first!'); g.s.w += 1.2; return; }
    if (g.k < 0 && p.x > edge) { note('Too far! Drive back to the red cross.'); return; }
    g.goal = null; g.drop = { swing: swingOf(g.s, rope()), v: g.s.v, x: p.x }; const vx = (g.s.v + g.s.w * rope() * Math.cos(g.s.a)) * 0.42;
    g.fall = { kind, x: p.x, y: p.y, vx, vy: 0, h, land: null, t: 0 }; if (g.q.count) g.n += 1; sfx('swish');
  };
  const done = () => { if (skip(g)) return; if (g.ph !== 'drive' || !g.q.count || g.fall || g.wait > 0) return; if (!g.n) { note('Drop some first!'); return; } judgeCount({ boat: g.q.boat, n: g.n }); };
  const target = (x) => {
    if (g.k < 0) return { x: Math.abs(x - CROSS) < 30 ? CROSS : x, y: FLOOR };
    if (!hard) { const s = nearestPlace(house, g.q.load, x); return { x: s.x, y: surface(s, g.q.load), slot: s }; }
    const b = boatAt(x); if (!g.q.count) return { x: loadX(b, b.loads.length), y: DECK - 3, boat: b };
    if (fleet.good === 'crate') return { x: crateX(b, 0), y: DECK - 3 - b.piles[0] * 17, boat: b }; const [sx, sy] = sackAt(b, b.piles[0]); return { x: sx, y: sy - 3, boat: b };
  };
  const landed = () => {
    const f = g.fall, at = f.land; if (g.k >= 0 && (!g.q.count || g.n === 1) && !(g.drop.swing < 7 && Math.abs(g.drop.v) < 45)) g.rough += 1; puff(at.x, at.y, 10, hard && g.k >= 0 ? '#fff3d0' : '#e8d8b8'); sfx(hard ? 'hit' : 'hit_heavy');
    if (g.k < 0) {      // the practice box comes back until it lands near the cross, three times at the most
      const near = at.x === CROSS, short = f.from < CROSS; g.boxAt = at.x; g.tries += 1; g.fall = null; const redo = !near && g.tries < 3;
      reply(near, near ? 'Well done! Now the real work starts.' : !redo ? 'Good try! Now the real work starts.' : short ? 'Drive a little further!' : 'Brake a little earlier!', 1.2, { x: at.x, redo, way: near ? 0 : short ? 1 : -1 }); return;
    }
    if (!hard) {
      const s = at.slot, ok = houseFits(house, g.q, s.i), i = s.i; g.fall = null;
      if (ok) { put(house, i, g.q.load); g.squash = { i, t: 0, k: 1 }; g.misses.push(Math.abs(f.from - at.x)); soft(at.x); reply(true, reaction(house, g.q.load, i, rnd, said), 1.7, { x: at.x, who: house.rooms[s.room].owner || g.q.by, i }); }
      else fixHouse(s, at);
      return;
    }
    const b = at.boat; g.squash = { boat: b.id, t: 0, k: 1 };
    if (g.q.count) {
      b.piles[0] += 1; g.fall = null; g.wait = 0.12; g.misses.push(Math.abs(f.from - at.x)); if (g.drop.swing < 7 && g.n === 1 && b.id === g.q.boat) soft(at.x);
      if (b.id !== g.q.boat) judgeCount({ boat: b.id, n: g.n }); else if (g.n > Math.max(...g.q.accept)) judgeCount({ boat: b.id, n: g.n });
      return;
    }
    const out = { boat: b.id, swing: g.drop.swing, over: { Grandpa: g.over2.Grandpa > 0.35, Dad: g.over2.Dad > 0.35 } }, ok = fleetFits(fleet, g.q, out); g.fall = null;
    const mood = g.q.load === 'pig' && out.over.Dad ? 'awake' : null;
    if (ok) { b.loads.push({ kind: g.q.load, ok: true, mood }); g.misses.push(Math.abs(f.from - at.x)); soft(at.x); reply(true, fleetPraise(fleet, g.q), 1.6, { x: b.x }); return; }
    const why = fleetWhy(fleet, g.q, out), goal = byId(g.q.boat); g.fly = { kind: g.q.load, x0: at.x, y0: at.y, t: 0, boat: goal, mood, stay: goal === b }; reply(false, why, 4.2, { x: at.x, x2: goal.x, measure: goal === b ? { attr: null, ids: [b.id] } : fleetShow(g.q) });
  };
  /** The crane puts it right by itself, so the house still fills up. s: where it came down (null: the time was up). */
  const fixHouse = (s, at) => { const to = g.q.accept.map((i) => house.slots[i]).reduce((a, b) => (Math.abs(b.x - at.x) < Math.abs(a.x - at.x) ? b : a)); g.fly = { kind: g.q.load, x0: at.x, y0: at.y, t: 0, slot: to }; const own = g.q.room !== null && house.rooms[g.q.room].owner; if (own && !g.named.includes(own)) g.named.push(own); reply(false, g.q.why(house, g.q, s ? s.i : null), 4.2, { x: at.x, x2: to.x, slot: to }); };
  const judgeCount = (out) => {
    const ok = !!out && fleetFits(fleet, g.q, out), T = byId(g.q.boat); T.worked = true; if (ok) { reply(true, fleetPraise(fleet, g.q), 1.6, { x: T.x }); return; }
    const near = out && out.boat === g.q.boat ? g.q.accept.reduce((a, b) => (Math.abs(b - g.n) < Math.abs(a - g.n) ? b : a)) : g.q.accept[0];
    g.fly = { count: true, t: 0, boat: T, n: g.q.from + near, wrong: out && out.boat !== g.q.boat ? byId(out.boat) : null, x0: g.s.x, y0: 200, kind: g.q.load }; g.fly.was = g.q.needs[0].attr === 'height' ? height(T) : amount(T); T.loose = near; reply(false, fleetWhy(fleet, g.q, out), 4.4, { x: out ? byId(out.boat).x : g.s.x, x2: T.x, measure: fleetShow(g.q) });
  };
  const settle = () => { const f = g.fly; if (!f || f.done) return; f.done = true; if (f.slot) { put(house, f.slot.i, f.kind); g.squash = { i: f.slot.i, t: 0, k: 1 }; puff(f.slot.x, FLOOR, 8, '#e8d8b8'); } else if (f.count) { f.boat.piles[0] = f.n; if (f.wrong) f.wrong.piles[0] -= 1; g.squash = { boat: f.boat.id, t: 0, k: 1 }; } else { f.boat.loads.push({ kind: f.kind, ok: false, mood: f.mood }); g.squash = { boat: f.boat.id, t: 0, k: 1 }; } sfx('hit'); };
  const timeUp = () => { if (g.k < 0) { g.boxAt = CROSS; reply(true, 'Now the real work starts.', 1.2, { x: CROSS }); return; } if (g.q.count && g.n) { judgeCount({ boat: g.q.boat, n: g.n }); return; } if (g.q.count) { judgeCount(null); return; } const p = loadAt(sizeOf(g.q.load).h); if (!hard) { fixHouse(null, p); return; } const b = byId(g.q.boat); g.fly = { kind: g.q.load, x0: p.x, y0: p.y, t: 0, boat: b }; reply(false, fleetWhy(fleet, g.q, null), 4.2, { x: p.x, x2: b.x, measure: fleetShow(g.q) }); };

  // ---- the end: the family walks through the house, or the boats meet three waves
  const finale = () => {
    g.over = true; g.ph = 'finale'; g.q = null; g.f = { t: 0, i: -1, x: HOUSE_X - 60 }; g.line = ''; g.shown = null; g.parts = []; g.starT = 0; g.squash = null; sfx('fanfare');
    if (!hard) { g.f.facts = houseFacts(house, rnd).sort((a, b) => a.slots[0] - b.slots[0]); return; }
    const f = g.f; f.float = []; f.lost = g.results.filter((r) => !r.ok).length; g.cam = 0;
    // each landing sails by itself: the boats the child has loaded, side by side, and one wave for them
    f.groups = fleets.map((q) => { let x = 0; const boats = q.boats.filter((b) => b.loads.length || b.worked).map((b) => { const o = { ...b, loads: [...b.loads], piles: [...b.piles], at: x + b.len / 2 }; x += b.len + 12; return o; }); return { good: q.good, boats, w: x - 12, z: Math.min(1, 540 / x) }; }).filter((q) => q.boats.length);
    nextWave();
  };
  const WAVE_SAYS = ['Here comes a big wave!', 'The next wave is bigger!', 'This is the biggest wave of all!'];
  const nextWave = () => { const f = g.f; f.i += 1; f.t = 0; g.line = WAVE_SAYS[f.i + 3 - f.groups.length] || WAVE_SAYS[2]; say(g, g.line); sfx('cast_whirlwind'); };
  const crest = () => 690 - (g.f.t - 0.9) * 330, tallness = () => 90 - (g.f.groups.length - 1 - g.f.i) * 17;
  /** Height of the wave at x on the screen: steep in front (it runs to the left), long at the back. */
  const waveAt = (x) => { if (g.ph !== 'finale') return 0; const d = x - crest(); return tallness() * Math.exp(-((d / (d < 0 ? 46 : 92)) ** 2)); };
  const slideOf = () => { const f = g.f, last = f.i === f.groups.length - 1; return -640 * (1 - ease(clamp(f.t / 0.9, 0, 1))) + (last ? 0 : 680 * clamp((f.t - 3.4) / 0.8, 0, 1) ** 2); };
  const boatX = (q, b) => (W - q.w * q.z) / 2 + slideOf() + b.at * q.z;
  /** The wave has reached a boat: what was put on it by the child stays, the rest swims. */
  const splash = (q, b) => {
    b.hit = true; const x = boatX(q, b), out = (kind) => { const j = g.f.float.length; g.f.float.push({ kind, x0: x, y0: 270, x1: 48 + (j * 2 % 5) * 102 + (Math.floor(j / 5) % 2) * 50, y1: 392 + (Math.floor(j / 5) % 3) * 24, t: 0 }); }; let n = 0;
    b.loads = b.loads.filter((l) => { if (l.ok) return true; out(l.kind); n += 1; return false; }); const off = Math.min(b.loose, 3, b.piles[0]); for (let i = 0; i < off; i++) { out(q.good); n += 1; } b.piles[0] -= off; b.loose = 0;
    puff(x - 30, 330, 9, 'rgba(255,255,255,.95)', 190); puff(x + 30, 330, 9, 'rgba(255,255,255,.95)', 150); sfx(n ? 'splash' : 'hit_wind');
  };
  const told = () => { const f = g.f; if (f.told) return; f.told = true; f.toldT = 0; const n = CRANE_ROUNDS - f.lost, swim = ['pig', 'ducks', 'goat'].find((k) => f.float.some((q) => q.kind === k)); g.line = (!n ? 'Oh dear! All the loads are floating in the water.' : f.lost ? `${n === 1 ? 'One load is' : `${['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'][n]} loads are`} safe on the boats. ${f.lost === 1 ? 'The other one is' : 'The others are'} floating!` : 'Every load is safe on the boats! What a crane driver!') + (swim ? ` The ${swim} can swim!` : ''); say(g, g.line); sfx(f.lost ? 'pickup' : 'fanfare'); };
  const nextFact = () => { const f = g.f; f.i += 1; f.t = 0; if (f.i >= f.facts.length) { g.ph = 'end'; g.endT = 0.01; return; } f.x0 = f.x; f.x1 = house.slots[f.facts[f.i].slots[0]].x - 44; g.line = f.facts[f.i].text; f.hold = Math.max(3.4, readTime(g.line) + 1.8); say(g, g.line); };

  // ---- hands
  g.hear = () => again(g);
  g.info = () => (g.ph === 'drive' && g.k >= 0 ? `⏱ ${Math.max(0, Math.ceil(g.left))} s · ` : '') + (g.k < 0 ? 'Practice' : `${Math.min(g.k + 1, CRANE_ROUNDS)}/${CRANE_ROUNDS}`) + ` · ✔ ${g.right} · ⭐ ${g.stars}`;
  g.key = (code) => {
    const let0 = code === 'Space' || code === 'ArrowDown' || code === 'KeyS', enter = code === 'Enter' || code === 'NumpadEnter'; if (!let0 && !enter) return;
    if (!g.clear) return; g.clear = false; if (press()) return; if (let0) drop(); else done();
  };
  /** A press while something is being shown only moves on. */
  const press = () => { if (g.ph === 'end') { if (g.endT > 1.3) g.endT = 99; return true; } if (g.ph === 'finale') { if (!hard) { if (g.f.t > 1.4) nextFact(); } else if (g.f.told) { if (g.f.toldT > 1.4) { g.ph = 'end'; g.endT = 0.01; } } else if (g.f.t > 1.3) { for (const b of g.f.groups[g.f.i].boats) if (!b.hit) splash(g.f.groups[g.f.i], b); if (g.f.i === g.f.groups.length - 1) told(); else nextWave(); } return true; } if (g.shown || g.calm > 0) { skip(g); return true; } return false; };
  g.down = (x, y) => {
    g.hands = true; if (inBox(x, y, HEAR_HIT)) { again(g); return; }
    // the half second in which a second click may not answer: a finger that stays down may already drive
    if (g.ph === 'drive' && !g.shown && g.calm > 0 && y < STRIP.y && !(hard && inBox(x, y, BAND))) { g.hold = { x, t: 0, early: true }; g.goal = null; return; }
    if (press()) return; if (g.ph !== 'drive') return;
    if (g.q.count && inBox(x, y, DONE)) { done(); return; } if (inBox(x, y, g.q.count ? DROP2 : DROP)) { drop(); return; }
    if (hard && inBox(x, y, BAND)) { if (speedy()) { g.slide = g.slid = true; g.drag(x); } return; }
    if (inBox(x, y, STRIP)) { g.goal = clamp((x - STRIP.x) / stripScale() + stripFrom(), 44, width() - 34); return; } g.hold = { x, t: 0 }; g.goal = null;
  };
  g.drag = (x) => { if (g.slide) g.gear = clamp((x - SCALE.x) / SCALE.w, 0.12, 1); else if (g.hold) g.hold.x = x; };
  g.up = () => { g.slide = false; if (g.hold && g.hold.t < 0.24 && !g.hold.early) g.goal = clamp(g.cam + g.hold.x, 44, width() - 34); g.hold = null; };
  const stripFrom = () => 0, stripScale = () => STRIP.w / width();

  // ---- time
  const speedy = () => !!(g.q && g.q.m && g.q.m.how === 'speed');
  /** In an order about speed the finger chooses it: near the trolley slow, further away faster. A tap goes on at the last speed. */
  const gearFor = (d) => (d < 75 ? 0.28 : d < 140 ? 0.55 : 1);
  const physics = (dt, dir) => {
    const o = drive(); g.acc = (g.acc || 0) + dt; let n = 0;
    while (g.acc >= CRANE_STEP && n++ < 60) {
      g.acc -= CRANE_STEP; let want = dir; const to = dir ? null : g.hold ? g.cam + g.hold.x : g.goal;
      if (to !== null && to !== undefined) { const dx = to - g.s.x; if (speedy() && g.hold && g.hold.t > 0.24 && Math.abs(dx) > 14) g.gear = gearFor(Math.abs(dx)); const most = speedy() ? g.gear : 1; want = clamp(dx * 3.1 / o.top, -most, most); if (g.goal !== null && !g.hold && Math.abs(dx) < 2 && Math.abs(g.s.v) < 8) g.goal = null; }
      craneStep(g.s, want, o, g.blow || 0);
      const v = Math.abs(g.s.v) / o.top; if (g.q.m && g.s.x > QUAY - 40) for (const who of ['Grandpa', 'Dad']) if (v > DRIVERS[who].speed + 0.02) g.over2[who] += CRANE_STEP; if (g.s.x > QUAY - 40) g.peak = Math.max(g.peak, v);
    }
    // too fast is said at once, and a new start from the quay makes the trip clean again
    if (speedy() && g.q.m.under && !g.broke && !g.fall && g.over2[g.q.m.under] > 0.35) { g.broke = g.q.m.under; note('Too fast! Go back to the quay and try again.', 3.4); }
    if (g.q.m && g.s.x < QUAY - 60) { g.over2 = { Grandpa: 0, Dad: 0 }; g.peak = 0; if (g.broke) { g.broke = null; if (!g.more) g.left = Math.min(g.limit, Math.max(g.left, 28)); g.more = true; note('Good! Now try again.'); } }
  };
  g.update = (dt, held = new Set()) => {
    rest(g, dt); t0 += dt; if (!held.has('Space') && !held.has('ArrowDown') && !held.has('KeyS') && !held.has('Enter') && !held.has('NumpadEnter')) g.clear = true;
    g.parts = g.parts.filter((p) => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.star ? 200 : 90) * dt; return p.t > 0; });
    if (g.squash) { g.squash.t += dt; g.squash.k = Math.exp(-g.squash.t * 7) * Math.cos(g.squash.t * 22); } if (g.starT > 0) g.starT -= dt; if (g.tip && (g.tip.t -= dt) <= 0) g.tip = null; if (g.leaving && (g.leaving.t += dt) > 2.2) g.leaving = null;
    for (const u of gulls) { if (u.t > 0) u.t -= dt; else if (Math.abs(u.x - g.s.x) < 62) { u.t = 5; u.d = u.x > g.s.x ? 1 : -1; } }
    if (g.ph === 'meet') { if (!g.shown) meet(); if (wane(g, dt)) next(); return; }
    if (g.ph === 'end') { g.endT += dt; return; }
    if (g.ph === 'finale') { sail(dt); return; }
    const dir = (held.has('ArrowRight') || held.has('KeyD') ? 1 : 0) - (held.has('ArrowLeft') || held.has('KeyA') ? 1 : 0);
    if (g.ph === 'shown') {
      g.t2 += dt; const f = g.fly, home = g.s.x - HOME; g.s.x -= Math.sign(home) * Math.min(Math.abs(home), 900 * dt * clamp(g.t2 - 0.5, 0, 1)); g.s.v = 0; g.s.a *= Math.exp(-3 * dt);
      if (f && g.t2 > 1.5) { f.t = Math.min(1, f.t + dt / 0.9); if (f.t >= 1) settle(); }
      const go = f && g.t2 > 1.4 ? g.shown.x2 : g.shown.x; follow(go, dt, 4);
      if (wane(g, dt)) { settle(); if (!g.shown.redo) g.k += 1; next(); } return;
    }
    // driving
    if (dir) { g.goal = null; g.hold = null; } if (g.hold) g.hold.t += dt; g.hookT += dt; if (g.wait > 0) g.wait -= dt;
    const wind = opt.calm ? 0 : ROPE[g.k < 0 ? 0 : stage()].wind, u = g.gust; g.blow = 0; if (wind) { u.t -= dt; if (u.t < -1.6) { u.t = 3 + rnd() * 2.4; u.dir = rnd() < 0.5 ? -1 : 1; } if (u.t < 0) g.blow = u.dir * wind; }
    physics(dt, dir);
    if (g.fall) {
      const f = g.fall; let left = dt;
      while (left > 1e-6) {
        const d = Math.min(CRANE_STEP, left); left -= d; f.t += d;
        if (!f.land) { f.vy += 1500 * d; f.y += f.vy * d; f.x += f.vx * d; const to = target(f.x); if (f.y >= to.y) { f.land = to; f.from = f.x; f.y = to.y; f.t = 0; } }
        else { f.x += (f.land.x - f.x) * Math.min(1, d * 16); if (f.t > 0.24) { landed(); break; } }
      }
    }
    if (g.hold && !dir) { const at = g.s.x - g.cam; if (at < 190) follow(g.s.x - 190 + W / 2, dt, 12); if (at > 370) follow(g.s.x - 370 + W / 2, dt, 12); } else follow(g.s.x + clamp(g.s.v * 0.3, -90, 90), dt, 5);
    if (g.ph === 'drive' && !g.fall) { g.left -= dt; if (g.left <= 0) timeUp(); }
  };
  const follow = (x, dt, k) => { const to = clamp(x - W / 2, 0, Math.max(0, width() - W)); g.cam += (to - g.cam) * Math.min(1, dt * k); };
  const sail = (dt) => {
    const f = g.f; f.t += dt;
    if (!hard) { if (f.i < 0) { follow(HOUSE_X, dt, 4); if (f.t > 0.9) nextFact(); return; } const k = ease(clamp(f.t / 1.3, 0, 1)); f.x = f.x0 + (f.x1 - f.x0) * k; f.walk = f.t < 1.3 ? 1 : 0; follow(f.x + 40, dt, 7); if (f.t > f.hold + 1.3) nextFact(); return; }
    for (const q of f.float) q.t += dt; const q = f.groups[f.i], last = f.i === f.groups.length - 1; for (const b of q.boats) if (!b.hit && crest() < boatX(q, b) + 12) splash(q, b);
    if (f.told) { f.toldT += dt; if (f.toldT > Math.max(3.4, readTime(g.line) + 1.4)) { g.ph = 'end'; g.endT = 0.01; } } else if (last && f.t > 3.6) told(); else if (f.t > 4.15) nextWave();
  };
  g.average = () => (g.misses.length ? Math.round(g.misses.reduce((a, b) => a + b, 0) / g.misses.length) : null);
  g.done = () => { if (!(g.over && g.endT > 4.2)) return null; const id = hard ? 8 : 6, a = g.average(); if (a !== null) best[id] = best[id] === null ? a : Math.min(best[id], a); return { id: 'crane', score: g.right, right: g.right, asked: CRANE_ROUNDS, text: `Quayside Crane: ${g.right} of ${CRANE_ROUNDS} orders done right!` }; };

  // ---------------------------------------------------------------- the picture
  const sky = (c, t) => {
    const seen = P.scene(c, hard ? 'crane_farm' : 'crane_sea', -Math.min(200, g.cam * 0.2), 0, 760, 352); if (!seen) farAway(c, t); K.sun(c, 470, 140, 20);
    for (let i = 0; i < 5; i++) { const x = ((i * 190 + t * (5 + i) - g.cam * 0.12) % 760 + 760) % 760 - 100, y = 118 + (i * 37) % 54; K.cloud(c, x, y + 14, 0.62 + (i % 3) * 0.16); }
    if (!seen) shore(c, t);
  };
  const farAway = (c) => {
    const s = c.createLinearGradient(0, 0, 0, 340); s.addColorStop(0, '#7cc6ea'); s.addColorStop(0.55, '#cdeaf0'); s.addColorStop(1, '#fdeccb'); c.fillStyle = s; c.fillRect(0, 0, W, H);
  };
  const shore = (c, t) => {
    for (let i = -1; i < 7; i++) { const x = i * 150 - (g.cam * 0.25) % 150; c.fillStyle = hard ? '#8cc08a' : '#8ab8c0'; c.beginPath(); c.ellipse(x + 70, 312, 105, 62 + (i % 2) * 14, 0, Math.PI, 0); c.fill(); }
    if (hard) { c.fillStyle = '#a8d070'; c.fillRect(0, 286, W, 60); for (let i = -1; i < 12; i++) { const x = i * 62 - (g.cam * 0.5) % 62; c.fillStyle = i % 2 ? '#98c65c' : '#b8dc7c'; path(c, [[x, 300], [x + 40, 300], [x + 62, 332], [x - 8, 332]], c.fillStyle); for (let k = 0; k < 5; k++) line(c, x + 4 + k * 9, 316, x + 5 + k * 9 + Math.sin(t * 2 + k + i), 308, '#5c9a34', 1.6); } }
    else { c.fillStyle = '#5aa8c8'; c.fillRect(0, 300, W, 50); for (let i = 0; i < 9; i++) line(c, (i * 83 + t * 8 - g.cam * 0.3) % 640, 306 + (i % 3) * 7, (i * 83 + t * 8 - g.cam * 0.3) % 640 + 22, 306 + (i % 3) * 7, 'rgba(255,255,255,.5)', 1.8); const lx = 420 - g.cam * 0.25; path(c, [[lx - 13, 300], [lx + 13, 300], [lx + 8, 186], [lx - 8, 186]], '#fff6ea', '#b8a088'); for (const k of [196, 222, 248, 274]) box(c, lx - 9 - (k - 196) * 0.04, k, 18 + (k - 196) * 0.08, 12, 0, '#e0604a'); box(c, lx - 10, 172, 20, 14, 2, '#ffe88a', '#8a5a30'); path(c, [[lx - 12, 172], [lx + 12, 172], [lx, 160]], '#c0402e'); }
  };
  const quay = (c, t, x1) => {
    c.save(); c.beginPath(); c.rect(-10, FLOOR - 1, x1 + 10, H - FLOOR + 1); c.clip(); let laid = true; for (let x = Math.floor((g.cam - 10) / 340) * 340; x < Math.min(x1, g.cam + W + 10) && laid; x += 340) laid = P.scene(c, 'crane_quay', x, FLOOR - 1, 340.5, 90); c.restore(); if (laid) return;
    c.fillStyle = '#d8b484'; c.fillRect(-10, FLOOR, x1 + 10, H - FLOOR); c.fillStyle = '#c09a68'; for (let x = 0; x < x1; x += 34) c.fillRect(x, FLOOR, 2, H - FLOOR); c.fillStyle = '#f0d4a4'; c.fillRect(-10, FLOOR, x1 + 10, 4);
  };
  /** The piece of stone in the water that carries the right leg of the crane (grades 8-9: there is no quay at that end). */
  const pillar = (c, w) => { if (w - 60 > g.cam + W) return; c.save(); c.beginPath(); c.rect(w - 40, FLOOR - 1, 80, 60); c.clip(); P.scene(c, 'crane_quay', w - 210, FLOOR - 1, 340.5, 90); c.restore(); };
  const stock = (c, t) => {      // the pile of things that still wait, at the left end
    if (P.has('cr_ship')) { if (hard) { P.pic(c, 'cr_hut', 17, FLOOR, 1); thing(c, 'sack', 48, FLOOR); thing(c, 'sack', 72, FLOOR); thing(c, 'sack', 60, FLOOR - 13); thing(c, 'crate', 100, FLOOR); } else P.pic(c, 'cr_ship', 46, FLOOR, 1); }
    else if (hard) { box(c, 2, FLOOR - 62, 30, 62, 3, '#c8805a', '#6a3a1a'); path(c, [[-4, FLOOR - 60], [17, FLOOR - 82], [38, FLOOR - 60]], '#a8502e', '#6a2a12'); box(c, 9, FLOOR - 34, 16, 34, 2, '#7a4a20'); thing(c, 'sack', 48, FLOOR); thing(c, 'sack', 72, FLOOR); thing(c, 'sack', 60, FLOOR - 13); thing(c, 'crate', 100, FLOOR); }
    else { path(c, [[-12, FLOOR - 26], [104, FLOOR - 30], [94, FLOOR + 12], [-12, FLOOR + 12]], '#3f7fb0', '#1c4a70', 2); for (let i = 0; i < 4; i++) oval(c, 12 + i * 24, FLOOR - 8, 6, 6, '#d8f0ff', '#1c4a70'); line(c, -10, FLOOR - 26, 104, FLOOR - 29, '#fff3d0', 4); box(c, 4, FLOOR - 52, 26, 24, 2, '#d8a058', RIM); box(c, 32, FLOOR - 46, 22, 18, 2, '#c98a4a', RIM); box(c, 12, FLOOR - 70, 20, 18, 2, '#e8b870', RIM); }
    if (g.k < 0) { const p = 1 + Math.sin(t * 5) * 0.08; if (g.boxAt === undefined || g.boxAt !== CROSS) { c.save(); c.translate(CROSS, FLOOR + 1); c.scale(p, p * 0.45); line(c, -18, -16, 18, 16, '#fff', 13); line(c, 18, -16, -18, 16, '#fff', 13); line(c, -18, -16, 18, 16, '#e0302e', 8); line(c, 18, -16, -18, 16, '#e0302e', 8); c.restore(); path(c, [[CROSS - 10, FLOOR - 40 - p * 20], [CROSS + 10, FLOOR - 40 - p * 20], [CROSS, FLOOR - 26 - p * 20]], '#e0302e', '#fff', 2); } }
    if (g.boxAt !== undefined) thing(c, 'box', g.boxAt, FLOOR, t);
  };
  const crane = (c, t, w) => {
    if (P.has('cr_beam')) { for (const x of [18, w - 14]) if (x > g.cam - 40 && x < g.cam + W + 40) P.pic(c, 'cr_leg', x, FLOOR, 1); row(c, 'cr_beam', 4, w - 4, RAIL + 1, 96, g.cam - 10, g.cam + W + 10); } else {
    for (const x of [18, w - 14]) { box(c, x - 6, RAIL + 6, 12, FLOOR - RAIL - 6, 1, '#d8602e', '#7a2c10'); for (let y = RAIL + 14; y < FLOOR - 20; y += 26) { line(c, x - 5, y, x + 5, y + 24, '#7a2c10', 1.6); } box(c, x - 13, FLOOR - 8, 26, 8, 2, '#5a4a48'); }
    box(c, 4, RAIL - 6, w - 8, 14, 2, '#f08038', '#7a2c10', 2); c.strokeStyle = '#a84a1c'; c.lineWidth = 1.6; c.beginPath(); for (let x = 10; x < w - 20; x += 16) { c.moveTo(x, RAIL + 6); c.lineTo(x + 8, RAIL - 4); c.lineTo(x + 16, RAIL + 6); } c.stroke(); line(c, 6, RAIL + 9, w - 6, RAIL + 9, '#5a4a48', 3); }
    for (const u of gulls) { const k = u.t > 0 ? clamp(Math.min(5 - u.t, u.t) * 1.4, 0, 1) : 0, x = u.x + u.d * k * 130, y = RAIL - 6 - k * 34 + (k ? Math.sin(t * 5) * 4 : 0); if (k > 0.02) { const f = Math.sin(t * 14) * 8; path(c, [[x - 15, y - 4 - f], [x, y], [x + 15, y - 4 - f]], null, '#fff', 4, true); oval(c, x, y, 6, 3.4, '#fff', '#8a94a0', 1); } else { line(c, x - 2, y, x - 2, y - 4, '#e8902a', 1.6); line(c, x + 2, y, x + 2, y - 4, '#e8902a', 1.6); oval(c, x, y - 9, 8, 5.4, '#fff', '#8a94a0', 1.2); path(c, [[x + 2 * u.d * -1, y - 11], [x - 11 * u.d, y - 8], [x, y - 6]], '#a8b4c0'); oval(c, x + 6 * u.d, y - 15 + Math.sin(t * 3 + u.x) * 0.8, 4, 3.8, '#fff', '#8a94a0', 1.2); path(c, [[x + 9 * u.d, y - 16], [x + 15 * u.d, y - 14], [x + 9 * u.d, y - 13]], '#f0a02a'); oval(c, x + 7 * u.d, y - 16, 0.9, 1, '#222'); } }
  };
  const trolley = (c, t) => {
    const s = g.s, x = s.x, warn = g.ph === 'drive' && g.gust && ROPE[g.k < 0 ? 0 : stage()].wind && g.gust.t < 1.1, full = warn && g.gust.t < 0, d = warn ? g.gust.dir : 0;
    // the windsock under the trolley shows the wind one second before it blows
    if (ROPE[g.k < 0 ? 0 : stage()].wind && !g.over) { const k = g.sock = (g.sock || 0) + ((d) - (g.sock || 0)) * 0.12, wag = Math.sin(t * (full ? 17 : 5)) * (full ? 0.16 : 0.07); line(c, x - 34, RAIL + 8, x - 34, RAIL + 31, '#6a4a30', 3); c.save(); c.translate(x - 34, RAIL + 30); c.rotate(-k * 1.45 + wag); for (let i = 0; i < 4; i++) path(c, [[-8 + i * 1.3, i * 9], [8 - i * 1.3, i * 9], [6.7 - i * 1.3, i * 9 + 9], [-6.7 + i * 1.3, i * 9 + 9]], i % 2 ? '#fff' : warn ? '#ff4a2a' : '#f09a4a', '#7a2c10', 1.2); c.restore(); }
    if (P.pic(c, 'cr_trolley', x, RAIL, 1)) { face(c, 'Driver', x + 14, RAIL + 9.5, 5.6, t); return; }
    box(c, x - 24, RAIL + 4, 48, 18, 5, '#ffcf3a', '#7a5210', 2); box(c, x + 2, RAIL - 2, 24, 26, 6, '#ffcf3a', '#7a5210', 2); box(c, x + 6, RAIL + 2, 16, 13, 3, '#c8f0ff', '#7a5210', 1.4); face(c, 'Driver', x + 14, RAIL + 9.5, 5.6, t); for (const k of [-16, -4]) oval(c, x + k, RAIL + 9, 4.4, 4.4, '#5a4a48', '#2a2020', 1.2);
  };
  const hanging = (c, t) => {
    const s = g.s, L = rope(), q = g.q, has = g.ph === 'drive' && !(g.fall && !q.count) && g.hookT > 0; c.save(); c.translate(s.x, PIVOT); c.rotate(-s.a); const k = g.ph === 'drive' ? 1 : 0.55, l = L * k;
    line(c, 0, -6, 0, l - 7, '#4a3a34', 2.6); if (!P.pic(c, 'cr_hook', 0, l, 1)) { oval(c, 0, l - 5, 5, 5, '#e8a02a', '#6a4210', 1.5); c.strokeStyle = '#5a5a64'; c.lineWidth = 3; c.beginPath(); c.arc(0, l + 2, 4.4, -1.2, 2.8); c.stroke(); }
    if (has) {
      if (q.count) { const n = NET - g.n + (g.fall ? 0 : 0), y = l + SLING; path(c, [[0, l + 3], [-34, y + 33], [34, y + 33]], null, '#6a4a30', 1.6); box(c, -36, y + 32, 72, 6, 2, '#a8703a', RIM); for (let i = 0; i < n; i++) thing(c, q.load, -23 + (i % 3) * 23, y + 32 - Math.floor(i / 3) * (q.load === 'crate' ? 17 : 13), t); }
      else { const z = sizeOf(q.load), y = l + SLING + z.h, mood = q.load === 'pig' && g.over2.Dad > 0.1 ? 'awake' : null; path(c, [[-z.w / 2 + 2, l + SLING + (z.h > 40 ? 4 : z.h * 0.55)], [0, l + 3], [z.w / 2 - 2, l + SLING + (z.h > 40 ? 4 : z.h * 0.55)]], null, '#6a4a30', 1.8, true); thing(c, q.load, 0, y, t, mood); }
    }
    c.restore();
  };
  const marker = (c, t) => {      // the place below the load: a bracket and a soft shadow (it follows the load, it does not know the answer)
    if (g.ph !== 'drive' || g.fall || g.k < 0) return; const p = loadAt(20); if (p.x < edge) return; const to = target(p.x); const w = to.boat ? (g.q.count ? 28 : 46) : (to.slot.item ? THINGS[to.slot.item].w : to.slot.w) - 4, x = to.x, y = to.y + (to.boat ? sway(to.boat, t) : 0);
    if (hard && !g.q.count) for (const [col, lw] of [['#fff', 7], ['#e0402e', 3.6]]) { line(c, x - 13, y - 2, x + 13, y + 5, col, lw); line(c, x + 13, y - 2, x - 13, y + 5, col, lw); }      // the painted mark for a load
    oval(c, p.x, y, 16, 3.6, 'rgba(40,20,0,.28)'); path(c, [[x - w / 2, y - 12], [x - w / 2, y + 1], [x - w / 2 + 9, y + 1]], null, '#fff', 5, true); path(c, [[x + w / 2, y - 12], [x + w / 2, y + 1], [x + w / 2 - 9, y + 1]], null, '#fff', 5, true); path(c, [[x - w / 2, y - 12], [x - w / 2, y + 1], [x - w / 2 + 9, y + 1]], null, '#e0702a', 2.6, true); path(c, [[x + w / 2, y - 12], [x + w / 2, y + 1], [x + w / 2 - 9, y + 1]], null, '#e0702a', 2.6, true);
  };
  const flying = (c, t) => {
    const f = g.fall; if (f) { const k = f.land ? Math.exp(-f.t * 9) * 0.2 : 0; thing(c, f.kind, f.x, f.y, t, null, 1 + k, 1 - k); }
    const y = g.fly; if (!y || y.done || y.count) return; const to = y.slot ? { x: y.slot.x, y: surface(y.slot, y.kind) } : { x: loadX(y.boat, y.boat.loads.length), y: DECK - 3 }, k = ease(y.t), hop = g.t2 < 0.5 ? Math.sin(g.t2 / 0.5 * Math.PI) * 16 : 0; thing(c, y.kind, y.x0 + (to.x - y.x0) * k, y.y0 + (to.y - y.y0) * k - Math.sin(k * Math.PI) * 90 - hop, t, y.mood);
  };
  const rightPlace = (c, t) => {
    const sh = g.shown; if (!sh || g.ph !== 'shown' || g.k < 0) return; const s = sh.slot || (sh.ok && sh.i !== undefined && house.slots[sh.i]); if (!s) return;
    const q = house.rooms[s.room], pulse = 2.5 + Math.sin(t * 8), w = Math.max(44, s.w), top = Math.max(TOP - 2, FLOOR - 96); if (!sh.ok) { c.setLineDash([9, 6]); box(c, q.x0 + 3, TOP + 9, q.x1 - q.x0 - 6, FLOOR - TOP - 13, 8, null, '#2aa84a', 3); c.setLineDash([]); box(c, s.x - w / 2, top, w, FLOOR - top + 5, 9, 'rgba(90,230,120,.16)', '#1e9a3a', pulse + 1.5); }
    if (sh.ok) { oval(c, s.x, TOP - 26, 15, 15, '#2aa84a', '#fff', 3); path(c, [[s.x - 7, TOP - 26], [s.x - 2, TOP - 20], [s.x + 8, TOP - 33]], null, '#fff', 4, true); }
  };
  const card = (c, t) => {
    const sh = g.ph === 'shown' ? g.shown : null, by = g.q ? g.q.by : hard ? 'Captain' : 'Mum', order = g.q ? g.q.text : g.line; box(c, 6, 4, 548, 72, 13, '#fffbea', '#6a4a20', 3); face(c, by, 36, 42, 19, t); if (opt.hear) opt.hear(c); else drawHear(c, '#6a4a20');
    let font = '', lines = [], gap = 21; for (const px of [18, 17, 16, 15]) { font = `800 ${px}px sans-serif`; lines = wrap(c, order, font, 408); gap = px + (lines.length > 2 ? 1 : 3); if (lines.length < 3) break; } const long = lines.length > 2; if (!long) text(c, by === 'Captain' ? 'The captain says…' : `${by} says…`, 66, 18, '800 13px sans-serif', '#8a5a20', 'left'); lines.forEach((ln, i) => text(c, ln, 66, (long ? 38 : 47) + (i - (lines.length - 1) / 2) * (long ? 18 : gap), font, '#2a1808', 'left'));
    if (g.ph === 'drive' && g.k >= 0) { const k = clamp(g.left / g.limit, 0, 1); box(c, 66, 69, 476, 4, 2, '#ecdcb4'); if (k > 0.01) box(c, 66, 69, 476 * k, 4, 2, k < 0.25 ? '#e0502e' : '#e8a83a'); }
    if (sh) { let f = '800 17px sans-serif', ls = wrap(c, g.lineOf, f, 426); if (ls.length > 1) { f = '800 15px sans-serif'; ls = wrap(c, g.lineOf, f, 430); } const h = 18 + ls.length * 21, y = 126; box(c, 34, y, 492, h, 12, sh.ok ? '#e4f8dc' : '#fff0dc', sh.ok ? '#2a8a3e' : '#c0501e', 3); if (sh.ok && sh.who) face(c, sh.who, 62, y + h / 2, 14, t); else if (sh.ok) path(c, [[54, y + h / 2], [60, y + h / 2 + 7], [72, y + h / 2 - 8]], null, '#2a8a3e', 5, true); else if (sh.way) { const m = y + h / 2; line(c, 62 - sh.way * 11, m, 62 + sh.way * 9, m, '#c0701e', 5); path(c, [[62 + sh.way * 4, m - 8], [62 + sh.way * 13, m], [62 + sh.way * 4, m + 8]], null, '#c0701e', 5, true); } else { line(c, 55, y + h / 2 - 7, 69, y + h / 2 + 7, '#c0501e', 5); line(c, 69, y + h / 2 - 7, 55, y + h / 2 + 7, '#c0501e', 5); } ls.forEach((ln, i) => text(c, ln, 88, y + 9 + 11 + i * 21, f, sh.ok ? '#17502a' : '#7a2a0a', 'left')); }
    if (g.tip) { const w = g.tip.s.length * 8.4 + 30; box(c, 280 - w / 2, 128, w, 30, 10, '#fff3c8', '#a8702a', 2.4); text(c, g.tip.s, 280, 144, '800 15px sans-serif', '#5a3208'); }
  };
  /** The boats of the sentence side by side, because one of them is often off the screen. */
  const sums = (c, m) => { const y = BAND.y + 6;
    const all = g.q.cs && g.q.cs.some((q) => q.ref === 'others'), bs = all ? fleet.boats : [...new Set(m.ids)].map(byId), what = [m.attr, m.also].filter((a, i, l) => a && l.indexOf(a) === i), w = 62 + what.length * 58, gap = 6; let x = (W - bs.length * (w + gap) + gap) / 2;
    for (const b of bs) {
      const [col, dark] = HULL[b.id], mine = b.id === g.q.boat; box(c, x, y, w, 30, 8, '#fffdf2', mine ? '#1e8a3a' : dark, mine ? 3.4 : 1.8); box(c, x + 4, y + 5, 55, 20, 5, col, dark, 1.4); text(c, b.id.toUpperCase(), x + 31.5, y + 15.5, '800 13px sans-serif', b.id === 'ferry' ? '#2a1a08' : '#fff');
      what.forEach((a, i) => { const cx = x + 88 + i * 58; if (a === 'len') { const k = b.len * 0.22; line(c, cx - k / 2, y + 15, cx + k / 2, y + 15, '#2a1a08', 3); for (const e of [-1, 1]) line(c, cx + e * k / 2, y + 9, cx + e * k / 2, y + 21, '#2a1a08', 3); return; } const now = a === 'height' ? height(b) : amount(b), F = g.fly, moved = mine && F && F.count && F.done && F.was !== now; text(c, a === 'time' ? clock(b.time) : moved ? `${F.was} → ${now}` : String(now), cx, y + 15.5, '800 17px sans-serif', '#2a1a08'); });
      x += w + gap;
    }
  };
  const button = (c, b, word, key, col, dark, on) => { box(c, b.x, b.y + 4, b.w, b.h - 4, 12, dark); box(c, b.x, b.y + (on ? 0 : 2), b.w, b.h - 6, 12, col, dark, 2); text(c, word, b.x + b.w / 2, b.y + 20, `800 ${b.w > 80 ? 22 : 17}px sans-serif`, '#fff'); text(c, key, b.x + b.w / 2, b.y + 39, '700 13px sans-serif', '#fff'); };
  const strip = (c, t) => {
    const y = STRIP.y, h = STRIP.h, k = stripScale(); box(c, STRIP.x - 2, y - 2, STRIP.w + 4, h + 4, 7, '#6a4a20'); c.save(); c.beginPath(); c.rect(STRIP.x, y, STRIP.w, h); c.clip(); c.fillStyle = hard ? '#cfe8c0' : '#cdeaf0'; c.fillRect(STRIP.x, y, STRIP.w, h);
    c.translate(STRIP.x, y + h - (FLOOR + 12) * k); c.scale(k, k); quayStrip(c, t); line(c, 0, RAIL + 34, width(), RAIL + 34, '#d8602e', 9); if (g.ph === 'drive') { const p = loadAt(26); line(c, g.s.x, RAIL + 34, p.x, 196, '#4a3a34', 5); if (!g.fall && !hard) oval(c, p.x, 206, 15, 14, '#e8a02a', '#6a4210', 4); } c.restore();
    const x = STRIP.x + g.cam * k, w = W * k; c.strokeStyle = 'rgba(224,112,42,.95)'; c.lineWidth = 2.6; rr(c, x + 1, y + 1, w - 2, h - 2, 5); c.stroke(); const cx = STRIP.x + g.s.x * k; path(c, [[cx - 6, y], [cx + 6, y], [cx, y + 9]], '#e0402e', '#fff', 1.4);
  };
  const quayStrip = (c, t) => { if (hard) { c.fillStyle = '#d8b484'; c.fillRect(0, FLOOR, QUAY, 60); c.fillStyle = '#4aa0c4'; c.fillRect(QUAY, FLOOR - 4, fleet.width, 60); for (const b of fleet.boats) drawBoat(c, b, fleet.good, t, { mini: true }); } else { c.fillStyle = '#d8b484'; c.fillRect(0, FLOOR, house.width, 60); path(c, [[-12, FLOOR - 26], [104, FLOOR - 30], [94, FLOOR + 12], [-12, FLOOR + 12]], '#3f7fb0'); drawHouse(c, house, t, { named: [] }); } };
  /** The needle of the swing: after the load is let go it stays where it was then, because that is what the answer talks about. */
  const swingNow = () => (g.drop ? g.drop.swing : swingOf(g.s, rope()));
  const gauge = (c, t) => {
    if (!hard || g.k < 0) return; const sh = g.ph === 'shown' && !g.shown.ok && g.shown.measure; if (sh && sh.attr) { sums(c, sh); return; } if (!g.q || !g.q.m) { times(c, t); return; }
    const m = g.q.m, speed = m.how === 'speed', x0 = SCALE.x, full = SCALE.w, y = BAND.y + 30, now = speed ? clamp(Math.abs(g.s.v) / drive().top, 0, 1) : clamp(swingNow() / 26, 0, 1), at = (who) => x0 + full * (speed ? DRIVERS[who].speed : DRIVERS[who].swing / 26);
    box(c, BAND.x, BAND.y, BAND.w, BAND.h, 9, '#fffbea', '#6a4a20', 2.4); text(c, speed ? 'SPEED' : 'SWING', 542, BAND.y + 12, '800 13px sans-serif', '#8a5a20', 'right'); c.save(); rr(c, x0, y - 5, full, 11, 5); c.clip(); const gr = c.createLinearGradient(x0, 0, x0 + full, 0); gr.addColorStop(0, '#8ad0a0'); gr.addColorStop(0.5, '#ffd86a'); gr.addColorStop(1, '#ec6a4a'); c.fillStyle = gr; c.fillRect(x0, y - 5, full, 11);
    if (g.broke) { const bx = at(g.broke); c.fillStyle = Math.sin(t * 8) > 0 ? '#d0201a' : '#a8140e'; c.fillRect(bx, y - 5, x0 + full - bx, 11); for (let x = bx; x < x0 + full; x += 14) line(c, x, y + 7, x + 9, y - 7, '#fff', 3); } c.restore();
    for (const who of ['Grandpa', 'Dad']) { const x = at(who); line(c, x, y - 9, x, y + 9, '#3a2008', 3.4); text(c, who, x + 13, BAND.y + 12, '800 13px sans-serif', '#3a2008', 'left'); face(c, who, x, BAND.y + 12, 9, t); }
    if (speed && g.peak > 0.03) { const x = x0 + full * Math.min(1, g.peak); path(c, [[x - 5, y + 11], [x + 5, y + 11], [x, y + 3]], '#7a5ab0', '#fff', 1); }
    if (speed && g.hands && g.ph === 'drive') { const x = x0 + full * g.gear; oval(c, x, y, 9, 9, '#ffffff', '#6a4a20', 3); oval(c, x, y, 3.6, 3.6, '#e0702a'); if (!g.slid && g.s.x < 300 && !g.broke) { box(c, 128, 306, 268, 26, 9, '#fff3c8', '#a8702a', 2); path(c, [[252, 331], [272, 331], [262, 342]], '#fff3c8', '#a8702a', 2); text(c, 'Press the scale to choose a speed.', 262, 320, '800 15px sans-serif', '#5a3208'); } }
    const x = x0 + full * now; path(c, [[x - 8, y - 9], [x + 8, y - 9], [x, y + 6]], '#e0302e', '#fff', 2);
  };
  /** The timetable: the leaving times of all four boats, also of those that are off the screen. */
  const times = (c, t) => {
    box(c, BAND.x, BAND.y, BAND.w, BAND.h, 8, '#8a5a30', '#4a2c12', 2.4); text(c, 'LEAVES', 47, BAND.y + 14, '800 13px sans-serif', '#ffe9b8'); text(c, 'AT', 47, BAND.y + 29, '800 13px sans-serif', '#ffe9b8');
    fleet.boats.forEach((b, i) => { const [col, dark] = HULL[b.id], x = 84 + i * 117, y = BAND.y + 6; box(c, x, y, 112, 30, 7, '#fffdf2', '#4a2c12', 1.5); box(c, x + 4, y + 5, 55, 20, 5, col, dark, 1.4); text(c, b.id.toUpperCase(), x + 31.5, y + 15.5, '800 13px sans-serif', b.id === 'ferry' ? '#2a1a08' : '#fff'); text(c, clock(b.time), x + 86, y + 16, '800 17px sans-serif', '#1c2a48'); });
  };
  /** The first twenty seconds: one thing to do at a time, with the key and the place to press. */
  const teach = (c, t) => {
    if (g.k >= 0 || g.ph !== 'drive' || g.fall || g.tip) return; const x = loadAt(20).x, sw = swingOf(g.s, rope()), far = x > CROSS + 26, near = Math.abs(x - CROSS) <= 26, bob = Math.sin(t * 6) * 4;
    const s = far ? 'Too far! Go back a little.' : !near ? 'Hold to drive to the red cross.' : sw > 6 || Math.abs(g.s.v) > 40 ? 'Wait. The box is still swinging.' : 'Now drop it!'; box(c, 214, 150, 314, 44, 12, '#fff3c8', '#a8702a', 2.6); text(c, s, near ? 371 : 393, 173, '800 16px sans-serif', '#5a3208');
    if (!near) { keyCap(c, 222, 154, 34, far ? '←' : '→'); if (!far) { const k = (t * 0.9) % 1, hx = CROSS + 6, hy = 232; c.strokeStyle = `rgba(224,64,46,${1 - k})`; c.lineWidth = 3; c.beginPath(); c.arc(hx, hy, 6 + k * 20, 0, TAU); c.stroke(); hand(c, hx, hy + 2 + bob * 0.6); } }
    else if (sw <= 6 && Math.abs(g.s.v) <= 40) { path(c, [[472, LOW - 34 + bob], [508, LOW - 34 + bob], [490, LOW - 12 + bob]], '#ffd23a', '#7a4a10', 3); }
  };
  /** A pointing hand, the tip of the finger at (x, y). */
  const hand = (c, x, y) => { c.save(); c.translate(x, y); box(c, -4.5, 0, 9, 24, 4.5, '#ffe2c0', '#5a3018', 2); box(c, -9, 17, 26, 20, 8, '#ffe2c0', '#5a3018', 2); for (const k of [4.5, 10.5]) line(c, k, 19, k, 26, '#5a3018', 1.6); box(c, -3.4, 14, 6.8, 9, 0, '#ffe2c0'); box(c, -7, 35, 22, 8, 2, '#3f7fb0', '#1c4a70', 1.6); c.restore(); };
  const keyCap = (c, x, y, w, s) => { box(c, x, y + 3, w, 30, 7, '#a88a5a'); box(c, x, y, w, 30, 7, '#fffdf4', '#6a4a20', 2); text(c, s, x + w / 2, y + 16, '800 15px sans-serif'); };
  const meetCard = (c, t) => {
    box(c, 40, 88, 480, 262, 18, 'rgba(255,251,234,.98)', '#6a4a20', 4); text(c, hard ? 'The crane drivers' : 'Our new house by the sea', 280, 114, '800 23px sans-serif', '#7a3a10');
    if (hard) { [['Grandpa', 'Grandpa is slow', 'and gentle.'], ['Dad', 'Dad is fast.', '']].forEach(([who, a, b], i) => { const x = 160 + i * 240; oval(c, x, 172, 40, 40, i ? '#ffe0c0' : '#dcf0d8'); face(c, who, x, 176, 27, t); text(c, a, x, 226, '800 16px sans-serif'); if (b) text(c, b, x, 246, '800 16px sans-serif'); }); line(c, 100, 262, 460, 262, '#e0c890', 2); }
    else { house.owners.forEach((who, i) => { const x = 160 + i * 238; oval(c, x - 26, 176, 36, 36, i ? '#cfe8c4' : '#d9cdf2'); face(c, who, x - 26, 180, 26, t); box(c, x + 18, 152, 46, 46, 5, '#fffaf0', '#8a6a48', 2); likes(c, FAMILY[who].likes, x + 41, 176, 1.4); text(c, FAMILY[who].line, x, 238, '800 15px sans-serif'); }); line(c, 100, 254, 460, 254, '#e0c890', 2); }
    keyCap(c, 96, 278, 34, '←'); keyCap(c, 136, 278, 34, '→'); text(c, 'drive', 133, 326, '800 15px sans-serif', '#7a5a38'); keyCap(c, 208, 278, 86, 'Space'); text(c, 'drop', 251, 326, '800 15px sans-serif', '#7a5a38'); if (hard) { keyCap(c, 326, 278, 70, 'Enter'); text(c, 'done', 361, 326, '800 15px sans-serif', '#7a5a38'); }
    if (g.shown && g.shown.min <= 0) { const w = 100, x = 410; box(c, x, 276, w, 38, 11, '#e8743a', '#8a3410', 2.4); text(c, 'START', x + w / 2, 296, '800 18px sans-serif', '#fff'); }
  };
  const endCard = (c, t) => {
    const k = ease(clamp(g.endT / 0.4, 0, 1)); c.save(); c.translate(280, H - 154); c.scale(k, k); box(c, -190, -118, 380, 236, 20, 'rgba(255,251,234,.98)', '#6a4a20', 4); text(c, 'Work finished!', 0, -90, '800 22px sans-serif', '#7a3a10');
    text(c, `${g.right} / ${CRANE_ROUNDS}`, 0, -42, '800 46px sans-serif', g.right >= PRIZES.crane.score ? '#1e8a3a' : '#c0601e'); text(c, g.right === CRANE_ROUNDS ? 'You are a great crane driver!' : g.right >= PRIZES.crane.score ? 'Very good work!' : 'Read each order slowly and try again!', 0, -4, '800 17px sans-serif');
    star(c, -92, 34, 15, '#ffd23a', '#a8741a'); text(c, `${g.stars} soft landing${g.stars === 1 ? '' : 's'}`, -68, 35, '800 16px sans-serif', '#3a2008', 'left'); const a = g.average(), b = best[hard ? 8 : 6]; if (a !== null) text(c, `On average, ${a} cm from the mark`, 0, 68, '700 15px sans-serif', '#5a3a18'); if (a !== null && b !== null) text(c, a < b ? `New record! It was ${b} cm.` : `Your record: ${b} cm`, 0, 92, '700 14px sans-serif', a < b ? '#1e8a3a' : '#8a6a48'); c.restore();
  };
  /** The finished work in one long picture above the score. */
  const album = (c, t) => {
    const x0 = hard ? 0 : HOUSE_X - 8, all = hard ? g.f.groups.flatMap((q) => q.boats.map((b) => ({ b, good: q.good }))) : [], long = hard ? all.reduce((n, q) => n + q.b.len + 14, 14) : house.end + 8 - x0, k = Math.min(hard ? 0.5 : 0.62, 536 / long), h = (hard ? 176 : 144) * k + 6, y = 8;
    box(c, 8, y, 544, h + 8, 9, '#fffbea', '#6a4a20', 3); c.save(); rr(c, 12, y + 4, 536, h, 5); c.clip(); c.fillStyle = hard ? '#cfe8c0' : '#cdeaf0'; c.fillRect(12, y + 4, 536, h); c.translate(280 - long * k / 2, y + 4 + h - (hard ? 352 : FLOOR + 10) * k); c.scale(k, k); c.translate(-x0, 0);
    if (hard) { let x = 14; for (const { b, good } of all) { drawBoat(c, { ...b, dx: x - b.x0 }, good, t, { mini: true }); x += b.len + 14; } c.fillStyle = '#4aa0c4'; c.fillRect(-800, 334, 4000, 40); } else drawHouse(c, house, t, {}); c.restore();
  };
  const convoy = (c, t) => {
    const f = g.f, q = f.groups[f.i], on = g.ph === 'finale'; sky(c, t); for (const b of q.boats) {
      const x = boatX(q, b), up = waveAt(x) * 0.86, tilt = -Math.atan((waveAt(x + 40) - waveAt(x - 40)) / 80) * 0.6; c.save(); c.translate(x, 336 - up); c.rotate(tilt); c.scale(q.z, q.z); c.translate(-b.x, -336); drawBoat(c, b, q.good, t, { mini: true, strain: tilt }); c.restore();
      if (on && Math.abs(crest() - x) < 95 && b.loads.some((l) => l.ok)) { const beast = b.loads.some((l) => l.ok && ['pig', 'ducks', 'goat'].includes(l.kind)), w = beast ? 54 : 66, y = Math.max(96, 236 - up); box(c, x + 6, y, w, 26, 11, '#fffdf2', '#6a4a20', 2); text(c, beast ? 'Oof!' : 'Creak!', x + 6 + w / 2, y + 13.5, '800 15px sans-serif', '#5a3208'); }
    }
    water(c, -10, W + 10, 340, H - 340, t, waveAt); const cx = on ? crest() : -999, A = on ? tallness() : 0;
    if (cx > -140 && cx < W + 140) {      // the white top falls over in front
      for (let i = 0; i < 17; i++) { const x = cx - 34 + i * 7, k = waveAt(x); oval(c, x, 342 - k + (i % 3) * 3, 5 + 6 * k / A + (i % 2) * 2, 4 + 4 * k / A, 'rgba(255,255,255,.96)'); }
      path(c, [[cx + 8, 338 - A], [cx - 22, 340 - A], [cx - 44, 352 - A], [cx - 50, 368 - A], [cx - 38, 358 - A], [cx - 20, 354 - A]], '#f4fcff'); for (let i = 0; i < 7; i++) oval(c, cx - 50 - (i * 17) % 40, 358 - A + (i * 23) % 50 + Math.sin(t * 9 + i) * 4, 2.6 + i % 3, 2.6 + i % 3, 'rgba(255,255,255,.9)');
    }
    f.float.forEach((q2) => {
      const k = clamp(q2.t / 0.8, 0, 1), x = q2.x0 + (q2.x1 - q2.x0) * k, y = q2.y0 + (q2.y1 - q2.y0) * k - Math.sin(k * Math.PI) * 70 - (k < 1 ? 0 : waveAt(x) * 0.3) + Math.sin(t * 3 + x) * 2.5, ring = (a, b) => { for (const [col, dash] of [['#fff', []], ['#e0402e', [11, 11]]]) { c.setLineDash(dash); c.strokeStyle = col; c.lineWidth = 9; c.beginPath(); c.ellipse(0, -3, 24, 8, 0, a, b); c.stroke(); } c.setLineDash([]); };
      c.save(); c.translate(x, y); if (k < 1) c.rotate((1 - k) * 2); else { oval(c, 0, 3, 36, 9, 'rgba(230,250,255,.28)'); ring(Math.PI, TAU); } thing(c, q2.kind, 0, 1, t, 'awake'); if (k >= 1) ring(0, Math.PI); c.restore();
    });
    drawParts(c);
  };
  const drawParts = (c) => { for (const p of g.parts) { c.globalAlpha = clamp(p.t / p.life * 1.6, 0, 1); if (p.star) star(c, p.x, p.y, p.r + 2, p.col, null); else oval(c, p.x, p.y, p.r, p.r, p.col); } c.globalAlpha = 1; };
  g.draw = (c, w, h, time) => {
    const t = t0; c.save();
    if (g.ph === 'finale' || g.ph === 'end') {
      if (hard && g.f) { convoy(c, t); }
      else { sky(c, t); c.save(); c.translate(-g.cam, 0); quay(c, t, house.width + 20); stock(c, t); drawHouse(c, house, t, { named: g.named }); const f = g.f, now = f.facts && f.facts[f.i]; if (now && f.t > 1.1) for (const i of now.slots) { const s = house.slots[i], z = THINGS[s.top || s.item], y = s.top ? FLOOR - THINGS[s.item].seat : FLOOR; box(c, s.x - z.w / 2 - 6, y - z.h - 8, z.w + 12, z.h + 12, 9, null, '#ffd23a', 4 + Math.sin(t * 7)); } ['Mum', 'Nam', 'Vy', 'Grandma', 'Dad'].forEach((who, i) => person(c, who, f.x + 44 - i * 30, FLOOR + 80, ['Nam', 'Vy'].includes(who) ? 54 : 66, t + i * 0.13, f.walk || 0)); c.restore(); }      // on the quay in front, so the work of the child stays in sight
      if (g.ph === 'finale' && g.line) card(c, t); if (g.ph === 'end') { album(c, t); if (!opt.plain) endCard(c, t); } c.restore(); return;
    }
    sky(c, t); const wide = width(); c.save(); c.translate(-Math.round(g.cam * 2) / 2, 0);
    const o = { named: g.named, squash: g.squash, ids: [] };
    if (hard) {
      const L = g.leaving; if (L) for (const b of L.fleet.boats) drawBoat(c, { ...b, dx: L.t * L.t * 330 }, L.fleet.good, t); const sh = g.ph === 'shown' && g.shown && !g.shown.ok ? g.shown.measure : null;
      for (const b of fleet.boats) drawBoat(c, L ? { ...b, dx: (1 - ease(clamp((L.t - 0.5) / 1.4, 0, 1))) * 900 } : b, fleet.good, t, { ...o, ...(sh ? { show: true, ...sh } : {}) }); marker(c, t); pillar(c, wide); water(c, QUAY - 6, wide + 60, 336, H - 336, t); quay(c, t, QUAY); stock(c, t);
    } else { quay(c, t, wide + 20); stock(c, t); drawHouse(c, house, t, o); marker(c, t); rightPlace(c, t); water(c, -10, wide + 20, 352, 70, t); }
    crane(c, t, wide); if (g.ph !== 'meet') hanging(c, t); trolley(c, t); flying(c, t);
    drawParts(c);
    if (g.starT > 0) { const k = 1.4 - g.starT; star(c, g.shown ? g.shown.x : g.s.x, 196 - k * 22, 13 * Math.min(1, k * 5), '#ffd23a', '#a8741a'); }
    c.restore();
    if (g.blow) for (let i = 0; i < 9; i++) { const x = ((i * 97 + t * 620 * g.gust.dir) % 660 + 660) % 660 - 50; line(c, x, 104 + (i * 41) % 190, x + 38, 104 + (i * 41) % 190, 'rgba(255,255,255,.75)', 2.2); }
    // the first streaks of a gust come in from its own side, a second early
    if (g.ph === 'drive' && ROPE[g.k < 0 ? 0 : stage()].wind && g.gust.t > 0 && g.gust.t < 1.1) { const p = 1.1 - g.gust.t; for (let i = 0; i < 3; i++) { const q = (p - i * 0.16) * 330, y = 150 + i * 26, x = g.gust.dir > 0 ? q - 60 : W + 60 - q, d = g.gust.dir; if (q > 0) { line(c, x, y, x - d * 54, y, 'rgba(255,255,255,.95)', 3.4); path(c, [[x - d * 9, y - 6], [x, y], [x - d * 9, y + 6]], null, 'rgba(255,255,255,.95)', 3.4, true); } } }
    if (g.ph === 'meet') { meetCard(c, t); c.restore(); return; }
    strip(c, t); gauge(c, t); const ready = g.ph === 'drive' && g.hookT > 0.35 && !g.fall && loadAt(0).x > edge === (g.k >= 0);
    if (g.q && g.q.count) { button(c, DROP2, 'DROP', 'Space', '#e8643a', '#8a3010', ready); button(c, DONE, 'DONE', 'Enter', '#2f9a50', '#165a2a', g.n > 0); } else button(c, DROP, 'DROP', 'Space', '#e8643a', '#8a3010', ready);
    teach(c, t); card(c, t); c.restore();
  };
  return g;
}
