// (22/12) The picture of Gem Mine (ui/landgames.js mineGame): a crystal cave with a rock face, a miner on a lift, a cart that fills with gems.
// The game keeps the rules; this file only looks at its state. mineArt(place) gives { update(g, dt), draw(c, g, t) }:
// update compares the state with the last frame, so a stroke, a gem or an answer starts its own small motion here.
// The robot workshop of Robot Builder is in works_robot.js.
import * as K from './kit.js';
import { MINE_SIDE, PRIZES, mineHint } from '../../core/landgames.js';
export { robotArt } from './works_robot.js';

const { TAU, chance } = K;
const JEWELS = ['#3fb6f2', '#ff6fa8', '#4fd08a', '#ffb53a', '#b98af8'];
const DEEP = '#1d1638', SPARK = '#ffe27a';

// ---------------------------------------------------------------- cut gems
const ring = (n, r, turn = 0, sy = 1) => Array.from({ length: n }, (_, i) => [Math.cos(turn + i / n * TAU) * r, Math.sin(turn + i / n * TAU) * r * sy]);
/** A stone with a flat top (inner) and facets around it (outer): the light comes from the upper left. */
function facets(c, outer, inner, col) {
  const n = outer.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, mx = (outer[i][0] + outer[j][0]) / 2, my = (outer[i][1] + outer[j][1]) / 2, light = -(mx * 0.6 + my * 0.8) / 44;
    K.poly(c, [outer[i], outer[j], inner[j], inner[i]], light > 0 ? K.lighter(col, light * 0.75) : K.darker(col, -light * 0.42), null);
  }
  K.poly(c, inner, K.lighter(col, 0.3), 'rgba(255,255,255,.55)', 1.4); K.inside(c, () => inner.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))), () => K.poly(c, [[-50, -14], [20, -50], [34, -50], [-50, 12]], 'rgba(255,255,255,.55)', null));
  K.poly(c, outer, null, K.INK, 2.6);
}
const CUTS = [
  (c, col) => K.item(c, 'gem', 0, 0, 100, { col }),
  (c, col) => facets(c, [[-22, -38], [22, -38], [38, -22], [38, 22], [22, 38], [-22, 38], [-38, 22], [-38, -22]], [[-13, -22], [13, -22], [22, -13], [22, 13], [13, 22], [-13, 22], [-22, 13], [-22, -13]], col),
  (c, col) => facets(c, ring(6, 42, -Math.PI / 2), ring(6, 23, -Math.PI / 2), col),
  (c, col) => { const o = [[0, -46], [17, -20], [31, 2], [30, 22], [15, 38], [-15, 38], [-30, 22], [-31, 2], [-17, -20]]; facets(c, o, o.map(([x, y]) => [x * 0.52, y * 0.52 + 5]), col); },
  (c, col) => facets(c, ring(10, 41, 0.31), ring(10, 23, 0.31), col),
];
const kept = new Map();
/** Gem number n (its colour and its cut), about size wide, from a kept picture. */
function jewel(c, n, x, y, size, o) {
  const id = n + '|' + size, half = size * 0.6; let l = kept.get(id);
  if (!l) kept.set(id, l = K.layer(half * 2, half * 2, (d) => K.at(d, half, half, { s: size / 90 }, () => CUTS[n](d, JEWELS[n])), 1.4));
  K.at(c, x, y, o, () => l.draw(c, -half, -half));
}

