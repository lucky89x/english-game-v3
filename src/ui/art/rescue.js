// (22/12) The pictures of Rescue Run (ui/landgames.js rescueGame): the village under the volcano. Every kind of danger has its own sky, land and
// weather; the villagers wait in the middle and walk to the place that is safe. Only drawing: the rules stay in rescueGame.
// The still land is painted once a round into two layers (behind and in front of the moving danger).
import * as K from './kit.js';
import * as P from './pics.js';
import { rescueSay } from '../../core/landgames.js';

const { C, INK } = K, W = 560;
/** The land of each warning, under the id of its safe place. sky: three colours, rock: the volcano, land: the ground, homes: [x, size, turn] of the houses. */
const LAND = {
  hill: { sky: ['#2c1a2c', '#7a2c2a', '#f08a3c'], rock: '#4a3138', land: '#7d7a3c', homes: [[58, 84, 0], [136, 66, 0], [506, 84, 0]] },
  shelter: { sky: ['#2c3850', '#5a6e88', '#a9b9bf'], rock: '#59607a', land: '#5f8f56', homes: [[118, 78, 0], [462, 74, 0]] },
  roof: { sky: ['#40566e', '#7d97a8', '#c3d2cf'], rock: '#6a7488', land: '#6f9a58', homes: [[64, 92, -0.05], [172, 74, 0.04], [418, 76, -0.04], [510, 92, 0.05]] },
  table: { sky: ['#a88a5c', '#dcc08c', '#f6e2b4'], rock: '#8c6f5c', land: '#a5a058', homes: [[62, 90, -0.13], [150, 70, 0.1], [418, 70, -0.09], [504, 90, 0.14]] },
  lake: { sky: ['#4a2830', '#b04a2a', '#ffb452'], rock: '#5a3a3c', land: '#8c8440', homes: [[56, 84, 0], [508, 84, 0]] },
  road: { sky: ['#7c8a94', '#b9bfb8', '#e8dcc0'], rock: '#8a7360', land: '#86a05a', homes: [[56, 88, 0], [138, 68, 0]] },
  tower: { sky: ['#2f6a84', '#7fbccb', '#dcefe2'], rock: '#6b7f92', land: '#e6cf94', homes: [[420, 76, 0], [506, 92, 0]] },
  hut: { sky: ['#66809c', '#a7bccf', '#e4edf2'], rock: '#8193ab', land: '#eef4f8', homes: [[60, 88, 0], [146, 70, 0], [506, 88, 0]] },
  calm: { sky: ['#6fc0ec', '#bfe6f4', '#fff0cc'], rock: '#8b86a0', land: '#83c45c', homes: [[58, 90, 0], [142, 70, 0], [430, 70, 0], [508, 90, 0]] },
};
const FOLK = ['farmer', 'grandma', 'nam', 'vy', 'dog'], CHIEF = { ...K.LOOKS.woman, hat: 'hard', top: '#ee7a2c', kind: 'vest' };
const WALLS = ['#ffe9c0', '#f6d3b4', '#e2ecd8', '#f2dce4'], ROOFS = ['#d6503a', '#c9743a', '#4d86b4', '#8a62ac'];

