// (23/12, turn 146) The pictures of Old Whiskers, level 4 of Catch of the Day (the board: whiskersGame in ui/deep/fishing.js): a long pier with the people
// of the harbour, the same sea at four times of the day, the letter in the bottle, and the old fish himself: a sturgeon with a long nose, four whiskers,
// rows of bony plates and white eyebrows. What the letter says of him must be SEEN: long or short whiskers, the white spot, the broken back fin.
import * as K from '../art/kit.js';
import { HOST_FACES } from '../art/hosts.js';
import * as P from '../art/pics.js';
import { TOPICS, DEEDS, GIFTS, MOVES, SEA, HUNT, TRUST, BEATS, nameOf } from '../../core/deep/fishing.js';
import { sayCard, hearAt, levelEnd, levelMask, richText } from '../levels.js';
import { creature, food, rock, coral, fan, shellAt, swim } from './fishing_art.js';

const { C, INK, TAU } = K, NIGHT = '#fff7dc';
/** Where the pier, the surface and the three depths are; the line of the child in the first part and later. */
export const PIER = 256, SEA_Y = 286, DEEP = [322, 384, 448], LINE_X = 232, LATE_X = 158, FOLK_X = [96, 280, 464];
export const BUBBLES = [0, 1, 2].map((i) => ({ x: 8 + i * 184, y: 64, w: 176, h: 120 }));
/** The boxes of the answers. kind: 'clue' (three or four in a row), 'line' (the four fish), 'deed' (two rows of two). */
export const boxesOf = (kind, n) => (kind === 'line' ? [0, 1, 2, 3].map((i) => ({ x: 14 + (i % 2) * 270, y: 288 + (i >> 1) * 81, w: 262, h: 77 })) : kind === 'deed' ? [0, 1, 2, 3].map((i) => ({ x: 14 + (i % 2) * 270, y: 446 + (i >> 1) * 56, w: 262, h: 52 })) : Array.from({ length: n }, (_, i) => { const w = (532 - (n - 1) * 8) / n; return { x: 14 + i * (w + 8), y: 484, w, h: 70 }; }));
export const BIG = { x: 14, y: 488, w: 532, h: 64 }, KEEP = { x: 190, y: 474, w: 180, h: 54 };
const THING_X = { l: 24, r: 150, c: 344, u: 530 };

// ---------------------------------------------------------------- the old fish: about 220 long around (0, 0), looking right
const COLD = { back: '#94814f', belly: '#f7ebcd', fin: '#75643a', plate: '#efe0b4', hair: '#fffaf0', ink: INK }, DARK = { back: '#1f5377', belly: '#255d83', fin: '#1a4a6c', plate: '#2c678e', hair: '#3c7aa2', ink: '#17415f' };
const sin = (p, d = 0) => Math.sin((p + d) * TAU);
/** The old fish of tools/boards/b_fish.py, put together from what the letter says of him; dark: only his shape in the deep water. */
function oldOne(c, f, p, mood, dark) {
  swim(c, 141, 98, (d) => {
    for (const n of [f.whole ? 'whole' : 'broken', f.tail ? 'tail' : 'head', f.long ? 'long' : 'short', mood]) P.pic(d, 'fi_old~' + n, 0, 0, 1);
    if (dark) { d.globalCompositeOperation = 'source-atop'; d.globalAlpha = 0.86; d.fillStyle = '#1f5377'; d.fillRect(-200, -200, 400, 400); d.globalAlpha = 1; d.globalCompositeOperation = 'source-over'; }
  }, (u) => 7 * K.clamp((0.5 - u) / 1.5) ** 1.5 * Math.sin((p + u * 0.4) * TAU));
}
/** f: { long, tail, whole }. mood: 'calm' | 'sleep' | 'glad' | 'oh'. */
function drawWhiskers(c, f, p, mood, dark) {
  if (P.has('fi_old~calm') && typeof document !== 'undefined') { oldOne(c, f, p, mood, dark); return; }
  const q = dark ? DARK : COLD, w = sin(p), E = q.ink, lw = 2.6;
  K.at(c, -74, -2, { r: w * 0.12, sx: 0.92 + w * 0.12 }, () => K.shape(c, () => { c.moveTo(10, -9); c.quadraticCurveTo(-16, -18, -40, -52); c.quadraticCurveTo(-34, -20, -24, -2); c.quadraticCurveTo(-28, 12, -36, 26); c.quadraticCurveTo(-12, 16, 10, 9); }, q.fin, E, lw));
  // the back fin: whole, or with a piece missing
  K.shape(c, () => { c.moveTo(4, -26); if (f.whole) { c.quadraticCurveTo(-10, -58, -40, -66); c.quadraticCurveTo(-32, -44, -36, -20); } else { c.quadraticCurveTo(-4, -44, -12, -52); c.lineTo(-17, -36); c.lineTo(-25, -46); c.lineTo(-28, -33); c.lineTo(-39, -40); c.lineTo(-36, -20); } }, q.fin, E, lw); if (f.whole) for (const k of [0, 1, 2]) K.line(c, [[-8 - k * 9, -29], [-16 - k * 8, -44 - k * 5]], K.lighter(q.fin, 0.2), 1.8);
  K.shape(c, () => { c.moveTo(-28, 20); c.quadraticCurveTo(-40, 38, -56, 38); c.quadraticCurveTo(-52, 26, -50, 14); }, q.fin, E, lw);
  const body = () => { c.moveTo(112, 6); c.bezierCurveTo(98, -8, 84, -20, 62, -28); c.bezierCurveTo(24, -40, -34, -30, -78, -10); c.quadraticCurveTo(-82, 0, -78, 8); c.bezierCurveTo(-40, 24, 16, 34, 58, 26); c.bezierCurveTo(82, 22, 98, 16, 112, 6); };
  K.shape(c, body, q.back, null); K.inside(c, body, () => {
    K.shape(c, () => { c.moveTo(116, 9); c.bezierCurveTo(70, 10, 20, 12, -84, 4); c.lineTo(-84, 50); c.lineTo(116, 50); }, q.belly, null);
    if (f.tail) K.oval(c, -60, -3, 13, 10, dark ? q.back : '#ffffff', dark ? null : '#9fb0bd', 1.4); else K.oval(c, 40, -19, 13, 9, dark ? q.back : '#ffffff', dark ? null : '#9fb0bd', 1.4, 0.2);
    for (let i = 0; i < 7; i++) { const x = 18 - i * 14; if (f.tail && i > 4) continue; K.poly(c, [[x - 6, 5 - i * 0.4], [x, -1 - i * 0.4], [x + 6, 5 - i * 0.4], [x, 10 - i * 0.4]], q.plate, E, 1.4); } K.oval(c, 10, -27, 40, 3.4, 'rgba(255,255,255,.22)', null, 1, 0.02);
  });
  for (let i = 0; i < 6; i++) { const x = 22 - i * 17, y = -33 + Math.abs(i - 1) * 3.1; if (x < 6 && x > -40) continue; K.poly(c, [[x - 6, y + 4], [x, y - 5], [x + 6, y + 3]], q.plate, E, 1.6); }
  K.shape(c, body, null, E, lw); K.arc(c, 34, 0, 21, -0.95, 1, E, 2); K.at(c, 18, 16, { r: 0.55 + w * 0.22 }, () => K.shape(c, () => { c.moveTo(4, -6); c.quadraticCurveTo(-22, -6, -34, 10); c.quadraticCurveTo(-14, 14, 4, 6); }, q.fin, E, 2.2));
  // four whiskers under the nose, the mouth, the eye and the eyebrow of an old man
  const L = f.long ? 1 : 0.34; for (const [x, k] of [[92, 0], [85, 1], [78, 2], [71, 3]]) { const s = sin(p, k * 0.12) * 4 * L, ex = x - 22 * L + s, ey = 17 + k * 1.6 + 46 * L; for (const [d, col] of [[6.4, E], [3.4, q.hair]]) { c.beginPath(); c.moveTo(x, 17 + k * 1.4); c.quadraticCurveTo(x + 10 * L + s, 17 + 26 * L, ex, ey); c.strokeStyle = col; c.lineWidth = d; c.lineCap = 'round'; c.stroke(); } }
  if (mood === 'oh') K.oval(c, 68, 18, 6, 7, dark ? E : '#7a3a34', E, 2); else K.arc(c, 66, 10, 11, 0.5, mood === 'glad' ? 2.7 : 2.2, E, 2.6);
  if (mood === 'sleep') K.arc(c, 68, -12, 7, 0.3, 2.84, E, 2.6); else { K.oval(c, 68, -11, 8, mood === 'oh' ? 9.4 : 8.2, dark ? '#a9d4e6' : '#ffffff', E, 2); K.oval(c, 70, -10, 4.2, 4.8, dark ? E : '#1f1712', null); K.oval(c, 71.6, -12, 1.5, 1.5, '#ffffff', null); }
  K.at(c, 66, mood === 'oh' ? -27 : mood === 'glad' ? -25 : -23, { r: -0.12 }, () => K.shape(c, () => { c.moveTo(-12, 3); c.quadraticCurveTo(-8, -8, 4, -6); c.quadraticCurveTo(14, -5, 15, 4); c.quadraticCurveTo(3, 0, -12, 3); }, q.hair, E, 2));
}
const FRAMES = new Map(), BEAT = 8;
/** One of the kept pictures of the old fish, w units long. o: flip, r, a, sx (turning round), mood, dark. */
export function whiskers(c, f, x, y, w, t = 0, o = {}) {
  const n = Math.floor(((t % 1) + 1) % 1 * BEAT), q = Math.max(60, Math.round(w / 10) * 10), id = `${+!!f.long}${+!!f.tail}${+!!f.whole}|${o.mood || 'calm'}|${o.dark ? 1 : 0}|${q}|${n}|${P.has('fi_old~calm')}`; let l = FRAMES.get(id); if (!l) { if (FRAMES.size > 260) FRAMES.clear(); l = K.layer(q * 1.2, q * 0.84, (d) => K.at(d, q * 0.6, q * 0.42, { s: q / 236 }, () => drawWhiskers(d, f, n / BEAT, o.mood || 'calm', o.dark))); FRAMES.set(id, l); }
  K.at(c, x, y, { r: o.r || 0, flip: !!o.flip, a: o.a === undefined ? 1 : o.a, sx: o.sx || 1 }, () => K.at(c, 0, 0, { s: w / q }, () => l.draw(c, -q * 0.6, -q * 0.42)));
}
const zzz = (c, x, y, t) => { for (let i = 0; i < 3; i++) { const k = (t * 0.4 + i / 3) % 1; K.at(c, 0, 0, { a: 1 - k }, () => K.label(c, 'z', x + k * 24 + i * 3, y - k * 34, 15 + k * 9, '#ffffff', { halo: '#1d4a6c' })); } };