// ---------------------------------------------------------------- the rock face
/** The outline of block i, about 78 × 78 around (0, 0): each one a little different. The look depends on the place only, never on what is inside. */
const outlineOf = (i) => { const j = (k, d) => (chance(i * 11 + k) - 0.5) * d; return [[-30 + j(1, 8), -38], [0 + j(2, 14), -39], [29 + j(3, 8), -37], [38, -28 + j(4, 9)], [39, 3 + j(5, 14)], [37, 28 + j(6, 8)], [28 + j(7, 8), 38], [-4 + j(8, 14), 39], [-29 + j(9, 8), 37], [-38, 28 + j(10, 9)], [-39, -3 + j(11, 14)], [-37, -29 + j(12, 8)]]; };
const STONES = ['#9d8fc4', '#8c8cc0', '#a893b8', '#8595c4', '#9488b4'];
/** The rocks near the two lanterns (over the third column and beside the upper right corner) are warmer and lighter. */
const stoneOf = (i) => { const x = i % MINE_SIDE, y = Math.floor(i / MINE_SIDE), near = (a, b, r) => K.clamp(1 - Math.hypot(x - a, y - b) / r); return K.mix(STONES[Math.floor(chance(i * 7 + 3) * 5) % 5], '#f2c08e', Math.max(near(4.9, 0, 3.4) * 0.62, near(2, -0.7, 2.4) * 0.6)); };
function block(c, i) {
  const col = stoneOf(i), pts = outlineOf(i), path = () => pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))), q = (k, d) => (chance(i * 13 + k) - 0.5) * d;
  const a = [-10 + q(1, 16), -10 + q(2, 12)], b = [13 + q(3, 14), 7 + q(4, 14)];
  K.poly(c, pts, col, null);
  K.inside(c, path, () => {
    K.poly(c, [[-44, -44], [44, -44], [22, -23 + q(5, 8)], a, [-24, 0]], K.lighter(col, 0.3), null);
    K.poly(c, [[-44, -44], [-24, 0], [-22 + q(6, 8), 24], [-44, 44]], K.lighter(col, 0.14), null);
    K.poly(c, [[44, -44], [22, -23 + q(5, 8)], b, [26, 25], [44, 44]], K.darker(col, 0.13), null);
    K.poly(c, [[-44, 44], [-22 + q(6, 8), 24], [2, 21], b, [26, 25], [44, 44]], K.darker(col, 0.25), null);
    K.poly(c, [a, [22, -23 + q(5, 8)], b, [2, 21]], K.lighter(col, 0.06), null);
    K.line(c, [[a[0] + 5, a[1] + 11], [a[0] + 11, a[1] + 17], [a[0] + 9, a[1] + 25]], K.darker(col, 0.3), 1.8);
    for (let k = 0; k < 4; k++) K.oval(c, q(20 + k, 62), q(30 + k, 62), 1.7, 1.4, k % 2 ? K.lighter(col, 0.4) : K.darker(col, 0.3), null);
    K.line(c, pts.slice(-2).concat(pts.slice(0, 3)).map(([x, y]) => [x * 0.93, y * 0.93]), 'rgba(255,255,255,.42)', 2.4);
  });
  K.poly(c, pts, null, '#2a1c3e', 2.8);
}
/** The hole that a broken rock leaves: dark, with a lit lower edge. */
function hole(c, i) {
  const pts = outlineOf(i), path = () => pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
  K.poly(c, pts, '#5b4a86', null);
  K.inside(c, path, () => { K.poly(c, pts.map(([x, y]) => [x * 0.95 + 1, y * 0.93 + 3]), '#332659', null); K.poly(c, pts.map(([x, y]) => [x * 0.84, y * 0.8 + 3]), '#291e4a', null); for (let k = 0; k < 4; k++) K.oval(c, (chance(i * 5 + k) - 0.5) * 58, 31 + chance(i * 3 + k) * 4, 3 + chance(i + k) * 3.4, 2.6, '#5a4c84', null); });
  K.poly(c, pts, null, DEEP, 2.6);
}
/** The sparkles read on the wall: how many gems sit around this place. */
function clue(c, n, small) {
  if (small) { K.box(c, 5, -37, 33, 21, 9, DEEP, null); K.star(c, 14, -26.5, 6.4, SPARK, null, 1, 4, 0.3); K.label(c, String(n), 28, -26, 17, SPARK); return; }
  const col = n ? SPARK : '#a79bd4'; K.star(c, -15, 0, 14, col, null, 1, 4, 0.28); K.star(c, -25, -13, 5, col, null, 1, 4, 0.28); K.star(c, -5, 13, 4, col, null, 1, 4, 0.28); K.label(c, String(n), 14, 1, 32, col);
}

