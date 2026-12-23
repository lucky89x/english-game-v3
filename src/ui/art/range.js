// (22/12) The picture of the Archery Range (the game is slingGame in ui/arcade.js): a fair on a meadow, flying robots that carry boards,
// balloons that burst. g.theme: 'mountain' puts the fair in the snow, 'volcano' beside the fire mountain; anything else is the meadow.
import * as K from './kit.js';
import * as P3 from './pics.js';
import { artOf, passed, calm } from './classic.js';

const { C, INK } = K;
const PLACES = {
  usual: { sky: ['#6fc0ee', '#c3e8f6', '#fdf1d2'], hill: ['#c4e2a4', '#a4d284'], land: '#84c65c', tents: [[C.red, '#fff6e2'], ['#3f8ad0', '#fff6e2'], ['#f0a52e', '#fff6e2']], people: ['vy', 'grandpa', 'ben', 'mum', 'tom', 'farmer', 'zoe'] },
  mountain: { sky: ['#7db4de', '#cfe5f4', '#f4f8fc'], hill: ['#d6e4f2', '#e6f0f9'], land: '#f1f7fd', tents: [['#3f8ad0', '#ffffff'], [C.red, '#ffffff'], ['#37a89a', '#ffffff']], people: ['fisher', 'vy', 'archer', 'grandma', 'ben', 'explorer', 'lily'] },
  volcano: { sky: ['#6b3348', '#cf6440', '#fbc06a'], hill: ['#8a4a44', '#74403c'], land: '#7c574a', tents: [['#e5482f', '#ffe9c4'], ['#f0a52e', '#fff6e2'], ['#8a5cc0', '#ffe9c4']], people: ['miner', 'zoe', 'builder', 'mum', 'tom', 'hassan', 'lily'] },
};
const WHEEL = [452, 384, 47];

