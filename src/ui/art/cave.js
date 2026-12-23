// (22/12) The picture of the Word Chest (the game is spellGame in ui/arcade.js): a treasure cave, a chest that lets more light out with every
// letter and opens at the end, the sentence on a scroll, letters cut into golden plates.
import * as K from './kit.js';
import * as P from './pics.js';
import { artOf, passed, calm } from './classic.js';
import { halo, flame } from './ruin_light.js';

const { C, INK } = K, HERO = { ...K.LOOKS.explorer };
const CX = 280, FLOOR = 306;

function gold(c, x, y, w, h, seed = 0) {      // a heap of coins with a few jewels in it
  K.shadow(c, x, y + 1, w * 0.56, 6, 0.3); K.shape(c, () => { c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * 0.24, y - h * 1.12, x, y - h); c.quadraticCurveTo(x + w * 0.26, y - h * 1.06, x + w / 2, y); }, '#e8a92c', INK, 2.4);
  const n = Math.round(w / 5); for (let i = 0; i < n; i++) { const q = K.chance(i + seed) * 1.72 - 0.86, top = h * (1 - q * q), a = x + q * w / 2, b = y - 4 - K.chance(i + seed + 31) * Math.max(0, top - 7), z = 5.4 + K.chance(i + seed + 5) * 2; K.oval(c, a, b, z, z * 0.62, i % 3 ? '#ffd65a' : '#ffe48e', '#a86a14', 1.4, K.chance(i + 77) - 0.5); }
}
function jewel(c, x, y, r, col, rot = 0) { K.at(c, x, y, { r: rot, s: r / 10 }, () => { K.poly(c, [[-10, -3], [-5, -9], [5, -9], [10, -3], [0, 10]], col, INK, 2); K.poly(c, [[-5, -9], [5, -9], [3.6, -3], [-3.6, -3]], K.lighter(col, 0.55), null); K.poly(c, [[-3.6, -3], [3.6, -3], [0, 10]], K.lighter(col, 0.22), null); K.line(c, [[-10, -3], [10, -3]], INK, 1.2); }); }
function crystals(c, x, y, s, col) { K.at(c, x, y, { s }, () => { for (const [a, h, w, r] of [[-15, 34, 11, -0.42], [15, 30, 10, 0.44], [0, 50, 14, 0]]) K.at(c, a * 0.6, 0, { r }, () => { K.poly(c, [[-w / 2, 0], [-w / 2, -h + 9], [0, -h], [w / 2, -h + 9], [w / 2, 0]], col, INK, 2.2); K.poly(c, [[-w / 2 + 1, -1], [-w / 2 + 1, -h + 10], [-0.5, -h + 2], [-0.5, -1]], K.lighter(col, 0.45), null); }); }); }
/** The cave: rock in three depths, crystals, two torches, the heaps of gold. */
function cave(c) {
  P.want('b_cave'); if (P.scene(c, 'chest_cave', 0, 0, 560, 560)) return;
  const g = c.createRadialGradient(CX, 230, 40, CX, 250, 400); g.addColorStop(0, '#7a5a86'); g.addColorStop(0.5, '#4a3a66'); g.addColorStop(1, '#241c3c'); c.fillStyle = g; c.fillRect(0, 0, 560, 560);
  const rock = (pts, col, edge = null) => { K.shape(c, () => { c.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); c.lineTo(...pts[pts.length - 1]); }, col, edge, 2.6); };
  // the far wall has tunnels in it, the near walls frame the place
  for (const [x, w, h] of [[176, 66, 92], [396, 58, 78]]) K.shape(c, () => { c.moveTo(x - w / 2, FLOOR); c.lineTo(x - w / 2, FLOOR - h * 0.5); c.bezierCurveTo(x - w / 2, FLOOR - h, x + w / 2, FLOOR - h, x + w / 2, FLOOR - h * 0.5); c.lineTo(x + w / 2, FLOOR); }, '#2e2448', null);
  rock([[0, 0], [70, 60], [40, 130], [74, 190], [50, 250], [78, 330], [0, 330]], '#3a2f52'); rock([[560, 0], [498, 70], [520, 140], [488, 200], [512, 260], [486, 330], [560, 330]], '#3a2f52');
  rock([[0, 90], [44, 150], [18, 210], [46, 270], [30, 340], [0, 340]], '#54456e', '#241a38'); rock([[560, 90], [516, 150], [544, 220], [514, 270], [532, 340], [560, 340]], '#54456e', '#241a38');
  for (const [x, w, h] of [[112, 20, 34], [150, 14, 22], [206, 16, 26], [352, 16, 24], [418, 22, 36], [456, 14, 20]]) { K.poly(c, [[x - w / 2, 104], [x + w / 2, 104], [x + w * 0.1, 120 + h]], '#5e4e7a', '#2a2040', 2); K.line(c, [[x - w * 0.16, 108], [x, 112 + h * 0.6]], '#84729e', 2); }
  // the floor: flat stones
  const f = c.createLinearGradient(0, FLOOR - 20, 0, 560); f.addColorStop(0, '#8a6a5e'); f.addColorStop(0.25, '#6e5450'); f.addColorStop(1, '#3c2e3a'); K.shape(c, () => { c.moveTo(0, FLOOR - 14); c.quadraticCurveTo(140, FLOOR - 24, 280, FLOOR - 18); c.quadraticCurveTo(430, FLOOR - 26, 560, FLOOR - 14); c.lineTo(560, 562); c.lineTo(0, 562); }, null, '#241a38', 2.6); c.fillStyle = f; c.fill();
  for (let i = 0; i < 26; i++) { const x = K.chance(i) * 560, y = FLOOR + 6 + K.chance(i + 60) * 240, w = 22 + K.chance(i + 9) * 34; K.oval(c, x, y, w, w * 0.2, 'rgba(255,220,190,.07)', null); K.arc(c, x, y - 4, w * 0.6, 0.4, 1.7, 'rgba(30,18,34,.35)', 2); }
  crystals(c, 28, 304, 1.1, '#5ec8e8'); crystals(c, 530, 300, 1.2, '#b884ee'); crystals(c, 66, 296, 0.6, '#b884ee'); crystals(c, 494, 292, 0.6, '#5ec8e8');
  // the stone the chest stands on
  K.shadow(c, CX, FLOOR + 14, 128, 12, 0.35); K.box(c, CX - 112, FLOOR - 4, 224, 18, 6, '#8d7f9c', '#241a38', 2.6); K.box(c, CX - 98, FLOOR - 16, 196, 14, 5, '#a99ab6', '#241a38', 2.6); K.line(c, [[CX - 90, FLOOR - 12], [CX + 90, FLOOR - 12]], '#cabfd4', 2);
  gold(c, 178, FLOOR + 6, 74, 30, 3); gold(c, 384, FLOOR + 6, 84, 36, 40); jewel(c, 166, FLOOR - 16, 9, '#e8485a', -0.3); jewel(c, 396, FLOOR - 24, 10, '#3fb8e0', 0.3); K.item(c, 'crown', 372, FLOOR - 36, 30); K.item(c, 'cup', 204, FLOOR - 6, 26, { col: '#f0b83a' });
  // the ends of the floor, under the letters
  gold(c, 24, 572, 120, 44, 12); gold(c, 540, 574, 130, 50, 63); jewel(c, 40, 532, 10, '#4fc878', 0.4); jewel(c, 520, 528, 11, '#e8485a', -0.4); jewel(c, 74, 548, 8, '#b884ee', 0.2);
}
/** The chest: 180 wide, its foot at (0, 0). open 0–1 lifts the lid. */
function chestBody(c) {
  if (P.pic(c, 'ch_body')) return;
  K.box(c, -88, -66, 176, 66, 8, '#a9632e', INK, 3); for (const y of [-46, -24]) K.line(c, [[-84, y], [84, y]], '#7e4620', 2.4); K.line(c, [[-82, -61], [82, -61]], '#c98548', 2.4); for (let i = 0; i < 9; i++) K.line(c, [[-70 + i * 17, -38 + (i % 3) * 13], [-58 + i * 17, -38 + (i % 3) * 13]], '#8e5226', 1.6);
  for (const x of [-60, 60]) { K.box(c, x - 9, -67, 18, 68, 3, '#f0b83a', INK, 2.4); K.line(c, [[x - 5, -62], [x - 5, -5]], '#ffe08a', 2.2); for (const y of [-54, -33, -12]) K.oval(c, x, y, 2.6, 2.6, '#a87414', null); }
  for (const q of [-1, 1]) { K.box(c, q * 88 - 6, -16, 12, 18, 4, '#f0b83a', INK, 2.2); K.arc(c, q * 92, -38, 8, q > 0 ? -1.4 : 1.7, q > 0 ? 1.4 : 4.6, INK, 6); K.arc(c, q * 92, -38, 8, q > 0 ? -1.4 : 1.7, q > 0 ? 1.4 : 4.6, '#d8c49a', 2.8); }
}
function chestLid(c) {
  if (P.pic(c, 'ch_lid')) return;
  const dome = () => { c.moveTo(-90, 0); c.lineTo(-90, -12); c.bezierCurveTo(-88, -62, 88, -62, 90, -12); c.lineTo(90, 0); }; K.shape(c, dome, '#b86e36', INK, 3); K.bend(c, [-72, -24], [0, -52], [72, -24], '#d8945a', 4); K.bend(c, [-84, -10], [0, -36], [84, -10], '#8e5226', 2);
  for (const x of [-60, 60]) { K.shape(c, () => { c.moveTo(x - 9, 0); c.lineTo(x - 9, x < 0 ? -38 : -43); c.lineTo(x + 9, x < 0 ? -43 : -38); c.lineTo(x + 9, 0); }, '#f0b83a', INK, 2.4); K.line(c, [[x - 5, -4], [x - 5, -35]], '#ffe08a', 2.2); K.oval(c, x, -24, 2.6, 2.6, '#a87414', null); } K.box(c, -92, -7, 184, 12, 4, '#f0b83a', INK, 2.6); K.line(c, [[-86, -3], [86, -3]], '#ffe08a', 2);
}
function lock(c, open) {
  if (P.pic(c, open ? 'ch_lock~open' : 'ch_lock')) return;
  if (open) K.at(c, 12, -14, { r: 0.5 }, () => { K.arc(c, 0, 0, 11, Math.PI, 0, INK, 8.4); K.arc(c, 0, 0, 11, Math.PI, 0, '#cfd6e0', 4.4); }); else { K.arc(c, 0, -9, 11, Math.PI, 0, INK, 8.4); K.arc(c, 0, -9, 11, Math.PI, 0, '#cfd6e0', 4.4); }
  K.box(c, -19, -10, 38, 33, 7, open ? '#7fd86a' : '#ffd65a', INK, 2.8); K.box(c, -15, -6.6, 30, 5, 2.5, 'rgba(255,255,255,.6)', null); K.oval(c, 0, 4, 4.6, 4.6, INK, null); K.poly(c, [[-2.4, 5], [2.4, 5], [4, 15], [-4, 15]], INK, null);
}
const BODY = K.layer(212, 90, (c) => K.at(c, 106, 80, null, () => chestBody(c)), 1.1), LID = K.layer(212, 80, (c) => K.at(c, 106, 66, null, () => chestLid(c)), 1.1);

