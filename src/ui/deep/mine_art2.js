// (23/12, turn 145) The pictures of the two last levels of Gem Mine: the two notes of level 4 with Opal's box, and the family, the crystal door and the secret cave
// of level 5. latePainter(g, place) gives the parts that mine_art.js calls; the wall, the lift and the cards that all levels share stay there.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import { halo } from '../art/ruin_light.js';
import * as M from '../../core/deep/mine.js';
import { richText, hearAt, levelEnd, levelMask } from '../levels.js';
import { jewel, block, hole, drawThing, glow, bat, flying, tag, frameAt, ground, DEEP, PAPER, GARNET } from './mine_art.js';

const W = 560, { TAU, chance } = K, SPARK = '#ffe27a';
/** The family long ago: Flint and Opal are children. For the small round pictures they wear no hat (FACES), so that a child knows them at once. */
const FACES = { flint: { ...K.LOOKS.tom, cut: 'spiky', top: '#4a90c8', legs: '#4a5a86' }, opal: { ...K.LOOKS.lily, cut: 'plaits', hair: '#4a2c1a', top: '#3fae78', tie: '#ffd24a' }, mum: { ...K.LOOKS.mum, hair: '#8f4f26', top: '#4f7fe0' }, dad: { ...K.LOOKS.dad, top: '#3a66c0', hair: '#4a2c1a' } };
export const KIDS = Object.fromEntries(Object.entries(FACES).map(([k, L]) => [k, { ...L, hat: 'miner' }]));
const TONE_OF = { flint: '#ffd6d6', opal: '#cdf3dc', folks: '#d3e2ff' }, INKS = { flint: '#a8203a', opal: '#167a48', folks: '#2450b0' };
/** The face of an owner in a round frame; Mum and Dad are two faces. k: 0-1 while it comes. */
export function faceOf(c, who, x, y, r, t = 0, k = 1) {
  if (k <= 0.02) return; if (who !== 'folks') { K.at(c, x, y, { s: k }, () => K.stampPortrait(c, FACES[who], 0, 0, r, { back: TONE_OF[who], edge: INKS[who], mood: 'happy', t })); return; }
  K.at(c, x, y, { s: k }, () => { K.stampPortrait(c, FACES.dad, r * 0.56, -r * 0.08, r * 0.84, { back: TONE_OF.folks, edge: INKS.folks, t: t + 1 }); K.stampPortrait(c, FACES.mum, -r * 0.56, r * 0.08, r * 0.84, { back: TONE_OF.folks, edge: INKS.folks, t }); });
}
/** A box with a spring: what lies in the place of a joke (100 units high). */
function jackBox(c, x, y, s, t) {
  const w = Math.sin(t * 7) * 0.12; K.at(c, x, y, { s }, () => { if (P.has('mi_jack')) { K.at(c, 0, 8, { r: w }, () => P.pic(c, 'mi_jack')); P.pic(c, 'mi_jack~box'); return; } K.poly(c, [[-34, 8], [-46, -10], [-14, -6]], '#c79af0', K.INK, 2.6); K.at(c, 0, 8, { r: w }, () => { const p = []; for (let i = 0; i <= 8; i++) p.push([i % 2 ? 9 : -9, -i * 4.6]); K.line(c, p, K.INK, 6.5); K.line(c, p, '#dfe6f2', 3); K.oval(c, 0, -52, 19, 18, '#ffd84a', K.INK, 3); K.poly(c, [[-15, -62], [0, -92], [15, -62]], '#e8485a', K.INK, 3); K.oval(c, 0, -92, 6, 6, '#ffffff', K.INK, 2.4); for (const k of [-1, 1]) K.oval(c, k * 7, -55, 2.6, 3.6, K.INK, null); K.bend(c, [-9, -47], [0, -36], [9, -47], K.INK, 3); K.oval(c, 0, -50, 4, 3.6, '#e8485a', K.INK, 1.8); });
    K.box(c, -34, 6, 68, 38, 5, '#9a5ad0', K.INK, 3); K.star(c, 0, 25, 13, K.C.yellow, K.INK, 2.2); });
}
/** The secret cave behind the door, 560 x 560, a still picture. */
const SECRET_CAVE = K.layer(W, W, (c) => {
  if (P.scene(c, 'mine_secret', 0, 0, W, W)) return;
  const g = c.createLinearGradient(0, 0, 0, W); g.addColorStop(0, '#2b1a5e'); g.addColorStop(0.45, '#6a3fa8'); g.addColorStop(0.72, '#e88ac0'); g.addColorStop(1, '#5a3a8a'); c.fillStyle = g; c.fillRect(0, 0, W, W); glow(c, 280, 300, 330, 0.75, '255,236,170');
  for (let i = 0; i < 13; i++) { const a = -Math.PI + (i + 0.5) / 13 * Math.PI, b = 0.045; K.poly(c, [[280, 330], [280 + Math.cos(a - b) * 520, 330 + Math.sin(a - b) * 520], [280 + Math.cos(a + b) * 520, 330 + Math.sin(a + b) * 520]], 'rgba(255,244,190,.13)', null); }
  const spike = (x, y, w, h, col, lean = 0) => { const p = [[x - w, y], [x - w * 0.8 + lean * 0.7, y - h * 0.72], [x + lean, y - h], [x + w * 0.8 + lean * 0.7, y - h * 0.7], [x + w, y]]; K.poly(c, p, col, null); K.poly(c, [p[0], p[1], p[2], [x - w * 0.1 + lean * 0.5, y - h * 0.6], [x - w * 0.15, y]], K.lighter(col, 0.38), null); K.poly(c, [p[2], p[3], p[4], [x + w * 0.35, y], [x + w * 0.3 + lean * 0.6, y - h * 0.62]], K.darker(col, 0.16), null); K.poly(c, p, null, '#35206a', 2.6); K.line(c, [[x - w * 0.5 + lean * 0.4, y - h * 0.3], [x - w * 0.4 + lean * 0.7, y - h * 0.62]], 'rgba(255,255,255,.75)', 3); };
  // far crystals, then the roof, then the near ones
  c.globalAlpha = 0.6; for (let i = 0; i < 9; i++) spike(90 + i * 48, 372, 15 + chance(i) * 9, 70 + chance(i + 5) * 90, ['#8fd8ff', '#ffb0dc', '#b8f0c8', '#d6b8ff'][i % 4], (chance(i + 9) - 0.5) * 24); c.globalAlpha = 1;
  K.at(c, 0, 0, { sy: -1 }, () => { for (let i = 0; i < 12; i++) spike(16 + i * 48, 4, 20 + chance(i + 20) * 10, 44 + chance(i + 30) * 66 + (i < 2 || i > 9 ? 50 : 0), ['#7a5ad8', '#4fa8e0', '#c86ac8', '#5a70e0'][i % 4], (chance(i + 40) - 0.5) * 16); });
  K.shape(c, () => { c.moveTo(-6, 372); c.quadraticCurveTo(140, 352, 280, 362); c.quadraticCurveTo(430, 370, 566, 350); c.lineTo(566, 566); c.lineTo(-6, 566); }, '#7a58b8', '#35206a', 2.6); K.oval(c, 280, 420, 236, 40, '#6fd6ee', '#35206a', 2.6); K.oval(c, 280, 424, 214, 31, '#a8ecf6', null); for (let i = 0; i < 9; i++) K.line(c, [[110 + i * 38, 410 + (i % 3) * 11], [134 + i * 38, 410 + (i % 3) * 11]], 'rgba(255,255,255,.75)', 2.6);
  for (const [x, y, w, h, col, l] of [[34, 440, 26, 190, '#6fd0ee', 12], [78, 452, 19, 112, '#ff8fc0', 16], [6, 470, 20, 96, '#ffd36a', 8], [528, 436, 27, 204, '#b98af8', -12], [482, 450, 18, 116, '#5fd79a', -16], [556, 470, 20, 104, '#ff9a6a', -8]]) spike(x, y, w, h, col, l);
  K.shape(c, () => { c.moveTo(-6, 474); c.quadraticCurveTo(150, 452, 280, 458); c.quadraticCurveTo(420, 462, 566, 470); c.lineTo(566, 566); c.lineTo(-6, 566); }, '#9a78d0', '#35206a', 2.6); for (let i = 0; i < 40; i++) K.star(c, chance(i) * W, 480 + chance(i + 50) * 76, 2 + chance(i + 9) * 3, i % 3 ? 'rgba(255,255,255,.5)' : 'rgba(255,226,122,.8)', null, 1, 4, 0.3);
}, 1);
/** The room before the door: rock, a floor with rails; the door itself is drawn by doorAt. */
const DOOR_ROOM = K.layer(W, W, (c) => {
  if (P.scene(c, 'mine_door', 0, 0, W, W)) return;
  const g = c.createLinearGradient(0, 0, 0, W); g.addColorStop(0, '#1f1848'); g.addColorStop(0.6, '#46367c'); g.addColorStop(1, '#241a4a'); c.fillStyle = g; c.fillRect(0, 0, W, W); for (let i = 0; i < 44; i++) { const x = chance(i * 3) * W, y = chance(i * 3 + 1) * 470, r = 24 + chance(i * 3 + 2) * 38; K.poly(c, Array.from({ length: 6 }, (_, k) => [x + Math.cos(k / 6 * TAU + i) * r, y + Math.sin(k / 6 * TAU + i) * r * 0.72]), i % 2 ? 'rgba(255,255,255,.055)' : 'rgba(10,6,26,.2)', null); }
  glow(c, 280, 250, 270, 0.3, '150,190,255'); K.shape(c, () => { c.moveTo(-6, 448); c.quadraticCurveTo(280, 430, 566, 446); c.lineTo(566, 566); c.lineTo(-6, 566); }, '#5a4a7c', DEEP, 2.6); for (let i = 0; i < 30; i++) K.oval(c, chance(i + 90) * W, 462 + chance(i + 120) * 92, 3 + chance(i) * 5, 2.2, i % 2 ? 'rgba(255,255,255,.14)' : 'rgba(20,10,40,.25)', null);
  for (const [x, y, z, col, r] of [[40, 430, 84, '#6fd0ee', -0.1], [86, 446, 50, '#ff8fc0', 0.16], [520, 428, 88, '#b98af8', 0.1], [474, 446, 50, '#5fd79a', -0.16]]) K.item(c, 'crystals', x, y, z, { col, r });
});
/** A round place for a gem, cut into the crystal, with a thin golden ring. */
function socket(c, r) { const q = c.createRadialGradient(0, r * 0.35, r * 0.1, 0, 0, r); q.addColorStop(0, 'rgba(70,104,190,.92)'); q.addColorStop(0.75, 'rgba(34,54,128,.94)'); q.addColorStop(1, 'rgba(18,30,84,.96)'); K.oval(c, 0, 1.6, r + 2.6, r + 2.6, 'rgba(20,40,110,.35)', null); K.oval(c, 0, 0, r + 1.4, r + 1.4, '#f0c25a', null); K.oval(c, 0, -0.6, r + 0.6, r + 0.6, '#ffe6a0', null); K.oval(c, 0, 0, r - 0.8, r - 0.8, q, null); }
const lampAt = (k, R, h) => { const a = Math.PI + (k + 0.5) / 10 * Math.PI; return [Math.cos(a) * R, Math.sin(a) * R - h]; };
/** The crystal door, standing on (x, y), with half width R: lamps (how many are on), open 0-1, stones: the crystals that are in it. */
function doorAt(c, x, y, R, { lamps = 0, open = 0, stones = [], t = 0 } = {}) {
  const h = R * 1.15, arch = (r, d = 0) => () => { c.moveTo(-r, d); c.lineTo(-r, -h); c.arc(0, -h, r, Math.PI, 0); c.lineTo(r, d); };
  K.at(c, x, y, {}, () => {
    const made = P.has('mi_door'), z = R / 118; if (!made) K.shape(c, arch(R * 1.24, 0), '#8f86b8', K.INK, 3); K.shape(c, arch(R * 0.96, 0), '#fff3c4', K.INK, 2.6);
    K.inside(c, arch(R * 0.96, 0), () => { if (open > 0) glow(c, 0, -h * 0.9, R * 2.2, 0.95, '255,240,170'); for (const k of [-1, 1]) K.at(c, k * R * 0.96, 0, { sx: 1 - open * 0.86 }, () => { if (made) { K.at(c, 0, 0, { s: z, flip: k > 0 }, () => P.pic(c, 'mi_door~leaf')); return; } const w = -k * R * 0.96, pt = (a, b) => [w * a, -b * (h + R)]; K.poly(c, [pt(0, -0.1), pt(0, 1.1), pt(1, 1.1), pt(1, -0.1)], '#5a9ae0', null); K.poly(c, [pt(0, 0), pt(0.55, 0.3), pt(0, 0.55)], '#8ac8f6', null); K.poly(c, [pt(0, 0.55), pt(0.55, 0.3), pt(1, 0.62), pt(0.5, 1), pt(0, 1)], '#7ab4f0', null); K.poly(c, [pt(0.55, 0.3), pt(1, 0), pt(1, 0.62)], '#4a84cc', null); K.poly(c, [pt(0, 0), pt(0.55, 0.3), pt(1, 0)], '#6aaaf0', null); K.poly(c, [pt(0.12, 0.62), pt(0.3, 0.56), pt(0.62, 0.86), pt(0.5, 0.93)], 'rgba(255,255,255,.5)', null); K.line(c, [pt(1, 0), pt(1, 1)], '#22407a', R > 60 ? 4 : 2); }); });
    if (R > 60) for (let i = 0; i < 9; i++) { const px = ((i % 3) - 1) * R * 0.46, py = -h * 0.36 - Math.floor(i / 3) * R * 0.5, s = stones[i], a = 1 - open * 1.6; if (a <= 0) break; K.at(c, px, py, { a }, () => { socket(c, R * 0.17); if (s) jewel(c, s, 0, 0, Math.round(R * 0.32)); }); }
    if (made) P.pic(c, 'mi_door', 0, 0, z); else K.shape(c, arch(R * 0.96, 0), null, K.INK, 2.6); for (let k = 0; k < 10; k++) { const [a, b] = lampAt(k, R * 1.1, h), on = k < lamps, r = R * 0.1; if (on) halo(c, a, b, r * 3.1, '255,226,122', 0.7 + Math.sin(t * 5 + k) * 0.14); if (P.pic(c, on ? 'mi_bulb~on' : 'mi_bulb', a, b, r / 10)) continue; K.oval(c, a, b, r, r, on ? SPARK : '#4a4272', K.INK, R > 60 ? 2.4 : 1.6); if (on && R > 60) K.oval(c, a - r * 0.3, b - r * 0.3, r * 0.3, r * 0.3, '#ffffff', null); }
  });
}
const note8 = (c, x, y, s, col, a) => K.at(c, x, y, { s, a }, () => { K.oval(c, 0, 0, 6, 4.6, col, K.INK, 2, -0.3); K.line(c, [[5, -1], [5, -22], [15, -18]], K.INK, 3.4); });
/** The people in the secret cave. n: how many of the family sing (1 Flint, 2 and Opal, 3 and their parents). */
function choir(c, t, n, y = 500, s = 1) {
  const list = [['flint', KIDS.flint, 210, 92, 1], ['opal', KIDS.opal, 262, 86, 2], ['mum', KIDS.mum, 324, 116, 3], ['dad', KIDS.dad, 384, 124, 3]].filter((x) => x[4] <= n); const dx = [70, 44, 0][n - 1]; K.at(c, 280 * (1 - s), y * (1 - s), { s }, () => {
    list.forEach(([, L, x, h], i) => { const o = Math.max(0, Math.sin(t * 4 + i * 1.3)); K.stampPerson(c, L, x + dx, y, h, { mood: o > 0.5 ? 'oh' : 'glad', arm: i % 2 ? 'up' : 'wave', hop: o * 0.12 }); });
    for (let k = 0; k < 2 + n; k++) { const u = (t * 0.28 + k / (2 + n)) % 1; note8(c, 230 + dx + k * 34 + Math.sin(u * 7 + k) * 12, y - 110 - u * 90, 0.9, ['#ffe27a', '#ff9ac8', '#9ae8ff', '#b8f0a0'][k % 4], Math.sin(u * Math.PI)); } });
}

