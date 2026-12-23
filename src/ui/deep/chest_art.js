// (22/12, turn 143) The pictures of the deeper Word Chest: the cave of each land, six chests with six locks, golden pins, letter plates, twin keys,
// the letter board, the family dials, the scroll. The rules stand in core/deep/chest.js, the board in ui/deep/chest.js; the first picture of the chest is ui/art/cave.js.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';

const { C, INK } = K;
export const CX = 280, FLOOR = 306, ROW = 352;

// ---------------------------------------------------------------- the place
// wall: the light in the middle, the rock, the dark at the edge; rock: far and near stones; floor: three colours; gems: two crystals; things: [name, x, y, size]
const PLACES = {
  village: { wall: ['#a8825e', '#6e4a3c', '#38241e'], rock: ['#5a3c34', '#7a5444'], floor: ['#b08a5a', '#8a6844', '#4a3426'], gems: ['#7ed06a', '#f0b83a'], things: [['apple', 128, 316, 24], ['bread', 442, 318, 26]] },
  harbor: { wall: ['#5aa2b4', '#2c5e7c', '#142c48'], rock: ['#24506c', '#3a7088'], floor: ['#d8c08a', '#a88e68', '#54506a'], gems: ['#6ee0e8', '#f59aa8'], things: [['fish', 128, 312, 28], ['boat', 440, 314, 34]] },
  forest: { wall: ['#6e9a62', '#35583e', '#182c22'], rock: ['#2c4a36', '#46684a'], floor: ['#7a8a50', '#586a40', '#2c3626'], gems: ['#8ce66a', '#c88af0'], things: [['toadstool', 128, 318, 28], ['log', 440, 318, 32]] },
  desert: { wall: ['#e0b070', '#a86c3c', '#54301e'], rock: ['#8a5630', '#b8804a'], floor: ['#e8c484', '#c09a5e', '#6e4c32'], gems: ['#3fc8c0', '#f07a4a'], things: [['pot', 128, 316, 28], ['lantern', 442, 316, 30]] },
  mountain: { wall: ['#a8c4e4', '#5a7aa8', '#26385e'], rock: ['#4a6690', '#7e9cc4'], floor: ['#dce8f4', '#a8bcd4', '#50648a'], gems: ['#9ae8ff', '#c0a8ff'], things: [['snowpine', 126, 318, 38], ['snowman', 442, 318, 32]] },
  ruins: { wall: ['#b0a878', '#6a6a4c', '#2e3024'], rock: ['#55563e', '#7c7c58'], floor: ['#a8a078', '#7e7858', '#403e2e'], gems: ['#5ed0a0', '#e8c04a'], things: [['pot', 128, 316, 28], ['candle', 440, 316, 26]] },
  sky: { wall: ['#b8d4fa', '#7a94d8', '#3c4a94'], rock: ['#6a80c4', '#a0b4ea'], floor: ['#f4f4ff', '#c4d0f0', '#7080b8'], gems: ['#ffe27a', '#f8a8d8'], things: [['cloud', 128, 316, 34], ['star', 440, 312, 26]] },
  fairy: { wall: ['#d8a8e0', '#8a5aa8', '#3e2860'], rock: ['#6e4890', '#a078c0'], floor: ['#a8c890', '#7a9a78', '#40506a'], gems: ['#ff9ad0', '#8af0d0'], things: [['flower', 128, 318, 30], ['toadstool', 440, 318, 28]] },
  volcano: { wall: ['#e0744a', '#7a2e2c', '#2c1420'], rock: ['#5a2428', '#7e3a34'], floor: ['#8a4e44', '#5e3438', '#2c1a24'], gems: ['#ffa03a', '#ff5a4a'], things: [['rock', 128, 318, 30], ['pickaxe', 440, 314, 32]] },
  crystal: { wall: ['#9a7ad8', '#4c3a8c', '#1c1640'], rock: ['#3c2e70', '#5e4e9c'], floor: ['#8a7ab8', '#5e5290', '#2c2450'], gems: ['#5ee0ff', '#e07aff'], things: [['crystals', 128, 316, 32], ['gem', 440, 312, 26]] },
  city: { wall: ['#6ab8c8', '#2e5a78', '#14243e'], rock: ['#28506a', '#3e7088'], floor: ['#a0b0c0', '#6c7e92', '#303c50'], gems: ['#5effc8', '#ff7ae0'], things: [['key', 128, 312, 26], ['clock', 440, 312, 28]] },
  dream: { wall: ['#c8a0e8', '#6a5ab8', '#2a2664'], rock: ['#52469c', '#8272c8'], floor: ['#b8a8e0', '#8478bc', '#3c3674'], gems: ['#ffd87a', '#8ad0ff'], things: [['moonboat', 126, 314, 36], ['book', 440, 316, 28]] },
};
function gold(c, x, y, w, h, seed = 0) {
  K.shadow(c, x, y + 1, w * 0.56, 6, 0.3); K.shape(c, () => { c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * 0.24, y - h * 1.12, x, y - h); c.quadraticCurveTo(x + w * 0.26, y - h * 1.06, x + w / 2, y); }, '#e8a92c', INK, 2.4);
  const n = Math.round(w / 5); for (let i = 0; i < n; i++) { const q = K.chance(i + seed) * 1.72 - 0.86, top = h * (1 - q * q), z = 5.4 + K.chance(i + seed + 5) * 2; K.oval(c, x + q * w / 2, y - 4 - K.chance(i + seed + 31) * Math.max(0, top - 7), z, z * 0.62, i % 3 ? '#ffd65a' : '#ffe48e', '#a86a14', 1.4, K.chance(i + 77) - 0.5); }
}
function jewel(c, x, y, r, col, rot = 0) { K.at(c, x, y, { r: rot, s: r / 10 }, () => { K.poly(c, [[-10, -3], [-5, -9], [5, -9], [10, -3], [0, 10]], col, INK, 2); K.poly(c, [[-5, -9], [5, -9], [3.6, -3], [-3.6, -3]], K.lighter(col, 0.55), null); K.poly(c, [[-3.6, -3], [3.6, -3], [0, 10]], K.lighter(col, 0.22), null); K.line(c, [[-10, -3], [10, -3]], INK, 1.2); }); }
function crystals(c, x, y, s, col) { K.at(c, x, y, { s }, () => { for (const [a, h, w, r] of [[-15, 34, 11, -0.42], [15, 30, 10, 0.44], [0, 50, 14, 0]]) K.at(c, a * 0.6, 0, { r }, () => { K.poly(c, [[-w / 2, 0], [-w / 2, -h + 9], [0, -h], [w / 2, -h + 9], [w / 2, 0]], col, INK, 2.2); K.poly(c, [[-w / 2 + 1, -1], [-w / 2 + 1, -h + 10], [-0.5, -h + 2], [-0.5, -1]], K.lighter(col, 0.45), null); }); }); }
/** The treasure room of a land, painted once. */
function room(c, L, id) {
  if (P.scene(c, 'chest_' + id)) return; const [w0, w1, w2] = L.wall, [r0, r1] = L.rock, dark = K.darker(w2, 0.4), g = c.createRadialGradient(CX, 230, 40, CX, 250, 400); g.addColorStop(0, w0); g.addColorStop(0.5, w1); g.addColorStop(1, w2); c.fillStyle = g; c.fillRect(0, 0, 560, 560);
  const rock = (pts, col, edge = null) => K.shape(c, () => { c.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); c.lineTo(...pts[pts.length - 1]); }, col, edge, 2.6);
  for (const [x, w, h] of [[170, 66, 92], [398, 58, 78]]) K.shape(c, () => { c.moveTo(x - w / 2, FLOOR); c.lineTo(x - w / 2, FLOOR - h * 0.5); c.bezierCurveTo(x - w / 2, FLOOR - h, x + w / 2, FLOOR - h, x + w / 2, FLOOR - h * 0.5); c.lineTo(x + w / 2, FLOOR); }, K.mix(w2, r0, 0.3), null);
  rock([[0, 0], [70, 60], [40, 130], [74, 190], [50, 250], [78, 330], [0, 330]], r0); rock([[560, 0], [498, 70], [520, 140], [488, 200], [512, 260], [486, 330], [560, 330]], r0); rock([[0, 90], [44, 150], [18, 210], [46, 270], [30, 340], [0, 340]], r1, dark); rock([[560, 90], [516, 150], [544, 220], [514, 270], [532, 340], [560, 340]], r1, dark);
  for (const [x, w, h] of [[206, 16, 26], [352, 16, 24], [150, 14, 22]]) { K.poly(c, [[x - w / 2, 104], [x + w / 2, 104], [x + w * 0.1, 120 + h]], r1, dark, 2); K.line(c, [[x - w * 0.16, 108], [x, 112 + h * 0.6]], K.lighter(r1, 0.3), 2); }
  const f = c.createLinearGradient(0, FLOOR - 20, 0, 560); f.addColorStop(0, L.floor[0]); f.addColorStop(0.25, L.floor[1]); f.addColorStop(1, L.floor[2]); K.shape(c, () => { c.moveTo(0, FLOOR - 14); c.quadraticCurveTo(140, FLOOR - 24, 280, FLOOR - 18); c.quadraticCurveTo(430, FLOOR - 26, 560, FLOOR - 14); c.lineTo(560, 562); c.lineTo(0, 562); }, null, dark, 2.6); c.fillStyle = f; c.fill();
  for (let i = 0; i < 26; i++) { const x = K.chance(i) * 560, y = FLOOR + 6 + K.chance(i + 60) * 240, w = 22 + K.chance(i + 9) * 34; K.oval(c, x, y, w, w * 0.2, 'rgba(255,236,210,.08)', null); K.arc(c, x, y - 4, w * 0.6, 0.4, 1.7, 'rgba(30,18,34,.28)', 2); }
  crystals(c, 24, 304, 1.1, L.gems[0]); crystals(c, 540, 300, 1.2, L.gems[1]); crystals(c, 512, 292, 0.6, L.gems[0]);
  gold(c, 172, FLOOR + 6, 66, 28, 3); gold(c, 392, FLOOR + 6, 70, 32, 40); jewel(c, 164, FLOOR - 15, 8, L.gems[1], -0.3); jewel(c, 398, FLOOR - 21, 9, L.gems[0], 0.3); for (const [n, x, y, s] of L.things) K.item(c, n, x, y - s * 0.35, s);
  // the stone under the chest: five holes for the golden pins
  K.shadow(c, CX, FLOOR + 16, 128, 12, 0.35); K.box(c, CX - 116, FLOOR - 14, 232, 34, 8, '#a99ab6', '#241a38', 2.8); K.box(c, CX - 104, FLOOR - 18, 208, 9, 4, '#cabfd4', '#241a38', 2.4); for (let i = 0; i < 5; i++) K.box(c, pinX(i) - 13, FLOOR - 6, 26, 21, 7, '#3a2e4e', '#241a38', 2);
}
export const pinX = (i) => CX + (i - 2) * 40;
const ROOMS = new Map();
export function drawRoom(c, region) { P.want('b_chest'); const id = PLACES[region] ? region : 'village'; if (!ROOMS.has(id)) { if (ROOMS.size > 2) ROOMS.clear(); ROOMS.set(id, K.layer(560, 560, (d) => room(d, PLACES[id], id))); } ROOMS.get(id).draw(c); }
/** The five pins: gold while they hold, a dark hole when one is gone. lost: 0–1 how far the last one has fallen. */
export function drawPins(c, n, lost, t) {
  for (let i = 0; i < 5; i++) { const x = pinX(i), y = FLOOR + 4; if (i < n) { if (P.pic(c, 'ct_pin', x, y, 1)) continue; K.box(c, x - 9, y - 7, 18, 15, 5, '#f3bf4c', INK, 2.2); K.box(c, x - 6, y - 5, 12, 4, 2, '#fff1c4', null); K.oval(c, x, y + 3, 2.4, 2.4, '#a86a14', null); } else if (i === n && lost > 0 && lost < 1) K.at(c, x + lost * 16, y + lost * lost * 46 - Math.sin(lost * Math.PI) * 16, { r: lost * 5, a: 1 - lost }, () => { if (P.pic(c, 'ct_pin', 0, 0, 1)) return; K.box(c, -9, -7, 18, 15, 5, '#f3bf4c', INK, 2.2); }); else K.line(c, [[x - 5, y - 2], [x, y + 3], [x + 4, y - 1]], '#7a6a90', 2); }
  if (n === 1 && lost >= 1) K.star(c, pinX(0) + 7, FLOOR - 4, 4 + Math.sin(t * 6), '#fff6c4', null, 1, 4, 0.3);
}