// ---------------------------------------------------------------- the harbour at four times of the day
const SKY = { m: ['#ffc9b8', '#ffe3bf', '#fff6da'], a: ['#74c2ec', '#c4e9f4', '#fff3d6'], e: ['#6a5aa8', '#ee8a62', '#ffd27a'], n: ['#111c44', '#223468', '#41588e'] }, WATER = { m: ['#a9dfe0', '#57b4c8', '#2f7ea8', '#27608e'], a: ['#a4e8e6', '#48b2d2', '#2b80b2', '#225f92'], e: ['#d99a92', '#7f78ae', '#46619c', '#2f4a80'], n: ['#3c6292', '#254a7c', '#193765', '#122a52'] }, SAND = { m: ['#ecd09a', '#f6e2b2'], a: ['#e9cd8e', '#f4dfa8'], e: ['#c9a588', '#dcbc98'], n: ['#6f7f9c', '#8292ac'] };
function still(c, k) {
  if (P.scene(c, 'fish_long_' + k)) return;
  const s = SKY[k], g0 = c.createLinearGradient(0, 0, 0, SEA_Y); g0.addColorStop(0, s[0]); g0.addColorStop(0.62, s[1]); g0.addColorStop(1, s[2]); c.fillStyle = g0; c.fillRect(0, 0, 560, SEA_Y + 4);
  if (k === 'n') { K.stars(c, 560, 230, 60, 1); K.moon(c, 424, 212, 15); } else if (k === 'm') { K.sun(c, 400, 236, 17); K.cloud(c, 210, 214, 0.6, '#fff3ea', '#ffd9c4'); K.cloud(c, 520, 206, 0.7, '#fff3ea', '#ffd9c4'); } else if (k === 'e') { K.oval(c, 404, 262, 46, 46, 'rgba(255,214,120,.35)', null); K.oval(c, 404, 262, 27, 27, '#ff9a4a', null); K.cloud(c, 214, 216, 0.6, '#ffc3a0', '#d98a8a'); K.cloud(c, 500, 210, 0.7, '#ffc3a0', '#d98a8a'); } else { K.sun(c, 402, 206, 15); K.cloud(c, 204, 216, 0.6); K.cloud(c, 508, 214, 0.7); }
  const far = { m: '#d3b8b4', a: '#a7d0c4', e: '#6b5a92', n: '#1b2a56' }[k]; for (const [x, w, h] of [[180, 90, 15], [450, 130, 22]]) K.shape(c, () => { c.moveTo(x - w, SEA_Y + 2); c.bezierCurveTo(x - w * 0.4, SEA_Y - 22 - h, x + w * 0.4, SEA_Y - 20 - h, x + w, SEA_Y + 2); }, far, null);
  const q = WATER[k], g = c.createLinearGradient(0, SEA_Y, 0, 560); g.addColorStop(0, q[0]); g.addColorStop(0.16, q[1]); g.addColorStop(0.6, q[2]); g.addColorStop(1, q[3]); c.fillStyle = g; c.fillRect(0, SEA_Y, 560, 280);
  if (k !== 'n') for (const [x, w, d] of [[60, 24, 50], [200, 30, 70], [350, 24, 60], [470, 36, 80]]) { const r = c.createLinearGradient(0, SEA_Y, 0, 470); r.addColorStop(0, k === 'a' ? 'rgba(255,255,226,.32)' : 'rgba(255,226,170,.26)'); r.addColorStop(1, 'rgba(255,255,226,0)'); c.fillStyle = r; c.beginPath(); c.moveTo(x, SEA_Y); c.lineTo(x + w, SEA_Y); c.lineTo(x + w + d * 0.5, 470); c.lineTo(x - w * 0.6 + d * 0.3, 470); c.fill(); }
  else { const r = c.createLinearGradient(0, SEA_Y, 0, 440); r.addColorStop(0, 'rgba(255,246,200,.34)'); r.addColorStop(1, 'rgba(255,246,200,0)'); c.fillStyle = r; c.beginPath(); c.moveTo(410, SEA_Y); c.lineTo(440, SEA_Y); c.lineTo(486, 440); c.lineTo(384, 440); c.fill(); }
  const cold = k === 'n' ? 0.45 : k === 'e' ? 0.2 : 0, tone = (col) => (cold ? K.mix(col, '#22386a', cold) : col); rock(c, 24, 424, 84, 88, tone('#5f7590'), 3); rock(c, 92, 424, 54, 48, tone('#71879e'), 14); rock(c, 540, 424, 90, 96, tone('#5a708c'), 23); rock(c, 462, 424, 52, 44, tone('#71879e'), 31); rock(c, 300, 424, 34, 24, tone('#657b95'), 44);
  coral(c, 34, 342, 0.7, tone('#f2779a')); fan(c, 84, 378, 0.6, tone('#c48ae6')); coral(c, 526, 334, 0.74, tone('#ffa04e')); fan(c, 470, 384, 0.6, tone('#f58ab0')); coral(c, 120, 384, 0.42, tone('#ffc14e'));
  const [a, b] = SAND[k]; K.shape(c, () => { c.moveTo(-4, 424); c.bezierCurveTo(120, 408, 220, 428, 310, 420); c.bezierCurveTo(400, 412, 470, 426, 564, 416); c.lineTo(564, 564); c.lineTo(-4, 564); }, a, K.darker(a, 0.35), 2.6); K.shape(c, () => { c.moveTo(-4, 466); c.bezierCurveTo(160, 452, 380, 474, 564, 460); c.lineTo(564, 564); c.lineTo(-4, 564); }, b, null);
  for (let i = 0; i < 40; i++) K.oval(c, K.chance(i) * 560, 432 + K.chance(i + 60) * 46, 1.8, 1.2, i % 3 ? K.darker(a, 0.16) : K.lighter(b, 0.5), null); shellAt(c, 180, 470, 0.7, tone('#ffb3a4'), -0.2); shellAt(c, 396, 436, 0.6, tone('#f3d6ff'), 0.3); shellAt(c, 520, 470, 0.7, tone('#ffe2b0'), 0.2);
  // the long pier: posts down to the sand, planks, a beam for the names and the hearts
  for (const x of [10, 188, 372, 550]) { K.box(c, x - 7, PIER + 8, 14, x > 100 && x < 500 ? 160 : 116, 3, tone('#7d5434'), '#3a2618', 2.4); K.line(c, [[x - 2, SEA_Y + 8], [x - 2, 392]], tone('#a06f46'), 2.4); }
  c.fillStyle = 'rgba(12,40,80,.2)'; c.fillRect(0, SEA_Y, 560, 14); K.box(c, -8, PIER + 5, 576, 25, 3, tone('#a56f40'), INK, 2.6); K.box(c, -8, PIER - 3, 576, 11, 3, tone('#d0965c'), INK, 2.4); for (let i = 0; i < 15; i++) K.line(c, [[18 + i * 38, PIER - 1], [18 + i * 38, PIER + 6]], tone('#8a5a34'), 2);
}
const STILL = {}; const place = (k) => STILL[k] || (STILL[k] = K.layer(560, 560, (c) => still(c, k)));
/** The pictures of the four times of the day for their buttons. */
const hour = (c, k, x, y, r) => { const trace = () => c.arc(x, y, r, 0, TAU); K.oval(c, x, y, r, r, '#ffffff', INK, 2.2); K.inside(c, trace, () => { const s = SKY[k], g = c.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, s[0]); g.addColorStop(1, s[2]); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); if (k === 'n') { K.moon(c, x + 2, y - 3, r * 0.3); for (const [a, b] of [[-9, -6], [-5, 5], [10, 4]]) K.star(c, x + a, y + b, 2.6, '#fff7c8', null); } else if (k === 'a') K.oval(c, x, y - r * 0.34, r * 0.34, r * 0.34, '#ffcf3a', '#e8932a', 1.8); else K.oval(c, x, y + r * 0.42, r * 0.42, r * 0.42, k === 'm' ? '#ffd257' : '#ff8a3a', k === 'm' ? '#e8a02a' : '#c8541e', 1.8); c.fillStyle = WATER[k][1]; c.fillRect(x - r, y + r * 0.44, r * 2, r); }); K.oval(c, x, y, r, r, null, INK, 2.2); if (k === 'm') for (const a of [-2.4, -1.57, -0.74]) K.line(c, [[x + Math.cos(a) * r * 0.58, y + r * 0.42 + Math.sin(a) * r * 0.58], [x + Math.cos(a) * r * 0.86, y + r * 0.42 + Math.sin(a) * r * 0.86]], '#e8a02a', 2); };
/** The four things of the pier: standing on (x, y). */
function thing(c, k, x, y, s = 1, t = 0) {
  K.at(c, x, y, { s }, () => {
    if (k === 'l') { K.oval(c, 0, -45, 22, 22, 'rgba(255,236,150,.4)', null); K.box(c, -3, -36, 6, 36, 2, '#4c5868', INK, 2); K.box(c, -9, -4, 18, 5, 2, '#4c5868', INK, 2); K.poly(c, [[-8, -36], [-10, -54], [10, -54], [8, -36]], '#ffe98a', INK, 2.2); K.poly(c, [[-13, -54], [0, -63], [13, -54]], '#4c5868', INK, 2.2); }
    else if (k === 'r') { K.line(c, [[9, -25], [18, -42]], INK, 2.4); K.oval(c, 18, -42, 2.4, 2.4, '#dfe6ee', INK, 1.4); K.box(c, -17, -25, 34, 25, 5, '#3f8f8a', INK, 2.4); K.oval(c, -6, -12, 8, 8, '#f3ead2', INK, 2); K.oval(c, -6, -12, 3, 3, '#3a3a3a', null); K.box(c, 5, -20, 9, 6, 1.5, '#fff3cf', INK, 1.4); for (const q of [-9, -4]) K.oval(c, 9.5, q, 2, 2, '#ffd257', INK, 1.2); for (let i = 0; i < 2; i++) { const q = (t * 0.7 + i * 0.5) % 1; if (t) K.at(c, 0, 0, { a: 1 - q }, () => { const a = -20 - q * 12 + i * 34, b = -28 - q * 20; K.oval(c, a, b, 3.4, 2.6, INK, null, 1, -0.3); K.line(c, [[a + 3, b], [a + 3, b - 11], [a + 8, b - 9]], INK, 2); }); } }
    else if (k === 'c') K.animal(c, 'cat', 0, 0, 38, { t, shade: false });
    else { K.line(c, [[0, 0], [0, -54]], INK, 6); K.line(c, [[0, 0], [0, -54]], '#e8d2a4', 3); K.shape(c, () => { c.moveTo(-27, -40); c.quadraticCurveTo(-22, -68, 0, -69); c.quadraticCurveTo(22, -68, 27, -40); c.quadraticCurveTo(18, -46, 9, -40); c.quadraticCurveTo(0, -46, -9, -40); c.quadraticCurveTo(-18, -46, -27, -40); }, '#e5402f', INK, 2.4); for (const q of [-1, 1]) K.bend(c, [q * 9, -41], [q * 9, -58], [0, -68], '#a82a1e', 1.8); }
  });
}
/** What Old Whiskers gives back. */
export function giftAt(c, id, x, y, size, off = false) {
  K.at(c, x, y, { s: size / 60, a: off ? 0.9 : 1 }, () => {
    if (off) { K.oval(c, 0, 0, 23, 23, '#cfe0ea', '#8fa8b8', 2.4); K.label(c, '?', 0, 1, 26, '#6f8a9c'); return; }
    if (id === 'whistle') { K.box(c, -2, -15, 27, 13, 3, '#dfe6ee', INK, 2.4); K.oval(c, -8, 2, 17, 17, '#dfe6ee', INK, 2.4); K.oval(c, -8, 2, 7, 7, '#7d8a98', INK, 2); K.box(c, 4, -17, 9, 6, 1, '#4c5868', INK, 1.6); K.oval(c, -14, -5, 5, 3, '#ffffff', null, 1, -0.6); K.bend(c, [-22, 8], [-32, 18], [-20, 26], '#e5482f', 3); }
    else if (id === 'watch') K.item(c, 'clock', 0, 0, 52); else if (id === 'gem') K.item(c, 'gem', 0, 0, 52); else K.item(c, id, 0, 0, 54);
  });
}

