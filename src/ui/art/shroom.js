// The pictures of Mushroom Says (ui/landgames.js shroomGame), and the mushroom with a face that Fairy Games borrows (ui/art/fairy.js).
// Only drawing: the rules, the hit zones and the clock stay in the game. The painter keeps its own small state (where the hero is in his jump,
// which orders went well) and reads it from the game: g.q, g.shown, g.left, g.over.
import * as K from './kit.js';
import * as P from './pics.js';

// ---------------------------------------------------------------- a mushroom
/** Light blue and dark purple, and a pattern for each colour: a colour-blind child tells them apart too (red: dots, blue: arches, yellow: a zigzag, purple: rays). */
const CAP = { red: '#e5402e', blue: '#5ab0ff', yellow: '#f6cc34', purple: '#5a2a90' };
/** Big and small, as the orders say it: r = half the width of the cap, up = its height, stem = the foot. */
export const BIG = { r: 43, up: 37, stem: 90 }, SMALL = { r: 28, up: 24, stem: 54 };
/** How high the top of the cap is above the ground. */
export const topOf = (m) => m.stem + m.up - 5;

function capShape(c, m) { const y = -m.stem, r = m.r; c.moveTo(-r, y + 2); c.bezierCurveTo(-r * 1.02, y - m.up * 1.32, r * 1.02, y - m.up * 1.32, r, y + 2); c.quadraticCurveTo(r * 0.96, y + r * 0.2, r * 0.6, y + r * 0.2); c.quadraticCurveTo(0, y + r * 0.34, -r * 0.6, y + r * 0.2); c.quadraticCurveTo(-r * 0.96, y + r * 0.2, -r, y + 2); }
function pattern(c, colour, m) {
  const y = -m.stem + 3, r = m.r, up = m.up;
  if (colour === 'red') { for (const [dx, dy, s] of [[-0.5, -0.36, 0.17], [0.1, -0.68, 0.15], [0.58, -0.3, 0.14], [0.02, -0.14, 0.11], [-0.86, 0.02, 0.09]]) K.oval(c, dx * r, y + dy * up, s * r, s * r * 0.9, '#fffaf0', null); }
  else if (colour === 'blue') { for (const k of [0.36, 0.72]) { c.beginPath(); c.ellipse(0, y + 5, r * k, up * k * 1.06, 0, Math.PI, 0); c.strokeStyle = '#ffffff'; c.lineWidth = r * 0.12; c.stroke(); } }
  else if (colour === 'yellow') { const pts = []; for (let i = 0; i <= 8; i++) pts.push([-r + r * i / 4, y - up * (i % 2 ? 0.56 : 0.14)]); K.line(c, pts, '#8a5210', r * 0.11); }
  else { c.lineCap = 'round'; for (const a of [-1.05, -0.52, 0, 0.52, 1.05]) K.line(c, [[Math.sin(a) * r * 0.16, y - up * 0.86], [Math.sin(a) * r * 1.02, y + 6]], '#dcbcff', r * 0.1); }
}
/** The modelled mushroom (atlas b_shroom): big or small, open or shut. A shut cap is higher than it is wide. */
const model = (colour, m) => { const shut = m.up > m.r * 1.2, r = shut ? m.r / 0.6 : m.r, big = r > 35; return [`sh_${big ? 'big' : 'small'}_${colour}${shut ? '~shut' : ''}`, r / (big ? 43 : 28), m.stem / ((big ? 90 : 54) * (shut ? 0.62 : 1))]; };
function paintMushroom(c, colour, m) {
  const [name, sx, sy] = model(colour, m); if (P.has(name)) { K.at(c, 0, 0, { sx, sy }, () => P.pic(c, name)); return; }
  const w = m.r * 0.46, s = m.stem, foot = () => { c.moveTo(-w * 0.82, -s); c.quadraticCurveTo(-w * 0.86, -s * 0.55, -w * 1.3, -s * 0.2); c.quadraticCurveTo(-w * 1.5, 1, -w * 0.7, 2); c.quadraticCurveTo(0, 4, w * 0.7, 2); c.quadraticCurveTo(w * 1.5, 1, w * 1.3, -s * 0.2); c.quadraticCurveTo(w * 0.86, -s * 0.55, w * 0.82, -s); };
  K.shape(c, foot, '#fff3dd'); K.inside(c, foot, () => { K.shape(c, () => { c.moveTo(w * 0.5, -s); c.quadraticCurveTo(w * 0.5, -s * 0.4, w * 0.9, 6); c.lineTo(w * 2, 6); c.lineTo(w * 2, -s); }, '#ecd6b2', null); K.oval(c, 0, -s + m.r * 0.26, w * 1.4, m.r * 0.2, 'rgba(120,70,30,.28)', null); });
  K.shape(c, foot, null);
  const cap = () => capShape(c, m), col = CAP[colour]; K.shape(c, cap, col);
  K.inside(c, cap, () => { K.shape(c, () => { c.moveTo(m.r * 1.2, -s - m.up * 1.2); c.lineTo(m.r * 0.5, -s - m.up * 1.2); c.quadraticCurveTo(m.r * 0.92, -s - m.up * 0.3, m.r * 0.3, -s + m.r * 0.4); c.lineTo(m.r * 1.2, -s + m.r * 0.4); }, K.darker(col, 0.16), null); pattern(c, colour, m); K.shape(c, () => { c.moveTo(-m.r * 1.1, -s + m.r * 0.12); c.quadraticCurveTo(0, -s + m.r * 0.26, m.r * 1.1, -s + m.r * 0.12); c.lineTo(m.r * 1.1, -s + m.r * 0.5); c.lineTo(-m.r * 1.1, -s + m.r * 0.5); }, K.darker(col, 0.34), null); K.oval(c, -m.r * 0.42, -s - m.up * 0.68, m.r * 0.2, m.r * 0.075, 'rgba(255,255,255,.6)', null, 1, -0.55); });
  K.shape(c, cap, null, K.INK, 2.6);
}
const KEPT = new Map();
function kept(colour, m) { const id = colour + m.r + m.stem; let l = KEPT.get(id); if (!l) { l = K.layer(m.r * 2 + 12, m.stem + m.up + 14, (c) => K.at(c, m.r + 6, m.stem + m.up + 8, {}, () => paintMushroom(c, colour, m)), 1.4); KEPT.set(id, l); } return l; }
/** A mushroom with its foot at (x, y). o: t, id (blinks at its own time), mood 'happy' | 'glad' | 'sad' | 'oh', sq (pressed down: 0.15 is a lot, below 0: stretched), dx (a shake). Gives back the height of its top now. */
export const modelled = (colour, m) => P.has(model(colour, m)[0]);
export function mushroom(c, colour, m, x, y, { t = 0, id = 0, mood = 'happy', sq = 0, dx = 0 } = {}) {
  P.want('b_shroom'); const live = Math.sin(t * 1.9 + id * 1.3) * 0.012, sy = 1 - sq + live, w = m.r * 0.46, f = 0.3 + m.r / 43 * 0.92; K.shadow(c, x, y + 1, m.r * 0.72, m.r * 0.17, 0.22);
  K.at(c, x + dx, y, { sx: 1 + sq * 0.6 - live, sy }, () => {
    kept(colour, m).draw(c, -m.r - 6, -m.stem - m.up - 8); const ey = -m.stem * 0.42, gap = w * 0.56, e = 2 + f * 1.3;
    for (const k of [-1, 1]) { K.oval(c, k * w * 0.92, ey + 6 * f + 1, 3.6 * f, 2.3 * f, 'rgba(240,110,96,.5)', null);
      if (mood === 'glad') K.arc(c, k * gap, ey + 1.5, 3.4 * f + 0.4, Math.PI * 1.1, Math.PI * 1.9, K.INK, 2.2); else if (t > 0 && (t + id * 0.9) % 4.1 < 0.13) K.line(c, [[k * gap - e, ey], [k * gap + e, ey]], K.INK, 2); else { const g = mood === 'oh' ? 1.15 : 1; K.oval(c, k * gap, ey, e * 0.9 * g, e * 1.2 * g, '#2a1810', null); K.oval(c, k * gap + e * 0.3, ey - e * 0.45, e * 0.36, e * 0.42, '#ffffff', null); } }
    const my = ey + 6.4 * f + 1; if (mood === 'glad') K.shape(c, () => { c.moveTo(-4.6 * f, my); c.quadraticCurveTo(0, my + 1, 4.6 * f, my); c.quadraticCurveTo(3 * f, my + 6 * f, 0, my + 6 * f); c.quadraticCurveTo(-3 * f, my + 6 * f, -4.6 * f, my); }, '#8a2a20', K.INK, 1.5); else if (mood === 'sad') K.arc(c, 0, my + 5 * f, 3.6 * f, Math.PI + 0.6, -0.6, '#8a3224', 2); else if (mood === 'oh') K.oval(c, 0, my + 2.6 * f, 2.2 * f, 2.8 * f, '#8a2a20', K.INK, 1.4); else K.arc(c, 0, my - 2.4 * f, 4 * f, 0.5, Math.PI - 0.5, '#8a3224', 2);
  });
  return y - topOf(m) * sy;
}
/** How far a mushroom is pressed down u seconds after somebody landed on it. */
export const spring = (u, d = 0.17) => (u <= 0 || u > 1.2 ? 0 : d * Math.exp(-4.6 * u) * Math.cos(u * 17));