// ---------------------------------------------------------------- six chests: wood, light, dark, metal, light metal
const LOOK = { tiles: ['#a9632e', '#c98548', '#7e4620', '#f0b83a', '#ffe08a'], twins: ['#3f7fa8', '#6aa8cc', '#2a5878', '#f0b83a', '#ffe08a'], sound: ['#8a4aa0', '#b47ac8', '#5e2e72', '#e8d8b0', '#fff6dc'], rust: ['#7a6a58', '#9c8a74', '#54483c', '#b8683a', '#e09a62'], family: ['#3c8a5a', '#66b482', '#265e3c', '#e0c060', '#fff0a8'], riddle: ['#a83e48', '#d06a6e', '#742832', '#f0b83a', '#ffe08a'] };
/** The pictures of the chest are grey and a little dark, so a colour goes in stronger, but not paler. */
const strong = (hex, k) => '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
function bodyOf(c, [wood, hi, low, metal, shine]) {
  if (P.pic(c, 'ct_body', 0, 0, 1, { wood: strong(wood, 1.45), metal: strong(metal, 1.25) })) return;
  K.box(c, -88, -66, 176, 66, 8, wood, INK, 3); for (const y of [-46, -24]) K.line(c, [[-84, y], [84, y]], low, 2.4); K.line(c, [[-82, -61], [82, -61]], hi, 2.4); for (let i = 0; i < 9; i++) K.line(c, [[-70 + i * 17, -38 + (i % 3) * 13], [-58 + i * 17, -38 + (i % 3) * 13]], low, 1.6);
  for (const x of [-60, 60]) { K.box(c, x - 9, -67, 18, 68, 3, metal, INK, 2.4); K.line(c, [[x - 5, -62], [x - 5, -5]], shine, 2.2); for (const y of [-54, -33, -12]) K.oval(c, x, y, 2.6, 2.6, K.darker(metal, 0.35), null); }
  for (const q of [-1, 1]) { K.box(c, q * 88 - 6, -16, 12, 18, 4, metal, INK, 2.2); for (const [col, lw] of [[INK, 6], [shine, 2.8]]) K.arc(c, q * 92, -38, 8, q > 0 ? -1.4 : 1.7, q > 0 ? 1.4 : 4.6, col, lw); }
}
function lidOf(c, [wood, hi, low, metal, shine]) {
  if (P.pic(c, 'ct_lid', 0, 0, 1, { wood: strong(wood, 1.6), metal: strong(metal, 1.25) })) return;
  K.shape(c, () => { c.moveTo(-90, 0); c.lineTo(-90, -12); c.bezierCurveTo(-88, -62, 88, -62, 90, -12); c.lineTo(90, 0); }, K.lighter(wood, 0.1), INK, 3); K.bend(c, [-72, -24], [0, -52], [72, -24], hi, 4); K.bend(c, [-84, -10], [0, -36], [84, -10], low, 2);
  for (const x of [-60, 60]) { K.shape(c, () => { c.moveTo(x - 9, 0); c.lineTo(x - 9, x < 0 ? -38 : -43); c.lineTo(x + 9, x < 0 ? -43 : -38); c.lineTo(x + 9, 0); }, metal, INK, 2.4); K.line(c, [[x - 5, -4], [x - 5, -35]], shine, 2.2); } K.box(c, -92, -7, 184, 12, 4, metal, INK, 2.6); K.line(c, [[-86, -3], [86, -3]], shine, 2);
}
/** The face of the lock tells which kind it is. */
function faceOf(c, kind, open) {
  const col = open ? '#7fd86a' : { tiles: '#ffd65a', twins: '#8fd2f2', sound: '#e2b8f0', rust: '#c9824e', family: '#a8e0a0', riddle: '#ffb4a8' }[kind]; const model = P.has('ct_lock'), ring = (x, r) => { if (model) { P.pic(c, 'ct_ring', x, -9, r / 12); return; } K.arc(c, x, -10, r, Math.PI, 0, INK, 8.4); K.arc(c, x, -10, r, Math.PI, 0, '#cfd6e0', 4.4); };
  if (open) K.at(c, 12, -4, { r: 0.5 }, () => ring(0, 12)); else if (kind === 'twins') { ring(-13, 8); ring(13, 8); } else ring(0, 12); if (model) P.pic(c, 'ct_lock', 0, 8, 1, { col }); else { K.box(c, -27, -11, 54, 38, 8, col, INK, 2.8); K.box(c, -22, -7.6, 44, 5, 2.5, 'rgba(255,255,255,.6)', null); }
  const hole = (x) => { K.oval(c, x, 5, 4.6, 4.6, INK, null); K.poly(c, [[x - 2.4, 6], [x + 2.4, 6], [x + 4, 18], [x - 4, 18]], INK, null); };
  if (open) K.tick(c, 0, 9, 10, false); else if (kind === 'twins') { hole(-12); hole(12); } else if (kind === 'sound') K.speaker(c, 0, 9, 11); else if (kind === 'rust') { hole(0); for (const [x, y, r] of [[-17, 0, 4], [16, 18, 5], [18, 1, 3], [-15, 18, 3.4]]) K.oval(c, x, y, r, r * 0.8, '#8a4a22', null); } else if (kind === 'family') for (const x of [-15, 0, 15]) { K.box(c, x - 6, 0, 12, 19, 3, '#fffbea', INK, 1.8); K.line(c, [[x - 5, 9.5], [x + 5, 9.5]], '#b8a888', 1.4); } else if (kind === 'riddle') K.label(c, '?', 0, 9, 25, INK); else hole(0);
}
const CHEST = {};
/** The chest: k how much is done (the light that comes out), open 0–1, side and jump: the shaking. inner(c) draws what comes out. */
export function drawChest(c, kind, k, open, t, side, jump, inner) {
  const L = CHEST[kind] || (CHEST[kind] = { body: K.layer(212, 90, (d) => K.at(d, 106, 80, null, () => bodyOf(d, LOOK[kind])), 1.1), lid: K.layer(212, 80, (d) => K.at(d, 106, 66, null, () => lidOf(d, LOOK[kind])), 1.1), face: [false, true].map((o) => K.layer(80, 66, (d) => K.at(d, 40, 34, null, () => faceOf(d, kind, o)), 1.2)) }), up = K.ease(open);
  K.at(c, CX + side, FLOOR - 16, { r: jump * 0.004 }, () => {
    if (k > 0 || up) K.at(c, 0, -66, { a: 0.4 * k * (1 - up) + 0.85 * up }, () => { for (let i = 0; i < 7; i++) { const q = -1.05 + i * 0.35 + Math.sin(t * 0.5 + i) * 0.05, n = 50 + 26 * k + 70 * up; K.poly(c, [[Math.sin(q) * 40 - 5, 0], [Math.sin(q - 0.07) * n * 1.7, -Math.cos(q) * n], [Math.sin(q + 0.07) * n * 1.7, -Math.cos(q) * n], [Math.sin(q) * 40 + 5, 0]], '#ffe58a', null); } });
    if (up > 0.02) { K.at(c, 0, -64 - up * 40, { sy: 1 - up * 0.35 }, () => L.lid.draw(c, -106, -66)); K.shape(c, () => { c.moveTo(-84, -64); c.lineTo(-84, -76 - up * 22); c.lineTo(84, -76 - up * 22); c.lineTo(84, -64); }, LOOK[kind][2], INK, 2.6); if (P.has('ct_gold')) K.at(c, 0, -58, { sy: 0.3 + 0.8 * up }, () => P.pic(c, 'ct_gold', 0, 0, 1)); else for (const [x, h, i] of [[-62, 12, 1], [-38, 18, 2], [-12, 22, 3], [14, 23, 4], [40, 18, 5], [64, 12, 6], [-26, 8, 7], [2, 10, 8], [28, 8, 9]]) K.oval(c, x, -62 - h * up, 12, 9, i % 2 ? '#ffd65a' : '#ffe48e', '#a86a14', 1.8); if (inner) inner(c, up); }
    L.body.draw(c, -106, -80); if (up <= 0.02) { K.at(c, 0, -64 - Math.max(0, jump) * 0.6 - k * 1.5, null, () => L.lid.draw(c, -106, -66)); if (k) K.line(c, [[-80, -62], [80, -62]], `rgba(255,232,140,${0.4 + 0.5 * k})`, 2 + 2 * k); }
    K.at(c, up * 6, -46 + up * 14, { r: up * 0.3 }, () => L.face[+(open > 0)].draw(c, -40, -34));
  });
}
export function torch(c, x, y, t) {
  const r = 58 + Math.sin(t * 7 + x) * 3, light = c.createRadialGradient(x, y - 18, 0, x, y - 18, r); for (const [k, a] of [[0, 0.5], [0.3, 0.27], [0.65, 0.08], [1, 0]]) light.addColorStop(k, `rgba(255,206,112,${a})`); K.oval(c, x, y - 18, r, r, light, null); if (!P.pic(c, 'ct_torch', x, y, 1)) { K.poly(c, [[x - 6, y], [x + 6, y], [x + 3, y + 30], [x - 3, y + 30]], C.bark, INK, 2.2); K.box(c, x - 9, y - 4, 18, 8, 3, '#f0b83a', INK, 2); }
  const w = Math.sin(t * 6.3 + x) * 2.4, h = Math.sin(t * 9 + x) * 2; K.shape(c, () => { c.moveTo(x - 7, y - 4); c.bezierCurveTo(x - 14, y - 16, x - 6, y - 22, x + w, y - 34 - h); c.bezierCurveTo(x + 7, y - 22, x + 14, y - 14, x + 7, y - 4); }, '#f9902c', '#c8501a', 1.6); K.shape(c, () => { c.moveTo(x - 3, y - 5); c.bezierCurveTo(x - 7, y - 12, x - 2, y - 17, x + w * 0.5, y - 22 - h); c.bezierCurveTo(x + 4, y - 16, x + 6, y - 10, x + 3, y - 5); }, '#ffe57a', null);
}