// ---------------------------------------------------------------- soft things of fire, light, water and stone (also for ui/deep/rescue_art.js, rescue_art2.js)
/** The sun over its painted disc: a warm middle and a wide soft light. */
export function sunlight(c, x, y, r) { const g = c.createRadialGradient(x, y, r * 0.2, x, y, r * 3); g.addColorStop(0, 'rgba(255,255,236,.95)'); g.addColorStop(0.27, 'rgba(255,246,190,.8)'); g.addColorStop(0.36, 'rgba(255,240,176,.42)'); g.addColorStop(1, 'rgba(255,238,170,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3, 0, K.TAU); c.fill(); }
const TONGUES = [[0, 1, 1], [-15, 0.6, 0.72], [15, 0.7, 0.76]];
const tongue = (c, x, h, w) => { c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x - w * 0.8, 0, x - w * 0.74, -h * 0.4, x - w * 0.22, -h * 0.62); c.quadraticCurveTo(x + w * 0.04, -h * 0.78, x - w * 0.04, -h); c.bezierCurveTo(x + w * 0.5, -h * 0.76, x + w * 0.82, -h * 0.36, x + w * 0.56, -h * 0.12); c.quadraticCurveTo(x + w * 0.4, 0, x, 0); c.closePath(); };
/** One flame, 100 high, painted once: red outside, yellow inside, thin at its tips. */
const flamePic = K.layer(110, 130, (c) => { c.translate(55, 118); const glow = c.createRadialGradient(0, -34, 4, 0, -34, 54); glow.addColorStop(0, 'rgba(255,150,50,.5)'); glow.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = glow; c.fillRect(-55, -92, 110, 104);
  for (const [k, stops] of [[1, ['#ffb03a', '#f8662a', 'rgba(226,52,24,.75)']], [0.7, ['#ffd860', '#ffa032', 'rgba(255,116,36,.85)']], [0.42, ['#fffbdc', '#ffe682', 'rgba(255,208,80,.9)']]]) for (const [x, a, b] of TONGUES) { const h = 100 * a * k, g = c.createLinearGradient(0, 0, 0, -h); stops.forEach((q, i) => g.addColorStop(i / 2, q)); c.fillStyle = g; tongue(c, x * (0.4 + 0.6 * k), h, 34 * b * k); c.fill(); } }, 1.2);
/** A living flame, its foot at (x, y), h high; i: any number, so that no two move alike. */
export function burn(c, x, y, h, t, i = 0) { const q = Math.sin(t * 7 + i * 2.1), s = h / 100; K.at(c, x, y, { sx: s * (1 + 0.05 * q), sy: s * (1 + 0.11 * Math.sin(t * 9 + i * 1.7)), r: 0.05 * Math.sin(t * 5 + i), flip: Math.floor(t * 3.4 + i * 0.7) % 2 > 0 }, () => flamePic.draw(c, -55, -118)); }
/** A stone as brown as the mountain, about 40 wide. */
const stonePic = K.layer(48, 48, (c) => { K.item(c, 'rock', 24, 24, 40); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(168,112,62,.5)'; c.fillRect(0, 0, 48, 48); c.globalCompositeOperation = 'source-over'; }, 1.2);
export const stone = (c, x, y, size, r = 0, a = 1) => K.at(c, x, y, { s: size / 40, r, a }, () => stonePic.draw(c, -24, -24));
/** A stream of lava along points, w0 wide at its start and w1 at its round end: dark cooled edges, a light middle, bright pieces that swim down. a: how hot (0-1). */
export function lavaFlow(c, pts, w0, w1, t, a = 1) {
  const L = [], n = pts.length - 1; for (let i = 0; i < n; i++) { const [p, q, r, u] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n, i + 2)]]; for (let j = 0; j < 7; j++) { const k = j / 7; L.push([0, 1].map((d) => 0.5 * (2 * q[d] + (r[d] - p[d]) * k + (2 * p[d] - 5 * q[d] + 4 * r[d] - u[d]) * k * k + (3 * q[d] - p[d] - 3 * r[d] + u[d]) * k * k * k))); } } L.push(pts[n]); const m = L.length - 1; if (m < 1) return;
  const W2 = (i) => (w0 + (w1 - w0) * (i / m)) * (1 + 0.12 * Math.sin(i * 1.3)), side = (i, k) => { const p = L[Math.max(0, i - 1)], q = L[Math.min(m, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [L[i][0] - (q[1] - p[1]) / d * k, L[i][1] + (q[0] - p[0]) / d * k * 0.8]; };
  const band = (k, col) => { c.beginPath(); for (let i = 0; i <= m; i++) c.lineTo(...side(i, W2(i) * k / 2)); const [x, y] = L[m], e = side(m, W2(m) * k / 2), f = Math.atan2((e[1] - y) / 0.8, e[0] - x); for (let j = 1; j < 6; j++) c.lineTo(x + Math.cos(f - j / 6 * Math.PI) * W2(m) * k / 2, y + Math.sin(f - j / 6 * Math.PI) * W2(m) * k * 0.4); for (let i = m; i >= 0; i--) c.lineTo(...side(i, -W2(i) * k / 2)); c.closePath(); c.fillStyle = col; c.fill(); };
  c.save(); band(2.5, `rgba(255,90,28,${0.12 * a})`); band(1.8, `rgba(255,96,30,${0.2 * a})`); band(1.22, '#7e2418'); band(1, '#e04a1c'); band(0.7, '#ff8a2a'); c.globalAlpha = 0.75 + 0.25 * Math.sin(t * 3); band(0.34, '#ffd65c');
  for (let i = 0; i < 6; i++) { const k = ((t * 0.12 + i / 6) % 1 + 1) % 1, j = Math.floor(k * m), p = side(j, (i % 3 - 1) * W2(j) * 0.2); c.globalAlpha = Math.sin(k * Math.PI) * 0.9; K.oval(c, p[0], p[1], W2(j) * 0.15, W2(j) * 0.11, i % 2 ? '#fff2a8' : '#ffb23e', null); } c.restore();
}

// ---------------------------------------------------------------- the still land
const slope = (c) => { c.moveTo(118, 334); c.quadraticCurveTo(262, 300, 322, 178); c.lineTo(338, 186); c.lineTo(356, 179); c.lineTo(374, 187); c.lineTo(392, 178); c.quadraticCurveTo(452, 300, 586, 334); };
function volcano(c, col, id) {
  K.shape(c, slope, col, null);
  K.inside(c, slope, () => {
    c.fillStyle = K.lighter(col, 0.14); c.beginPath(); c.moveTo(356, 170); c.quadraticCurveTo(330, 270, 392, 340); c.lineTo(600, 340); c.lineTo(420, 170); c.closePath(); c.fill();
    for (const [x0, y0, x1, y1, x2, y2] of [[330, 206, 306, 262, 236, 316], [352, 214, 340, 276, 312, 330], [384, 214, 408, 270, 462, 322]]) K.bend(c, [x0, y0], [x1, y1], [x2, y2], K.darker(col, 0.22), 4);
    if (id === 'hut') K.shape(c, () => { c.moveTo(290, 170); c.lineTo(430, 170); c.lineTo(424, 262); c.lineTo(404, 236); c.lineTo(386, 266); c.lineTo(364, 238); c.lineTo(344, 270); c.lineTo(322, 240); c.lineTo(296, 268); }, '#f6fafd', null);
    if (id === 'road') K.shape(c, () => { c.moveTo(340, 206); c.quadraticCurveTo(300, 280, 236, 336); c.lineTo(404, 336); c.quadraticCurveTo(376, 280, 372, 206); }, '#b89a74', null);
  });
  K.oval(c, 357, 183, 35, 7, K.darker(col, 0.45), null);
}
function home(c, x, foot, size, r, i, id) {
  const under = foot - size * 0.45, snow = id === 'hut'; K.shadow(c, x, foot, size * 0.5, 5, 0.16);
  K.item(c, 'house', x, under, size, { r, wall: WALLS[i % 4], roof: snow ? '#f4f9fc' : ROOFS[i % 4] });
  if (id === 'table') K.at(c, x, foot - size * 0.3, { r }, () => K.line(c, [[-16, -10], [-9, -3], [-13, 5], [-5, 13]], INK, 2));
}
function crack(c, pts) { K.line(c, pts, '#5e4a26', 7); K.line(c, pts, '#3a2a16', 3.6); }
// (23/12, turn 150) The land of each danger is one picture made in Blender (tools/boards/scenes_rescue.py). The front layer is its lower part again, so
// that the moving danger runs between the houses and the people.
const drawn = new Set(), front0 = (x) => 20 + ((x - 280) / 280) ** 2 * 10;
function paintBack(c, id) {
  if (P.scene(c, 'rescue_' + id)) { drawn.add(id); if (id === 'calm') sunlight(c, 84, 70, 24); return; }
  const L = LAND[id]; K.sky(c, W, 340, ...L.sky);
  if (id === 'calm') { K.sun(c, 84, 70, 28); for (const [x, y, s] of [[190, 60, 1], [470, 90, 1.2], [300, 120, 0.8]]) K.cloud(c, x, y, s); }
  if (id === 'shelter' || id === 'roof') { const dark = id === 'shelter' ? ['#39465e', '#2e3a50'] : ['#6d8494', '#5c7282']; for (let i = 0; i < 8; i++) K.cloud(c, i * 84 - 10, 154 + (i % 3) * 13, 1.9, dark[0], dark[1]); }
  if (id === 'hut') for (let i = 0; i < 6; i++) K.cloud(c, i * 112, 150 + (i % 2) * 12, 1.8, '#c8d6e2', '#b2c4d4');
  if (id === 'hill' || id === 'lake') for (let i = 0; i < 7; i++) K.cloud(c, i * 96 - 6, 150 + (i % 2) * 12, 1.7, id === 'hill' ? '#5a3038' : '#7a4038', id === 'hill' ? '#43242e' : '#5e3032');
  if (id === 'tower') for (const [x, y, s] of [[320, 160, 1], [500, 172, 1.2]]) K.cloud(c, x, y, s, '#f2fafa', '#cfe4e6');
  if (id !== 'tower') K.hills(c, W, 330, 40, K.mix(L.land, L.sky[1], 0.55), { seed: 1.3, deep: 30 });
  volcano(c, L.rock, id);
  K.hills(c, W, 336, 22, K.mix(L.land, L.sky[1], 0.25), { seed: 4, n: 4, deep: 30 });
  if (id === 'road') for (let i = 0; i < 9; i++) K.stamp(c, 'rock', 226 + i * 22, 322 - (i % 3) * 5, 24 + (i % 3) * 8, { r: i });
  if (id === 'lake' || id === 'hill') { for (const x of [100, 452]) K.bush(c, x, 330, 46, { col: '#7a7a34' }); }
  if (id === 'calm') { K.tree(c, 206, 330, 70, { fruit: C.red }); K.tree(c, 478, 326, 62); K.bush(c, 100, 332, 40, { dots: C.pink }); }
  if (id === 'hut') { K.pine(c, 208, 332, 74, { snow: true }); K.pine(c, 444, 330, 86, { snow: true }); }
  if (id === 'roof') { K.tree(c, 240, 338, 66, { leaf: 'dark' }); K.tree(c, 350, 336, 58, { leaf: 'dark' }); }
  L.homes.forEach(([x, s, r], i) => home(c, x, 342, s, r, i, id));
}
/** The ground the villagers stand on, painted over the moving danger: 250 high, its top at y = 310. */
function paintFront(c, id) {
  if (drawn.has(id)) { K.inside(c, () => { c.moveTo(0, 250); for (let x = 0; x <= W; x += 14) c.lineTo(x, front0(x)); c.lineTo(W, 250); }, () => P.scene(c, 'rescue_' + id, 0, -310)); return; }
  const col = LAND[id].land, snow = id === 'hut', sand = id === 'tower', top = (x) => 20 + ((x - 280) / 280) ** 2 * 10;
  c.fillStyle = col; c.beginPath(); c.moveTo(0, 250); for (let x = 0; x <= W; x += 14) c.lineTo(x, top(x)); c.lineTo(W, 250); c.closePath(); c.fill();
  c.beginPath(); for (let x = 0; x <= W; x += 14) c.lineTo(x, top(x)); c.strokeStyle = K.lighter(col, 0.4); c.lineWidth = 3.5; c.stroke();
  const g = c.createLinearGradient(0, 40, 0, 250), dark = K.darker(col, 0.34); g.addColorStop(0, dark + '00'); g.addColorStop(1, dark); c.fillStyle = g; c.fillRect(0, 40, W, 210);
  K.oval(c, 280, 47, 176, 13, snow ? '#d8e4ee' : K.lighter(col, 0.2), null);
  if (snow) for (const [x, y, r] of [[40, 40, 46], [520, 42, 52], [150, 60, 40]]) K.oval(c, x, y, r, 10, '#ffffff', null);
  for (let i = 0; i < 26; i++) { const x = K.chance(i + 7) * W, y = 34 + K.chance(i + 61) * 200; if (Math.abs(x - 280) < 170 && y < 70) continue; if (snow || sand) K.oval(c, x, y, 3, 1.4, snow ? '#c6d6e4' : '#c8a868', null); else K.grass(c, x, y, 0.9, K.darker(col, 0.24)); }
  if (id === 'table') { crack(c, [[96, 22], [112, 34], [104, 46], [126, 58], [120, 72]]); crack(c, [[470, 24], [452, 36], [464, 50], [440, 62], [452, 74]]); crack(c, [[452, 38], [430, 42]]); }
  if (id === 'road') for (const [x, y, s] of [[470, 38, 42], [512, 52, 30], [436, 54, 24], [544, 34, 34]]) { K.shadow(c, x, y + s * 0.42, s * 0.5); K.stamp(c, 'rock', x, y, s); }
  if (id === 'calm') for (let i = 0; i < 9; i++) K.flower(c, 40 + i * 61, 96 + (i % 3) * 40, 0.9, [C.pink, C.yellow, '#ffffff'][i % 3]);
}

// ---------------------------------------------------------------- the moving danger
function smoke(c, x, y, t, n, col, wide, high) { for (let i = 0; i < n; i++) { const k = (t * 0.16 + i / n) % 1; c.globalAlpha = 0.85 * Math.min(1, k * 6) * (1 - k); const a = x + Math.sin(i * 2.3 + t * 0.6) * wide * k + k * wide * 0.7, b = y - k * high, q = 18 + k * 38, g = c.createRadialGradient(a, b, q * 0.2, a, b, q); g.addColorStop(0, col); g.addColorStop(0.6, col + 'b0'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.arc(a, b, q, 0, K.TAU); c.fill(); } c.globalAlpha = 1; }
const FLOW = [[357, 184], [364, 206], [344, 230], [368, 254], [392, 270], [384, 296], [428, 308], [452, 334]];
/** gone: 0-1, how much of the time is over: the danger comes a little closer. */
const DANGER = {
  hill(c, t, gone) {
    smoke(c, 350, 176, t, 7, '#4a3640', 54, 120); { const g = c.createRadialGradient(357, 176, 4, 357, 176, 92); g.addColorStop(0, `rgba(255,160,60,${0.6 + 0.1 * Math.sin(t * 2)})`); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(262, 84, 190, 184); }
    for (let i = 0; i < 7; i++) { const k = (t * 0.55 + i / 7) % 1, dx = (K.chance(i) - 0.5) * 120; K.oval(c, 357 + dx * k, 180 - 74 * Math.sin(k * 2.5) * (0.6 + K.chance(i + 5) * 0.6) + k * 24, 4.5 - k * 2, 4.5 - k * 2, i % 2 ? '#ffc24a' : '#ff7a30', null); }
    const end = 3.4 + 3.6 * K.clamp(gone), pts = FLOW.filter((_, i) => i <= end), last = pts.length - 1, f = end - last; if (last + 1 < FLOW.length) pts.push([FLOW[last][0] + (FLOW[last + 1][0] - FLOW[last][0]) * f, FLOW[last][1] + (FLOW[last + 1][1] - FLOW[last][1]) * f]);
    lavaFlow(c, pts, 15, 30, t); const m = c.createRadialGradient(357, 184, 2, 357, 184, 32); m.addColorStop(0, '#ffe47e'); m.addColorStop(0.7, '#ffa032'); m.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = m; c.beginPath(); c.ellipse(357, 184, 31, 7, 0, 0, K.TAU); c.fill();
  },
  shelter(c, t) {
    const k = (t % 6.5) / 0.9; if (k < 1) { c.globalAlpha = Math.sin(k * Math.PI) * 0.85; const g = c.createRadialGradient(262, 200, 4, 262, 200, 120); g.addColorStop(0, 'rgba(226,236,255,.6)'); g.addColorStop(1, 'rgba(210,226,255,0)'); c.fillStyle = g; c.fillRect(140, 146, 244, 180); K.poly(c, [[262, 176], [244, 212], [258, 212], [240, 252], [276, 204], [261, 204], [278, 176]], '#fff3b0', null); c.globalAlpha = 1; }
    K.tree(c, 40, 336, 84, { leaf: 'dark', sway: 0.2 + Math.sin(t * 3) * 0.08 }); K.tree(c, 530, 336, 92, { leaf: 'dark', sway: 0.2 + Math.sin(t * 3.4 + 1) * 0.08 });
  },
  roof(c, t, gone) { const y = 304 - 16 * K.clamp(gone); flood(c, y, t); for (const [id, x, d, s, r] of [['log', 148 + Math.sin(t * 0.5) * 14, 13, 34, Math.sin(t) * 0.08], ['basket', 452 + Math.sin(t * 0.4 + 2) * 12, 8, 26, 0.16 + Math.sin(t * 1.3) * 0.06]]) { const q = y + d + Math.sin(t * 1.5 + d) * 1.4; K.stamp(c, id, x, q, s, { r }); c.fillStyle = 'rgba(112,152,152,.82)'; c.beginPath(); c.ellipse(x, q + s * 0.36, s * 0.6, s * 0.2, 0, 0, K.TAU); c.fill(); c.strokeStyle = 'rgba(238,248,246,.8)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, q + s * 0.2, s * (0.56 + 0.05 * Math.sin(t * 2 + d)), s * 0.12, 0, 0, Math.PI); c.stroke(); } },
  table(c, t) { for (let i = 0; i < 6; i++) { const k = (t * 0.4 + i / 6) % 1; dust(c, [62, 150, 418, 504, 250, 330][i] + 22 * (k - 0.5), 330 - k * 26, 16 + k * 24, 0.75 * (1 - k)); } c.globalAlpha = 1; for (let i = 0; i < 6; i++) { const k = (t * 0.5 + i * 0.37) % 1; K.at(c, [40, 86, 158, 424, 486, 532][i] + k * (i % 2 ? 9 : -9), 262 + (i % 3) * 14 + k * k * 74, { r: k * 5 + i, a: 1 - k * k * k }, () => { K.box(c, -4.5, -3, 9, 6, 1.6, K.darker(ROOFS[i % 4], 0.3), null); K.box(c, -4.5, -3, 9, 4.4, 1.6, ROOFS[i % 4], null); }); } },
  lake(c, t, gone) { smoke(c, 180, 300, t, 5, '#5a3a3a', 40, 130); smoke(c, 380, 300, t + 3, 5, '#5a3a3a', 40, 130); const s = 38 + 22 * K.clamp(gone), g = c.createLinearGradient(0, 246, 0, 336); g.addColorStop(0, 'rgba(255,130,40,0)'); g.addColorStop(1, 'rgba(255,140,50,.45)'); c.fillStyle = g; c.fillRect(84, 246, 392, 90); for (const [n, y, k] of [[9, 322, 0.72], [11, 332, 1]]) for (let i = 0; i < n; i++) burn(c, 108 + (i + (n % 4 ? 0.5 : 0)) * 344 / n + (K.chance(i + n) - 0.5) * 16, y + (i % 3) * 2, s * k * (0.6 + K.chance(i * 3 + n) * 0.75), t, i + n); },
  road(c, t) { for (let i = 0; i < 5; i++) { const k = (t * 0.36 + i / 5) % 1, hop = Math.abs(Math.sin(k * 11)) * 12 * (1 - k); stone(c, 352 - k * k * 92 + i * 9, 198 + k * 122 - hop, 28 * (0.6 + (i % 3) * 0.3), -k * 8 - i); } c.globalAlpha = 0.55; for (let i = 0; i < 5; i++) { const k = (t * 0.5 + i / 5) % 1; dust(c, 238 + i * 34, 326 - k * 20, 18 + k * 22, 0.8 * (1 - k)); } c.globalAlpha = 1; },
  tower(c, t, gone) { bigWave(c, t, gone); },
  hut() {}, calm() {},
};
/** A small cloud of dust. */
export function dust(c, x, y, r, a, rgb = '240,222,184') { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.55, `rgba(${rgb},${a * 0.5})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, K.TAU); c.fill(); }
/** The water of the flood from y down to the meadow: the houses stand on their heads in it, small waves, foam where it meets the grass. */
function flood(c, y, t) {
  const top = (x) => y + Math.sin(x * 0.05 + t * 1.4) * 1 + Math.sin(x * 0.021 - t) * 1, edge = (x) => 311 + front0(x) + Math.sin(x * 0.019 + 1) * 3.4 + Math.sin(x * 0.047) * 2.2 + Math.sin(x * 0.07 + t * 1.2) * 1.6; c.save(); c.beginPath(); c.moveTo(0, 345); for (let x = 0; x <= W; x += 10) c.lineTo(x, top(x)); c.lineTo(W, 345); c.closePath(); c.clip();
  const g = c.createLinearGradient(0, y, 0, 342); g.addColorStop(0, '#a9c2c4'); g.addColorStop(0.45, '#7ea4a6'); g.addColorStop(1, '#5a878c'); c.fillStyle = g; c.fillRect(0, y - 4, W, 60);
  c.globalAlpha = 0.42; K.at(c, Math.sin(t * 1.7) * 1.5, y * 2, { sy: -1, a: 0.42 }, () => P.scene(c, 'rescue_roof')); c.globalAlpha = 1;
  c.lineCap = 'round'; for (const [m, col] of [[0, 'rgba(236,248,248,.6)'], [1, 'rgba(46,92,100,.28)']]) { c.strokeStyle = col; for (let r = 0; r < 4; r++) { c.lineWidth = 1 + r * 0.45; c.beginPath(); for (let i = 0; i < 8; i++) { const x = (i * 79 + r * 37 + m * 40 + t * (6 + r * 3)) % (W + 60) - 30, q = y + 4 + r * 7.5 + m * 3 + Math.sin(t * 1.3 + i) * 0.8, w = 5 + r * 3 + (i % 3) * 3; c.moveTo(x - w, q); c.quadraticCurveTo(x, q - 1.6 - r * 0.4, x + w, q); } c.stroke(); } }
  c.restore(); for (const [w, col] of [[10, 'rgba(236,248,244,.4)'], [5, 'rgba(240,250,248,.62)'], [2.2, 'rgba(255,255,255,.95)']]) { c.beginPath(); for (let x = 0; x <= W; x += 10) c.lineTo(x, edge(x)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
  c.beginPath(); for (let x = 0; x <= W; x += 10) c.lineTo(x, top(x)); c.strokeStyle = 'rgba(240,250,250,.5)'; c.lineWidth = 1.4; c.stroke();
}
function bigWave(c, t, gone) {
  P.want('b_rescue'); if (P.has('re_big_wave')) { const g = K.clamp(gone); K.at(c, 104 + 34 * g, 338, { s: 0.98 + 0.12 * g, sy: 0.97 + Math.sin(t * 1.1) * 0.02 }, () => P.pic(c, 're_big_wave')); for (let i = 0; i < 12; i++) { const k = (t * 0.7 + i / 12) % 1; K.oval(c, 168 + 34 * g + i * 3 + k * 30, 218 + k * 96, 3.4 * (1 - k * 0.6), 3.4 * (1 - k * 0.6), '#ffffff', null); } return; }
  const g = K.clamp(gone), bob = Math.sin(t * 1.1) * 3; K.waves(c, 0, W, 306, 40, t, ['#7cc6d6', '#5aaec4', '#4197b0']);
  K.at(c, 30 * g - 14, 336, { sy: 0.86 + 0.16 * g }, () => {
    K.shape(c, () => { c.moveTo(-30, 10); c.lineTo(-30, -132); c.bezierCurveTo(30, -178 + bob, 120, -182 + bob, 178, -140 + bob); c.bezierCurveTo(222, -108, 212, -74, 188, -66); c.bezierCurveTo(196, -96, 168, -112, 138, -96); c.bezierCurveTo(108, -78, 128, -26, 226, 10); }, '#3f9fb8', '#1f6078', 2.6);
    for (const [a, b, d] of [[[-20, -112], [60, -150], [120, -104]], [[-20, -82], [50, -112], [104, -72]], [[-20, -50], [50, -72], [112, -36]], [[-20, -20], [60, -36], [140, -8]]]) K.bend(c, a, b, d, '#8fd4e0', 4);
    K.puffs(c, [[-24, -138, 19], [4, -152, 20], [36, -161, 19], [70, -165, 21], [104, -162, 20], [136, -152, 21], [164, -136, 20], [186, -116, 18], [198, -95, 14], [194, -76, 11]].map(([x, y, r], i) => [x, y + bob, r + Math.sin(t * 2.4 + i) * 1.4]), '#f6fdff', '#7fb8c8', 2);
    for (let i = 0; i < 8; i++) { const k = (t * 0.7 + i / 8) % 1; K.oval(c, 176 + i * 5 + k * 26, -132 + k * 90, 3.4 * (1 - k * 0.6), 3.4 * (1 - k * 0.6), '#ffffff', null); }
  });
}
/** Weather in front of everything in the scene. */
const WEATHER = {
  shelter(c, t) { rainIn(c, t, 13, 44); for (let i = 0; i < 7; i++) { const k = (t * 0.3 + i / 7) % 1; K.oval(c, -20 + k * 600, 190 + K.chance(i) * 130 + Math.sin(t * 4 + i) * 12, 6, 3, i % 2 ? '#8ab04a' : '#c8a03c', null, 0, t * 4 + i); } },
  roof(c, t) { rainIn(c, t, 4, 40); },
  hut(c, t) { c.save(); c.translate(0, 146); K.snowfall(c, W, 232, t * 1.3, 50); c.restore(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 5; i++) { const x = (t * 190 + i * 170) % 760 - 120, y = 186 + i * 27; c.moveTo(x, y); c.bezierCurveTo(x + 30, y - 7, x + 56, y + 7, x + 90, y); } c.stroke(); },
  hill(c, t) { sparks(c, t, 16, '#ffb45a'); }, lake(c, t) { sparks(c, t, 20, '#ffce62'); },
};
function rainIn(c, t, lean, n) { c.strokeStyle = 'rgba(226,240,252,.55)'; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < n; i++) { const x = (i * 97) % (W + 60), y = 146 + ((i * 61 + t * 420) % 216); c.moveTo(x, y); c.lineTo(x - lean, y + 16); } c.stroke(); }
function sparks(c, t, n, col) { for (let i = 0; i < n; i++) { const k = (t * 0.22 + i / n) % 1; c.globalAlpha = 0.9 * (1 - k); K.oval(c, (i * 71) % W + Math.sin(t * 1.6 + i) * 10, 352 - k * 190, 1.6 + (i % 3) * 0.7, 1.6 + (i % 3) * 0.7, col, null); } c.globalAlpha = 1; }

// ---------------------------------------------------------------- the board
/** The small note "press to go on" at the bottom right, while an answer may be skipped. */
export function skipNote(c, g, y = 551) { if (!(g.shown && g.shown.min <= 0 && g.shown.t > 0.3)) return; K.label(c, 'bấm để đi tiếp', 534, y, 13, '#ffffff', { align: 'right', weight: 700, halo: 'rgba(40,20,20,.75)' }); K.poly(c, [[539, y - 5], [548, y], [539, y + 5]], '#ffffff', 'rgba(40,20,20,.75)', 1.4); }
/** Keeps the layers and the small motion of one game. draw(c, g, t, { btn, PLACES, HEAR, off, rounds, good, note }) */
export function rescueArt() {
  let id = '', last = 0, seen = null, age = 0, qAge = 0, q = null, done = false; const log = [], fx = new K.Fx();
  const back = K.layer(W, 380, (c) => paintBack(c, id)), front = K.layer(W, 250, (c) => paintFront(c, id));
  const step = (g, t) => {
    const dt = K.clamp(t - last, 0, 0.1); last = t; age += dt; qAge += dt; fx.update(dt);
    if (g.q !== q) { q = g.q; qAge = 0; fx.list = []; }
    if (g.shown !== seen) { seen = g.shown; age = 0; if (seen) log[g.n] = seen.ok ? 'right' : 'wrong'; }
    const want = g.over || !g.q ? 'calm' : g.q.id; if (want !== id) { id = want; back.redraw(); front.redraw(); }
    return dt;
  };
  /** The five villagers. way: 0-1, how far they have walked to place number `to`. */
  function folk(c, g, t, btn) {
    const sh = g.shown, lost = sh && !sh.ok, to = sh ? g.q.a : -1, start = lost ? 1.1 : 0, way = sh ? K.ease(K.clamp((age - start) / 0.75)) : 0, there = way >= 1;
    FOLK.forEach((who, k) => {
      let x = 196 + k * 41, y = 360 + (k % 2) * 4; const kid = k > 1, h = kid ? 56 : 68, dog = who === 'dog';
      if (way > 0) { const b = btn(to), ex = b.x + 20 + k * 29, dir = ex < x; x += (ex - x) * way; y += (b.y + 1 - y) * way; if (!there) { const o = { t: t + k * 0.3, walk: (t * 2.6 + k * 0.27) % 1, flip: dir, mood: lost ? 'oh' : 'happy' }; if (dog) K.animal(c, 'dog', x, y, 40, { ...o, mood: 'happy' }); else K.person(c, who, x, y, h, o); return; } }
      const cheer = there && !lost, hop = cheer ? Math.max(0, Math.sin(t * 7 + k * 1.3)) * 0.12 : 0, mood = cheer ? 'glad' : there ? 'calm' : lost ? 'sorry' : ['calm', 'oh', 'oh', 'calm'][k];
      const lean = !sh ? Math.sin(t * 2.2 + k * 1.7) * 0.03 : 0;
      if (dog) K.animal(c, 'dog', x, y, 40, { t: cheer ? t * 1.6 : t, mood: lost && !there ? 'sad' : 'happy', hop }); else K.stampPerson(c, who, x, y, h, { mood, arm: cheer ? 'up' : lost && !there ? 'cover' : k === 1 ? 'hold' : k === 3 ? 'think' : 'down', hop, lean });
    });
  }
  // the words, the places and the panels stand still most of the time: they are kept as one finished picture until something changes
  let G = null, O = null, memo = ''; const still = K.layer(W, 516 + 6, (c) => { if (G) { board(c, G, O); places(c, G, O); } });
  function panels(c, g, t, o) {
    const moving = qAge < 0.6 || (g.shown && age < 0.5); if (moving) { board(c, g, o); places(c, g, o); memo = ''; } else { const key = g.n + '|' + (g.shown ? g.shown.i : 'ask') + '|' + o.off; if (key !== memo) { memo = key; G = g; O = o; still.redraw(); } still.draw(c); }
    const w = 15 + 3 * Math.sin(t * 3); for (const k of [-1, 1]) K.poly(c, [[36 + k * 11, 28], [36 + k * w, 22], [36 + k * w, 34]], 'rgba(255,150,50,.6)', null);
    K.stampPortrait(c, CHIEF, 56, 91, 32, { mood: g.shown ? (g.shown.ok ? 'glad' : 'sorry') : qAge < 3 && Math.sin(qAge * 14) > 0 ? 'talk' : 'calm', t, back: '#ffe2b8' });
  }
  function board(c, g, o) {
    K.card(c, 14, 10, 532, 128, { tone: ['#fffaf0', '#c4381f'], r: 16, lw: 4 });
    // the siren: a red lamp
    K.shape(c, () => { c.moveTo(27, 36); c.lineTo(27, 30); c.bezierCurveTo(27, 16, 45, 16, 45, 30); c.lineTo(45, 36); }, '#ee4a2e', INK, 2); K.box(c, 23, 35, 26, 6, 2, C.stone, INK, 2); K.bend(c, [32, 32], [31, 23], [36, 22], '#ffd0c0', 2.2);
    K.label(c, 'WARNING', 58, 31, 18, '#b52c14', { align: 'left' }); K.steps(c, 330, 31, Array.from({ length: o.rounds }, (_, i) => log[i] || (i === g.n ? 'now' : '')), 24, 7); K.hearButton(c, o.HEAR, o.off);
    K.para(c, g.q.text, 100, 54, 434, 82, { max: 20, min: 15, align: 'left' });
  }
  function places(c, g, o) {
    for (let i = 0; i < 3; i++) {
      const b = o.btn(i), p = g.q.places[i], sh = g.shown, right = sh && i === g.q.a, bad = sh && sh.i === i && !sh.ok, k = K.clamp(age / 0.45), born = K.clamp((qAge - i * 0.06) / 0.3);
      K.at(c, b.x + b.w / 2 + (bad ? K.shake(k) : 0), b.y + b.h / 2, { s: right ? 1 + Math.sin(k * Math.PI) * 0.05 : 0.94 + 0.06 * K.pop(born) }, () => {
        K.card(c, -b.w / 2, -b.h / 2, b.w, b.h, { tone: right ? 'good' : bad ? 'bad' : 'sun', r: 16 });
        const words = K.wrapText(c, o.PLACES[p][1], 16, b.w - 12), two = words.length > 1; K.stamp(c, p, 6, two ? -21 : -15, 84, two ? { s: 0.92 } : {});
        words.forEach((ln, n) => K.label(c, ln, 0, (two ? 32 : 44) + n * 18, 16)); K.keycap(c, String(i + 1), -b.w / 2 + 19, -b.h / 2 + 20, 11);
        if (right) K.tick(c, b.w / 2 - 19, -b.h / 2 + 20, 13, true, k); if (bad) K.cross(c, b.w / 2 - 19, -b.h / 2 + 20, 13, true, k);
      });
    }
  }
  function foot(c, g, t, o) {
    if (!g.shown) { K.timeBar(c, 30, 536, 500, g.left / g.limit, { h: 13, t }); return; }
    const ok = g.shown.ok, p = o.PLACES[g.q.id], s = ok ? rescueSay(g.q.id, 'right') : `${p[1]} · ${p[2]}`; K.card(c, 30, 516.5, 500, 26, { tone: ok ? 'good' : 'paper', r: 12, lw: 2.4, lift: 0 });
    c.font = '800 17px sans-serif'; const w = Math.min(430, c.measureText(s).width); K.tick(c, 280 - w / 2 - 8, 530, 9); if (!ok && g.shown.i < 0) K.item(c, 'clock', 280 - w / 2 - 32, 530, 20);
    K.label(c, s, 290, 530, 17, ok ? '#14501f' : K.TEXT, { max: 430 }); skipNote(c, g);
  }
  function theEnd(c, g, t, o) {
    if (!done) { done = true; fx.confetti(280, 110, g.saved >= o.good ? 40 : 14); }
    FOLK.forEach((who, k) => { const x = 128 + k * 74, hop = Math.max(0, Math.sin(t * 5 + k * 1.3)) * 0.12; if (who === 'dog') K.animal(c, 'dog', x, 500, 66, { t, hop }); else K.stampPerson(c, who, x, 500, k > 1 ? 92 : 112, { mood: 'glad', arm: g.saved >= o.good ? 'up' : 'wave', hop }); });
    fx.draw(c); const k = K.clamp(g.endT / 0.45); K.endCard(c, `${g.saved} / ${o.rounds}`, g.saved >= o.good ? 'You saved the valley!' : 'Read the warnings again!', { x: 90, y: 30, w: 380, h: 184, got: Math.floor(g.saved / 2), of: 3, k, t });
  }
  return { draw(c, g, t, o) {
    step(g, t); const gone = g.q ? 1 - g.left / g.limit : 0, live = g.limit - g.left; c.save();
    // an earthquake shakes the land for a moment (the words and the buttons stay still)
    if (id === 'table' && !g.shown && live < 1.6) { c.translate(280, 200); c.scale(1.02, 1.02); c.translate(-280 + Math.sin(t * 42) * 3 * (1 - live / 1.6), -200); }
    back.draw(c); (DANGER[id] || DANGER.calm)(c, t, gone); front.draw(c, 0, 310); c.restore(); if (WEATHER[id]) WEATHER[id](c, t);
    if (g.over || !g.q) { if (g.over) theEnd(c, g, t, o); return; }
    panels(c, g, t, o); folk(c, g, t, o.btn);
    if (g.shown && g.shown.ok && age > 0.8 && !fx.busy && age < 1) { const b = o.btn(g.q.a); fx.sparkle(b.x + b.w / 2, b.y - 74, 12, 80); fx.love(b.x + b.w / 2, b.y - 84, 3); }
    foot(c, g, t, o); fx.draw(c);
  } };
}
