// (23/12, turn 150) The Clock Workshop, the pictures: the clockwork house and the film (rules: ui/deep/workshop.js; notebook, cards and map: workshop_art2.js).
// The house stands at y 0-250: under the roof room 0, below on the left room 1, the hall with the big clock and the ladder, on the right room 2, beside the house the garden (room 3).
// The still parts are one layer (a Blender picture of tools/boards/scenes_lantern_workshop.py, with a plain drawing below it); dolls, lamps, clock hands, the cat and the dark are drawn every frame.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { cards, notebook, tray } from './workshop_art2.js';

/** Where things are: boxes for the finger and the feet of the dolls. */
export const AT = {
  rooms: [{ x: 34, y: 14, w: 314, h: 94 }, { x: 10, y: 112, w: 142, h: 116 }, { x: 212, y: 112, w: 140, h: 116 }, { x: 358, y: 40, w: 198, h: 200 }],
  spots: [{ x: 214, y: 104 }, { x: 62, y: 224 }, { x: 300, y: 224 }, { x: 486, y: 232 }], things: [{ x: 278, y: 104 }, { x: 120, y: 224 }, { x: 240, y: 224 }, { x: 420, y: 232 }], signs: [{ x: 116, y: 97 }, { x: 81, y: 124 }, { x: 282, y: 124 }, { x: 452, y: 72 }],
  clock: { x: 154, y: 116, w: 34, h: 110 }, tabs: [0, 1, 2].map((i) => ({ x: 8 + i * 183, y: 254, w: 178, h: 50 })), book: { x: 8, y: 309, w: 544, h: 187 },
  faces: [0, 1, 2].map((i) => ({ x: 8 + i * 94, y: 500, w: 90, h: 56 })), hall: { x: 292, y: 500, w: 100, h: 56 }, play: { x: 398, y: 500, w: 154, h: 56 },
  /** The lowest row: the faces, the third button (clock, writer, word) and PLAY. */
  low: (n, level) => (n === 4 ? { faces: [0, 1, 2, 3].map((i) => ({ x: 8 + i * 73, y: 500, w: 70, h: 56 })), hall: { x: 301, y: 500, w: 106, h: 56 }, play: { x: 411, y: 500, w: 141, h: 56 } } : { faces: AT.faces, hall: AT.hall, play: level > 2 ? AT.play : { ...AT.play, x: 296, w: 256 } }),
  options: (n) => (n === 3 ? [0, 1, 2].map((i) => ({ x: 14 + i * 179, y: 432, w: 174, h: 84 })) : [0, 1, 2, 3].map((i) => ({ x: 14 + (i % 2) * 268, y: 412 + Math.floor(i / 2) * 71, w: 264, h: 66 }))),
};
/** Seconds of the film: the curtain, one hour, when a wrong hour stops, how long the note falls, the cheers at the end. */
export const FILM = { lead: 0.9, hour: 2.4, walk: 1.05, puzzle: 1.9, fall: 1.5, cheer: 1.5 };
/** The three children (or robots). */
export const DOLLS = { anna: { ...K.LOOKS.vy, skin: K.SKIN[1], hair: K.HAIR.chestnut, cut: 'bun', top: '#5a94e0', kind: 'dress', legs: '#fff2e2', tie: '#ffd24a' }, ben: K.LOOKS.ben, lily: K.LOOKS.lily, tom: K.LOOKS.tom };
export const BOTS = { rusty: { col: '#e8843c', eye: '#ffe27a', top: 'dish' }, bonnie: { col: '#e46a9c', eye: '#bff2ff', top: 'bow' }, sparky: { col: '#4aa8c8', eye: '#c9ff8a', top: 'bolt' }, zippy: { col: '#7ab84a', eye: '#ffd8f0', top: 'twin' } };
const EVE = '#27356e', WARM = '255,206,120';