// ---------------------------------------------------------------- the scroll at the top
/** o: { text: a sentence, with ___ or without, fill: the word for the gap ('' = a gap with ?), room: the word whose length the gap has, vi, head } */
export function drawScroll(c, o) {
  const h = 110, y = 7; K.box(c, 24, y + 5, 512, h, 6, 'rgba(20,8,24,.35)', null); K.box(c, 26, y, 508, h, 5, '#fff4d2', INK, 2.8); K.box(c, 31, y + 4.5, 498, h - 9, 4, null, '#ecd29a', 2);
  for (const x of [22, 538]) { K.box(c, x - 9, y - 4, 18, h + 8, 8, '#e4bd74', INK, 2.6); K.line(c, [[x - 3, y + 4], [x - 3, y + h - 4]], '#f8e0aa', 2.6); for (const q of [y - 4, y + h + 4]) K.oval(c, x, q, 6, 4.4, C.wood, INK, 2.2); }
  const x0 = o.left || 50, wide = 510 - x0, mid = x0 + wide / 2; if (!o.text) { if (o.vi) K.para(c, o.vi, x0, y + 10, wide, h - 20, { max: 34, min: 18, col: '#8a3410' }); return; }
  const tall = o.vi ? h - 42 : h - 18, top = y + 8, list = []; o.text.split('___').forEach((p, i) => { if (i) list.push({ s: o.fill || '?', gap: true }); p.split(' ').filter(Boolean).forEach((w, n) => list.push({ s: w, near: i > 0 && n === 0 && !p.startsWith(' ') })); });
  let rows = null; for (let px = 23; !rows; px--) { c.font = `700 ${px}px sans-serif`; const space = c.measureText(' ').width, lines = [[]], size = (w) => c.measureText(w.gap ? o.fill || o.room || '?????' : w.s).width; let x = 0; for (const w of list) { const n = size(w); if (x && !w.near && x + n > wide) { lines.push([]); x = 0; } if (w.near) x -= space; lines[lines.length - 1].push({ ...w, w: n }); x += n + space; } if (px <= 15 || lines.length * px * 1.26 <= tall) rows = { px, lines, space }; }
  rows.lines.forEach((ws, i) => { const all = ws.reduce((p, w, n) => p + w.w + (n && !w.near ? rows.space : 0), 0), m = top + tall / 2 + (i - (rows.lines.length - 1) / 2) * rows.px * 1.26; let x = mid - all / 2; ws.forEach((w, n) => { if (n && !w.near) x += rows.space; if (w.gap && !o.fill) { K.box(c, x + 1, m - rows.px * 0.62, w.w - 2, rows.px * 1.2, 5, '#ffe08a', '#c98a2a', 2); K.label(c, '?', x + w.w / 2, m + 0.5, rows.px, '#a0601a'); } else { K.label(c, w.s, x, m, rows.px, w.gap ? '#1d7a34' : K.TEXT, { align: 'left', weight: w.gap ? 800 : 700 }); if (w.gap) K.line(c, [[x, m + rows.px * 0.62], [x + w.w, m + rows.px * 0.62]], '#2f9e48', 2.4); } x += w.w; }); });
  if (o.vi) { K.line(c, [[x0 + 10, y + h - 32], [500, y + h - 32]], '#e6c88c', 2); K.label(c, o.vi, mid, y + h - 17, 20, '#8a3410', { max: wide - 10 }); }
}