function tent(c, x, y, w, h, a, b) {
  const n = 6, k = w / n; K.shadow(c, x, y + 1, w * 0.62, 5);
  K.box(c, x - w / 2, y - h * 0.52, w, h * 0.52, 2, b); for (let i = 0; i < n; i += 2) K.box(c, x - w / 2 + i * k, y - h * 0.52, k, h * 0.52, 0, a, null); K.box(c, x - w / 2, y - h * 0.52, w, h * 0.52, 2, null);
  K.shape(c, () => { c.moveTo(x - w * 0.13, y); c.quadraticCurveTo(x - w * 0.06, y - h * 0.24, x, y - h * 0.4); c.quadraticCurveTo(x + w * 0.06, y - h * 0.24, x + w * 0.13, y); }, '#5e3818', INK, 2);
  const e = w * 0.6, top = y - h; for (let i = 0; i < n; i++) { const p = x - e + i * e * 2 / n, q = p + e * 2 / n; K.poly(c, [[x, top], [p, y - h * 0.5], [q, y - h * 0.5]], i % 2 ? b : a, null); K.oval(c, (p + q) / 2, y - h * 0.5, e / n, 4.5, i % 2 ? b : a, INK, 1.6); }
  K.poly(c, [[x, top], [x - e, y - h * 0.5], [x + e, y - h * 0.5]], null); K.line(c, [[x, top], [x, top - 13]], INK, 2.2); K.poly(c, [[x, top - 13], [x + 13, top - 9], [x, top - 5]], '#ffd84a', INK, 1.8);
}
const SCENE = { mountain: 'fair_snow', volcano: 'fair_fire' }, sceneOf = (theme) => SCENE[theme] || 'fair_day', modelled = (c, theme) => P3.scene(c, sceneOf(theme), 0, 0, 0, 0);
/** A picture of the atlas b_range at (x, y). */
const rg = (c, name, x, y, o, tints) => P3.has('rg_' + name) && (K.at(c, x, y, o, () => P3.pic(c, 'rg_' + name, 0, 0, 1, tints)), true);
function rangeBack(c, theme) {
  if (P3.scene(c, sceneOf(theme), 0, 0, 560, 560)) return;
  const P = PLACES[theme] || PLACES.usual, snow = theme === 'mountain', fire = theme === 'volcano';
  K.sky(c, 560, 470, ...P.sky); if (!fire) K.sun(c, 492, 62, 27);
  if (fire) {      // the fire mountain far away, its smoke going up beside the flight of the targets
    K.puffs(c, [[196, 318, 15], [180, 296, 20], [206, 274, 22], [184, 248, 25], [214, 222, 27]], 'rgba(120,64,70,.45)', null);
    K.shape(c, () => { c.moveTo(20, 462); c.quadraticCurveTo(130, 420, 170, 334); c.lineTo(222, 334); c.quadraticCurveTo(262, 420, 380, 462); }, '#6e3a40', null);
    K.shape(c, () => { c.moveTo(222, 334); c.quadraticCurveTo(262, 420, 380, 462); c.lineTo(250, 462); c.quadraticCurveTo(226, 400, 206, 334); }, '#5a2e38', null);
    K.oval(c, 196, 334, 27, 6, '#ffb03a', null); for (const [a, b, d] of [[182, 172, 150], [198, 204, 196], [210, 236, 262]]) K.bend(c, [a, 335], [b, 384], [d, 430], '#ff8a2c', 6), K.bend(c, [a, 335], [b, 384], [d, 430], '#ffd05a', 2.4);
  } else K.mountains(c, 560, 446, snow ? 128 : 78, snow ? '#8fa9cc' : '#a9c1da', { n: snow ? 4 : 5, seed: 0.35 });
  K.hills(c, 560, 446, 34, P.hill[0], { seed: 1.4, deep: 60 }); K.hills(c, 560, 462, 26, P.hill[1], { seed: 3.6, deep: 60 });
  const wood = (x, y, h) => (snow ? K.pine(c, x, y, h, { snow: true }) : fire ? K.item(c, 'rock', x, y - h * 0.2, h * 0.5, { col: '#6a4a52' }) : K.tree(c, x, y, h, { leaf: x % 2 ? 'dark' : 'green' }));
  wood(20, 458, 78); wood(66, 462, 62); wood(541, 460, 84); wood(331, 460, 58);
  // the legs of the big wheel (the wheel itself turns)
  const [wx, wy] = WHEEL; K.shadow(c, wx, 466, 48, 5); for (const q of [-1, 1]) K.line(c, [[wx, wy], [wx + q * 31, 466]], INK, 7), K.line(c, [[wx, wy], [wx + q * 31, 466]], '#e8eef4', 3.6);
  tent(c, 134, 470, 84, 82, ...P.tents[0]); tent(c, 232, 468, 66, 66, ...P.tents[1]); tent(c, 374, 470, 70, 70, ...P.tents[2]);
  const lamps = [[66, 412], [179, 399], [276, 404], [330, 408]];      // little flags from tent to tent
  for (let i = 0; i < 3; i++) { const [ax, ay] = lamps[i], [bx, by] = lamps[i + 1], mx = (ax + bx) / 2, my = (ay + by) / 2 + 20; K.bend(c, [ax, ay], [mx, my], [bx, by], INK, 1.6); for (let k = 1; k < 7; k++) { const q = k / 7, x = (1 - q) ** 2 * ax + 2 * q * (1 - q) * mx + q * q * bx, y = (1 - q) ** 2 * ay + 2 * q * (1 - q) * my + q * q * by; K.poly(c, [[x - 4, y], [x + 4, y], [x, y + 9]], [C.red, '#ffd84a', '#3f8ad0'][k % 3], INK, 1.3); } }
  c.fillStyle = P.land; c.fillRect(0, 468, 560, 92); c.fillStyle = K.lighter(P.land, 0.25); c.fillRect(0, 468, 560, 3);
}
/** What stands before the people: the fence, the place of the archer, straw for the arrows. */
function rangeFront(c, theme) {
  const P = PLACES[theme] || PLACES.usual, snow = theme === 'mountain', fire = theme === 'volcano', land = P.land, fence = 'rg_fence' + (snow ? '~snow' : fire ? '~fire' : '');
  if (modelled(c, theme) && P3.has(fence)) { P3.pic(c, fence, 0, 500); K.shadow(c, 280, 545, 40, 7, 0.26); if (P3.pic(c, 'rg_stand', 280, 546)) return; } else {
  for (const x of [-6, 132, 288, 426]) K.fence(c, x, 500, 146, 24, fire ? '#a8785a' : '#d6a468');
  c.fillStyle = land; c.fillRect(0, 499, 560, 61); if (snow) for (let i = 0; i < 9; i++) K.oval(c, i * 70, 501, 44, 5, '#ffffff', null);
  for (const [x, y, r] of [[90, 540, 80], [470, 530, 90], [300, 556, 120]]) K.oval(c, x, y, r, 9, K.darker(land, snow ? 0.05 : 0.07), null);
  if (!snow && !fire) for (let i = 0; i < 20; i++) K.grass(c, (i * 83.7 + 17) % 560, 512 + (i * 47.3) % 44, 0.85, '#5da03e');
  if (!snow && !fire) for (const [x, y, q] of [[196, 552, '#f28ab0'], [172, 528, '#ffffff'], [356, 554, '#ffd84a'], [520, 520, '#ffffff'], [548, 552, '#f28ab0']]) K.flower(c, x, y, 0.8, q);
  if (fire) for (const [x, y, r] of [[212, 547, 21], [368, 527, 15], [396, 550, 11]]) { K.oval(c, x, y + 1, r + 4, r * 0.42 + 3, '#4e3430', null); K.oval(c, x, y, r, r * 0.42, '#ff8a2c', '#8a3a20', 2); K.oval(c, x - r * 0.12, y - 0.6, r * 0.62, r * 0.22, '#ffd86a', null); K.oval(c, x + r * 0.5, y - 1, r * 0.16, r * 0.12, '#fff0b0', null); }
  if (snow) K.item(c, 'snowman', 200, 512, 54);
  }
  // the stand that carries the bow
  K.shadow(c, 280, 544, 46, 8); for (const q of [-1, 1]) K.limb(c, [[280, 500], [280 + q * 27, 542]], 7, C.wood); K.limb(c, [[280, 494], [280, 546]], 9, K.lighter(C.wood, 0.12)); K.line(c, [[264, 526], [296, 526]], INK, 6.4); K.line(c, [[264, 526], [296, 526]], C.wood, 3);
}
function straw(c) {      // a bale of straw: the arrows that are left stand in it
  K.shadow(c, 84, 555, 78, 6); if (P3.pic(c, 'rg_straw', 84, 555)) return; K.box(c, 14, 526, 140, 30, 6, '#ecc45c'); for (let i = 0; i < 30; i++) { const x = 20 + K.chance(i) * 124, y = 531 + K.chance(i + 40) * 20; K.line(c, [[x, y], [x + 8, y + (i % 3) - 1]], i % 2 ? '#c99a34' : '#fbe08e', 1.6); }
  for (const x of [46, 122]) K.box(c, x - 3, 525, 6, 32, 1, '#b8542e', INK, 1.6); for (let i = 0; i < 9; i++) K.line(c, [[20 + i * 15, 527], [17 + i * 15, 521]], '#e0b448', 1.8);
}
/** A board of rings: the inner ring counts more, the yellow middle most. */
function board(c, x, y, r, col) {
  if (P3.has('rg_ring')) { P3.pic(c, 'rg_ring', x, y, r / 46, { col }); return; }
  for (const [k, q] of [[1, '#fffdf4'], [0.8, col], [0.6, '#fffdf4'], [0.42, col], [0.25, '#ffd23c']]) K.oval(c, x, y, r * k, r * k, q, null);
  K.oval(c, x, y, r - 1, r - 1, null, INK, 2.2); K.oval(c, x - r * 0.4, y - r * 0.5, r * 0.26, r * 0.11, 'rgba(255,255,255,.6)', null, 1, -0.6);
}
/** A flying robot, 22 units for the board under it; the two rotors are drawn alive. face: 'look' | 'oh'. */
function robot(c, x, y, col, face) {
  if (P3.has('rg_drone')) { P3.pic(c, 'rg_drone', x, y - 36, 1, { col }); for (const q of [-1, 1]) K.oval(c, x + q * 4.6, y - 37.6, face === 'oh' ? 2.7 : 2.1, face === 'oh' ? 3 : 2.7, '#9ff4ff', null); return; }
  for (const q of [-1, 1]) { K.limb(c, [[x + q * 12, y - 34], [x + q * 29, y - 37]], 3.4, '#8f9ab0', INK, 1.9); K.box(c, x + q * 29 - 4, y - 42, 8, 9, 2.5, '#5c6478', INK, 1.9); }
  K.box(c, x - 16, y - 46, 32, 20, 9, '#eef2f8', INK, 2.2); K.box(c, x - 14.6, y - 33, 29.2, 6, 3, col, null); K.box(c, x - 16, y - 46, 32, 20, 9, null, INK, 2.2);
  K.box(c, x - 11, y - 43, 22, 10, 5, '#2f3a56', null); for (const q of [-1, 1]) K.oval(c, x + q * 5, y - 38, face === 'oh' ? 2.7 : 2, face === 'oh' ? 3 : 2.6, '#8ff0ff', null); K.line(c, [[x, y - 46], [x, y - 51]], INK, 2); K.oval(c, x, y - 52, 2.4, 2.4, '#ffd84a', INK, 1.5);
}
function balloon(c, x, y, col) {
  K.bend(c, [x, y + 24], [x + 7, y + 34], [x - 1, y + 44], '#6a4a34', 1.8); if (P3.has('rg_balloon~rings')) { P3.pic(c, 'rg_balloon~rings', x, y, 22 / 42, { col }); return; } K.poly(c, [[x - 4, y + 27], [x + 4, y + 27], [x, y + 20]], K.darker(col, 0.15), INK, 1.8); K.oval(c, x, y, 22, 22, col, null);
  K.inside(c, () => c.arc(x, y, 22, 0, K.TAU), () => K.arc(c, x - 5, y - 5, 26, -0.5, 2.1, K.darker(col, 0.18), 7)); K.oval(c, x, y, 13.2, 13.2, '#fff6e2', null); K.oval(c, x, y, 9.4, 9.4, K.darker(col, 0.08), null); K.oval(c, x, y, 5.5, 5.5, '#ffd23c', null);
  K.oval(c, x, y, 21, 21, null, INK, 2.2); K.oval(c, x - 11, y - 12, 5.4, 3, 'rgba(255,255,255,.75)', null, 1, -0.75);
}
function arrowPic(c) {      // it points to the right, the tip at (64, 12)
  if (P3.pic(c, 'rg_arrow', 33.5, 12, 0.98)) return;
  K.line(c, [[10, 12], [56, 12]], INK, 5.4); K.line(c, [[10, 12], [56, 12]], '#d9a25e', 2.8); for (const q of [-1, 1]) K.poly(c, [[7, 12], [2, 12 + q * 7], [15, 12 + q * 7], [21, 12]], q < 0 ? '#f0604a' : '#d63c2c', INK, 1.7);
  K.poly(c, [[64, 12], [51, 5.6], [54, 12], [51, 18.4]], '#c9d2de', INK, 1.8); K.line(c, [[54, 12], [61, 12]], '#ffffff', 1.4);
}
const ARROW = K.layer(68, 24, arrowPic, 1.3), LOOKS = {};
/** A kept picture of a target: robot with its board, the board alone, the robot alone, a balloon. The middle of the board is at (60, 66). */
const kept = (kind, col) => LOOKS[kind + col] || (LOOKS[kind + col] = K.layer(120, 120, (c) => {
  if (kind === 'balloon') balloon(c, 60, 66, col); if (kind === 'free') robot(c, 60, 66, col, 'oh');
  if (kind === 'robot') { for (const q of [-9, 9]) K.line(c, [[60 + q, 40], [60 + q, 50]], INK, 2); robot(c, 60, 66, col, 'look'); } if (kind === 'robot' || kind === 'board') board(c, 60, 66, 22, col);
}, 1.15));
const put = (c, kind, col, x, y, r, rot = 0, a = 1) => K.at(c, x, y, { s: r / 22, r: rot, a }, () => kept(kind, col).draw(c, -60, -66));
/** len: from the feathers to the tip, 46 units for a whole arrow. */
const arrow = (c, x, y, ang, len = 46) => K.at(c, x, y, { r: ang, s: (len + 14) / 60 }, () => ARROW.draw(c, -58, -12));
const rotors = (c, x, y, r, t) => { for (const q of [-1, 1]) { const s = r / 22, w = Math.abs(Math.sin(t * 34 + q)); K.oval(c, x + q * 29 * s, y - 43 * s, (7 + 6 * w) * s, 2.6 * s, 'rgba(236,244,252,.9)', 'rgba(74,42,22,.55)', 1.2); } };