function chest(c, a, k, open, t) {      // k: how much of the word is there (the light that comes out), open 0–1
  const y = FLOOR - 16, up = K.ease(open), jump = a.good > 0 ? Math.sin(a.good * 18) * a.good * 5 : 0, side = K.shake(1 - a.bad / 0.4, 6);
  K.at(c, CX + side, y, { r: jump * 0.004 }, () => {
    if (k > 0 || up) K.at(c, 0, -66, { a: 0.4 * k * (1 - up) + 0.88 * up + 0.05 * Math.sin(t * 3) * k }, () => { const far = 60 + 26 * k + 100 * up, beam = c.createRadialGradient(0, 0, 10, 0, 0, far * 1.25); beam.addColorStop(0, 'rgba(255,238,160,.95)'); beam.addColorStop(0.45, 'rgba(255,226,130,.5)'); beam.addColorStop(1, 'rgba(255,220,120,0)'); for (let i = 0; i < 7; i++) { const q = -1.05 + i * 0.35 + Math.sin(t * 0.5 + i) * 0.05, n = 50 + 26 * k + 90 * up; K.poly(c, [[Math.sin(q) * 40 - 5, 0], [Math.sin(q - 0.07) * n * 1.7, -Math.cos(q) * n], [Math.sin(q + 0.07) * n * 1.7, -Math.cos(q) * n], [Math.sin(q) * 40 + 5, 0]], beam, null); } });
    const made = P.has('ch_inside'); if (made && up > 0.02) K.at(c, 0, -64, { sy: 0.2 + 0.8 * up }, () => P.pic(c, 'ch_inside')); else if (up > 0.02) { K.shape(c, () => { c.moveTo(-84, -64); c.lineTo(-84, -76 - up * 22); c.bezierCurveTo(-80, -106 - up * 28, 80, -106 - up * 28, 84, -76 - up * 22); c.lineTo(84, -64); }, '#5a2e14', INK, 2.6);
      for (const [x, h, i] of [[-62, 12, 1], [-38, 20, 2], [-12, 26, 3], [14, 27, 4], [40, 20, 5], [64, 12, 6], [-26, 10, 7], [2, 12, 8], [28, 10, 9]]) K.oval(c, x, -62 - h * up, 12, 9, i % 2 ? '#ffd65a' : '#ffe48e', '#a86a14', 1.8); if (up > 0.5) { jewel(c, -44, -86 * up, 10, '#e8485a', -0.3); jewel(c, 26, -92 * up, 11, '#3fb8e0', 0.2); jewel(c, -8, -94 * up, 8, '#4fc878', 0); } }
    BODY.draw(c, -106, -80); K.at(c, 0, -64 - up * 40 - Math.max(0, jump) * 0.6 - k * (1 - up) * 1.5, { sy: 1 - up * (made ? 0.62 : 0.35) }, () => LID.draw(c, -106, -66)); if (k && up < 0.1) K.line(c, [[-80, -62], [80, -62]], `rgba(255,232,140,${0.4 + 0.5 * k})`, 2 + 2 * k);
    K.at(c, open ? open * 6 : 0, -52 + up * 22, { r: open ? up * 0.35 : 0 }, () => lock(c, open > 0));
  });
}
function torch(c, x, y, t) {
  halo(c, x, y - 16, 84 + Math.sin(t * 7 + x) * 4, '255,180,84', 0.34); if (!P.has('ch_body')) { K.poly(c, [[x - 6, y], [x + 6, y], [x + 3, y + 30], [x - 3, y + 30]], C.bark, INK, 2.2); K.box(c, x - 9, y - 4, 18, 8, 3, '#f0b83a', INK, 2); }
  flame(c, x, y - 2, t, 0.98);
}
/** The scroll at the top: the English sentence with its empty place (the word in green once the chest is open), the meaning under it. */
function scroll(c, card, open, rows) {
  const ex = card.example, h = 108, y = 8; K.box(c, 24, y + 5, 512, h, 6, 'rgba(20,8,24,.35)', null); K.box(c, 26, y, 508, h, 5, '#fff4d2', INK, 2.8); K.box(c, 31, y + 4.5, 498, h - 9, 4, null, '#ecd29a', 2);
  for (const x of [22, 538]) { K.box(c, x - 9, y - 4, 18, h + 8, 8, '#e4bd74', INK, 2.6); K.line(c, [[x - 3, y + 4], [x - 3, y + h - 4]], '#f8e0aa', 2.6); for (const q of [y - 4, y + h + 4]) K.oval(c, x, q, 6, 4.4, C.wood, INK, 2.2); }
  if (!ex) { K.para(c, card.vi, 52, y + 8, 456, h - 16, { max: 36, min: 18, col: '#7a2e10' }); return; }
  const top = y + 8, tall = h - 42, gap = rows.px * 1.26, f = `700 ${rows.px}px sans-serif`;
  rows.lines.forEach((ws, i) => {
    c.font = f; const space = c.measureText(' ').width, wide = ws.map((w) => c.measureText(w.s).width), all = wide.reduce((p, w) => p + w, 0) + space * ws.filter((w, n) => n && !w.near).length; let x = 280 - all / 2; const m = top + tall / 2 + (i - (rows.lines.length - 1) / 2) * gap;
    ws.forEach((w, n) => { if (n && !w.near) x += space; if (w.gap) { if (!open) { K.box(c, x + 1, m - rows.px * 0.62, wide[n] - 2, rows.px * 1.2, 5, '#ffe08a', '#c98a2a', 2); K.label(c, '?', x + wide[n] / 2, m + 0.5, rows.px, '#a0601a'); } else { K.label(c, w.s, x, m, rows.px, '#1d7a34', { align: 'left', weight: 800 }); K.line(c, [[x, m + rows.px * 0.62], [x + wide[n], m + rows.px * 0.62]], '#2f9e48', 2.4); } } else K.label(c, w.s, x, m, rows.px, K.TEXT, { align: 'left', weight: 700 }); x += wide[n]; });
  });
  K.line(c, [[60, y + h - 32], [500, y + h - 32]], '#e6c88c', 2); K.label(c, card.vi, 280, y + h - 17, 20, '#8a3410', { max: 470 });
}
/** Breaks the sentence into lines; the empty place keeps the room of the word, so nothing moves when it is filled. */
function sentenceRows(c, card) {
  const list = []; card.example.split('___').forEach((p, i) => { if (i) list.push({ s: card.word, gap: true }); p.split(' ').filter(Boolean).forEach((w, n) => list.push({ s: w, near: i > 0 && n === 0 && !p.startsWith(' ') })); });
  for (let px = 22; ; px--) { c.font = `700 ${px}px sans-serif`; const space = c.measureText(' ').width, lines = [[]]; let x = 0; for (const w of list) { const n = c.measureText(w.s).width; if (x && !w.near && x + n > 470) { lines.push([]); x = 0; } if (w.near) x -= space; lines[lines.length - 1].push(w); x += n + space; } if (px <= 14 || lines.length * px * 1.26 <= 68) return { px, lines }; }
}
const PLATES = {};
/** One letter cut into a golden plate. look: '' | 'hint' (it shines) | 'used' (its place in the stone is empty). */
function plate(c, ch, x, y, size, look, o) {
  const id = ch + size + look; if (!PLATES[id]) PLATES[id] = K.layer(size + 12, size + 14, (d) => K.at(d, 6, 5, null, () => {
    if (look === 'used') { K.box(d, 1, 2, size - 2, size - 2, 11, '#2c2236', '#1c1426', 2.4); K.box(d, 5, 7, size - 10, size - 11, 8, '#3c3048', null); K.label(d, ch, size / 2, size / 2 + 2, size * 0.5, '#6e5f80'); return; }
    K.box(d, 1, 6, size - 2, size - 1, 12, '#8a5214', INK, 2.6); K.box(d, 1, 1, size - 2, size - 5, 12, look ? '#ffef9e' : '#f3bf4c', INK, 2.6); K.box(d, 6, 5.5, size - 12, size - 14, 8, look ? '#fffbe0' : '#fff1c4', look ? '#e0a020' : '#c98a2a', 2);
    for (const [a, b] of [[6, 6], [size - 6, 6], [6, size - 9], [size - 6, size - 9]]) K.oval(d, a, b, 1.8, 1.8, '#a86a14', null); K.label(d, ch, size / 2 + 0.6, size / 2 - 0.4, size * 0.6, 'rgba(255,255,255,.95)'); K.label(d, ch, size / 2, size / 2 - 1.8, size * 0.6, '#4a2410');
  })); K.at(c, x + size / 2, y + size / 2, o || null, () => PLATES[id].draw(c, -size / 2 - 6, -size / 2 - 5));
}
/** The places of the letters in the wall: a stone for each letter, wider between two words. */
function slots(word) {
  const list = [...word], n = list.length, w = Math.min(44, 520 / (n * 1.12)), step = w * 1.12; let k = 0; return list.map((ch, i) => ({ ch, x: 280 + (i - (n - 1) / 2) * step, w, letter: /[ \-']/.test(ch) ? -1 : k++ }));
}
export function drawCave(c, g, t = 0) {
  const st = g.state, card = g.card, need = [...card.word.toLowerCase()].filter((ch) => !/[ \-']/.test(ch)), done = g.endT > 0;
  const a = artOf(g, () => ({ back: K.layer(560, 560, cave), slots: slots(card.word), paper: [false, true].map((open) => K.layer(560, 128, (d) => scroll(d, card, open, card.example ? sentenceRows(d, card) : null))), typed: 0, wrong: 0, good: 0, bad: 0, fly: null, open: 0 }));
  const dt = passed(a, t); a.good = Math.max(0, a.good - dt); a.bad = Math.max(0, a.bad - dt);
  if (st.typed.length > a.typed) { a.typed = st.typed.length; a.good = 0.4; const i = g.tiles.findIndex((q, n) => q.used && !(a.used || new Set()).has(n)); a.used = new Set(g.tiles.map((q, n) => (q.used ? n : -1)).filter((n) => n >= 0)); if (i >= 0) { const [x, y] = g.tileAt(i); a.fly = { ch: g.tiles[i].ch, x: x + g.size / 2, y: y + g.size / 2, k: 0, to: a.typed - 1 }; } }
  if (st.wrong > a.wrong) { a.wrong = st.wrong; a.bad = 0.4; }
  if (done && !a.open) { a.fx.confetti(CX, 200, 34, 1.1); for (const x of [230, 280, 330]) a.fx.sparkle(x, 200, 7, 60); } if (done) a.open = Math.min(1, a.open + dt / 0.38 + 0.001);
  c.imageSmoothingQuality = 'low'; a.back.draw(c); torch(c, 118, 196, t); torch(c, 442, 196, t + 1.3);
  chest(c, a, a.typed / need.length, a.open, t);
  K.person(c, HERO, 78, 322, 112, { t, mood: done ? 'glad' : a.bad ? 'sorry' : a.good ? 'happy' : 'calm', arm: done ? 'up' : a.bad ? 'cover' : a.good ? 'wave' : 'point', hop: done ? Math.abs(Math.sin(g.endT * 8)) * 0.3 : 0 });
  K.animal(c, 'dragon', 484, 322, 92, { t, flip: true, mood: done ? 'happy' : a.bad ? 'oh' : a.typed ? 'happy' : 'sleep', hop: done ? Math.abs(Math.sin(g.endT * 8 + 1)) * 0.3 : 0 });
  // the word: a stone place for each letter, the next one glows
  const side = K.shake(1 - a.bad / 0.4, 8), y = 352, first = a.slots[0], last = a.slots[a.slots.length - 1]; K.box(c, first.x - first.w / 2 - 12 + side, y - 29, last.x - first.x + first.w + 24, 58, 14, '#4a3c5c', INK, 2.8); K.line(c, [[first.x - first.w / 2 - 2 + side, y - 24], [last.x + first.w / 2 + 2 + side, y - 24]], '#7a6a90', 2.4);
  for (const q of a.slots) {
    const x = q.x + side; if (q.letter < 0) { if (q.ch !== ' ') K.label(c, q.ch, x, y, 30, '#ffe9b8'); continue; }
    const full = q.letter < a.typed && !(a.fly && a.fly.to === q.letter), next = q.letter === a.typed && !done, h = Math.min(44, q.w * 1.24);
    K.box(c, x - q.w / 2 + 1, y - h / 2, q.w - 2, h, 7, full ? done ? '#c9f5b4' : '#fff1c4' : '#2a2038', next ? '#ffd84a' : full ? '#c98a2a' : '#7a6a90', next ? 2.6 + Math.sin(t * 5) * 0.5 : 2);
    if (full) K.at(c, x, y, { s: done ? 1 + Math.max(0, Math.sin(g.endT * 12 - q.letter * 0.7)) * 0.12 : 1 }, () => K.label(c, q.ch, 0, 0.5, Math.min(32, q.w * 0.86), done ? '#1d6a30' : '#4a2410')); else K.line(c, [[x - q.w * 0.24, y + h * 0.26], [x + q.w * 0.24, y + h * 0.26]], next ? '#ffe9a0' : '#a99ab6', 2.8);
  }
  g.tiles.forEach((q, i) => { const [x, z] = g.tileAt(i), hint = g.hint && !q.used && q.ch === need[st.typed.length]; plate(c, q.ch, x, z, g.size, q.used || a.open > 0.25 ? 'used' : hint ? 'hint' : '', hint ? { s: 1 + 0.04 * Math.sin(t * 6) } : null); if (hint) for (let n = 0; n < 3; n++) { const k = (t * 0.8 + n / 3) % 1; K.star(c, x + g.size * (0.1 + 0.4 * n), z + 4 - k * 12, 6 * Math.sin(k * Math.PI), '#fff6c4', '#e0a020', 1.2, 4, 0.34); } });
  if (g.hint && !done) K.label(c, 'Gợi ý: chữ cái tiếp theo đang sáng', 280, 545, 17, '#ffe9a0', { halo: '#2a1c2e' });
  if (a.fly) { a.fly.k += dt / 0.22; const k = K.ease(K.clamp(a.fly.k)), q = a.slots.find((s) => s.letter === a.fly.to); if (a.fly.k >= 1 || !q) { if (q) a.fx.sparkle(q.x, y - 26, 5, 30); a.fly = null; } else plate(c, a.fly.ch, a.fly.x + (q.x - a.fly.x) * k - g.size / 2, a.fly.y + (y - a.fly.y) * k - Math.sin(k * Math.PI) * 26 - g.size / 2, g.size, '', { s: 1 - 0.38 * k }); }
  a.fx.draw(c); a.paper[+done].draw(c);
  if (done) K.at(c, 280, 436, { s: Math.max(0.01, K.pop(K.clamp(a.open * 1.2 - 0.2))) }, () => K.ribbon(c, 'Opened!', 0, 0, { px: 34, col: '#2f9e48' }));
  calm(c);
}