// ---------------------------------------------------------------- plates, keys, dials
const PLATES = {};
/** One letter cut into a golden plate. look: '' | 'hint' (it shines) | 'used' | 'off' (tried, wrong) | 'rust' | 'fine' | 'pick' | 'new' */
const PCOL = { '': ['#f3bf4c', '#fff1c4', '#c98a2a', '#8a5214'], hint: ['#ff9d2e', '#fff27a', '#ffffff', '#8a3a10'], rust: ['#c08a5a', '#ecd2ae', '#a06a3c', '#6e3e1c'], fine: ['#a8d088', '#eefbe0', '#5c9c44', '#3e6e2c'], pick: ['#ff9a4a', '#fff0dc', '#d8601c', '#8a3a10'], new: ['#f8cc50', '#fffbe0', '#e0a020', '#8a5214'] };
export function plate(c, ch, x, y, w, h, look = '', o = null) {
  const id = ch + w + 'x' + h + look; if (!PLATES[id]) PLATES[id] = K.layer(w + 12, h + 14, (d) => K.at(d, 6, 5, null, () => {
    const s = Math.min(w, h), fs = Math.min(s * 0.62, 38); if (look === 'used' || look === 'off') { K.box(d, 1, 2, w - 2, h - 2, 10, '#2c2236', '#1c1426', 2.4); K.box(d, 4, 6, w - 8, h - 9, 7, '#3c3048', null); K.label(d, ch, w / 2, h / 2 + 2, fs * 0.85, look === 'off' ? '#8a7a9c' : '#6e5f80'); if (look === 'off') K.line(d, [[w * 0.26, h * 0.76], [w * 0.74, h * 0.28]], '#d8604a', 3.4); return; }
    const [face, mid, edge, foot] = PCOL[look]; if (P.has('ct_plate')) K.at(d, w / 2, h / 2, { sx: w / 50, sy: h / 48 }, () => P.pic(d, 'ct_plate', 0, 0, 1, { col: face, low: foot, field: mid })); else { K.box(d, 1, 6, w - 2, h - 1, 11, foot, INK, 2.6); K.box(d, 1, 1, w - 2, h - 5, 11, face, INK, 2.6); K.box(d, 5, 5, w - 10, h - 13, 7, mid, edge, 2); }
    if (look === 'rust' || look === 'pick') for (let i = 0; i < 6; i++) { const q = K.chance(ch.charCodeAt(0) + i * 7), z = K.chance(ch.charCodeAt(0) * 3 + i); K.oval(d, 6 + q * (w - 12), i % 2 ? 6 + z * 5 : h - 12 - z * 5, 2 + z * 3, 1.6 + q * 2, 'rgba(150,76,30,.6)', null); }
    K.label(d, ch, w / 2, h / 2 - 1.8, fs, '#4a2410'); if (look === 'fine') K.tick(d, w - 8, 8, 7);
  })); K.at(c, x + w / 2, y + h / 2, o, () => PLATES[id].draw(c, -w / 2 - 6, -h / 2 - 5));
}
const TWIN = {};
/** A key with a piece of a word on its head. n: its number on the keyboard. */
export function twinKey(c, s, x, y, w, h, n, look, o = null) {
  const id = s + w + n + look; if (!TWIN[id]) TWIN[id] = K.layer(w + 12, h + 14, (d) => K.at(d, 6, 5, null, () => {
    const off = look === 'off', gold0 = off ? '#6a5c78' : look === 'sel' ? '#ffe27a' : '#f3bf4c', hi = off ? '#8a7a9c' : '#fff1c4', m = w / 2, top = h * 0.6; K.box(d, m - 9, top - 6, 18, h - top + 2, 5, gold0, INK, 2.6); K.line(d, [[m - 4, top], [m - 4, h - 8]], hi, 2.4); K.box(d, m + 7, h - 30, 18, 9, 2, gold0, INK, 2.4); K.box(d, m + 7, h - 15, 13, 9, 2, gold0, INK, 2.4);
    K.box(d, 2, 5, w - 4, top, 26, off ? '#443850' : '#8a5214', INK, 2.6); K.box(d, 2, 0, w - 4, top, 26, gold0, INK, 2.8); K.box(d, 11, 7, w - 22, top - 15, 18, off ? '#54476a' : '#fffbe6', off ? '#3a2e4e' : '#c98a2a', 2.2); K.label(d, s, m, top / 2 - 1, off ? 34 : 42, off ? '#b8acca' : '#4a2410', { max: w - 40 }); if (off) { K.line(d, [[m - 34, top / 2 + 12], [m + 34, top / 2 - 14]], '#d8604a', 3.6); } K.keycap(d, String(n), m - 30, h - 16, 11, off);
  })); K.at(c, x + w / 2, y + h / 2, o, () => TWIN[id].draw(c, -w / 2 - 6, -h / 2 - 5));
}
export const BOARD = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].flatMap((r, n) => [...r].map((ch, i) => ({ ch, x: 280 - r.length * 27 + i * 54 + 2, y: 392 + n * 54, w: 50, h: 48 })));
const KEYS = K.layer(560, 176, (d) => { for (const b of BOARD) plate(d, b.ch, b.x, b.y - 386, b.w, b.h); });
/** The letter board. tried: letters that are out; hint: the letter that shines; press: { ch, k } the key that was pressed just now. */
export function drawBoard(c, tried, hint, press, t) {
  KEYS.draw(c, 0, 386); for (const b of BOARD) { const off = tried.has(b.ch), hit = press && press.ch === b.ch && press.k < 1; if (off || b.ch === hint || hit) plate(c, b.ch, b.x, b.y, b.w, b.h, off ? 'off' : 'hint', hit ? { s: 1 - Math.sin(press.k * Math.PI) * 0.1 } : b.ch === hint ? { s: 1 + 0.04 * Math.sin(t * 6) } : null); }
}
/** Colours from the top to the foot of a thing. */
const down = (c, y, h, cols) => { const g = c.createLinearGradient(0, y, 0, y + h); cols.forEach((q, i) => g.addColorStop(i / (cols.length - 1), q)); return g; };
/** One dial: the piece in the middle counts. roll −1…1: how far it still has to turn. */
export function drawDial(c, b, d, on, roll, name) {
  const { x, y, w, h } = b, mid = y + h / 2, lock = d.locked || d.know, n = d.opts.length; K.box(c, x, y + 5, w, h, 14, 'rgba(30,14,30,.5)', null); K.box(c, x, y, w, h, 14, down(c, y, h, on ? ['#ffeb9c', '#ffcf4a', '#e29a22'] : ['#dcb072', '#b98444', '#8a5a2a']), INK, 2.6); K.box(c, x + 3.4, y + 3, w - 6.8, h - 7, 11, null, 'rgba(255,255,255,.4)', 1.6); K.box(c, x + 7, y + 22, w - 14, h - 44, 6, '#fff6dc', INK, 2);
  K.inside(c, () => c.rect(x + 8, y + 23, w - 16, h - 46), () => { for (const q of [-2, -1, 0, 1, 2]) { if ((d.locked && q) || (n < 3 && (d.i + q < 0 || d.i + q >= n))) continue; const piece = d.opts[((d.i + q) % n + n) % n], s = piece || 'nothing', yy = mid + (q + roll) * 34, a = Math.max(0, 1 - Math.abs(q + roll) * 0.62); if (a > 0.05) K.at(c, x + w / 2, yy, { a, sy: 1 - Math.abs(q + roll) * 0.18 }, () => K.label(c, s, 0, 0, piece ? 26 : 19, !piece ? '#a08a6a' : Math.abs(q + roll) < 0.5 ? '#4a2410' : '#7a6448', { max: w - 26 })); } });
  K.box(c, x + 8, y + 23, w - 16, h - 46, 5, down(c, y + 23, h - 46, ['rgba(96,52,20,.5)', 'rgba(120,70,30,0)', 'rgba(255,255,255,0)', 'rgba(120,70,30,0)', 'rgba(96,52,20,.5)']), null);
  K.box(c, x + 5, mid - 18, w - 10, 36, 6, null, lock ? '#2f9e48' : '#c0392b', 3); for (const q of [-1, 1]) K.arrow(c, x + w / 2, mid + q * (h / 2 - 11), 7, q < 0 ? 'up' : 'down', d.locked ? '#c8b088' : C.orange); if (lock) K.tick(c, x + w - 9, y + 9, 10); if (name) K.label(c, name, x + w / 2, y + h + 14, 15, '#fff3cf', { weight: 700 });
}
export function drawLever(c, b, k, ready) {
  K.box(c, b.x, b.y + 5, b.w, b.h, 14, 'rgba(30,14,30,.5)', null); K.box(c, b.x, b.y, b.w, b.h, 14, down(c, b.y, b.h, ['#b4a6c6', '#8a7a9e', '#66587c']), INK, 2.6); K.box(c, b.x + 3.4, b.y + 3, b.w - 6.8, b.h - 7, 11, null, 'rgba(255,255,255,.32)', 1.6); const x = b.x + b.w / 2, y = b.y + b.h - 48, a = -0.5 + Math.sin(k * Math.PI) * 1.1; K.box(c, x - 26, y - 8, 52, 16, 6, '#4a3c5c', INK, 2.2); if (P.has('ct_lever')) K.at(c, x, y, { r: a }, () => P.pic(c, 'ct_lever', 0, 0, 1, { col: ready ? '#f0402c' : '#b89a8a' })); else { K.limb(c, [[x, y], [x + Math.sin(a) * 52, y - Math.cos(a) * 52]], 9, '#d8c49a', INK, 2.4); K.oval(c, x + Math.sin(a) * 56, y - Math.cos(a) * 56, 13, 13, ready ? C.red : '#b89a8a', INK, 2.6); } K.label(c, 'Pull!', x, b.y + b.h - 28, 19, '#fff6dc'); K.label(c, 'Enter', x, b.y + b.h - 11, 13, '#efe4f4', { weight: 700 });
}
/** The keys of this rank: got of 8, the last one flies in with k. */
export function drawRank(c, x, y, rank, got, fresh, k) {
  K.box(c, x - 196, y - 21, 392, 42, 14, 'rgba(36,20,40,.72)', '#f0b83a', 2); K.label(c, `Bậc ${rank}`, x - 180, y, 18, '#ffe9b0', { align: 'left' }); for (let i = 0; i < 8; i++) { const on = i < got, q = x - 96 + i * 35; if (on && fresh && i === got - 1) K.at(c, q, y, { s: Math.max(0.01, K.pop(k)) }, () => { K.oval(c, 0, 0, 14, 14, '#fff27a', '#ffffff', 2.4); K.item(c, 'key', 0, 0, 24); }); else if (on) { K.oval(c, q, y, 14, 14, '#fff1c4', '#c98a2a', 1.8); K.stamp(c, 'key', q, y, 24); } else K.oval(c, q, y, 7, 7, 'rgba(255,240,210,.14)', '#a08a78', 1.8); }
}
/** A small wooden sign under the scroll: what to do now, in a few English words. */
export function drawSign(c, text) {
  for (const x of [186, 288]) { K.line(c, [[x, 116], [x, 134]], INK, 5); K.line(c, [[x, 116], [x, 134]], '#d8b06a', 2.4); } K.box(c, 164, 132, 146, 34, 5, '#6e4426', INK, 2.6); K.line(c, [[170, 137], [304, 137]], '#96643a', 2); K.line(c, [[172, 160], [240, 160]], '#573219', 1.8);
  for (const x of [171, 303]) K.oval(c, x, 149, 2.2, 2.2, '#d8b06a', null); K.label(c, text, 237, 149.5, 17, '#fff1cf', { max: 124 });
}