// ---------------------------------------------------------------- one doll
/** A clockwork doll with its key in the back, feet at (x, y). */
export function doll(c, id, x, y, h, o = {}) { if (BOTS[id]) { robot(c, id, x, y, h, o); return; } const { t = 0, flip = false } = o, k = flip ? -1 : 1; if (o.key !== false) K.at(c, x - k * h * 0.17, y - h * 0.36, { s: h / 74 }, () => windKey(c, -k * 9, 0, o.walk ? t * 5 : t * 0.8)); K.person(c, DOLLS[id], x, y, h, { arm: 'down', ...o }); }
/** The key in the back that winds a doll up. */
function windKey(c, x, y, turn) { const w = Math.abs(Math.cos(turn)); K.line(c, [[x + (x > 0 ? -9 : 9), y], [x, y]], '#a8782a', 4); for (const s of [-1, 1]) K.oval(c, x, y + s * 7 * w, 4, 1.6 + 5.4 * w, '#ffd25e', '#8a5a1c', 1.8); }
/** A small robot on one wheel. */
export function robot(c, id, x, y, h, { mood = 'happy', t = 0, walk = 0, flip = false, arm = 'down', hop = 0, shade = true } = {}) {
  const R = BOTS[id], d = K.darker(R.col, 0.25), l = K.lighter(R.col, 0.4); if (shade) K.shadow(c, x, y, h * 0.22, h * 0.05, 0.22);
  K.at(c, x, y - hop * h * 0.26 - Math.abs(Math.sin(t * 9)) * walk * 1.5, { s: h / 100, r: walk ? (flip ? -0.07 : 0.07) : 0, flip }, () => {
    const roll = t * 7 * walk; K.oval(c, 0, -10, 13, 10, '#4a4f66', '#2c3048', 2.2); for (let i = 0; i < 3; i++) K.line(c, [[0, -10], [Math.cos(roll + i * 2.1) * 9, -10 + Math.sin(roll + i * 2.1) * 7]], '#aab2cc', 2.2); K.box(c, -8, -24, 16, 10, 4, '#8d94ae', '#4a5068', 2);
    K.box(c, -19, -56, 38, 34, 11, R.col, d, 2.4); K.box(c, -14, -52, 28, 7, 3.5, l, null); K.oval(c, 0, -37, 6.5, 6.5, '#fff3cf', d, 2); K.box(c, -6, -61, 12, 7, 3, '#8d94ae', '#4a5068', 1.8); K.box(c, -25, -96, 50, 37, 14, R.col, d, 2.4); K.box(c, -20, -93, 40, 8, 4, l, null); K.box(c, -20, -87, 40, 23, 9, '#22304e', d, 2);
    if (R.top === 'dish') { K.line(c, [[0, -96], [0, -104]], '#8d94ae', 3); K.oval(c, 0, -106, 5, 5, '#ff6a5a', d, 1.8); } else if (R.top === 'twin') for (const k of [-1, 1]) { K.line(c, [[k * 9, -96], [k * 15, -107]], '#8d94ae', 3); K.oval(c, k * 16, -109, 4.6, 4.6, '#ffe27a', d, 1.8); } else if (R.top === 'bow') { for (const k of [-1, 1]) K.poly(c, [[0, -98], [k * 13, -106], [k * 13, -92]], '#ffd24a', '#b0801c', 1.8); K.oval(c, 0, -98, 4, 4, '#fff0b0', '#b0801c', 1.6); } else { for (const k of [-1, 1]) K.box(c, k * 27 - 4, -86, 8, 16, 3, '#ffd24a', '#a8782a', 1.8); K.poly(c, [[-2, -97], [7, -97], [2, -104], [8, -104], [-3, -114], [-1, -106], [-7, -106]], '#ffe05a', '#b0801c', 1.6); }
    const up = arm === 'up' || arm === 'wave', w = up ? Math.sin(t * 9) * 4 : 0; for (const k of [-1, 1]) { const hi = up && (arm === 'up' || k > 0); K.limb(c, [[k * 19, -48], [k * 27, hi ? -56 : -40], [k * (hi ? 31 : 25), (hi ? -72 : -29) + w * k]], 5, '#8d94ae', '#4a5068', 1.8); K.oval(c, k * (hi ? 31 : 25), (hi ? -74 : -27) + w * k, 4.6, 4.6, l, d, 1.8); }
    const shut = t > 0 && (t + R.col.charCodeAt(2)) % 3.6 < 0.12, joy = mood === 'glad' || mood === 'happy' || mood === 'talk'; for (const k of [-1, 1]) if (shut) K.line(c, [[k * 9 - 4, -77], [k * 9 + 4, -77]], R.eye, 2.6); else if (mood === 'glad') K.arc(c, k * 9, -75, 4.6, Math.PI, Math.PI * 2, R.eye, 3); else K.oval(c, k * 9 + (mood === 'think' ? 2 : 0), -78 - (mood === 'think' ? 1.5 : 0), 4.4, mood === 'oh' ? 5.6 : 4.8, R.eye, null);
    if (joy) K.arc(c, 0, -73, 5, 0.25, Math.PI - 0.25, R.eye, 2.4); else if (mood === 'oh') K.oval(c, 0, -69, 2.6, 2.6, R.eye, null); else K.line(c, [[-4, -69], [4, -69 + (mood === 'think' ? -1.5 : 0)]], R.eye, 2.4);
  });
}
/** The head alone, for the buttons and the hours. */
export function head(c, id, x, y, r, o = {}) {
  if (!BOTS[id]) { K.face(c, DOLLS[id], x, y + r * 0.1, r * 0.82, { mood: 'happy', ...o }); return; } const R = BOTS[id], d = K.darker(R.col, 0.25); K.box(c, x - r, y - r * 0.72, r * 2, r * 1.5, r * 0.5, R.col, d, Math.max(1.4, r * 0.09)); K.box(c, x - r * 0.8, y - r * 0.42, r * 1.6, r * 0.95, r * 0.34, '#22304e', d, Math.max(1, r * 0.07));
  for (const k of [-1, 1]) K.oval(c, x + k * r * 0.36, y - r * 0.02, r * 0.17, r * 0.2, R.eye, null); if (r > 12) K.arc(c, x, y + r * 0.12, r * 0.2, 0.25, Math.PI - 0.25, R.eye, Math.max(1.2, r * 0.09)); if (R.top === 'bow') for (const k of [-1, 1]) K.poly(c, [[x, y - r * 0.76], [x + k * r * 0.5, y - r * 1.06], [x + k * r * 0.5, y - r * 0.5]], '#ffd24a', '#b0801c', 1.2); else if (R.top === 'dish') K.oval(c, x, y - r * 0.92, r * 0.2, r * 0.2, '#ff6a5a', d, 1.2); else if (R.top === 'twin') for (const k of [-1, 1]) K.oval(c, x + k * r * 0.5, y - r * 0.95, r * 0.19, r * 0.19, '#ffe27a', d, 1.2); else K.poly(c, [[x - r * 0.1, y - r * 0.72], [x + r * 0.3, y - r * 0.72], [x - r * 0.05, y - r * 1.25], [x - r * 0.3, y - r * 0.9]], '#ffe05a', '#b0801c', 1.2);
}