export function latePainter(g, place) {
  const { tabs } = place, joke = g.level === 4;
  // ---- the notes at the top
  function gemWorth(c, stone, w, full, A, t) { const p = A.shake < 0.7 ? 1 + Math.sin(A.shake * 22) * 0.12 * (0.7 - A.shake) : 1; jewel(c, stone, 496, 83, 30, { s: p }); K.label(c, `×${w}`, 526, 84, 21, w < full ? '#b02a10' : K.TEXT); if (w < full) K.line(c, [[491, 72], [497, 80], [493, 86], [499, 95]], K.INK, 2.4); }
  function notes(c, t, A) {
    const x = g.cave.notes[g.note], hid = g.cave.big.filter((b) => !g.open[b.cell]), why = g.why && g.why.note === g.note && g.phase === 'dig' ? [g.why.mark] : null, all = g.phase === 'reveal', marks = all ? M.marksOf(x) : why || (g.helper ? M.marksOf(x) : []), style = all || why ? 'glow' : 'line', ps = x.ps;
    const out = joke && g.crossed.has(g.note); K.card(c, 14, 6, 532, 124, { tone: out ? ['#f6dfe2', '#b0606a'] : PAPER }); const left = joke ? 86 : 93, wd = joke ? 384 : 378, h0 = ps ? 80 : 112;
    if (joke) {
      tabs.forEach((b, k) => { const on = k === g.note, off = g.crossed.has(k); K.box(c, b.x, b.y, b.w, b.h, 11, on ? '#ffd873' : '#f3e2b4', on ? K.C.orange : '#b08a4a', on ? 3.4 : 2); K.poly(c, [[b.x + 12, b.y + 8], [b.x + 34, b.y + 8], [b.x + 41, b.y + 15], [b.x + 41, b.y + 45], [b.x + 12, b.y + 45]], '#fffdf0', '#8a5a1c', 2.2); K.label(c, String(k + 1), b.x + 26, b.y + 27, 23, off ? '#b8a890' : '#5a3a10'); if (off) for (const q of [-1, 1]) K.line(c, [[b.x + 12, b.y + 27 - 15 * q], [b.x + 40, b.y + 27 + 15 * q]], '#d23a3a', 4); if (!on) K.keycap(c, 'N', b.x + 43, b.y + 45, 8); });
      richText(c, x.text, left, 9, wd, h0 - 5, { max: 21, min: 15, marks, style }); if (out) K.at(c, 508, 112, { r: -0.1 }, () => { K.box(c, -28, -10, 56, 20, 5, '#d23a3a', '#ffffff', 2); K.label(c, 'JOKE', 0, 0.5, 15, '#ffffff'); });
    } else {
      const w = g.cave.writer, n = g.cave.big.length, two = w === 'folks'; K.box(c, 15, 11, 73, 114, 11, '#ffd873', K.C.orange, 3); faceOf(c, w, 51, two ? 37 : 38, two ? 19 : 23, t); if (two) { K.label(c, 'Mum', 34, 70, 15, INKS[w]); K.label(c, 'Dad', 69, 70, 15, INKS[w]); } else K.label(c, M.WHO[w], 51, 71, 17, INKS[w]);
      g.cave.order.forEach((s, k) => { const x = 51 + (k - (n - 1) / 2) * 20, on = g.found.includes(s); jewel(c, s, x, 92, 18, { a: on ? 1 : 0.5 }); if (on) K.tick(c, x + 1, 111, 6.5); }); richText(c, x.text, left, 9, wd, h0, { max: 20, min: 15, marks: g.why && g.why.mark && g.cave.lock && !hid.length ? [] : marks, style });
    }
    if (ps) { K.line(c, [[left, 90], [left + wd - 6, 90]], '#d8b070', 1.6); const lit = why && why[0] && ps.includes(why[0]) && (!x.text.includes(why[0]) || !hid.length); richText(c, ps, left, 91, wd, 36, { max: 17, min: 15, col: '#6a3a86', marks: lit ? why : [], style: 'glow' }); }
    hearAt(c); if (hid.length) gemWorth(c, joke ? hid[0].stone : g.cave.order.find((q) => !g.found.includes(q)), M.worthIn(g.level, g.shakes, hid.length), joke ? 3 : 1, A, t); else K.tick(c, 508, 84, 13);
  }
  // ---- the small door at the right: ten lamps, and the three crystals in its order
  function door(c, t, heap) {
    doorAt(c, 503, 290, 19, { lamps: Math.min(10, heap), t }); K.box(c, 453, 290, 100, 36, 10, '#2c2250', '#8f86b8', 2);
    g.cave.order.forEach((o, k) => { const x = 470 + k * 33, done = k < g.dug, next = g.inOrder && k === g.dug && g.phase === 'dig' && !g.step.trial; if (next) K.oval(c, x, 308, 17 + Math.sin(t * 5), 17 + Math.sin(t * 5), SPARK, null); K.at(c, 0, 0, { a: g.inOrder || g.step.trial ? 1 : 0.45 }, () => jewel(c, o, x, 308, 23)); if (done && g.inOrder) K.tick(c, x + 9, 318, 6.5); });
  }
  // ---- cards
  function button(c, x, y, s) { K.button(c, { x, y, w: 160, h: 54 }, s, { key: 'Enter', tone: 'green', px: 20 }); }
  /** A joke of Opal (level 4) or a letter of the family (level 5) under a big stone. */
  function page(c, t, A) {
    const p = g.page, k = K.clamp(A.shT / 0.28), fun = p.kind === 'joke'; K.veil(c, W, W, 0.5 * k); K.at(c, 280, 320, { s: 0.7 + 0.3 * K.pop(k), r: (1 - k) * -0.08 }, () => K.at(c, -280, -320, {}, () => {
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.3; K.poly(c, [[280, 204], [280 + Math.cos(a - 0.1) * 150, 204 + Math.sin(a - 0.1) * 150], [280 + Math.cos(a + 0.1) * 150, 204 + Math.sin(a + 0.1) * 150]], 'rgba(255,236,150,.32)', null); }
      K.card(c, 62, 262, 436, 220, { tone: fun ? 'lilac' : PAPER, r: 16, lw: 4 }); const pop = K.pop(K.clamp((A.shT - 0.1) / 0.35));
      if (fun) jewel(c, p.stone, 280, 206, 100, { s: pop }); else g.cave.big.forEach((b, i) => { const q = K.pop(K.clamp((A.shT - 0.1 - i * 0.12) / 0.35)); jewel(c, b.stone, 190 + i * 90, 206, 72, { s: q }); }); if (fun) K.badge(c, `+${p.v}`, 340, 166, 22, K.C.good);
      K.ribbon(c, fun ? `The ${p.stone}!` : 'All three crystals!', 280, 276, { px: 22, col: fun ? '#8a4ac8' : K.C.orange }); K.label(c, fun ? `Opal's joke ${p.k + 1} of ${M.RIDDLES.length}` : `A letter from ${M.WHO[p.writer]}`, 180, 314, 15, fun ? '#6a3a9a' : '#8a5a1c', { align: 'left' });
      if (fun) K.stampPortrait(c, KIDS.opal, 122, 362, 38, { mood: A.shT < 3 ? 'talk' : 'glad', t }); else faceOf(c, p.writer, 122, 362, 36, t); K.para(c, p.text, 178, 326, 300, 102, { max: 22, min: 16, align: 'left' }); button(c, 200, 436, 'Dig on!');
    }));
  }
  /** Opal jumps out of a box in the lift. */
  function box(c, t, A) {
    const k = K.clamp(A.shT / 0.3), up = K.pop(K.clamp((A.shT - 0.25) / 0.4)); K.veil(c, W, W, 0.55 * k); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.25; K.poly(c, [[280, 190], [280 + Math.cos(a - 0.09) * 230 * k, 190 + Math.sin(a - 0.09) * 230 * k], [280 + Math.cos(a + 0.09) * 230 * k, 190 + Math.sin(a + 0.09) * 230 * k]], 'rgba(255,236,150,.2)', null); }
    K.at(c, 280, 296, { r: Math.sin(t * 5) * 0.03 * up }, () => { const y = -up * 118, p = []; for (let i = 0; i <= 10; i++) p.push([i % 2 ? 24 : -24, y * i / 10 * 0.62]); K.line(c, p, K.INK, 10); K.line(c, p, '#dfe6f2', 5); if (up > 0.05) K.at(c, 0, y * 0.44, {}, () => K.stampPerson(c, KIDS.opal, 0, 26, 132, { mood: 'glad', arm: 'up', hop: Math.max(0, Math.sin(t * 6)) * 0.05 })); });
    K.poly(c, [[212, 292], [180, 250], [236, 262]], '#c79af0', K.INK, 3); K.box(c, 206, 288, 148, 72, 8, '#9a5ad0', K.INK, 3.4); for (const [x, q] of [[234, 0], [280, 1], [326, 0]]) K.star(c, x, 324, q ? 19 : 11, K.C.yellow, K.INK, 2.4);
    K.at(c, 280, 420, { s: 0.6 + 0.4 * K.pop(K.clamp((A.shT - 0.3) / 0.3)) }, () => K.at(c, -280, -420, {}, () => { K.card(c, 46, 362, 468, 118, { tone: 'lilac', r: 16, lw: 4 }); K.ribbon(c, 'BOING!', 280, 360, { px: 24, col: '#e8485a' }); K.para(c, g.box.text, 66, 378, 428, 60, { max: 21, min: 16 }); button(c, 200, 448, 'Ha ha!'); }));
  }
  // ---- the big door, and what is behind it
  let burst = false, glad = 0;
  function doorScene(c, t, fx) {
    const d = g.door, o = d && d.ok ? K.ease(K.clamp((d.t - 0.5) / 1.4)) : 0, inCave = d && d.ok ? K.ease(K.clamp((d.t - 1.5) / 0.9)) : 0; if (g.lamps > glad) { glad = g.lamps; const [a, b] = lampAt(glad - 1, 118 * 1.1, 118 * 1.15); fx.sparkle(280 + a, 440 + b, 6, 34, '#fff2a8'); }
    if (inCave < 1) { DOOR_ROOM.draw(c); doorAt(c, 280, 440, 118, { lamps: g.lamps, open: o, stones: g.inDoor, t }); K.stampPerson(c, GARNET, 92, 530, 108, { mood: d && d.ok ? 'glad' : 'happy', arm: d && d.ok ? 'up' : 'point' }); K.stampPerson(c, 'miner', 468, 532, 92, { mood: d && d.ok ? 'glad' : 'happy', arm: d && d.ok ? 'up' : 'down', flip: true }); bat(c, 280, 26, t, d && d.ok, 1); K.label(c, `${g.lamps}/10`, 280, 470, 26, SPARK, { halo: DEEP }); }
    if (inCave > 0) { if (!burst) { burst = true; for (let i = 0; i < 5; i++) fx.sparkle(90 + i * 95, 170 + (i % 2) * 60, 9, 60, i % 2 ? '#ffffff' : '#fff2a8'); } K.at(c, 280, 330, { a: inCave, s: 1.12 - inCave * 0.12 }, () => K.at(c, -280, -330, {}, () => { SECRET_CAVE.draw(c); choir(c, t, 3, 506, 1.08); flying(c, 128 + Math.sin(t * 0.8) * 26, 214 + Math.sin(t * 1.7) * 14, t, 1.1); K.stampPerson(c, 'miner', 112, 540, 92, { mood: 'glad', arm: 'up', hop: Math.max(0, Math.sin(t * 5)) * 0.15 }); })); }
    if (d && !d.ok) { const k = K.pop(K.clamp(d.t / 0.3)); K.at(c, 280, 80, { s: k + 0.01 }, () => { K.card(c, -240, -44, 480, 88, { r: 16 }); K.para(c, d.text, -222, -38, 444, 76, { max: 22, min: 17 }); }); }
    if (d && d.ok && d.t > 1.9) { const k = K.pop(K.clamp((d.t - 1.9) / 0.35)); K.at(c, 280, 84, { s: k + 0.01 }, () => { K.card(c, -262, -62, 524, 124, { tone: PAPER, r: 18, lw: 4 }); K.stampPortrait(c, KIDS.flint, -218, 4, 34, { mood: d.t < 6 ? 'talk' : 'glad', t }); K.label(c, "Flint's last letter", -172, -42, 16, '#a8203a', { align: 'left' }); richText(c, d.text, -172, -32, 418, 88, { max: 23, min: 17, marks: d.t > 3.2 ? ['yours'] : [], style: 'glow' }); }); }
    if (d && d.t > (d.ok ? 3 : 1)) K.label(c, 'Enter', 520, 540, 14, '#fff3d0', { halo: DEEP });
  }
  function end(c, t) {
    const win = g.result.goal, mask = levelMask(g.result), n = (mask & 1) + (mask >> 1 & 1) + (mask >> 2 & 1); if (win) { SECRET_CAVE.draw(c); choir(c, t, Math.max(1, n), 540, 0.92); flying(c, 50 + Math.sin(t) * 10, 318 + Math.sin(t * 1.9) * 12, t, 0.95); K.stampPerson(c, 'miner', 78, 540, 88, { mood: 'glad', arm: 'up' }); K.stampPerson(c, GARNET, 506, 542, 100, { mood: 'glad', arm: 'wave', flip: true }); }
    else { DOOR_ROOM.draw(c); doorAt(c, 280, 440, 118, { lamps: g.lamps, stones: g.inDoor, t }); K.stampPerson(c, 'miner', 92, 536, 98, { mood: 'happy', arm: 'wave' }); K.stampPerson(c, GARNET, 468, 536, 110, { mood: 'happy', arm: 'wave', flip: true }); }
    levelEnd(c, g.levelRow, { title: M.gemsOf(g.gems), line: win ? 'The secret cave is yours now!' : 'The door is still shut. Come back soon!', mask, pts: g.pts, k: g.endT / 0.35, t, y: 60, h: 250 });
    if (g.endT > 0.9) { const [s, a, b] = g.book(), one = (y, line, d, tone) => K.at(c, 280, y, { s: K.pop(K.clamp((g.endT - d) / 0.3)) + 0.01 }, () => { K.card(c, -176, -18, 352, 36, { tone }); K.label(c, line, 0, 1, 16, K.TEXT, { max: 334 }); }); one(338, `${s}: ${a}/${b}`, 0.9, PAPER); if (win) one(380, n > 2 ? 'Cả nhà cùng hát rồi. Hay quá!' : 'Thêm sao thì thêm người ra hát!', 1.2, 'lilac'); }
  }
  return { notes, lamp: lampOf, face: faceOf, jack: jackBox, door, page, box, doorScene, end };
}