// ---------------------------------------------------------------- the cave
function beam(c, x, y, w, h) { K.box(c, x, y, w, h, 5, '#8f5a34', K.INK, 2.6); const up = h > w; for (let k = 0; k < 3; k++) { const a = (k + 1) / 4; if (up) K.line(c, [[x + w * a, y + 12 + k * 17], [x + w * a, y + h * (0.5 + k * 0.14)]], '#6e4224', 1.8); else K.line(c, [[x + 14 + k * 40, y + h * a], [x + w * (0.5 + k * 0.16), y + h * a]], '#6e4224', 1.8); } K.line(c, up ? [[x + 3.6, y + 6], [x + 3.6, y + h - 6]] : [[x + 6, y + 3.6], [x + w - 6, y + 3.6]], '#b87a4a', 2); }
const glow = (c, x, y, r, a) => { const q = c.createRadialGradient(x, y, 4, x, y, r); q.addColorStop(0, `rgba(255,206,110,${a})`); q.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); };
function cave(c, place) {
  const { X0, Y0, S } = place, side = S * MINE_SIDE, g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#3a2c66'); g.addColorStop(0.6, '#4b3a80'); g.addColorStop(1, '#33265a'); c.fillStyle = g; c.fillRect(0, 0, 560, 560);
  for (let i = 0; i < 34; i++) { const x = chance(i * 3) * 560, y = chance(i * 3 + 1) * 560, r = 22 + chance(i * 3 + 2) * 34; K.poly(c, ring(6, r, chance(i) * 3, 0.7).map(([a, b]) => [x + a, y + b]), i % 2 ? 'rgba(130,108,196,.2)' : 'rgba(26,16,60,.22)', null); }
  // stone teeth on the ceiling, crystals that grow out of the walls
  for (let i = 0; i < 15; i++) { const x = i * 40 + chance(i + 40) * 16, h = 16 + chance(i + 60) * 26; K.poly(c, [[x - 15, 10], [x + 15, 10], [x + 2, 14 + h]], '#5c4a94', DEEP, 2); K.line(c, [[x - 7, 12], [x - 1, h + 4]], '#8470c0', 2.2); }
  glow(c, 527, 116, 130, 0.5); glow(c, 280, 24, 120, 0.42); glow(c, 28, 520, 100, 0.22);
  // the floor with the rails
  K.shape(c, () => { c.moveTo(-6, 512); c.quadraticCurveTo(140, 500, 280, 508); c.quadraticCurveTo(430, 514, 566, 502); c.lineTo(566, 566); c.lineTo(-6, 566); }, '#6b4d5e', DEEP, 2.4);
  for (let i = 0; i < 26; i++) K.oval(c, chance(i + 90) * 560, 518 + chance(i + 120) * 38, 3 + chance(i) * 4, 2, i % 2 ? '#84647a' : '#563c4e', null);
  for (let x = 74; x < 566; x += 25) K.box(c, x, 543, 14, 12, 2, '#8f5a34', K.INK, 1.8);
  K.line(c, [[66, 545], [566, 545]], K.INK, 6); K.line(c, [[66, 545], [566, 545]], '#b9c2d4', 2.8);
  // the lift of the miner: two posts, a wheel at the top
  K.box(c, 3, 60, 58, 494, 6, 'rgba(24,16,48,.55)', null); beam(c, 0, 52, 8, 506); beam(c, 55, 52, 8, 506);
  for (let y = 92; y < 540; y += 46) K.line(c, [[9, y], [54, y]], 'rgba(143,90,52,.4)', 3);
  // the rock face in its frame
  K.box(c, X0 - 7, Y0 - 7, side + 14, side + 14, 16, '#2d2150', DEEP, 3);
  for (const [x, y, z, col, r] of [[525, 474, 64, '#6fd0ee', 0.06], [546, 498, 46, '#ff8fc0', 0.22], [513, 507, 40, '#b98af8', -0.16]]) K.item(c, 'crystals', x, y, z, { col, r });
  K.item(c, 'crystals', 541, 236, 40, { col: '#5fd79a', r: -1.35 }); K.item(c, 'crystals', 543, 356, 46, { col: '#ffb04e', r: -1.6 });
  for (const [x, y, z, col, r] of [[112, 526, 30, '#ff8fc0', -0.1], [138, 531, 22, '#6fd0ee', 0.12], [432, 528, 26, '#ffb04e', 0.08]]) K.item(c, 'crystals', x, y, z, { col, r });
  // beams over the entrance, a lantern on the right
  beam(c, -8, 1, 576, 17); K.line(c, [[527, 18], [527, 80]], K.INK, 4); K.line(c, [[527, 18], [527, 80]], '#b98a4a', 1.6); K.item(c, 'lantern', 527, 108, 56, { lit: true }); K.line(c, [[280, 16], [280, 24]], K.INK, 3); K.item(c, 'lantern', 280, 41, 40, { lit: true });
  for (const x of [48, 172, 388, 512]) { if (x === 512) continue; K.line(c, [[x, 18], [x, 26]], K.INK, 3.4); } K.line(c, [[498, 18], [498, 26]], K.INK, 3.4);
  board(c, 34, 22, 152); board(c, 374, 22, 138);
}
const board = (c, x, y, w) => { K.box(c, x, y + 3, w, 34, 8, DEEP, null); K.plank(c, x, y, w, 34, { col: '#e2b878', r: 8 }); };
/** A small bat that sleeps upside down and wakes up when a gem is found. */
function bat(c, x, y, t, awake) {
  const f = Math.sin(t * (awake ? 14 : 1.6)); K.at(c, x, y, { r: f * 0.03, s: 0.92 }, () => {
    K.line(c, [[-4, -2], [-4, -9]], K.INK, 2.4); K.line(c, [[4, -2], [4, -9]], K.INK, 2.4);
    for (const k of [-1, 1]) K.at(c, k * 5, 8, { flip: k < 0, r: awake ? -k * (0.5 + f * 0.3) : 0 }, () => K.shape(c, () => { c.moveTo(0, -9); c.quadraticCurveTo(awake ? 24 : 13, -8, awake ? 25 : 10, 17); c.quadraticCurveTo(awake ? 14 : 6, 8, 0, 14); }, '#8a5cae', K.INK, 2));
    K.oval(c, 0, 8, 9, 11.5, '#a878c8', K.INK, 2.2); for (const k of [-1, 1]) K.poly(c, [[k * 3, 30], [k * 10, 37], [k * 11, 26]], '#a878c8', K.INK, 2); K.oval(c, 0, 23, 11, 9.6, '#b98ad8', K.INK, 2.2);
    for (const k of [-1, 1]) if (awake) { K.oval(c, k * 4.4, 22, 3, 3.4, '#ffffff', null); K.oval(c, k * 4.4, 22, 1.8, 2.2, K.INK, null); } else K.bend(c, [k * 4.4 - 2.6, 22], [k * 4.4, 19.4], [k * 4.4 + 2.6, 22], K.INK, 1.7);
    K.bend(c, [-3, 17], [0, awake ? 12 : 15], [3, 17], K.INK, 1.7); });
}
const HEAP = [[0, 0], [-17, 1], [17, 1], [-8, -9], [9, -9], [-26, 3], [26, 3], [0, -16], [-16, -11], [17, -11], [-9, -20], [9, -19], [0, -25], [-22, -8], [22, -8]];
/** The cart on the rails; its heap is the number of gems so far. */
function cart(c, x, gems, bump, turn) {
  K.at(c, x, 545, { sy: 1 - bump * 0.12, sx: 1 + bump * 0.05 }, () => {
    for (let k = Math.min(gems, HEAP.length) - 1; k >= 0; k--) jewel(c, (k * 2) % 5, HEAP[k][0], -44 + HEAP[k][1] * 0.58, 23, { r: (chance(k) - 0.5) * 1.1 });
    K.shape(c, () => { c.moveTo(-41, -35); c.lineTo(41, -35); c.lineTo(31, -8); c.lineTo(-31, -8); }, '#c8743c'); K.poly(c, [[-37, -20], [-33, -10], [33, -10], [37, -20]], '#a4562a', null); K.box(c, -45, -39, 90, 8, 4, '#aab4c8'); for (const k of [-22, 0, 22]) K.line(c, [[k * 1.1, -30], [k * 0.9, -10]], '#8a4420', 2);
    for (const k of [-19, 19]) K.at(c, k, -5, { r: turn }, () => { K.oval(c, 0, 0, 8, 8, '#6e788e'); K.line(c, [[-5, 0], [5, 0]], '#c4ccda', 1.8); K.line(c, [[0, -5], [0, 5]], '#c4ccda', 1.8); }); });
}
/** Lines that open over the rock while the pickaxe hits it. */
function cracks(c, k) { const m = K.clamp(k) * 37; for (let a = 0; a < 5; a++) { const r = a * 1.26 + 0.5 + chance(a) * 0.4, x = Math.cos(r), y = Math.sin(r), f = (d, side) => [x * m * d - y * side, y * m * d + x * side], e = [f(0, 0), f(0.3, 4), f(0.55, -3), f(0.8, 3), f(1, 0)]; K.line(c, e.slice(0, 3), '#2a1c3e', 4); K.line(c, e.slice(2), '#2a1c3e', 2.4); K.line(c, [f(0.55, -3), f(0.8, -11)], '#2a1c3e', 1.8); } }