// ---------------------------------------------------------------- the house that stands still
function garden(c) {
  K.sky(c, 560, 252, '#1c2858', '#34487e', '#7a76a0'); K.stars(c, 560, 130, 34, 0); K.moon(c, 522, 34, 15); K.hills(c, 560, 206, 34, '#3a5a68', { deep: 50, n: 4 }); c.fillStyle = '#477a52'; c.fillRect(0, 206, 560, 46); K.box(c, 356, 226, 210, 26, 2, '#c9a877', '#8a6a42', 1.6); c.fillStyle = '#c9a877'; c.fillRect(0, 230, 560, 22);
  K.tree(c, 392, 214, 92, { leaf: 'dark' }); K.bush(c, 538, 216, 46, { col: '#3f7a52' }); K.fence(c, 430, 214, 100, 22, '#b98f62');
}
function indoors(c, city) {
  const [wall1, wall2, wall3] = city ? ['#8fb4c8', '#b7a4d0', '#e2b48a'] : ['#d8a878', '#f0cf96', '#9cc0a4'], wood = city ? '#7a86a4' : '#9a6236', dark = '#4a2c18';
  K.poly(c, [[2, 112], [190, -8], [366, 112]], city ? '#5a6a92' : '#a8452e', dark, 3); K.poly(c, [[34, 108], [188, 10], [340, 108]], wall1, dark, 2.4); for (let i = 0; i < 9; i++) K.line(c, [[52 + i * 34, 108], [52 + i * 34, 108 - Math.max(6, 92 - Math.abs(i - 4) * 23)]], 'rgba(90,50,20,.16)', 2);
  K.box(c, 6, 108, 350, 122, 3, wood, dark, 3); K.box(c, 12, 114, 140, 112, 2, wall2, dark, 2); K.box(c, 154, 114, 56, 112, 2, city ? '#c6cfe0' : '#e6b98a', dark, 2); K.box(c, 212, 114, 138, 112, 2, wall3, dark, 2); K.box(c, 30, 102, 320, 10, 3, wood, dark, 2.2);
  for (const [x, w] of [[14, 136], [156, 52], [214, 134]]) { c.fillStyle = city ? '#6f7c98' : '#b9804c'; c.fillRect(x, 213, w, 12); }
  // the ladder of the hall
  for (const x of [192, 206]) K.line(c, [[x, 225], [x, 96]], '#7a4a26', 3); for (let y = 218; y > 100; y -= 13) K.line(c, [[192, y], [206, y]], '#7a4a26', 2.6);
  if (city) {
    K.item(c, 'telescope', 88, 74, 44); K.box(c, 24, 150, 40, 64, 6, '#6fd0a8', dark, 2); K.poly(c, [[47, 156], [34, 184], [43, 184], [38, 206], [54, 176], [45, 176], [52, 156]], '#ffe05a', '#9a6a1c', 1.6); K.box(c, 306, 136, 38, 6, 2, wood, dark, 1.6); for (let i = 0; i < 4; i++) K.box(c, 309 + i * 9, 122 + (i % 2) * 3, 6, 14, 2, ['#e8843c', '#4aa8c8', '#ffd24a', '#e46a9c'][i], dark, 1.2);
  } else {
    K.oval(c, 188, 38, 13, 13, '#2c3c74', dark, 2.4); K.line(c, [[188, 25], [188, 51]], dark, 1.8); K.line(c, [[175, 38], [201, 38]], dark, 1.8); K.box(c, 18, 178, 38, 36, 4, '#e8e0d2', dark, 2); K.box(c, 23, 190, 28, 18, 3, '#53423a', dark, 1.6); K.oval(c, 37, 200, 9, 5, '#ff9a3a', null); K.box(c, 62, 140, 40, 24, 3, EVE, dark, 2); K.line(c, [[82, 140], [82, 164]], dark, 1.8);
    K.box(c, 312, 136, 36, 78, 3, '#8a5630', dark, 2.2); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) K.box(c, 315 + i * 6.2, 142 + r * 24, 5, 17, 1, ['#c8443c', '#3f78b0', '#e8b23c', '#5a9a58', '#8a5ab0'][(i + r * 2) % 5], dark, 0.9);
  }
}
const houseOf = (city) => K.layer(560, 252, (c) => { if (P.scene(c, city ? 'lantern_workshop_city' : 'lantern_workshop_house', 0, 0, 560, 252)) return; garden(c); indoors(c, city); });