// ---------------------------------------------------------------- pieces both games use
/** The line that says the answer can be left: at the right end of the bottom edge. */
export function goOn(c, g, y = 531) { if (!(g.shown && g.shown.min <= 0 && g.shown.t > 0.3)) return; K.card(c, 410, y, 134, 23, { r: 10, lw: 2, lift: 2 }); K.label(c, 'bấm để đi tiếp', 420, y + 12, 13, K.TEXT, { align: 'left', weight: 700 }); K.poly(c, [[526, y + 6], [526, y + 18], [535, y + 12]], K.C.orange, K.INK, 1.6); }
/** A soft white-gold light behind the right thing. */
export function glow(c, x, y, w, h, t) { const k = 1 + Math.sin(t * 5) * 0.03; for (const [q, a] of [[1.16, 0.3], [1, 0.5]]) K.box(c, x + w / 2 - w * q * k / 2, y + h / 2 - h * q * k / 2, w * q * k, h * q * k, 20, `rgba(255,250,190,${a})`, null); K.box(c, x, y, w, h, 18, null, '#ffffff', 5); K.box(c, x, y, w, h, 18, null, K.C.good, 2.6); }
export const starsFor = (n, win, all) => (n >= all ? 3 : n >= win ? 2 : n >= win / 2 ? 1 : 0);
/** Seconds since the last frame, for the small motions of a painter: never negative, never a jump. */
export const stepOf = (A, t) => { const d = K.clamp(t - A.last, 0, 0.1); A.last = t; return d; };