/** A lamp of the family in the wall: the lantern, the face of its owner and the name (a box of 82, middle 0, 0). */
export function lampOf(c, who, t = 0, name = true) { K.item(c, 'lantern', who === 'folks' ? 17 : 14, -8, 46, { lit: true }); faceOf(c, who, -14, -9, who === 'folks' ? 12 : 16, t); if (name) K.label(c, who === 'folks' ? 'Mum, Dad' : M.WHO[who], 0, 29, 17, INKS[who], { halo: '#fff3d0', max: 72 }); }

// ---------------------------------------------------------------- the cards of the ideas (420 x 168)
const CELL = 46, JX = 141, JY = 14, at4 = (i) => [JX + (i % 3 + 0.5) * CELL, JY + (Math.floor(i / 3) + 0.5) * CELL], wall3 = (cells, cols, x, y, s) => K.layer(420, 168, (c) => cells.forEach((k, i) => K.at(c, x + (i % cols + 0.5) * s, y + (Math.floor(i / cols) + 0.5) * s, { s: s / 82 }, () => { if (k) { hole(c, i, 0, true); drawThing(c, k, 0, 0, 66); } else block(c, i, 0); })));
const J4 = wall3(['', '', '', '', 'lamp', 'cart', '', '', ''], 3, JX, JY, CELL), D5 = wall3(['', '', '', '', '', '', '', '', '', '', '', '', '', '', ''], 5, 102, 6, 43), at5 = (i) => [102 + (i % 5 + 0.5) * 43, 6 + (Math.floor(i / 5) + 0.5) * 43];
const slip = (c, x, y, lines, bad, k, t) => { K.at(c, x, y, { r: (x < 200 ? -1 : 1) * 0.03 }, () => { K.card(c, -58, -50, 116, 98, { tone: bad && k > 0 ? ['#f6dfe2', '#b0606a'] : PAPER, r: 9 }); lines.forEach((s, i) => K.label(c, s, 0, -34 + i * 20, 17, K.TEXT, { max: 108 })); if (k > 0) K.at(c, 0, 33, { s: K.pop(k) }, () => { if (bad) { K.box(c, -31, -12, 62, 24, 6, '#d23a3a', '#ffffff', 2.4); K.label(c, 'JOKE', 0, 0.5, 17, '#ffffff'); } else K.tick(c, 0, 0, 13); }); }); };
export const IDEAS2 = [
  (c, t) => { ground.draw(c); J4.draw(c); const u = t % 6, a = K.clamp((u - 1.6) / 0.4), b = K.clamp((u - 2.8) / 0.4); slip(c, 71, 82, ['The lamp is', 'in the', 'top row.'], true, a, t); slip(c, 349, 82, ['The lamp is', 'next to', 'the cart.'], false, b, t); const [x, y] = at4(4); if (u > 0.5) frameAt(c, x - 22, y - 22, 44, 44, u > 2.4 ? '#4aa84a' : '#3a9ad8'); if (u > 3.8) { const [p, q] = at4(7); jewel(c, 'ruby', p, q, 40, { s: K.pop(K.clamp((u - 3.8) / 0.35)) }); } },
  (c, t) => {
    ground.draw(c); D5.draw(c); const u = t % 7, on = [u > 0.9 && u < 3.2, u > 3.2], put = (i, who) => { const [x, y] = at5(i); K.at(c, x, y, { s: 43 / 78 }, () => { hole(c, i, 0, true); lampOf(c, who, t, false); }); }; put(6, 'flint'); put(3, 'opal');
    faceOf(c, 'flint', 50, 50, 30, t); tag(c, 'Flint', 50, 96); K.item(c, 'scroll', 50, 134, 36);
    for (const [i, j, s, w, at, live] of [[6, 11, 'ruby', 'just below my lamp', 0.9, on[0]], [3, 8, 'emerald', 'just below hers', 3.2, on[1]]]) { const [x, y] = at5(i), [p, q] = at5(j); if (live) { frameAt(c, x - 21, y - 21, 42, 42, '#4aa84a'); tag(c, w, 210, 152); } if (u > at + 0.9) jewel(c, s, p, q, 34, { s: K.pop(K.clamp((u - at - 0.9) / 0.35)) }); }
  },
];