/** The workbench on which the house stands (the lower part of the picture of the level map), dark, so that the paper and the buttons are easy to see. */
export const table = K.layer(560, 560, (c) => { if (P.scene(c, 'lantern_workshop_map', 0, 0, 560, 560)) { c.fillStyle = 'rgba(44,22,12,.5)'; c.fillRect(0, 0, 560, 560); return; } c.fillStyle = '#4a2e1c'; c.fillRect(0, 0, 560, 560); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#53341f' : '#442918'; c.fillRect(0, 252 + i * 52, 560, 51); } });

// ---------------------------------------------------------------- the clock
/** A clock face; hour: 7 and a half is 7.5. */
export function dial(c, x, y, r, hour, { rim = '#d8a23a', face = '#fff6dc', shake = 0 } = {}) { K.at(c, x, y, { r: shake }, () => { K.oval(c, 0, 0, r, r, rim, '#6a4420', Math.max(1.6, r * 0.1)); K.oval(c, 0, 0, r * 0.8, r * 0.8, face, '#8a5a24', 1.2); for (let i = 0; i < 12; i++) { const a = i / 12 * K.TAU, q = i % 3 ? 0.68 : 0.6; K.line(c, [[Math.sin(a) * r * q, Math.cos(a) * r * q], [Math.sin(a) * r * 0.75, Math.cos(a) * r * 0.75]], '#6a4420', i % 3 ? 1 : 1.8); }
  const m = (hour % 1) * K.TAU, h = (hour % 12) / 12 * K.TAU; K.line(c, [[0, 0], [Math.sin(h) * r * 0.42, -Math.cos(h) * r * 0.42]], '#3a2212', Math.max(2, r * 0.14)); K.line(c, [[0, 0], [Math.sin(m) * r * 0.64, -Math.cos(m) * r * 0.64]], '#3a2212', Math.max(1.6, r * 0.09)); K.oval(c, 0, 0, r * 0.09, r * 0.09, '#c8443c', null); }); }
function hallClock(c, hour, t, ring) { const x = 171, s = Math.sin(t * 3.4); K.box(c, x - 15, 164, 30, 61, 4, '#8a5228', '#4a2a16', 2.2); K.box(c, x - 9, 172, 18, 38, 3, '#5a3418', '#4a2a16', 1.6); K.line(c, [[x, 172], [x + s * 5, 197]], '#e8b84a', 2); K.oval(c, x + s * 5, 199, 5, 5, '#ffd25e', '#8a5a1c', 1.6); K.box(c, x - 19, 128, 38, 40, 10, '#a86a34', '#4a2a16', 2.2); if (ring) { const k = Math.min(1, ring * 5); K.at(c, x + 14 + k * 9, 128, { s: k }, () => K.animal(c, 'bird', 0, 10, 26, { t, mood: 'talk', shade: false })); } K.poly(c, [[x - 19, 131], [x, 118], [x + 19, 131]], '#a86a34', '#4a2a16', 2.2); if (ring) K.at(c, x - 6, 104 - Math.min(1, ring * 2) * 6, { r: Math.sin(t * 24) * 0.05 }, () => K.label(c, 'Ding! Dong!', 0, 0, 18, '#fff0b8', { halo: '#5a2c10' })); dial(c, x, 147, 16, hour, { shake: ring ? Math.sin(t * 40) * 0.1 : 0 }); }

// ---------------------------------------------------------------- the way from room to room
const CHAIN = { 1: 0, 5: 1, 2: 2, 3: 3 }, ORDER = [1, 5, 2, 3], FEET = { 5: { x: 198, y: 224 } };
/** The way a doll walks: through the hall, up the ladder for the room under the roof. */
export function way(from, to) { const pts = [AT.spots[from]]; if (from !== to) { let a = from === 0 ? 5 : from; const b = to === 0 ? 5 : to; if (from === 0) pts.push({ x: 198, y: 104 }, FEET[5]); while (a !== b) { a = ORDER[CHAIN[a] + Math.sign(CHAIN[b] - CHAIN[a])]; pts.push(a === 5 ? FEET[5] : a === 2 && b === 3 ? { x: 300, y: 224 } : AT.spots[a]); } if (to === 0) { if (pts[pts.length - 1] !== FEET[5]) pts.push(FEET[5]); pts.push({ x: 198, y: 104 }, AT.spots[0]); } } return pts; }
const along = (pts, k) => { const len = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y)), all = len.reduce((a, b) => a + b, 0); let d = k * all; for (let i = 0; i < len.length; i++) { if (d <= len[i] || i === len.length - 1) { const q = len[i] ? Math.min(1, d / len[i]) : 0, a = pts[i], b = pts[i + 1]; return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, flip: b.x < a.x, climb: a.x === b.x && a.y !== b.y }; } d -= len[i]; } return { ...pts[0], flip: false }; };