// ---------------------------------------------------------------- the clearing
function forest(c) {
  if (P.scene(c, 'wood_day', 0, 0, 560, 560)) return;
  const s = c.createLinearGradient(0, 0, 0, 330); s.addColorStop(0, '#bfe8d8'); s.addColorStop(0.55, '#e4f6d0'); s.addColorStop(1, '#fbfbd2'); c.fillStyle = s; c.fillRect(0, 0, 560, 560);
  for (const [r, a] of [[150, 0.22], [105, 0.3], [64, 0.45]]) K.oval(c, 300, 168, r, r, `rgba(255,252,205,${a})`, null);
  // three rows of trees, paler with the distance
  const tree = (x, y, h, leaf, trunk, k = 0.14) => { const d = K.darker(trunk, 0.14), top = [[x, y - h * 0.82, h * 0.2], [x - h * 0.18, y - h * 0.63, h * 0.19], [x + h * 0.18, y - h * 0.63, h * 0.19], [x, y - h * 0.56, h * 0.2]]; K.poly(c, [[x - h * 0.05, y - h * 0.5], [x + h * 0.05, y - h * 0.5], [x + h * 0.075, y], [x - h * 0.075, y]], trunk, null); K.poly(c, [[x + h * 0.015, y - h * 0.5], [x + h * 0.05, y - h * 0.5], [x + h * 0.075, y], [x + h * 0.03, y]], d, null); K.puffs(c, top, K.darker(leaf, k), null); K.puffs(c, top.map(([a, b, q]) => [a - h * 0.02, b - h * 0.03, q * 0.88]), leaf, null); for (const [u, v] of [[-0.18, -0.72], [0.02, -0.9], [0.14, -0.7], [-0.04, -0.62]]) K.arc(c, x + u * h, y + v * h, h * 0.055, 3.5, 5.6, K.lighter(leaf, 0.42), h * 0.014); };
  for (let i = 0; i < 11; i++) tree(i * 58 - 8 + K.chance(i) * 18, 262, 126 + K.chance(i + 20) * 34, '#c4e6b2', '#cdd0a8', 0.05);
  K.puffs(c, Array.from({ length: 13 }, (_, i) => [i * 48 - 6, 268 + K.chance(i + 7) * 6, 24 + K.chance(i) * 9]), '#aedb9a', null);
  for (const [x, h] of [[-6, 236], [100, 170], [462, 176], [568, 240]]) tree(x, 290, h, '#8ecb78', '#a98a5c');
  for (const [a, b, w] of [[150, 40, 46], [250, 190, 60], [395, 330, 50]]) K.poly(c, [[a + 70, 0], [a + 70 + w, 0], [b + w * 2.3, 330], [b, 330]], 'rgba(255,255,226,.26)', null);
  K.puffs(c, Array.from({ length: 12 }, (_, i) => [i * 52 - 4, 294 + (i % 3) * 3, 18 + K.chance(i + 40) * 9]), '#7fc168', null);
  for (let i = 0; i < 12; i++) K.arc(c, i * 52 - 6, 291 + (i % 3) * 3, 10 + K.chance(i + 40) * 5, 3.5, 5.4, '#a6dc8c', 2.4);
  // the ground: a sunny round clearing with its darker rim
  const g = c.createLinearGradient(0, 290, 0, 560); g.addColorStop(0, '#93d06c'); g.addColorStop(1, '#5fa84e'); c.fillStyle = g; c.fillRect(0, 294, 560, 266);
  K.oval(c, 280, 352, 330, 62, '#a9dc7c', null); K.oval(c, 280, 350, 268, 44, '#bbe68c', null); K.oval(c, 280, 452, 170, 32, 'rgba(188,230,140,.5)', null);
  for (let i = 0; i < 46; i++) { const x = K.chance(i * 3) * 560, y = 372 + K.chance(i * 3 + 1) * 184; K.grass(c, x, y, 0.8 + (y - 330) / 330, i % 3 ? '#4f9a44' : '#79c05c'); }
  for (const [x, y, s] of [[186, 392, 0.62], [205, 400, 0.5], [398, 384, 0.55], [26, 392, 0.6], [534, 388, 0.55], [168, 540, 0.8], [148, 528, 0.66], [404, 530, 0.7]]) K.flower(c, x, y, s, '#ffffff');
  for (const [x, y, s] of [[232, 398, 1], [330, 392, 0.8], [36, 470, 1.1], [150, 462, 0.8], [386, 446, 0.8], [540, 440, 1]]) { K.oval(c, x, y, 7 * s, 4 * s, '#cfd3bd', '#7f9a68', 1.6); K.oval(c, x + 9 * s, y + 2, 4 * s, 2.6 * s, '#bfc5ac', '#7f9a68', 1.6); }
  // a tree stump and ferns in the two near corners
  K.shadow(c, 62, 526, 46, 9, 0.18); K.shape(c, () => { c.moveTo(30, 494); c.quadraticCurveTo(31, 514, 20, 526); c.quadraticCurveTo(62, 534, 104, 526); c.quadraticCurveTo(93, 514, 94, 494); }, '#a8703e'); for (const x of [42, 56, 74, 86]) K.line(c, [[x, 508], [x - 1, 522]], '#7c4c26', 2); K.oval(c, 62, 494, 32, 9, '#eccb94'); K.oval(c, 62, 494, 20, 5.4, null, '#c69a5c', 2); K.oval(c, 62, 494, 9, 2.4, null, '#c69a5c', 2);
  const fern = (x, y, s) => { for (const [a, b] of [[-26, -18], [-14, -30], [0, -35], [14, -30], [26, -18]]) { K.bend(c, [x, y], [x + a * 0.3 * s, y + b * 0.9 * s], [x + a * s, y + b * s], K.INK, 9 * s); K.bend(c, [x, y], [x + a * 0.3 * s, y + b * 0.9 * s], [x + a * s, y + b * s], '#58a84c', 5.4 * s); K.bend(c, [x, y], [x + a * 0.3 * s, y + b * 0.9 * s], [x + a * s, y + b * s], '#8ed070', 1.4 * s); } };
  fern(20, 540, 0.9); fern(536, 530, 0.9);
}
/** Specks of light that float in the sun. */
function motes(c, t) { for (let i = 0; i < 9; i++) { const x = (i * 67 + t * (5 + i % 3 * 2) + Math.sin(t * 0.7 + i) * 12) % 580 - 10, y = 190 + (i * 53) % 210 + Math.sin(t * 0.9 + i * 2) * 10; K.oval(c, x, y, 2 + (i % 3) * 0.6, 2 + (i % 3) * 0.6, `rgba(255,255,214,${0.55 + 0.35 * Math.sin(t * 1.7 + i)})`, null); } }