/** place: { X0, Y0, S, btn(i) } — where the game keeps its rocks and its three answers. */
export function mineArt(place) {
  const { X0, Y0, S, btn } = place, N = MINE_SIDE, HIT = 0.17, mid = (i) => [X0 + (i % N + 0.5) * S, Y0 + (Math.floor(i / N) + 0.5) * S];
  const fx = new K.Fx(), seen = [], seat = { y: 0, row: -1, v: 0 }, fly = []; let first = true, digs = [], gems = 0, joy = 0, sad = 0, bump = 0, asked = 0, answered = null, wake = 0, now = null;
  const back = K.layer(560, 560, (c) => cave(c, place));
  const wall = K.layer(560, 560, (c) => { for (let i = 0; i < N * N; i++) { const [x, y] = mid(i), o = now && now.open[i]; K.at(c, x, y, {}, () => { if (!o) return block(c, i); hole(c, i); if (o !== 'lock') clue(c, mineHint(now.wall, i), o !== 'none'); }); } });
  const send = (i, n) => { const [x, y] = mid(i); for (let k = 0; k < n; k++) fly.push({ x: x + k * 14 - 6, y, t: -k * 0.14, n: (i + k) % 5 }); };
  const art = { fx };
  art.update = (g, dt) => {
    now = g; let changed = false;
    for (let i = 0; i < N * N; i++) if (g.open[i] !== seen[i]) {
      changed = true; if (!first && !seen[i]) { digs.push({ i, t: 0, kind: g.open[i] }); seat.row = Math.floor(i / N); }
      seen[i] = g.open[i];
    }
    if (changed) wall.redraw(); first = false;
    for (const d of digs) { const was = d.t; d.t += dt; if (was < HIT && d.t >= HIT) { const [x, y] = mid(d.i); fx.puff(x, y, 7, '#c9bce6', 40); if (d.kind === 'gem') { fx.sparkle(x, y, 9, 46, '#fff2a8'); fx.word('+1', x - 8, y - 26, '#d9540e', 27); send(d.i, 1); joy = 1.3; } else if (d.kind === 'none') sad = 0.9; } }
    digs = digs.filter((d) => d.t < 0.75);
    if (g.shown && !answered) { answered = g.shown; if (g.shown.ok) { for (const x of [82, 478]) { fx.sparkle(x, 238, 9, 60, '#ffc93a'); fx.confetti(x, 226, 14, 0.75); } joy = 1.8; } else sad = 2; }
    if (!g.shown && answered) { if (answered.ok) { send(g.qi, 2); const [x, y] = mid(g.qi); fx.word('+2', x - 8, y - 26, '#d9540e', 27); fx.sparkle(x, y, 9, 46); } answered = null; }
    asked = g.q ? asked + dt : 0; for (const f of fly) { const was = f.t; f.t += dt / 0.75; if (was < 1 && f.t >= 1) { gems += 1; bump = 1; fx.sparkle(280, 512, 5, 26); } } while (fly.length && fly[0].t >= 1) fly.shift();
    if (g.picks <= 0 && g.endT > 0.9) gems = g.gems;
    joy = Math.max(0, joy - dt); sad = Math.max(0, sad - dt); bump = Math.max(0, bump - dt * 3.4); wake = joy > 0 ? 2.6 : Math.max(0, wake - dt);
    if (seat.row < 0) seat.row = 2; const to = Y0 + (seat.row + 0.5) * S + 36; if (!seat.y) seat.y = to; const old = seat.y; seat.y += (to - seat.y) * Math.min(1, dt * 7); seat.v = Math.abs(seat.y - old); fx.update(dt);
  };
  art.draw = (c, g, t) => {
    now = g; back.draw(c); wall.draw(c);
    // the counters
    K.stamp(c, 'pickaxe', 60, 38, 38, { r: g.picks > 0 && g.picks <= 3 ? Math.sin(t * 5) * 0.12 : 0 }); K.label(c, `× ${g.picks}`, 122, 40, 27, g.picks <= 3 ? '#a82410' : K.TEXT); jewel(c, 0, 402, 38, 32, { s: 1 + bump * 0.16 }); K.label(c, `× ${g.gems}`, 456, 40, 27, K.TEXT);
    // the miner on the lift
    K.line(c, [[31, 62], [31, seat.y - 84]], K.INK, 4.4); K.line(c, [[31, 62], [31, seat.y - 84]], '#c9a060', 2); K.at(c, 31, 60, { r: seat.y * 0.06 }, () => { K.oval(c, 0, 0, 11, 11, '#aab4c8'); K.line(c, [[-7, 0], [7, 0]], '#66708a', 2.4); K.line(c, [[0, -7], [0, 7]], '#66708a', 2.4); });
    K.line(c, [[9, seat.y], [31, seat.y - 84], [53, seat.y]], K.INK, 2.2);
    const swing = digs.length && digs[digs.length - 1].t < 0.32, ask = !!g.q && !g.shown; K.person(c, 'miner', 31, seat.y, 66, { mood: joy > 0 ? 'glad' : sad > 0 ? 'sorry' : ask ? 'think' : 'happy', t, arm: joy > 0 ? 'up' : ask ? 'think' : swing ? 'point' : 'down', lean: swing ? 0.13 : 0, hop: joy > 0 ? Math.abs(Math.sin(t * 8)) * 0.3 : 0, shade: false });
    K.box(c, 6, seat.y, 50, 8, 3, '#c98a4c', K.INK, 2.4);
    bat(c, 527, 156, t, wake > 0); for (const [x, y, n] of [[518, 444, 0], [545, 470, 2], [536, 232, 4], [540, 350, 1]]) { const q = Math.sin(t * 1.3 + n * 1.7); if (q > 0.4) K.star(c, x, y, (q - 0.4) * 13, '#ffffff', null, 1, 4, 0.24); }
    // gems in the holes, the rock that is broken now
    for (let i = 0; i < N * N; i++) { const o = g.open[i]; if (!o || o === 'none') continue; const d = digs.find((q) => q.i === i), k = d ? K.pop(K.clamp((d.t - HIT) / 0.3)) : 1, [x, y] = mid(i), up = Math.sin(t * 2.6 + i) * 1.6; if (k <= 0) continue;
      if (o === 'gem') jewel(c, i % 5, x - 4, y + 8 + up, 46, { s: k }); else if (o === 'gem2') { jewel(c, (i + 1) % 5, x + 10, y + 13 - up * 0.6, 36); jewel(c, i % 5, x - 13, y + 5 + up, 40); } else K.stamp(c, 'lock', x, y, 50, { s: k, r: Math.sin(t * 6) * 0.06 });
      if (o !== 'lock') { const q = Math.sin(t * 1.7 + i * 2.1); if (q > 0.55) K.star(c, x - 17, y - 8 + up, (q - 0.55) * 20, '#ffffff', null, 1, 4, 0.26); } }
    const h = g.picks > 0 && !g.q && g.mx !== undefined ? Math.floor((g.mx - X0) / S) + Math.floor((g.my - Y0) / S) * N : -1; if (h >= 0 && g.mx >= X0 && g.mx < X0 + N * S && h < N * N && !g.open[h]) { const [x, y] = mid(h); K.at(c, x, y, {}, () => K.poly(c, outlineOf(h), 'rgba(255,240,190,.2)', '#ffe27a', 3.4)); }
    for (const d of digs) { const [x, y] = mid(d.i);
      if (d.t < HIT) K.at(c, x + Math.sin(d.t * 90) * 1.5, y, {}, () => { block(c, d.i); cracks(c, d.t / HIT * 1.2); });
      else { const q = (d.t - HIT) / 0.58, o = outlineOf(d.i), col = stoneOf(d.i); for (let k = 0; k < 6; k++) { const a = o[k * 2], b = o[(k * 2 + 1) % 12], e = o[(k * 2 + 2) % 12], mx = (a[0] + b[0] + e[0]) / 4, my = (a[1] + b[1] + e[1]) / 4; K.at(c, x + mx * (1 + q * 1.5), y + my * (1 + q * 0.9) + q * q * 74, { r: (k % 2 ? 1 : -1) * q * 2.4, s: 0.66 * (1 - q * 0.45), a: K.clamp((1 - q) * 2) }, () => K.poly(c, [[a[0] - mx, a[1] - my], [b[0] - mx, b[1] - my], [e[0] - mx, e[1] - my], [-mx * 0.6, -my * 0.6]], k % 2 ? col : K.lighter(col, 0.22), '#2a1c3e', 2.8)); } }
      if (d.t < 0.36) { const s = d.t < HIT ? -1.15 + K.ease(d.t / HIT) * 1.35 : 0.2 - (d.t - HIT) * 1.4; K.at(c, x - 40, y + 26, { r: s, a: d.t > 0.28 ? (0.36 - d.t) / 0.08 : 1 }, () => K.stamp(c, 'pickaxe', 22, -26, 66)); } }
    // the cart and the gems on their way to it
    cart(c, 280, gems, bump * Math.abs(Math.sin(bump * 6)), Math.sin(t * 0.8) * 0.2);
    for (const f of fly) if (f.t > 0) { const k = K.ease(K.clamp(f.t)); jewel(c, f.n, f.x + (280 - f.x) * k, f.y + (508 - f.y) * k - Math.sin(k * Math.PI) * 46, 28, { r: k * 5, s: 1 - k * 0.2 }); }
    if (g.q) question(c, g, t); fx.draw(c);
    if (g.picks <= 0 && !g.q && g.endT > 0.3) { const k = K.clamp((g.endT - 0.3) / 0.35), won = g.gems >= PRIZES.mine.score; K.veil(c, 560, 560, 0.4 * k); K.endCard(c, `× ${g.gems}`, won ? 'A rich day in the mine!' : 'Dig again!', { x: 90, y: 172, w: 380, h: 200, got: won ? 3 : g.gems >= 6 ? 2 : g.gems >= 3 ? 1 : 0, k, t }); if (k >= 0.6) jewel(c, 0, 241 - String(g.gems).length * 8, 277, 42, { s: K.pop((k - 0.6) / 0.4) }); }
  };
  function question(c, g, t) {
    const sh = g.shown, k = K.clamp(asked / 0.22), age = sh ? (sh.ok ? 0.8 : 2) - sh.t : 0; K.veil(c, 560, 560, 0.4 * k);
    K.at(c, 280, 345, { s: 0.75 + 0.25 * K.pop(k) }, () => K.at(c, -280, -345, {}, () => {
      K.card(c, 30, 186, 500, 316, { tone: 'lilac', r: 20, lw: 4 }); jewel(c, g.qi % 5, 82, 238, 50, { s: sh && sh.ok ? 1 + Math.sin(K.clamp(age / 0.4) * Math.PI) * 0.25 : 1 }); jewel(c, (g.qi + 1) % 5, 478, 238, 50, { s: sh && sh.ok ? 1 + Math.sin(K.clamp(age / 0.4) * Math.PI) * 0.25 : 1 });
      if (!(sh && sh.ok)) for (const x of [82, 478]) K.stamp(c, 'lock', x + 14, 254, 32, { r: sh ? Math.sin(age * 40) * 0.2 * K.clamp(1 - age * 2) : Math.sin(t * 2) * 0.05 }); else for (const x of [82, 478]) K.stamp(c, 'lock', x + 14, 254 + age * 60, 32, { look: { open: true }, a: K.clamp(1 - age * 1.6) });
      K.label(c, 'What does it mean?', 280, 214, 18, '#5a3a8a'); K.label(c, g.q.card.word, 280, 258, 38, K.TEXT, { max: 320 });
      for (let i = 0; i < 3; i++) { const right = sh && i === g.q.a, bad = sh && sh.i === i && !sh.ok, b = btn(i); K.button(c, b, g.q.options[i], { key: String(i + 1), state: right ? 'right' : bad ? 'wrong' : sh ? 'off' : g.mx >= b.x && g.mx <= b.x + b.w && g.my >= b.y && g.my <= b.y + b.h ? 'hover' : 'normal', k: right ? K.clamp(age / 0.35) : bad ? K.clamp(age / 0.45) : 1, px: 20 }); }
    }));
  }
  return art;
}