// ---------------------------------------------------------------- the whole board
export function painter(g) {
  const back = houseOf(g.city), book = notebook(g), over = cards(g), low = tray(g), fx = new K.Fx(), light = [0, 0, 0, 0]; let seen = 0, last = '', pos = [null, null, null, null], dark = 0;
  /** What the house shows now: where each doll is, whether the lamps burn, what time it is. */
  const view = (t, dt) => {
    const f = g.film, b = g.phase === 'after' && g.c.ask ? g.c.e2 : g.b, out = { dolls: [], hour: 7.5 + g.h, ring: 0, off: false, film: !!f && (g.phase === 'film' || g.phase === 'why' || g.phase === 'note'), h: g.h };
    if (!out.film) { for (let p = 0; p < g.n; p++) { const r = b[g.h * g.n + p]; if (r === undefined || r < 0) { pos[p] = null; continue; } const s = AT.spots[r], q = pos[p]; if (!q || q.h !== g.h) pos[p] = { x: s.x, y: s.y, h: g.h, r }; else { const k = Math.min(1, dt * 11); q.x += (s.x - q.x) * k; q.y += (s.y - q.y) * k; q.r = r; } const m = Math.abs(s.x - pos[p].x) + Math.abs(s.y - pos[p].y); out.dolls.push({ p, r, x: pos[p].x, y: pos[p].y, walk: 0, hop: Math.min(0.5, m / 160), flip: false, mood: 'happy' }); } return out; }
    const q = Math.max(0, f.t - FILM.lead), h = Math.min(2, Math.floor(q / FILM.hour + 1e-6)), u = q - h * FILM.hour, done = !g.brk && !f.note && q >= 3 * FILM.hour - 0.01, stopped = g.phase === 'why' || (g.brk && h === g.brk.h && u > FILM.walk + 0.25), noteNow = f.note && h === 2, hh = noteNow ? 1 : h; out.h = h; out.ring = u < 0.9 && f.t > FILM.lead && !stopped ? Math.min(u, (0.9 - u) * 2) + 0.01 : 0; out.hour = 7 + h + Math.min(1, u / FILM.hour) * 0.98; if (stopped) out.hour = 7.5 + h; if (noteNow) out.hour = 9; if (done) out.hour = 10; out.off = g.level === 2 && g.m.lamp === h && u > FILM.walk + 0.1 && !done && !noteNow; out.note = noteNow ? u : 0; out.done = done;
    for (let p = 0; p < g.n; p++) { const r = b[hh * g.n + p], from = hh ? b[(hh - 1) * g.n + p] : r, k = noteNow ? 1 : Math.min(1, u / FILM.walk), w = k < 1 && from !== r ? along(way(from, r), K.ease(k)) : { ...AT.spots[r], flip: false }, puzzled = stopped && g.brk && p === g.brk.who; out.dolls.push({ p, r: k < 0.6 ? from : r, x: w.x, y: w.y, flip: w.flip, walk: k < 1 && from !== r ? 1 : 0, hop: done ? Math.abs(Math.sin(t * 6 + p)) * 0.4 : 0, arm: done ? 'up' : noteNow ? 'down' : 'down', mood: puzzled ? 'think' : done ? 'glad' : noteNow ? 'oh' : 'happy', puzzled }); }
    return out;
  };
  const house = (c, t, dt) => {
    const v = view(t, dt), who = g.people, L2 = g.level === 2 && g.c && g.c.acts; back.draw(c); K.inside(c, () => c.rect(0, 0, 560, 252), () => {
      // lamps: a room with somebody in it is bright, an empty one is dim (only while the evening plays)
      for (let r = 0; r < 4; r++) { const on = !v.film || v.done || v.dolls.some((d) => d.r === r) ? 1 : 0; light[r] += (on - light[r]) * Math.min(1, dt * 7); }
      const lamps = [[214, 34], [81, 122], [282, 122]]; for (let r = 0; r < 3; r++) if (light[r] > 0.05 && !v.off) { const [x, y] = lamps[r], q = c.createRadialGradient(x, y + 8, 2, x, y + 26, 74); q.addColorStop(0, `rgba(${WARM},${0.55 * light[r]})`); q.addColorStop(1, `rgba(${WARM},0)`); c.fillStyle = q; const b = AT.rooms[r]; K.inside(c, () => (r ? c.rect(b.x + 2, 114, b.w - 4, 112) : (c.moveTo(36, 107), c.lineTo(188, 11), c.lineTo(338, 107))), () => c.fillRect(b.x, b.y, b.w, b.h)); }
      for (let r = 0; r < 3; r++) { const [x, y] = lamps[r]; K.line(c, [[x, y - (r ? 8 : 14)], [x, y]], '#4a3420', 2); K.poly(c, [[x - 11, y + 8], [x - 5, y], [x + 5, y], [x + 11, y + 8]], '#c8583a', '#6a2c18', 1.8); K.oval(c, x, y + 10, 5, 3.6, v.off ? '#5a5a6a' : light[r] > 0.4 ? '#fff6c4' : '#b8a888', null); }
      hallClock(c, v.hour + (g.level === 3 ? (v.film ? g.m.shift : g.clock) : 0), t, v.ring || (v.note > 0.05 && v.note < 1.2 ? Math.min(v.note, 0.4) : 0)); if (g.level === 3) { K.box(c, 531, 92, 22, 122, 3, '#8d94b0', '#4a5070', 2); K.poly(c, [[526, 94], [542, 62], [558, 94]], '#5a6a9a', '#3a4060', 2); dial(c, 542, 112, 13.5, v.hour, { rim: '#eef2ff' }); }
      if (L2) g.c.acts.forEach((a, r) => { const s = AT.things[r]; K.shadow(c, s.x, s.y, 22, 5, 0.2); if (a.pic === 'cat' || a.pic === 'dog') K.animal(c, a.pic, s.x, s.y, 46, { t, mood: 'happy' }); else if (a.pic === 'pine') K.pine(c, s.x, s.y, 62); else if (a.pic === 'flower') for (const k of [-15, 0, 15]) K.flower(c, s.x + k, s.y, 1.1 + (k ? 0 : 0.25), ['#f28ab0', '#ffd24a', '#b48af0'][(k + 15) / 15], t); else { const small = r !== 3 && !['chest', 'basket', 'boat'].includes(a.pic); if (small) { K.box(c, s.x - 21, s.y - 21, 42, 6, 2.5, '#b9804c', '#5a3418', 1.8); for (const k of [-1, 1]) K.line(c, [[s.x + k * 15, s.y - 15], [s.x + k * 17, s.y]], '#7a4a26', 4); } K.stamp(c, a.pic, s.x, s.y - (small ? 39 : 19), 44, { look: { t: 0 } }); } });
      for (const [r, q] of light.entries()) if (q < 0.97) { const b = AT.rooms[r]; c.globalAlpha = (1 - q) * (r === 3 ? 0.28 : 0.5); c.fillStyle = '#1a2050'; K.inside(c, () => (r ? c.rect(b.x, r === 3 ? 0 : 114, b.w + 4, r === 3 ? 252 : 112) : (c.moveTo(36, 107), c.lineTo(188, 11), c.lineTo(338, 107))), () => { if (r === 3) { const q2 = c.createLinearGradient(b.x - 6, 0, b.x + 74, 0); q2.addColorStop(0, 'rgba(26,32,80,0)'); q2.addColorStop(1, 'rgba(26,32,80,1)'); c.fillStyle = q2; } c.fillRect(b.x, 0, b.w + 4, 252); }); c.globalAlpha = 1; }
      // the cat (or the robot dog) likes the empty room
      if (v.film && g.c && g.n === 3 && !(g.c.story && g.c.story.form === 'empty') && !(L2 && g.c.acts.some((a) => a.pic === 'cat' || a.pic === 'dog'))) { const h = v.note ? 1 : v.h, r = [0, 1, 2, 3].find((k) => ![0, 1, 2].some((p) => g.b[h * 3 + p] === k)), s = AT.things[r]; g.pet = r; K.animal(c, g.city ? 'dog' : 'cat', s.x + (r === 3 ? 20 : 0), s.y, 34, { t, mood: v.off ? 'oh' : 'calm' }); } else g.pet = -1;
      for (const d of [...v.dolls].sort((a, b) => a.y - b.y)) if (!(g.hand && g.hand.on && g.hand.kind === 'doll' && g.hand.p === d.p)) doll(c, who[d.p].id, d.x, d.y, 66, { t: t + d.p, walk: d.walk, flip: d.flip, mood: d.mood, arm: d.arm, hop: d.hop });
      dark += ((v.off ? 1 : 0) - dark) * Math.min(1, dt * 14); if (dark > 0.02) { c.fillStyle = `rgba(10,14,44,${0.84 * dark})`; c.fillRect(0, 0, 560, 252); if (v.off) { for (const d of v.dolls) { const open = (t + d.p) % 2.7 > 0.14; for (const k of [-1, 1]) K.oval(c, d.x + k * 5.5, d.y - 48, 3.6, open ? 4.2 : 0.8, '#fffbe8', null); if (open) for (const k of [-1, 1]) K.oval(c, d.x + k * 5.5 + Math.sin(t * 1.7) * 1.2, d.y - 48, 1.6, 2, '#1a1430', null); } if (g.pet >= 0) { const s = AT.things[g.pet]; for (const k of [-1, 1]) K.oval(c, s.x + (g.pet === 3 ? 20 : 0) + k * 4.6, s.y - 22, 3, (t % 3.1 > 0.16) ? 3.4 : 0.6, '#d8ff6a', null); } } }
      const P2 = v.dolls.find((d) => d.puzzled); if (P2) { const k = K.pop(K.clamp(((g.film.t - FILM.lead) % FILM.hour - FILM.walk - 0.25) * 4)); K.at(c, P2.x + 24, P2.y - 72, { s: Math.max(0.01, g.phase === 'why' ? 1 : k), r: Math.sin(t * 5) * 0.12 }, () => { K.oval(c, 0, 0, 14, 14, '#fff6dc', '#c8583a', 2.6); K.label(c, '?', 0, 1, 21, '#c8443c'); }); }
      // the note falls out of the clock
      if (v.note > 0.7 || g.phase === 'note') { const k = g.phase === 'note' ? 1 : K.clamp((v.note - 0.7) / 0.7); K.at(c, 171 + Math.sin(k * 9) * 20 * (1 - k * 0.5), 150 + 78 * K.ease(k), { r: Math.sin(k * 11) * 0.6 }, () => { K.box(c, -14, -10, 28, 20, 2, '#fffdf0', '#8a5a24', 1.8); for (const y of [-4, 1, 6]) K.line(c, [[-9, y], [9, y]], '#a8905a', 1.4); }); }
      fx.draw(c);
    });
    // signs with the letters, while the child builds or answers
    if (g.phase === 'build' || g.phase === 'ask' || g.phase === 'after') g.rooms.forEach((r, i) => { const s = AT.signs[i]; sign(c, r, s.x, s.y, g.phase === 'build'); });
    if (g.phase === 'build') { const over1 = g.hand && g.hand.on && g.hand.kind === 'doll' ? AT.rooms.findIndex((b) => g.hand.x >= b.x && g.hand.x <= b.x + b.w && g.hand.y >= b.y && g.hand.y <= b.y + b.h) : g.room; if (over1 >= 0) frame(c, over1, t, '#fff08a', 5); else if (g.sel >= 0 && !g.locked.includes(g.h) && !g.trial) for (let r = 0; r < 4; r++) if (!v.dolls.some((d) => d.r === r)) frame(c, r, t, 'rgba(255,240,170,.55)', 2.4, true); }
    // the curtain opens when the film starts
    if (g.phase === 'film' && g.film.t < FILM.lead) { const k = K.ease(K.clamp((g.film.t - 0.25) / (FILM.lead - 0.25))); K.inside(c, () => c.rect(0, 0, 560, 252), () => { for (const s of [0, 1]) for (let i = 0; i < 7; i++) { const w = 41 * (1 - k * 0.86), x = s ? 560 - (i + 1) * w : i * w; K.box(c, x, -8, w + 1, 268, 0, i % 2 ? '#b8323a' : '#d2434a', null); } K.box(c, -4, -6, 568, 20, 0, '#8e2430', null); for (let i = 0; i < 14; i++) K.oval(c, 20 + i * 40, 14, 20, 10, i % 2 ? '#a82c36' : '#c03a44', null); }); }
    const now = g.phase + (g.film ? v.h + (v.done ? 'd' : '') : ''); if (now !== last) { if (v.done && g.phase === 'film') { fx.confetti(120, 90, 22, 0.8); fx.confetti(440, 90, 22, 0.8); } last = now; }
    return v;
  };
  const frame = (c, r, t, col, w, dash) => { c.save(); if (dash) { c.setLineDash([9, 8]); c.lineDashOffset = -t * 14; } const b = AT.rooms[r]; if (r === 0) { c.beginPath(); c.moveTo(42, 105); c.lineTo(188, 14); c.lineTo(332, 105); c.closePath(); c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } else K.box(c, b.x + 4, b.y + (r === 3 ? 0 : 5), b.w - 8, b.h - (r === 3 ? 4 : 8), 9, null, col, w); c.restore(); };
  return (c, t) => {
    const dt = Math.min(0.1, Math.max(0, t - seen)); seen = t; fx.update(dt); table.draw(c); if (!g.c) { back.draw(c); return; }
    const v = house(c, t, dt); low.hours(c, t, v); book(c, t, v); low.bottom(c, t); over(c, t, v);
    const gd = g.guide(); if (gd) K.hand(c, gd.x + gd.w * (gd.room ? 0.5 : gd === g.low.hall ? 0.24 : 0.62), gd.y + gd.h * (gd.room ? 0.42 : 0.5) + Math.sin(t * 5) * 5, 0.95);
    if (g.hand && g.hand.on) { const d = g.hand; if (d.kind === 'doll') doll(c, g.people[d.p].id, d.x, d.y + 34, 72, { t, mood: 'oh', arm: 'up', walk: 0.4, shade: false }); else low.tab(c, d.h, d.x - 89, d.y - 25, true); }
    if (g.tip) { const k = K.clamp(g.tip.t * 4); K.at(c, 280, 236, { a: k }, () => { c.font = '800 16px sans-serif'; const w = Math.min(530, c.measureText(g.tip.vi).width + 34); K.box(c, -w / 2, -17, w, 34, 12, '#fff6d8', '#c8783a', 2.4); K.label(c, g.tip.vi, 0, 1, 16, '#6a3410', { max: w - 20 }); }); }
  };
}
/** The name of a room on a small board, with the letter that puts a doll there. */
export function sign(c, r, x, y, key = true) { c.font = '800 15px sans-serif'; const n = c.measureText(r.en).width, w = n + (key ? 38 : 18); K.box(c, x - w / 2, y - 11, w, 22, 7, '#fff3cf', '#7a4a22', 1.8); if (key) K.keycap(c, r.key, x - w / 2 + 14, y, 8.4); K.label(c, r.en, x + (key ? 12 : 0), y + 0.5, 15, K.TEXT); }