// ---------------------------------------------------------------- the board
const RING = { ...K.LOOKS.nam, hat: 'straw', top: '#f08a3c' };
export function huntPainter(g) {
  P.want('b_fish');
  const fx = new K.Fx(), KEPT = {}; let last = 0, was = null, phase = '', from = 'a', to = 'a', fade = 1, wave = 0;
  const kept = (c, name, key, paint, y = 0, h = 560) => { const k = KEPT[name] || (KEPT[name] = { l: K.layer(560, h, (d) => K.at(d, 0, -y, {}, () => KEPT[name].paint(d))) }); k.paint = paint; if (k.key !== key) { k.key = key; k.l.redraw(); } k.l.draw(c, 0, y); };
  const clue = () => g.q && g.q.kind === 'clue', s = () => g.shown, dark = () => 'n'.includes(to);
  // ---- what is above the sea
  const folk = (c, t) => {
    const q = g.q, sh = s(), bad = sh && sh.who ? sh.who : []; q.people.forEach((p, i) => K.stampPerson(c, p.look, FOLK_X[i], PIER - 1, 56, { mood: bad.includes(i) ? 'oh' : sh && sh.ok ? (i === q.bad ? 'sorry' : 'glad') : g.cross === i ? 'think' : 'happy', arm: sh && sh.ok && i !== q.bad ? 'up' : g.cross === i ? 'think' : 'down', hop: sh && sh.ok && i !== q.bad ? Math.abs(Math.sin(t * 7 + i)) * 0.14 : 0 }));
    kept(c, 'folk', `${q.people.map((p) => p.en).join('|')}|${g.cross}|${bad.join()}|${sh ? sh.ok : ''}|${g.helper || q.trial}`, (d) => q.people.forEach((p, i) => {
      const b = BUBBLES[i], off = g.cross === i, hot = bad.includes(i), tone = off ? ['#ece4d6', '#a3907a'] : hot ? 'bad' : 'paper'; K.bubble(d, b.x, b.y, b.w, b.h - 6, FOLK_X[i], b.y + b.h + 8, { tone }); K.keycap(d, String(i + 1), b.x + 17, b.y + 17, 10); K.label(d, p.name, b.x + 34, b.y + 17, 16, '#7a4a1c', { align: 'left' });
      richText(d, p.en, b.x + 10, b.y + 32, b.w - 18, b.h - 44, { max: 19, min: 15, marks: hot || g.helper || q.trial ? [p.mark] : [], style: hot ? 'glow' : 'line', col: off ? '#6d5f52' : K.TEXT });
      K.oval(d, b.x + b.w - 17, b.y + 17, 10.5, 10.5, off ? '#ffd9c8' : '#fffdf4', off ? C.bad : '#c9b48c', 2.2); if (off || hot) K.cross(d, b.x + b.w - 17, b.y + 17, 13, true, 1);
    }), 60, 142);
  };
  const beam = (c) => kept(c, 'beam', `${g.marks.join('')}|${clue() ? g.q.people.map((p) => p.name).join() : ''}`, (d) => { if (clue()) g.q.people.forEach((p, i) => { K.box(d, FOLK_X[i] - 41, PIER + 8, 82, 20, 5, '#fff3cf', INK, 2); K.label(d, p.name, FOLK_X[i], PIER + 19, 15.5, K.TEXT); }); for (let i = 0; i < HUNT; i++) { const x = (i < 5 ? 148 : 332) + (i % 5) * 20, y = PIER + 18, m = g.marks[i]; K.heart(d, x, y, 7.4, m === 'right'); if (m === 'wrong') K.line(d, [[x - 5, y + 5], [x + 5, y - 6]], '#5a3418', 3); } }, PIER, 36);
  const child = (c, t) => {
    const early = clue(), x = early ? 188 : 112, tip = early ? LINE_X : LATE_X, f = g.f && g.phase === 'fight' ? g.f : null, pull = f ? f.T : g.phase === 'haul' ? 0.6 : 0, sh = s(); if (!early) K.stampPerson(c, HOST_FACES.Barney, 52, PIER - 1, 60, { mood: sh ? (sh.ok ? 'glad' : 'oh') : g.phase === 'pages' && g.trusted ? 'glad' : 'happy', arm: (sh && sh.ok) || (g.phase === 'pages' && g.trusted) ? 'up' : 'hips' });
    K.stampPerson(c, RING, x, PIER - 1, 50, { mood: sh ? (sh.ok ? 'glad' : 'oh') : f ? (pull > 0.5 ? 'oh' : 'happy') : 'happy', arm: 'hold', lean: f ? -0.05 - pull * 0.16 : 0 }); const hx = x + 16, hy = PIER - 25, ty = 214 + pull * 12; for (const [w, col] of [[6.2, INK], [3.2, '#d89a4e']]) { c.beginPath(); c.moveTo(hx - 8, hy + 6); c.quadraticCurveTo(hx + 12, 200 + pull * 6, tip - pull * 5, ty); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } K.oval(c, hx, hy, 4.2, 4.2, '#fbd7b4', INK, 1.8); return [tip - pull * 5, ty];
  };
  /** The people who told her about him have come to watch. */
  const crowd = (c, t) => { const sh = s(), glad = (sh && sh.ok) || (g.phase === 'pages' && g.trusted), bye = g.phase === 'pages' && g.trusted && g.page === 4; g.crowd.forEach((look, i) => K.stampPerson(c, look, [204, 250, 296, 392, 438, 484][i], PIER - 1, 44, { mood: glad ? 'glad' : sh ? 'oh' : 'happy', arm: bye ? 'wave' : glad ? 'up' : i % 3 === 1 ? 'hips' : 'down', hop: glad ? Math.abs(Math.sin(t * 6 + i * 1.3)) * 0.14 : 0 })); };
  const things = (c, t) => { for (const k of 'lrcu') { const gone = g.away.includes(k), y = PIER - 2; if (gone) continue; const going = g.phase === 'show' && g.q.topic === 'fear' && g.q.opts[g.show.i] === k ? K.clamp(g.phaseT / 0.7) : 0; if (going >= 1) continue; K.at(c, 0, 0, { a: 1 - going }, () => thing(c, k, k === 'r' && !clue() ? 176 : THING_X[k], y - going * 30, k === 'u' ? 0.86 : 0.84, k === 'r' || k === 'c' ? t : 0)); } };
  // ---- what is in the sea
  const hook = (c, x, y, bait) => { P.pic(c, 'fi_hook', x, y + 3, 0.27); food(c, bait || 'any', x - 5, y + 8, bait ? 0.66 : 0.8); };
  const sea = (c, t) => {
    for (const [sp, x, y, w, k] of [['clownfish', 486, 350, 34, 1], ['mackerel', 60, 312, 46, 2], ['starfish', 356, 466, 34, 0], ['jelly', 536, 306, 40, 0.5]]) { const k0 = g.q ? g.q.kind : ''; if (k0 === 'line' && sp !== 'starfish') continue; if ((k0 === 'fight' || k0 === 'deed' || k0 === 'pages') && x > 200) continue; const q = Math.sin(t * 0.35 * (k || 1) + x) * (k ? 26 : 0); creature(c, sp, x + q, y + (k ? Math.sin(t + x) * 4 : 0), w, t * 0.7 + x, { flip: Math.cos(t * 0.35 * (k || 1) + x) * (k || 1) < 0 }); }
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 9; i++) { const q = (t * (0.08 + (i % 3) * 0.02) + i * 0.37) % 1, x = [150, 330, 510][i % 3] + (i * 7) % 18 + Math.sin(t * 2 + i) * 4, y = 456 - q * 164, r = 2 + (i % 3) + q; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.stroke();
  };
  /** The fishing line: a thin dark edge, so that it can be seen before a bright sky, too. */
  const cord = (c, a, b, d, col, w) => { K.bend(c, a, b, d, 'rgba(58,42,30,.6)', w + 1.8); K.bend(c, a, b, d, col, w); };
  const surface = (c, t) => { c.beginPath(); for (let x = 0; x <= 560; x += 10) { const y = SEA_Y + 2 + Math.sin(x * 0.05 + t * 1.5) * 1.8; if (x) c.lineTo(x, y); else c.moveTo(x, y); } c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.8; c.stroke(); };
  /** The shadow of the old fish while the people talk about him: only when the child knows where he sleeps. */
  const shadow = (c, t) => {
    const sh = g.phase === 'show' ? g.show : null, q = g.q, tp = q.topic, k = sh ? K.clamp(g.phaseT / 0.9) : 0; if (tp === 'size') { if (!sh) return; const w = q.opts[sh.i], n = { s: 60, b: 190, u: 330 }[w]; whiskers(c, g.face, 380, 392, n * (0.4 + 0.6 * k), t * 0.6, { flip: true, dark: true, a: sh.ok ? 0.95 : 0.6 }); return; }
    const bed = g.known.place || (sh && tp === 'place' && sh.ok && q.right); if (!bed) return; const y = DEEP['urs'.indexOf(bed)] + 4, awake = sh && sh.ok && tp !== 'place', scared = sh && !sh.ok && tp === 'fear', x = 418 - (sh && sh.ok && (tp === 'fear' || tp === 'time' || tp === 'food') ? K.ease(k) * 90 : 0) + (scared ? Math.sin(t * 30) * 4 : 0), a = tp === 'place' ? 0.35 + 0.6 * k : 0.95;
    whiskers(c, g.face, x, y, 168, t * (awake ? 0.9 : 0.25), { flip: true, dark: true, a, mood: awake ? 'glad' : scared ? 'oh' : 'sleep' }); if (!awake && !scared) zzz(c, x - 66, y - 30, t);
  };
  const early = (c, t, tip) => {      // the hook of the child in the four questions
    const q = g.q, sh = g.phase === 'show' ? g.show : null, y = g.hy; cord(c, tip, [LINE_X + 5, (tip[1] + y) / 2], [LINE_X, y - 24], '#fdfdf6', 2); hook(c, LINE_X, y, q.topic === 'food' ? (g.sel >= 0 ? TOPICS.food.what[q.opts[g.sel]][0] : '') : g.known.food ? TOPICS.food.what[g.known.food][0] : '');
    if (sh && !sh.ok && sh.sp) { const k = K.ease(K.clamp(g.phaseT / 0.7)), x = -40 + k * (LINE_X - 40), w = 78; creature(c, sh.sp, x, y + 6, w, t * 1.4, { r: k >= 1 ? Math.sin(t * 13) * 0.08 : 0 }); }
  };
  // ---- the four fish with whiskers
  const lineUp = (c, t) => {
    const q = g.q, sh = s(), show = g.phase === 'show' ? g.show : null; boxesOf('line').forEach((b, i) => {
      const x = b.x + b.w / 2 + Math.sin(t * 0.8 + i * 1.7) * 4, y = b.y + 38 + Math.sin(t * 1.1 + i) * 2, off = g.closed.includes(i), fake = i !== q.right && ((show && (show.ok || show.i === i) && g.phaseT > 0.7) || off || (sh && (sh.ok || sh.reveal))); K.box(c, b.x, b.y, b.w, b.h, 14, i === g.sel && !sh ? 'rgba(255,236,150,.36)' : 'rgba(255,255,255,.16)', i === g.sel && !sh ? C.orange : 'rgba(255,255,255,.55)', i === g.sel && !sh ? 3.4 : 2);
      if (fake) { const sp = q.masks[i]; creature(c, sp, x - 10, y + 2, 80, t, { r: Math.sin(t * 5) * 0.05 }); K.at(c, x + 62, y + 14, { r: 0.5 + Math.sin(t * 2) * 0.1 }, () => { for (const k of [-1, 1]) for (const d of [0, 7]) K.bend(c, [k * 3, d * 0.6], [k * 14, d - 6], [k * 24, d + 6], '#fffaf0', 3.4); }); K.label(c, nameOf(sp), b.x + b.w - 14, b.y + 16, 16, '#ffffff', { align: 'right', halo: '#1d4a6c' }); } else { const me = i === q.right && ((sh && (sh.ok || sh.reveal)) || (show && show.ok && g.phaseT > 0.7)); if (me) K.oval(c, x + 6, y, 112 + Math.sin(t * 5) * 3, 36, 'rgba(255,240,150,.5)', '#ffe36e', 3); whiskers(c, q.fish[i], x + 8, y + 3, 176, t * 0.6 + i * 0.3, { mood: me ? 'glad' : 'calm' }); }
      if (!sh && !show && !off) K.keycap(c, String(i + 1), b.x + 18, b.y + 17, 11); if (off && !sh) K.cross(c, b.x + 18, b.y + 17, 12);
    });
  };
  // ---- the fight
  const fighter = (c, t, tip) => {
    const f = g.f, on = g.phase === 'fight' && !!f && f.i >= 0, m = on ? g.q.moves[f.i] : '', k = on ? K.clamp(f.k / f.beat) : 0, bx = 402 - g.near * 22; let x = bx + Math.sin(t * 0.7) * 6, y = 384 + Math.sin(t * 1.3) * 4, r = 0, sx = 1, mood = 'calm', speed = 0.7;
    if (m === 'j') { const q = K.clamp(k * 1.12), a = q * Math.PI; y = 384 - Math.sin(a) * 196; r = 0.75 - q * 1.5; mood = 'glad'; speed = 2; x = bx + 44 - q * 88; r = -(0.7 - q * 1.4) * -1; }
    else if (m === 'd') { const q = K.ease(K.clamp(k * 2.2)) * (1 - K.ease(K.clamp((k - 0.84) / 0.16))); y = 384 + q * 62; r = -0.5 * Math.min(1, k * 5) * (1 - K.clamp((k - 0.3) / 0.2)); mood = 'oh'; speed = 2.4; }
    else if (m === 'r') { mood = 'sleep'; speed = 0.12; y = 388; x = bx; } else if (m === 's') { const a = k * TAU * 2; sx = Math.cos(a); if (Math.abs(sx) < 0.12) sx = 0.12 * (sx < 0 ? -1 : 1); mood = 'oh'; speed = 1.6; }
    if (m === 's') for (const q of [0, 1]) K.arc(c, x, y + 6, 96 + q * 12, t * 5 + q * 3, t * 5 + q * 3 + 1.6, 'rgba(255,255,255,.75)', 3.4); if (m === 'd') { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const q = (t * 1.6 + i * 0.2) % 1; c.beginPath(); c.arc(x - 50 + i * 26, y - 40 - q * 50, 3 + i % 2 * 2, 0, TAU); c.stroke(); } }
    whiskers(c, g.face, x, y, 212, t * speed, { flip: sx > 0, sx: Math.abs(sx), mood, r: m === 'j' || m === 'd' ? r : 0 }); if (m === 'r') zzz(c, x - 84, y - 34, t);
    const mx = x - 100 * sx * Math.cos(r), my = y + 8 + (m === 'j' ? Math.sin(r) * -100 : m === 'd' ? -Math.sin(r) * 100 : 0), pull = on ? f.T : 0.3; cord(c, tip, [(tip[0] + mx) / 2, (tip[1] + my) / 2 + (1 - pull) * 60], [mx, my], pull > 0.6 ? '#fff2a0' : '#fdfdf6', pull > 0.6 ? 3 : 2);
    if (on && m === 'j' && (Math.abs(k - 0.24) < 0.03 || Math.abs(k - 0.7) < 0.03)) fx.splash(x, SEA_Y, 5, '#d8f4fc', 1.2);
    tagged = on && g.q.trial ? [`He ${MOVES[m][0]}`, x, y - 84 < 200 ? y + 48 : y - 84] : null;
  };
  let tagged = null; const tag = (c) => { if (!tagged || g.phase !== 'fight') return; const [w, x, y] = tagged; K.box(c, x - 60, y, 120, 30, 10, '#fffbea', INK, 2.2); K.label(c, w, x, y + 16, 18, K.TEXT); };
  const legend = (c, t) => {      // before a round: what he can do, with its word
    K.card(c, 176, 290, 370, 192, { tone: 'sky' }); for (const [i, m, w] of [[0, 'j', 'jump'], [1, 'd', 'dive'], [2, 'r', 'rest'], [3, 's', 'turn round']]) { const x = 268 + (i % 2) * 184, y = 330 + (i >> 1) * 94, a = t * 1.6, up = Math.abs(Math.sin(a)); K.line(c, [[x - 76, y + (m === 'j' ? 18 : -20)], [x + 76, y + (m === 'j' ? 18 : -20)]], '#3fa0c8', 3); whiskers(c, g.face, x, m === 'j' ? y + 4 - up * 10 : m === 'd' ? y - 6 + up * 8 : y + 4, 78, t * (m === 'r' ? 0.1 : 1), { flip: m !== 's' || Math.cos(a * 2) > 0, sx: m === 's' ? Math.max(0.15, Math.abs(Math.cos(a * 2))) : 1, r: m === 'j' ? 0.36 : m === 'd' ? -0.36 : 0, mood: m === 'r' ? 'sleep' : 'calm' }); if (m === 'r') zzz(c, x + 40, y - 2, t); K.label(c, w, x, y + 42, 18, K.TEXT); }
  };
  const panel = (c, t) => {
    if (g.phase === 'ready') { K.button(c, BIG, "I'm ready!", { key: 'Space', tone: 'green', px: 25 }); return; }
    const haul = g.phase === 'haul', on = g.pulling; K.button(c, { ...BIG, x: haul ? 14 : 168, w: haul ? 532 : 378 }, on ? 'Pulling!' : haul ? 'Hold to pull it up!' : 'Hold to pull', { key: 'Space', tone: on ? 'orange' : 'green', px: 24, state: on ? 'pressed' : 'normal' }); if (haul) return;
    K.card(c, 14, 488, 146, 60, { r: 12 }); K.label(c, on ? 'You pull' : 'You let go', 87, 505, 16, on ? '#a8421a' : '#2f6fb0'); for (let i = 0; i < g.q.moves.length; i++) { const x = 87 + (i - (g.q.moves.length - 1) / 2) * 21; K.oval(c, x, 531, 6.4, 6.4, i < g.f.i ? '#8fb6cc' : i === g.f.i ? C.yellow : '#fffdf4', INK, 2); }
  };
  const strip = (c, sh) => {      // after a round: what he did, what the child did, was it right
    const n = sh.moves.length, gap = 88; K.card(c, 14, 296, 532, 140, { tone: 'sky' }); sh.moves.forEach((m, i) => { const x = 280 + (i - (n - 1) / 2) * gap, bad = sh.bad.includes(i); K.box(c, x - 40, 304, 80, 124, 10, bad ? '#ffdccb' : '#fffdf4', bad ? C.bad : '#9cc4d8', 2.4); whiskers(c, g.face, x, 331, 66, m === 's' ? 0.4 : 0.1, { flip: m !== 's', mood: m === 'r' ? 'sleep' : 'calm', r: m === 'j' ? 0.5 : m === 'd' ? -0.5 : 0 }); K.para(c, m === 's' ? 'turn round' : { j: 'jump', d: 'dive', r: 'rest' }[m], x - 38, 350, 76, 36, { max: 16, min: 15 }); K.para(c, sh.did[i] ? 'you pulled' : 'you let go', x - 38, 388, 76, 36, { max: 15, min: 15, col: sh.did[i] ? '#a8421a' : '#2f6fb0' }); if (bad) K.cross(c, x + 34, 308, 11); else K.tick(c, x + 34, 308, 10); });
  };
  // ---- the cards
  const top = (c, t) => {
    const q = g.q, sh = s(); if (!q || g.phase === 'letter' || g.phase === 'start') return; const fight = q.kind === 'fight', text = g.topText(), marks = sh && !sh.ok && sh.mark ? [sh.mark] : fight && (g.helper || q.trial) && !sh ? [q.mark] : [], h = fight || q.kind === 'pages' ? 92 : 54; kept(c, 'top', `${text}|${marks.join()}|${!!sh}|${h}`, (d) => { sayCard(d, 14, 5, 532, h, text, { look: HOST_FACES.Barney, right: 60, max: fight || q.kind === 'pages' ? 23 : 19, min: 15, marks, style: sh && !sh.ok ? 'glow' : 'line' }); hearAt(d, h > 60 ? 22 : 16); }, 0, 106); K.stampPortrait(c, HOST_FACES.Barney, 14 + 12 + Math.min(h * 0.36, 34), 5 + h / 2, Math.min(h * 0.36, 34), { mood: sh ? (sh.ok ? 'glad' : 'calm') : g.quiet > 3 ? 'talk' : 'happy', t });
  };
  const paper = (d, x, y, w, h) => { K.box(d, x + 3, y + 4, w, h, 6, 'rgba(50,28,10,.3)', null); K.box(d, x, y, w, h, 6, '#fbeec6', '#b08a4a', 2.6); for (const [a, b] of [[x + 12, y + h - 8], [x + w - 26, y + 9]]) K.oval(d, a + 6, b, 13, 5, 'rgba(190,150,80,.2)', null); };
  /** The part of the letter that the sea has spoilt: ink that has run, and drops. */
  const wet = (d) => {
    for (const [y, words] of [[314, [54, 38, 70, 30, 62, 44]], [336, [40, 66, 34, 58, 50, 60]], [358, [62, 36, 74, 48]]]) { let x = 74; words.forEach((w, n) => { for (let k = 0; k < 2; k++) { d.beginPath(); for (let q = 0; q <= w; q += 3) { const b = y + k * 3 + Math.sin(q * 0.9 + n * 2) * (q % 9 ? 3.4 : 6.5); if (q) d.lineTo(x + q, b); else d.moveTo(x, b); } d.strokeStyle = k ? 'rgba(66,84,130,.22)' : 'rgba(58,52,84,.5)'; d.lineWidth = k ? 6 : 2.2; d.lineCap = 'round'; d.stroke(); } if ((n + y) % 3 === 0) K.oval(d, x + w * 0.6, y + 11, 3, 10, 'rgba(66,84,130,.28)', null); x += w + 12; }); }
    for (const [x, y, a, b] of [[150, 334, 78, 27], [300, 326, 70, 23], [410, 346, 58, 25]]) K.oval(d, x, y, a, b, 'rgba(132,196,224,.34)', 'rgba(96,160,192,.5)', 1.6); for (const [x, y, r] of [[118, 350, 7], [246, 322, 9], [334, 362, 6], [420, 330, 8], [452, 358, 5]]) { K.oval(d, x, y, r, r * 0.86, 'rgba(170,224,244,.9)', '#5fa6c4', 1.6); K.oval(d, x - r * 0.3, y - r * 0.3, r * 0.26, r * 0.2, '#ffffff', null); }
  };
  const quote = (c) => { const q = g.q, sh = s(); if (!['line', 'deed'].includes(q.kind)) return; const m = (g.helper && !sh) || (sh && !sh.ok) ? (q.kind === 'deed' ? [q.mark] : []) : []; kept(c, 'quote', `${q.en}|${m.join()}|${!!sh}`, (d) => { paper(d, 178, 68, 368, 128); K.label(d, q.kind === 'deed' ? 'The end of the letter:' : 'From the letter:', 192, 84, 15, '#8a5a24', { align: 'left' }); richText(d, q.en, 192, 94, 342, 96, { max: 21, min: 16, marks: m, style: sh ? 'glow' : 'line', col: '#4a2f12' }); }, 60, 145); };
  const letter = (c) => { const L = g.letter; K.veil(c, 560, 560, 0.4); K.at(c, 280, 280, { s: Math.max(0.05, K.pop(K.clamp(g.phaseT / 0.3))) }, () => K.at(c, -280, -280, {}, () => kept(c, 'letter', L.join('|'), (d) => { paper(d, 44, 42, 472, 420); K.label(d, 'A letter in a bottle!', 280, 72, 24, '#8a4a1a'); hearAt(d, 58); L.slice(0, 3).forEach((s, i) => K.para(d, s, 70, 98 + [0, 74, 166][i], 420, [64, 82, 34][i], { max: 22, min: 17, align: 'left', col: '#4a2f12' })); wet(d); K.stampPortrait(d, HOST_FACES.Barney, 92, 408, 24, { mood: 'happy' }); K.para(d, L[3], 126, 384, 326, 48, { max: 18, min: 16, align: 'left', col: '#2f5f7c' }); K.label(d, 'B.', 470, 436, 30, '#8a4a1a'); K.button(d, KEEP, 'Keep it', { key: 'Enter', tone: 'green', px: 21 }); }))); };
  const buttons = (c) => {
    const q = g.q, sh = s(); if (sh || !['clue', 'deed'].includes(g.phase)) return; const b = boxesOf(q.kind, q.opts.length); kept(c, 'buttons' + q.kind, `${q.kind}|${q.topic || q.id}|${q.opts.join()}|${g.sel}|${g.closed.join()}`, (d) => q.opts.forEach((o, i) => {
      const off = g.closed.includes(i), x = b[i], text = q.kind === 'deed' ? DEEDS[o] : TOPICS[q.topic].what[o][0]; K.button(d, x, text, { state: off ? 'off' : 'normal', tone: i === g.sel ? 'sun' : 'cream', px: q.kind === 'deed' ? 20 : 18, key: q.kind === 'deed' ? String(i + 1) : '', icon: (e, a, y) => K.at(e, 0, 0, { a: off ? 0.4 : 1 }, () => icon(e, q, o, a, y)), iconW: q.kind === 'deed' ? 36 : q.opts.length > 3 ? 32 : 42 }); if (i === g.sel && !off) K.box(d, x.x - 1.5, x.y - 1.5, x.w + 3, x.h + 2, 14, null, C.orange, 3.6); if (off) K.cross(d, x.x + x.w - 10, x.y + 9, 11);
    }), q.kind === 'deed' ? 440 : 476, 124);
  };
  const icon = (c, q, o, x, y) => {
    if (q.topic === 'place') { K.box(c, x - 19, y - 20, 38, 40, 5, '#7cc8e4', INK, 2); K.box(c, x - 18, y + 10, 36, 9, 2, '#efd59a', null); K.poly(c, [[x - 18, y + 11], [x - 14, y - 3], [x - 4, y + 11]], '#6a7f96', null); K.poly(c, [[x + 18, y + 11], [x + 13, y - 5], [x + 3, y + 11]], '#6a7f96', null); const z = { u: -12, r: 2, s: 14 }[o]; K.oval(c, x, y + z, 5, 5, C.orange, INK, 2); } else if (q.topic === 'food') food(c, TOPICS.food.what[o][0], x, y, 0.8); else if (q.topic === 'time') hour(c, o, x, y, 19); else if (q.topic === 'fear') thing(c, o, x, y + (o === 'c' ? 17 : 20), o === 'l' ? 0.62 : o === 'u' ? 0.6 : 0.86); else if (q.topic === 'size') { if (o === 's') K.at(c, x, y, {}, () => { K.shape(c, () => { c.moveTo(-14, -10); c.lineTo(-3, -10); c.quadraticCurveTo(2, 0, 14, 1); c.quadraticCurveTo(18, 4, 16, 9); c.lineTo(-14, 9); }, '#c8703a'); K.box(c, -15, 8, 32, 5, 2, '#fff3cf', INK, 1.8); }); else if (o === 'b') K.item(c, 'boat', x, y, 42); else K.at(c, x, y, {}, () => { K.box(c, -20, -12, 40, 22, 4, '#f2b53a'); for (const k of [-13, -3, 7]) K.box(c, k, -8, 8, 8, 1.5, '#cfeaf6', INK, 1.4); for (const k of [-11, 11]) K.oval(c, k, 11, 4.6, 4.6, '#3a3a42', INK, 1.8); }); }
    else if (o === 'hook') K.at(c, x, y - 2, {}, () => { P.pic(c, 'fi_hook', 6, 7, 0.3); }); else if (o === 'food') food(c, 'fish', x, y, 0.7); else if (o === 'song') K.at(c, x, y, {}, () => { for (const k of [-7, 7]) K.oval(c, k, 9, 5, 4, INK, null, 1, -0.3); K.line(c, [[-3, 9], [-3, -11], [11, -14], [11, 8]], INK, 3); }); else if (o === 'photo') K.at(c, x, y, {}, () => { K.box(c, -15, -8, 30, 20, 4, '#4c5868', INK, 2); K.box(c, -6, -13, 12, 6, 2, '#4c5868', INK, 2); K.oval(c, 0, 2, 7, 7, '#a9dcf0', INK, 2); K.oval(c, 10, -4, 1.8, 1.8, '#ffe36e', null); }); else if (o === 'once') { for (const k of [-5, 4, 13]) K.bend(c, [x - 16, y + k], [x - 8, y - 7 + k], [x, y + k], '#2f6fb0', 3); K.arrow(c, x + 9, y + 3, 8, 'right', '#8fd2f2'); } else { K.box(c, x - 16, y - 12, 32, 24, 3, '#bfe8f2', INK, 2); K.box(c, x - 14, y - 4, 28, 14, 1, '#56b8d6', null); }
  };
  let no = 0, shownWas = null;
  const answer = (c, t) => {
    const sh = s(); if (!sh) return; if (sh !== shownWas) { shownWas = sh; no++; } if (sh.moves) strip(c, sh);
    kept(c, 'answer', no, (d) => { const y = 452, h = 102; K.card(d, 14, y, 532, h, { tone: sh.ok ? 'good' : sh.reveal ? 'sun' : 'bad' }); richText(d, sh.line, 72, y + 8, sh.gain ? 388 : 458, sh.vi ? 60 : h - 16, { max: 21, min: 16, col: sh.ok ? '#14502a' : K.TEXT }); if (sh.vi) K.label(d, sh.vi, 72, y + 84, 16, K.SOFT, { align: 'left', weight: 700, max: 400 }); if (sh.gain) K.label(d, `+${sh.gain}`, 500, y + 28, 22, '#8a4a00'); if (sh.spot) { K.star(d, 498, y + 62, 14); } if (!sh.ok && !sh.reveal) K.cross(d, 44, y + h / 2, 15); if (sh.reveal) K.item(d, 'book', 44, y + h / 2, 40); }, 444, 116); if (sh.ok) K.tick(c, 44, 503, 15, true, K.clamp((g.t - (sh.at || (sh.at = g.t))) * 3));
    if (sh.min <= 0 && sh.t > 0.3) K.label(c, 'Space', 520, 543, 13, '#8a6a3a', { weight: 700 });
  };
  const deedFish = (c, t) => {
    const show = g.phase === 'show' ? g.show : null, o = show ? g.q.opts[show.i] : '', k = show ? K.clamp(g.phaseT / 1.2) : 0; let x = 344, y = 352 + Math.sin(t * 1.4) * 5, mood = 'calm'; if (show) { mood = show.ok ? 'glad' : 'oh'; if (!show.ok) x += Math.sin(t * 26) * 4 * (1 - k); if (o === 'once' && !show.ok) x += Math.sin(k * Math.PI) * 60; }
    if (s()) mood = s().ok ? 'glad' : 'oh'; if (g.q.right === 'photo' && ((show && show.ok && k > 0.4) || (s() && s().ok))) { const q = show ? K.pop(K.clamp((k - 0.4) / 0.5)) : 1; K.at(c, 106, 376, { s: Math.max(0.05, q), r: -0.12 }, () => { K.box(c, -66, -52, 132, 112, 4, '#fffdf6', INK, 2.4); K.box(c, -57, -43, 114, 76, 2, '#5fb4d0', INK, 1.6); whiskers(c, g.face, 2, -5, 98, 0, { flip: true, mood: 'glad' }); K.label(c, 'Old Whiskers', 0, 47, 16, '#5a3a1a', { max: 118 }); }); } whiskers(c, g.face, x, y, 262, t * 0.7, { flip: true, mood, r: 0.06 }); if (!show) return; const mx = x - 112, my = y + 6;
    if (o === 'hook') { const q = show.ok ? K.ease(k) : 0; if (show.ok) K.at(c, mx + 8 - q * 60, my - q * 66, { r: -q }, () => { P.pic(c, 'fi_hook', 6, 7, 0.3); }); } else if (o === 'food') { const q = show.ok ? K.ease(k) : Math.min(0.7, k); if (q < 0.98) food(c, 'fish', 120 + (mx - 100) * q, 260 + (my - 250) * q, 0.9); } else if (o === 'song') for (let i = 0; i < 4; i++) { const q = (t * 0.6 + i / 4) % 1, a = 118 + q * 130, b = 250 + Math.sin(q * 6 + i) * 14 - q * 20 + q * 60; K.oval(c, a, b, 5, 4, '#ffffff', INK, 1.6, -0.3); K.line(c, [[a + 4, b], [a + 4, b - 15], [a + 11, b - 12]], '#ffffff', 2.6); } else if (o === 'photo') { if (k < 0.5) { c.fillStyle = `rgba(255,255,255,${0.7 * (1 - k * 2)})`; c.fillRect(0, 60, 560, 500); } } else if (o === 'tank') K.at(c, 150, 330, {}, () => { K.box(c, -52, -30, 104, 60, 6, 'rgba(190,236,246,.8)', '#4a6a80', 3); K.box(c, -48, -12, 96, 38, 3, 'rgba(86,184,214,.8)', null); });
  };
  /** Goodbye: he jumps over the whole harbour, again and again. */
  let splashed = -1; const leap = (c, t) => { const n = Math.floor(g.phaseT / 3.4), q = K.clamp((g.phaseT - n * 3.4) / 2.2), back = n % 2 === 1, u = back ? 1 - q : q, x = 470 - u * 380, y = 372 - Math.sin(q * Math.PI) * 214, r = (0.8 - q * 1.6) * (back ? -1 : 1); if (q < 1) whiskers(c, g.face, x, y, 250, t * 1.6, { flip: !back, mood: 'glad', r }); const at = n * 2 + (q > 0.82 ? 1 : 0); if (q > 0.17 && q < 1 && at !== splashed) { splashed = at; fx.splash(x, SEA_Y, 22, '#d8f4fc', 1.5); } };
  const farewell = (c, t) => {
    const p = g.page, k = K.clamp(g.phaseT / 1.6), away = p > 0 || !g.trusted; const x = g.trusted ? 344 : 344 + K.ease(k) * (p ? 120 : 60), y = g.trusted ? 352 + Math.sin(t * 1.4) * 5 : 370 + (p ? 20 : 0); if (g.trusted && p === 4) { leap(c, t); return; } whiskers(c, g.face, x, y, g.trusted ? 262 : p ? 190 : 236, t * 0.8, { flip: g.trusted, mood: g.trusted ? 'glad' : 'calm' }); if (!g.trusted) return;
    if (p === 0) { const q = K.clamp((g.phaseT - 0.6) / 1.1), e = K.ease(q); giftAt(c, g.gift.id, 230 - e * 70, 346 - Math.sin(q * Math.PI * 0.75) * 118, 34 + e * 10); } else if (p === 1) { K.oval(c, 112, 392, 66, 66, 'rgba(255,240,150,.55)', null); K.card(c, 22, 326, 180, 150, { tone: 'sun' }); giftAt(c, g.gift.id, 112, 382, 78); K.label(c, g.gift.en, 112, 442, 18, K.TEXT, { max: 170 }); K.label(c, g.gift.vi, 112, 463, 15, K.SOFT, { weight: 700, max: 170 }); } else if (p === 2) { paper(c, 22, 330, 180, 140); K.stampPortrait(c, { ...K.LOOKS.ben, skin: K.LOOKS.fisher.skin, hair: '#d3702c', hat: 'beanie', hatCol: K.LOOKS.fisher.hatCol || '#ec7434' }, 112, 384, 34, { mood: 'glad', t }); K.label(c, 'B. = Barney', 112, 442, 20, '#8a4a1a'); if (Math.floor(t * 2) !== wave) { wave = Math.floor(t * 2); fx.love(344, 310, 2); } } void away;
  };
  const effects = (t) => {
    const sh = s(); if (sh !== was) { was = sh; if (sh && sh.ok) { fx.sparkle(280, 380, 12, 90); if (g.streak && g.streak % 3 === 0) fx.confetti(280, 400, 24, 0.7); } } if (g.phase !== phase) { if (g.phase === 'show' && g.q.kind === 'clue' && g.q.topic === 'food') fx.splash(LINE_X, SEA_Y, 8, '#d8f4fc', 0.8); if (g.phase === 'letter') fx.splash(LATE_X, SEA_Y, 14, '#d8f4fc', 1.1); if (g.phase === 'pages' && g.trusted) fx.love(344, 310, 6); phase = g.phase; }
    const want = g.sky(); if (want !== to) { from = to; to = want; fade = 0; } void t;
  };
  const guide = (c, t) => {      // the first try: a hand shows what to press
    const q = g.q; if (!q || !q.trial || s()) return; const b = Math.sin(t * 5) * 4; if (g.phase === 'clue' && g.quiet < 9) { if (g.cross !== q.bad) K.hand(c, BUBBLES[q.bad].x + BUBBLES[q.bad].w - 26, BUBBLES[q.bad].y + 30 + b, 0.9); else { const x = boxesOf('clue', 3)[q.opts.indexOf(q.right)]; K.at(c, x.x + x.w - 26, x.y - 4 + b, { sy: -1 }, () => K.hand(c, 0, 0, 0.9)); } }
  };
  return (c, t) => {
    const dt = K.clamp(t - last, 0, 0.1); last = t; fx.update(dt); effects(t); fade = Math.min(1, fade + dt / 0.7); place(from).draw(c); if (fade >= 1) from = to; if (from !== to) K.at(c, 0, 0, { a: fade }, () => place(to).draw(c)); const q = g.q, kind = q ? q.kind : '';
    sea(c, t); things(c, t); if (kind === 'clue') shadow(c, t); else if (kind !== 'bottle') crowd(c, t); const tip = child(c, t); if (kind === 'clue') folk(c, t); beam(c);
    if (kind === 'clue') early(c, t, tip); else if (kind === 'line') lineUp(c, t); else if (kind === 'fight') { if (!s()) fighter(c, t, tip); if (g.phase === 'ready') legend(c, t); } else if (kind === 'deed') deedFish(c, t); else if (kind === 'pages') { if (!g.over) farewell(c, t); } else if (kind === 'bottle' && g.phase === 'haul') { const y = 452 - g.haul * 190; cord(c, tip, [LATE_X + 4, (tip[1] + y) / 2], [LATE_X, y - 20], '#fdfdf6', 2.4); K.at(c, LATE_X, y, { r: Math.sin(t * 4) * 0.12 }, () => bottle(c)); }
    surface(c, t); fx.draw(c); if (g.over) { ending(c, g, t); return; } if (g.q && g.left < 45 && !s() && ['clue', 'line', 'deed'].includes(g.phase)) K.timeBar(c, 420, kind === 'clue' ? 474 : 436, 124, g.left / 45, { t });
    top(c, t); if (q) quote(c); buttons(c); if (['ready', 'fight', 'haul'].includes(g.phase)) { panel(c, t); tag(c); } if (g.phase === 'pages') { if (g.trusted && g.page === 3) { K.card(c, 22, 330, 180, 140, { tone: 'sky' }); K.item(c, 'book', 112, 374, 54); K.label(c, 'He is a sturgeon.', 112, 424, 18, K.TEXT, { max: 166 }); K.label(c, 'cá tầm', 112, 447, 16, K.SOFT, { weight: 700 }); } K.button(c, g.nextBox, 'Next', { key: 'Space', tone: 'green', px: 20, state: g.phaseT < 1.2 ? 'off' : 'normal' }); } if (g.phase === 'letter') letter(c); answer(c, t); if (q && q.trial && !s()) K.ribbon(c, 'Just a try', q.kind === 'clue' ? 468 : 470, q.kind === 'clue' ? 306 : 118, { px: 15, col: C.blue }); guide(c, t);
  };
}
function bottle(c) { if (P.pic(c, 'fi_bottle', 0, -2, 0.9)) return; K.box(c, -15, -14, 30, 46, 9, 'rgba(176,226,206,.9)', INK, 2.6); K.shape(c, () => { c.moveTo(-12, -11); c.quadraticCurveTo(-7, -20, -6, -28); c.lineTo(6, -28); c.quadraticCurveTo(7, -20, 12, -11); }, 'rgba(176,226,206,.9)', INK, 2.6); K.box(c, -7, -36, 14, 10, 2, '#c08650', INK, 2.2); K.box(c, -8, -6, 16, 32, 3, '#fbeec6', '#b08a4a', 2); for (const y of [2, 9, 16]) K.line(c, [[-5, y], [5, y]], '#b08a4a', 1.8); K.line(c, [[-11, -4], [-11, 20]], 'rgba(255,255,255,.8)', 3); }
function ending(c, g, t) {
  K.veil(c, 560, 560, 0.34); const win = g.result.goal, n = g.have.length; levelEnd(c, g.levelRow, { title: win ? 'He trusts you!' : g.right >= TRUST - 2 ? 'Nearly there!' : 'See you next time!', line: `You got ${g.right} of ${HUNT} things right.`, mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t, y: 64 }); if (g.endT < 0.9) return;
  K.card(c, 60, 336, 440, 112, { tone: 'sky' }); K.label(c, `Presents from Old Whiskers: ${n} of ${GIFTS.length}`, 280, 356, 18, K.TEXT, { max: 410 }); GIFTS.forEach((x, i) => { const got = g.have.includes(x.id), me = win && g.gift && g.gift.id === x.id; giftAt(c, x.id, 105 + i * 70, 398 + (me ? Math.sin(t * 4) * 3 : 0), me ? 54 : 46, !got); }); K.label(c, win ? (n < GIFTS.length ? 'Lần sau cá già đổi thói quen, và có quà khác cho con.' : 'Con đã có đủ quà của cá già!') : `Đúng ${TRUST} việc trở lên thì cá già tin con và tặng quà.`, 280, 436, 15, K.SOFT, { weight: 700, max: 416 });
  whiskers(c, g.face, 280 + Math.sin(t * 0.5) * 60, 490, 140, t * 0.7, { flip: Math.cos(t * 0.5) < 0, mood: win ? 'glad' : 'calm' }); if (g.endT > 1.8) K.label(c, 'Bấm Space để đi tiếp', 280, 548, 15, '#ffffff', { halo: '#24465e' });
}
const night = K.layer(420, 168, (c) => { if (P.scene(c, 'fish_long_n', 0, -106, 420, 420)) return; const g = c.createLinearGradient(0, 0, 0, 168); g.addColorStop(0, '#3c6292'); g.addColorStop(1, '#152f58'); c.fillStyle = '#223468'; c.fillRect(0, 0, 420, 168); K.stars(c, 420, 60, 24, 1); K.moon(c, 384, 24, 11); c.fillStyle = g; c.fillRect(0, 92, 420, 76); K.box(c, -8, 84, 440, 10, 2, '#a56f40', INK, 2.2); });
/** The picture of the idea: three people, three stories, one of them crossed out; he listens under the pier. 420 x 168. */
export function ideaHunt(c, t) {
  P.want('b_fish');
  night.draw(c); ['lily', 'ben', 'grandpa'].forEach((l, i) => { const x = 66 + i * 144, off = i === 1; K.stampPerson(c, l, x + 34, 84, 40, { mood: off ? 'sorry' : 'happy', arm: off ? 'think' : 'wave' }); K.bubble(c, x - 54, 10, 74, 46, x + 20, 58, { tone: off ? ['#ece4d6', '#a3907a'] : 'paper' }); const q = i === 1 ? 'seaweed' : 'fish'; food(c, q, x - 17, 33, 0.62); if (off) K.cross(c, x + 16, 14, 11); });
  whiskers(c, { long: true, tail: false, whole: false }, 210 + Math.sin(t * 0.6) * 26, 134, 168, t * 0.6, { flip: Math.cos(t * 0.6) < 0, mood: 'glad' }); void SEA; void BEATS;
}