function bow(c, x, y, d, pull, held) {
  const back = 8 + pull * 0.09, side = 47 - pull * 0.05;
  K.at(c, x, y, { r: Math.atan2(d.y, d.x), s: 1.18 }, () => {
    const made = P3.has('rg_bow'), trace = () => { c.beginPath(); c.moveTo(-back + 7, -side - 7); c.quadraticCurveTo(-back - 2, -side - 3, -back + 2, -side + 7); c.quadraticCurveTo(13, -24, 13, 0); c.quadraticCurveTo(13, 24, -back + 2, side - 7); c.quadraticCurveTo(-back - 2, side + 3, -back + 7, side + 7); };
    c.lineCap = 'round'; c.lineJoin = 'round'; if (made) K.at(c, 13, 0, { sx: (13 + back) / 21, sy: side / 47 }, () => P3.pic(c, 'rg_bow', -13, 0)); else { trace(); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); trace(); c.strokeStyle = '#b8662c'; c.lineWidth = 6.8; c.stroke(); K.at(c, -1.4, 0, null, () => { trace(); c.strokeStyle = '#e29a54'; c.lineWidth = 2; c.stroke(); }); }
    const s = held === null ? -back : held / 1.18; K.line(c, [[-back, -side], [s, 0], [-back, side]], INK, 3.6); K.line(c, [[-back, -side], [s, 0], [-back, side]], '#fff8e8', 1.7); if (made) return;
    for (const q of [-1, 1]) K.oval(c, -back + 1, q * (side - 1), 4, 4, '#ffd65a', INK, 1.7); K.box(c, 7.4, -12, 11, 24, 4, '#d8432f', INK, 2); for (const q of [-6, 0, 6]) K.line(c, [[8.6, q - 1.4], [17.2, q + 1.4]], '#ffd7a0', 1.5);
  });
}
const watchers = (c, P, joy, t) => P.people.forEach((q, i) => K.stampPerson(c, q, [60, 98, 176, 206, 296, 404, 500][i], 494, 46, { mood: joy ? 'glad' : 'happy', arm: joy && i % 2 ? 'up' : 'down', hop: joy ? Math.abs(Math.sin(t * 8 + i)) * 0.4 : 0 }));
/** aim(g): what the game knows of the shot: { d, pull, x, y, hit } (hit: the first target on the line and how far, or null). */
export function drawRange(c, g, t = 0, aim) {
  P3.want('b_range'); const theme = g.theme, P = PLACES[theme] || PLACES.usual;
  const a = artOf(g, () => ({ back: K.layer(560, 560, (d) => rangeBack(d, theme)), front: K.layer(560, 80, (d) => K.at(d, 0, -480, null, () => rangeFront(d, theme))), straw: K.layer(170, 50, (d) => K.at(d, 0, -510, null, () => straw(d))), calm: K.layer(560, 140, (d) => K.at(d, 0, -420, null, () => { watchers(d, P, 0, t); rangeFront(d, theme); })), hits: 0, shots: g.shots, flying: false, joy: 0, sad: 0, free: [], bang: null }));
  const dt = passed(a, t); a.joy = Math.max(0, a.joy - dt); a.sad = Math.max(0, a.sad - dt);
  if (g.hits > a.hits) {      // a hit: the balloon bursts, or the robot lets its board fall and flies home
    a.hits = g.hits; a.joy = 1.3; a.sad = 0; const f = g.falling[g.falling.length - 1], p = g.pop[g.pop.length - 1], best = p && p.text.startsWith('BULL');
    if (f) { const x = f.x, y = f.y; a.bang = { x: x + f.arrow.dx, y: y + f.arrow.dy, k: 0 }; if (f.drone) a.free.push({ x, y, r: f.r, col: f.col, vx: f.vx > 0 ? 40 : -40, k: 0 }); else for (let i = 0; i < 9; i++) { const q = i / 9 * K.TAU; a.fx.add({ kind: 'paper', x: x + Math.cos(q) * 10, y: y + Math.sin(q) * 10, vx: Math.cos(q) * 150, vy: Math.sin(q) * 150 - 40, g: 420, life: 0.8, r: 5, spin: 9 - i * 2, a: q, col: i % 3 ? f.col : '#fff6e2' }); } if (best) a.fx.confetti(x, y, 20, 0.8); else a.fx.sparkle(x, y, 6, 32, '#fff3a8'); }
  } else if (a.flying && !g.arrow) a.sad = 1.1;
  a.flying = !!g.arrow;
  c.imageSmoothingQuality = 'low'; a.back.draw(c); if (theme === 'mountain') K.snowfall(c, 560, 500, t, 26); else if (theme !== 'volcano') K.clouds(c, t, { y: 42, n: 3, s: 1 }); else for (let i = 0; i < 12; i++) { const k = (t * (0.07 + K.chance(i) * 0.05) + K.chance(i + 30)) % 1; K.oval(c, K.chance(i + 60) * 560 + Math.sin(t + i) * 9, 470 - k * 420, 2.4 * (1 - k), 2.4 * (1 - k), '#ffcf6a', null); }
  const [wx, wy, wr] = WHEEL, turn = t * 0.16, made = rg(c, 'wheel', wx, wy, { r: turn }); if (!made) { K.oval(c, wx, wy, wr, wr, null, INK, 5); K.oval(c, wx, wy, wr, wr, null, '#f4f7fb', 2.4); c.beginPath(); for (let i = 0; i < 8; i++) { const q = turn + i * K.TAU / 8; c.moveTo(wx, wy); c.lineTo(wx + Math.cos(q) * wr, wy + Math.sin(q) * wr); } c.strokeStyle = '#7a5a44'; c.lineWidth = 1.8; c.stroke(); }
  for (let i = 0; i < 8; i++) { const q = turn + i * K.TAU / 8, x = wx + Math.cos(q) * wr, y = wy + Math.sin(q) * wr, col = [C.red, '#ffd84a', '#3f8ad0', '#4fae4a'][i % 4]; if (!rg(c, 'cabin', x, y + 8, { s: 0.19 }, { col })) K.box(c, x - 6, y - 1, 12, 10, 4, col, INK, 1.7); } if (!made) K.star(c, wx, wy, 8, '#ffd84a', INK, 1.8);
  // the people behind the fence: one kept picture with the fence while nothing happens, each for himself while they cheer
  if (a.joy) { watchers(c, P, a.joy, t); a.front.draw(c, 0, 480); } else a.calm.draw(c, 0, 420);
  const left = g.shots - (g.arrow ? 0 : 1); for (let i = 0; i < left; i++) arrow(c, 27 + i * 10.4, 536 + (i % 3) * 2, Math.PI / 2 + (i % 2 ? 0.05 : -0.04), 30); a.straw.draw(c, 0, 510);
  K.person(c, 'archer', 438, 550, 96, { t, mood: a.joy ? 'glad' : a.sad ? 'sorry' : g.aim ? 'think' : 'happy', arm: a.joy ? 'up' : a.sad ? 'down' : g.aim ? 'point' : 'hips', flip: true, hop: a.joy ? Math.abs(Math.sin(t * 8)) * 0.4 : 0 });
  K.animal(c, 'dog', 506, 552, 48, { t, flip: true, mood: a.sad ? 'sad' : 'happy', hop: a.joy ? Math.abs(Math.sin(t * 9 + 1)) * 0.5 : 0 });
  // the targets
  for (const q of g.targets) { if (!Number.isFinite(q.x) || !Number.isFinite(q.yy)) continue; if (q.drone) { put(c, 'robot', q.col, q.x, q.yy, q.r); rotors(c, q.x, q.yy, q.r, g.t + q.ph); } else put(c, 'balloon', q.col, q.x, q.yy, q.r, Math.sin(g.t * 3 + q.ph) * 0.12); }
  a.free = a.free.filter((f) => (f.k += dt) < 1.6); for (const f of a.free) { const y = f.y - f.k * f.k * 260 - f.k * 30, x = f.x + f.vx * f.k; put(c, 'free', f.col, x, y, f.r, Math.sin(f.k * 14) * 0.2 * (1 - f.k / 1.6)); rotors(c, x, y, f.r, t); }
  for (const f of g.falling) { if (f.drone) put(c, 'board', f.col, f.x, f.y, f.r, f.rot); else K.at(c, f.x + f.arrow.dx, f.y + f.arrow.dy, { r: f.rot, s: f.r / 22 }, () => { K.poly(c, [[-9, -3], [-3, -10], [4, -4], [10, -7], [7, 4], [11, 11], [1, 7], [-7, 12]], f.col, INK, 2); });
    const ca = Math.cos(f.rot), sa = Math.sin(f.rot), k = f.drone ? 1 : 0; arrow(c, f.x + (k ? f.arrow.dx * ca - f.arrow.dy * sa : f.arrow.dx), f.y + (k ? f.arrow.dx * sa + f.arrow.dy * ca : f.arrow.dy), f.arrow.ang + f.rot, 34); }
  if (a.bang) { a.bang.k += dt / 0.22; if (a.bang.k >= 1) a.bang = null; else K.at(c, a.bang.x, a.bang.y, { s: 0.5 + a.bang.k, a: 1 - a.bang.k * 0.8 }, () => { K.star(c, 0, 0, 30, '#fff6c4', '#f0a02c', 2.4, 9, 0.55, a.bang.k); }); }
  // the bow, and while aiming the whole straight way of the arrow with a ring around the first target on it
  const { d, pull, hit } = aim, held = g.aim ? -Math.hypot(aim.x - 280, aim.y - 486) : null;
  if (g.aim) { const len = hit ? hit.k * 900 : 900, x1 = 280 + d.x * 30, y1 = 486 + d.y * 30, x2 = 280 + d.x * len, y2 = 486 + d.y * len; c.setLineDash([11, 9]); c.lineDashOffset = -t * 40; K.line(c, [[x1, y1], [x2, y2]], 'rgba(255,255,255,.85)', 5.4); K.line(c, [[x1, y1], [x2, y2]], hit ? '#e0352a' : '#54607a', 2.8); c.setLineDash([]); c.lineDashOffset = 0; if (hit) { K.oval(c, hit.tg.x, hit.tg.yy, hit.tg.r + 5, hit.tg.r + 5, null, 'rgba(255,255,255,.9)', 6); K.oval(c, hit.tg.x, hit.tg.yy, hit.tg.r + 5, hit.tg.r + 5, null, '#e0352a', 3); } }
  bow(c, 280, 486, d, g.aim ? pull : 0, held);
  if (!g.arrow && g.shots > 0) arrow(c, aim.x + d.x * 46, aim.y + d.y * 46, Math.atan2(d.y, d.x)); if (g.arrow) { const q = Math.atan2(g.arrow.vy, g.arrow.vx); for (const k of [-3, 3]) K.line(c, [[g.arrow.x - d.x * 60 - d.y * k, g.arrow.y - d.y * 60 + d.x * k], [g.arrow.x - Math.cos(q) * 96, g.arrow.y - Math.sin(q) * 96]], 'rgba(255,255,255,.7)', 2); arrow(c, g.arrow.x, g.arrow.y, q); }
  a.fx.draw(c);
  for (const p of g.pop) { const best = p.text.startsWith('BULL'), k = 0.9 - p.t; K.at(c, K.clamp(p.x, best ? 118 : 72, best ? 442 : 488), Math.max(22, p.y - 46 - k * 40), { s: Math.max(0.01, K.pop(K.clamp(k / 0.2))), a: K.clamp(p.t * 2.4) }, () => K.label(c, p.text, 0, 0, best ? 30 : 25, best ? '#d0301c' : '#4a2a10', { halo: '#fffbea' })); }
  calm(c);
}