// ---------------------------------------------------------------- the board
const HERO = 'nam', HOME = { x: 98, y: 448 }, TALL = 78, HOST = { x: 474, y: 450 };
/** The painter of one game. v: at(i) → the foot of mushroom i, stay: the button, hear: the loudspeaker, off() → no English voice, rounds, win: the points for the prize. */
export function shroomArt(v) {
  const back = K.layer(560, 560, forest), fx = new K.Fx();
  // the numbers under the mushrooms and the row of little balls stand still: kept as pictures
  const digits = K.layer(560, 28, (c) => { for (let i = 0; i < 6; i++) K.keycap(c, String(i + 1), v.at(i).x, 13, 11.5); });
  const score = K.layer(154, 34, (c) => { K.card(c, 3, 3, 148, 26, { r: 13, lw: 2.2, lift: 2 }); K.steps(c, 14, 16, Array.from({ length: v.rounds }, (_, i) => A.marks[i] || (i === A.marks.length ? 'now' : '')), 18, 6); }); let shownMarks = 0;
  const A = { last: 0, q: null, sh: null, qT: 0, shT: 0, marks: [], from: null, landed: false, endT: 0 };
  const sizeOf = (m) => (m.size === 'big' ? BIG : SMALL), hero = { x: HOME.x, y: HOME.y, s: 1 };
  const party = (x, y) => { fx.sparkle(x, y, 12, 52); fx.confetti(x, y, 14, 0.85); };
  function follow(g, dt) {
    if (g.q !== A.q) { A.q = g.q; A.qT = 0; A.from = { ...hero }; }
    if (g.shown !== A.sh) { A.sh = g.shown; A.shT = 0; A.landed = false; A.from = { ...hero }; if (A.sh) { A.marks.push(A.sh.ok ? 'right' : 'wrong'); if (A.sh.ok && A.sh.pick < 0) party(HOME.x, HOME.y - 60); } }
    A.qT += dt; A.shT += dt; fx.update(dt);
    // the hero: at home, in the air, or on the mushroom he chose
    const up = A.sh && A.sh.pick >= 0, k = K.clamp((up ? A.shT : A.qT) / 0.42), f = A.from || HOME; let to = HOME, s = 1;
    if (up) { const p = v.at(A.sh.pick), m = g.q.row[A.sh.pick], z = sizeOf(m); to = { x: p.x - (m.animal ? 13 : 0), y: p.y - topOf(z) * (1 - spring(A.shT - 0.42)) + 5 }; s = 0.88; if (k >= 1 && !A.landed) { A.landed = true; if (A.sh.ok) party(p.x, p.y - topOf(z) - 34); else fx.puff(p.x, p.y - topOf(z), 7, '#ffffff', 26); } }
    const e = K.ease(k), far = Math.hypot(to.x - f.x, to.y - f.y); hero.x = f.x + (to.x - f.x) * e; hero.y = f.y + (to.y - f.y) * e - (far > 4 ? Math.sin(Math.PI * k) * 74 : 0); hero.s = (f.s || 1) + (s - (f.s || 1)) * e; hero.air = far > 4 && k < 1;
  }
  function row(c, g, t) {
    const sh = g.shown;
    g.q.row.forEach((m, i) => {
      const { x, y } = v.at(i), z = sizeOf(m), mine = sh && sh.pick === i, right = sh && g.q.says && i === g.q.a, u = A.shT - 0.42, on = mine && u >= 0, showIt = right && !sh.ok;
      if (showIt) glow(c, x - 44, y - topOf(z) - 8, 88, topOf(z) + 20, t);
      const mood = !sh ? 'happy' : right ? 'glad' : on ? 'oh' : sh.ok ? (g.q.says ? 'happy' : 'glad') : 'happy';
      const top = mushroom(c, m.colour, z, x, y, { t, id: i, mood, sq: on ? spring(u) : showIt ? -Math.abs(Math.sin(A.shT * 5)) * 0.05 : 0, dx: on && !sh.ok ? K.shake(u / 0.6, 5) : 0 });
      if (m.animal) { const side = on || (mine && A.shT > 0.25) ? K.ease(K.clamp((A.shT - 0.25) / 0.2)) : 0, hop = side > 0 && side < 1 ? Math.sin(side * Math.PI) * 14 : 0, fly = m.animal === 'butterfly'; K.animal(c, m.animal, x + side * z.r * 0.52, top + (fly ? 2 - Math.abs(Math.sin(t * 1.6)) * 3 : 4) - hop, m.size === 'big' ? 42 : 38, { t: fly ? t * 0.5 : t + i, shade: false, mood: on && !sh.ok ? 'sad' : 'happy' }); }
    });
  }
  /** Ticks and crosses, in front of everything that stands on the mushrooms. */
  function marks(c, g) {
    const sh = g.shown; if (!sh) return; const k = K.clamp((A.shT - 0.4) / 0.3); if (k <= 0) return;
    if (sh.pick >= 0) { const p = v.at(sh.pick); (sh.ok ? K.tick : K.cross)(c, p.x + 30, p.y - topOf(sizeOf(g.q.row[sh.pick])) + 14, 14, true, k); }
    if (!sh.ok && g.q.says) { const p = v.at(g.q.a), y = p.y - topOf(sizeOf(g.q.row[g.q.a])); K.tick(c, p.x + 30, y + 14, 14, true, k); }
  }
  /** What Clover says about the answer, in a bubble in the free middle of the clearing: its tip points at her. */
  const verdict = (c, g) => { const sh = g.shown; if (!sh) return; const k = Math.max(0.05, K.pop(A.shT / 0.25)), good = sh.ok, s = good ? (g.q.says ? 'Well done!' : 'Good! Mushroom did not say it.') : g.q.says ? g.q.np : 'No "Mushroom says": stay still!';
    K.at(c, 436, 408, { s: k }, () => { const [fill, edge] = good ? ['#e6f8de', '#2a8a3e'] : ['#fffbea', '#6a4420']; K.box(c, -286, -33, 262, 72, 13, 'rgba(60,30,10,.2)', null); K.box(c, -286, -36, 262, 72, 13, fill, edge, 2.8); K.poly(c, [[-26, -9], [-4, -2], [-26, 7]], fill, null); K.line(c, [[-24, -9], [-4, -2], [-24, 7]], edge, 2.8); if (!good) K.tick(c, -264, 0, 12); K.para(c, s, good ? -276 : -246, -33, good ? 242 : 214, 66, { max: 19, min: 14, col: good ? '#145a28' : K.TEXT }); }); };
  /** The end: the card, and the two friends who wave or cheer. */
  function finish(c, g, t, dt) { A.endT += dt; const win = g.right >= v.win; K.endCard(c, `${g.right} / ${v.rounds}`, win ? 'You listened so well!' : 'Listen and try again!', { y: 146, h: 184, got: starsFor(g.right, v.win, v.rounds), k: A.endT / 0.4, t }); K.person(c, HERO, 196, 446, 92, { t, mood: win ? 'glad' : 'happy', arm: win ? 'up' : 'wave' }); K.person(c, 'elf', 364, 446, 98, { t, flip: true, mood: win ? 'glad' : 'happy', arm: win ? 'up' : 'wave' }); }
  return function draw(c, g, t) {
    const dt = stepOf(A, t); follow(g, dt); back.draw(c); motes(c, t); if (!g.q) return;
    const sh = g.shown, talk = !sh && A.qT < 2.6;
    row(c, g, t);
    fx.draw(c);
    // Clover, who gives the orders, and the hero who jumps
    if (!g.over) {
      const still = sh && sh.pick < 0, landed = sh && A.shT > 0.42;
      K.person(c, 'elf', HOST.x, HOST.y, 84, { t, flip: true, mood: !sh ? (talk ? 'talk' : 'happy') : sh.ok ? 'glad' : 'calm', arm: !sh ? 'hold' : sh.ok ? 'up' : 'hips' });
      if (Math.abs(hero.y - HOME.y) < 60) K.shadow(c, hero.x, HOME.y, 18, 4, 0.2);
      K.person(c, HERO, hero.x, hero.y, TALL * hero.s, { t, shade: false, mood: !sh ? 'happy' : sh.ok ? 'glad' : landed || still ? 'sorry' : 'happy', arm: hero.air ? 'up' : !sh ? 'down' : still ? 'stop' : sh.ok ? 'up' : 'cover', hop: landed && sh.ok && !still ? Math.abs(Math.sin((A.shT - 0.42) * 8)) * 0.2 : 0 });
      marks(c, g); verdict(c, g);
    }
    if (g.over) { finish(c, g, t, dt); return; }
    digits.draw(c, 0, v.at(0).y + 9); K.speech(c, 16, 12, 528, 112, g.q.text, { look: 'elf', name: 'Clover says…', t, talk, mood: sh ? (sh.ok ? 'glad' : 'calm') : 'happy', right: 58, max: g.q.text.length > 62 ? 19 : 22, min: 15 }); K.hearButton(c, v.hear, v.off());
    // the button for the orders that Mushroom did not say
    const good = sh && !g.q.says, bad = sh && sh.pick < 0 && g.q.says; K.button(c, v.stay, 'Stay still', { key: '0', px: 21, state: good ? 'right' : bad ? 'wrong' : 'normal', k: sh ? K.clamp(A.shT / 0.5) : 1, iconW: 34, icon: (d, x, y) => K.stampPerson(d, HERO, x + 2, y + 19, 38, { arm: 'stop', mood: 'calm' }) });
if (shownMarks !== A.marks.length) { shownMarks = A.marks.length; score.redraw(); } score.draw(c, 399, 468);
    if (!sh) K.timeBar(c, 24, 540, 512, g.left / g.limit, { t, h: 12 });
    goOn(c, g);
  };
}
