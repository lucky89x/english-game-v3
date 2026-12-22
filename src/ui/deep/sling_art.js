// (22/12, turn 141) The pictures of the deeper Archery (the rules of play are in ui/deep/sling.js). The fair itself (sky, tents, people, bow, straw) is the
// painter of the old game, ui/art/range.js; here is what the new game adds: boards with a word, the wheel they hang on, stones, the squirrel under
// its balloon, the golden arrow and the rockets. Nothing here decides anything.
import * as K from '../art/kit.js';
import { drawRange } from '../art/range.js';
import * as S from '../../core/deep/sling.js';
import { richText, hearAt, levelEnd, levelMask } from '../levels.js';

const { C, INK } = K, DISC = 22, HUES = ['#e8443a', '#2f6fd0', '#2e9a5a'], WHEEL = { x: 280, y: 226, rx: 164, ry: 70 }, GOLD = { x: 312, y: 508, w: 88, h: 48 }, RACK = { x: 160, y: 556 };
const PICS = new Map();
/** A finished picture that is kept: at most 90 of them. */
const pic = (id, w, h, fn, zoom = 1.1) => { let l = PICS.get(id); if (!l) { if (PICS.size > 90) PICS.clear(); l = K.layer(w, h, fn, zoom); PICS.set(id, l); } return l; };

// ---------------------------------------------------------------- the boards
const TONES = { fly: ['#fff8e4', '#e6c890', '#d8432f', K.TEXT], stone: ['#c9ccd2', '#9a9ea8', '#868b96', '#3c3f48'], here: ['#e2f8d6', '#a8d88c', '#d8432f', '#12401c'], hit: ['#e2f8d6', '#a8d88c', '#d8432f', '#12401c'] };
function board(c, word, w, state) {      // in a box (w + 12) x 60, the middle of the board at (w / 2 + 6, 30)
  const [face, foot, ring, ink] = TONES[state] || TONES.fly, x = 6, y = 30, d = x + DISC, stone = state === 'stone';
  K.box(c, d, y - 14, w - DISC, 34, 8, foot, INK, 2.4); K.box(c, d, y - 17, w - DISC, 34, 8, face, INK, 2.4); K.line(c, [[d + 24, y - 12], [x + w - 8, y - 12]], 'rgba(255,255,255,.8)', 2.2);
  K.label(c, word, (d + DISC + x + w) / 2 - 1, y + 1, 18.5, ink, { max: w - DISC * 2 - 8 });
  for (const [k, q] of [[1, '#fffdf4'], [0.72, ring], [0.4, stone ? '#d8dade' : '#ffd23c']]) K.oval(c, d, y, DISC * k, DISC * k, stone && k === 1 ? '#c9ccd2' : q, null); K.oval(c, d, y, DISC, DISC, null, INK, 2.6); K.oval(c, d - 8, y - 11, 5.4, 2.6, 'rgba(255,255,255,.7)', null, 1, -0.6);
  if (stone) for (const p of [[[d - 14, y - 12], [d - 5, y - 3], [d - 9, y + 6]], [[x + w - 26, y - 16], [x + w - 18, y - 6], [x + w - 24, y + 4]], [[d + 34, y + 16], [d + 40, y + 9]]]) K.line(c, p, '#6b6f7a', 2);
}
const boardPic = (c, b, state, x, y, o) => K.at(c, x, y, o, () => pic(`b|${b.word}|${b.w}|${state}`, b.w + 12, 60, (d) => board(d, b.word, b.w, state)).draw(c, -b.w / 2 - 6, -30));
/** The robot that carries a board: its two arms hold the ends of the word. (x, y) is the middle of the board. */
const drone = (c, x, y, hue, t, sad = false) => {
  pic(`d|${hue}|${+sad}`, 76, 40, (d) => { for (const q of [-1, 1]) { K.limb(d, [[38 + q * 12, 18], [38 + q * 26, 13]], 3, '#8f9ab0', INK, 1.8); K.box(d, 38 + q * 26 - 3.5, 9, 7, 7, 2, '#5c6478', INK, 1.7); K.line(d, [[38 + q * 11, 28], [38 + q * 15, 39]], INK, 2.2); } K.box(d, 22, 9, 32, 21, 9, '#eef2f8', INK, 2.2); K.box(d, 23.4, 23, 29.2, 5.4, 3, HUES[hue], null); K.box(d, 22, 9, 32, 21, 9, null, INK, 2.2); K.box(d, 27, 12, 22, 10, 5, '#2f3a56', null); for (const q of [-1, 1]) K.oval(d, 38 + q * 5, 17, sad ? 2.8 : 2.1, sad ? 3.2 : 2.7, '#8ff0ff', null); }).draw(c, x - 38, y - 56);
  for (const q of [-1, 1]) K.oval(c, x + q * 26, y - 48, 7 + 6 * Math.abs(Math.sin(t * 34 + q)), 2.6, 'rgba(236,244,252,.9)', 'rgba(74,42,22,.55)', 1.2);
};
const arrowPic = (c, x, y, ang, gold = false, len = 40) => K.at(c, x, y, { r: ang, s: len / 40 }, () => pic(`a|${+gold}`, 54, 22, (d) => {
  K.line(d, [[8, 11], [44, 11]], INK, 5); K.line(d, [[8, 11], [44, 11]], gold ? '#ffd23c' : '#d9a25e', 2.6); for (const q of [-1, 1]) K.poly(d, [[6, 11], [2, 11 + q * 7], [13, 11 + q * 7], [18, 11]], gold ? (q < 0 ? '#fff0a0' : '#f0b428') : q < 0 ? '#f0604a' : '#d63c2c', INK, 1.6); K.poly(d, [[52, 11], [41, 5], [43.6, 11], [41, 17]], gold ? '#ffe680' : '#c9d2de', INK, 1.7);
}).draw(c, -52, -11));
const stuck = (c, b, x, y, rot = 0) => { if (!b.arrow) return; const { dx, dy, ang, gold } = b.arrow, u = Math.cos(rot), v = Math.sin(rot); arrowPic(c, x + dx * u - dy * v, y + dx * v + dy * u, ang + rot, gold, 32); };

// ---------------------------------------------------------------- the squirrel, the golden arrow, the rockets
function squirrel(c, x, y, h, { t = 0, glad = false, up = false } = {}) {      // its feet at (x, y)
  K.at(c, x, y, { s: h / 60 }, () => {
    const w = Math.sin(t * 5) * 2; K.shape(c, () => { c.moveTo(8, -8); c.bezierCurveTo(34, -2, 40 + w, -30, 27 + w, -46); c.bezierCurveTo(20 + w, -57, 6 + w, -50, 13 + w, -42); c.bezierCurveTo(21, -34, 14, -20, 6, -20); }, '#b8662c'); K.bend(c, [15, -12], [30 + w, -26], [22 + w, -44], '#e8a868', 3.4);
    K.shape(c, () => { c.moveTo(-12, -2); c.bezierCurveTo(-17, -30, 13, -32, 13, -4); c.quadraticCurveTo(0, 4, -12, -2); }, '#cf7a3a'); K.oval(c, -1, -11, 7, 9.5, '#ffe6c4', null); for (const q of [-1, 1]) { K.oval(c, q * 7, -1, 6, 3, '#b8662c', INK, 2); const a = up ? -40 : -13 + Math.sin(t * 6 + q) * 1.5; K.limb(c, [[q * 9, -20], [q * (up ? 12 : 13), a]], 4, '#cf7a3a', INK, 2); K.poly(c, [[q * 5, -50], [q * 12, -61], [q * 13, -46]], '#cf7a3a', INK, 2.2); }
    K.oval(c, 0, -38, 14.5, 13, '#cf7a3a'); K.oval(c, 0, -33, 8.5, 6.4, '#ffe6c4', null); for (const q of [-1, 1]) { if (glad) K.arc(c, q * 6, -39, 2.8, Math.PI, 0, INK, 2.2); else { K.oval(c, q * 6, -40, 2.4, 3.2, INK, null); K.oval(c, q * 6 + 0.8, -41, 0.9, 1, '#ffffff', null); } } K.oval(c, 0, -35.6, 2, 1.5, INK, null); if (glad) K.shape(c, () => { c.moveTo(-3.6, -32.6); c.quadraticCurveTo(0, -27, 3.6, -32.6); }, '#a83428', INK, 1.4); else K.oval(c, 0, -30.6, 1.8, 2, '#a83428', INK, 1.3);
  });
}
function balloon(c, x, y, col, t) { const q = Math.sin(t * 1.9) * 2; K.bend(c, [x, y + 18], [x + 4 + q, y + 27], [x, y + 36], '#6a4a34', 1.8); pic(`ball|${col}`, 52, 56, (d) => { K.poly(d, [[22, 48], [30, 48], [26, 41]], K.darker(col, 0.15), INK, 1.8); K.oval(d, 26, 24, 20, 21, col, null); K.inside(d, () => d.arc(26, 24, 20.5, 0, K.TAU), () => K.arc(d, 21, 20, 25, -0.5, 2.1, K.darker(col, 0.18), 7)); K.oval(d, 26, 24, 20, 21, null, INK, 2.4); K.oval(d, 18, 14, 5, 3, 'rgba(255,255,255,.8)', null, 1, -0.7); }).draw(c, x - 26, y - 24); }
function rocket(c, x, y, h, state, i = 0) {      // it stands on (x, y)
  const col = [C.red, '#3f8ad0', '#f0a52e', '#8a5cc0'][i % 4]; K.at(c, x, y, { s: h / 40, r: state === 'wrong' ? 0.24 : 0 }, () => {
    if (state !== 'right' && state !== 'wrong') { K.oval(c, 0, -7, 3.4, 2, '#5a3818', null); return; }
    const bad = state === 'wrong'; K.line(c, [[0, -12], [0, 0]], bad ? '#6a625c' : '#a8703a', 2.6); K.box(c, -5, -31, 10, 21, 2.5, bad ? '#8d8a88' : col, INK, 1.9); K.poly(c, [[-7, -30], [0, -41], [7, -30]], bad ? '#a9a5a2' : '#ffe08a', INK, 1.9); if (!bad) K.line(c, [[-5, -21], [5, -21]], '#ffffff', 3); else K.line(c, [[-3, -26], [2, -20], [-2, -15]], INK, 1.5);
  });
}
function drawWheel(c, g, t) {
  const { x, y, rx, ry } = WHEEL; pic('wheel', 380, 190, (d) => { for (const [w, col] of [[10, INK], [6.4, '#e2a552'], [2, '#fbe0a4']]) { d.beginPath(); d.ellipse(190, 95, rx, ry, 0, 0, K.TAU); d.strokeStyle = col; d.lineWidth = w; d.stroke(); } }).draw(c, x - 190, y - 95);
  for (let i = 0; i < 6; i++) { const a = g.turn + (g.boards[0] ? g.boards[0].a : 0) + i * Math.PI / 3, e = [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; K.line(c, [[x, y], e], INK, 5.4); K.line(c, [[x, y], e], i % 2 ? '#f0c884' : '#d08a3e', 2.8); if (i % 2) { K.oval(c, e[0], e[1], 7, 7, '#fff6c0', INK, 2); K.oval(c, e[0], e[1], 11 + Math.sin(t * 5 + i) * 1.6, 11, 'rgba(255,240,150,.35)', null); } }
  K.oval(c, x, y, 17, 14, '#d8432f', INK, 2.6); K.star(c, x, y, 10, '#ffd84a', INK, 1.8, 5, 0.5, g.turn);
}

// ---------------------------------------------------------------- everything together
export function painter(g) {
  const V = { targets: [], falling: [], pop: [], hits: 0, shots: 3, arrow: null, aim: null, t: 0 }, fx = new K.Fx(), A = { last: null, rack: '', stones: [], big: 0, sent: 0, boom: [], sq: '', k: 0, shown: null, b: null };
  const rack = K.layer(110, 60, (c) => K.at(c, 0, 0, {}, () => { K.shadow(c, 52, 54, 48, 4); for (let i = 0; i < S.GAPS; i++) rocket(c, 8 + i * 10.7, 50, 40, g.marks[i] === 'right' && g.over && g.marks.slice(0, i).filter((m) => m === 'right').length < A.sent ? '' : g.marks[i] || '', i); K.box(c, 0, 45, 103, 11, 4, '#b8733a', INK, 2); K.line(c, [[5, 48], [98, 48]], '#e0a468', 1.8); }));
  const card = K.layer(560, 128, (c) => {      // the banner: it changes only with the sentence
    const { text, marks, glow, low, tone, h } = A.b; K.card(c, 12, 8, 536, h, { r: 16, tone }); const n = low ? h - 40 : h; richText(c, text, 92, 14, 376, n - 12, { max: 23, min: 16, marks, style: glow ? 'glow' : 'line' }); if (low) { K.box(c, 26, 8 + h - 36, 508, 28, 8, tone === 'bad' ? '#ffe2cc' : '#fff0c4', null); K.para(c, low, 34, 8 + h - 35, 492, 26, { max: 16, min: 12, col: '#5a3a10' }); }
  });
  /** What stands on the banner just now. */
  const lines = () => {
    const sh = g.shown, nt = g.note, help = g.helper; if (g.phase === 'start' && !g.P.free) return { text: 'Welcome back! Is your bow ready?', tone: 'paper', h: 72 }; if (g.phase === 'free' || g.phase === 'start') return { text: 'Try your bow! You have three free arrows.', low: 'Giữ cây cung, kéo ngược về sau rồi thả tay (hoặc phím ← → và Space).', tone: 'paper', h: 100 };
    if (g.phase === 'volley') { if (sh) return { text: sh.line, low: sh.vi || '', tone: sh.ok ? 'good' : 'paper', h: sh.vi ? 100 : 72 }; if (nt && !nt.good) return { text: `"${nt.word}": ${nt.text}`, marks: [`"${nt.word}"`], glow: true, tone: 'bad', h: 72 }; return { text: g.rule.ask, marks: help ? g.rule.key : [], tone: 'paper', h: 72 }; }
    if (g.phase === 'gap') { const q = g.q; if (sh) return { text: q.full, marks: [...q.marks, q.word], glow: true, low: sh.why, tone: sh.ok ? 'good' : 'bad', h: sh.why ? 108 : 76 }; if (nt) return { text: nt.text, tone: 'sun', h: 76 }; return { text: q.q, marks: help ? q.marks : [], tone: 'paper', h: 76 }; }
    return { text: sh ? sh.line : g.right ? 'Your last arrow! Hit the big target and light your rockets!' : 'Your last arrow! Hit the big target!', tone: sh && sh.ok ? 'good' : 'sun', h: 72 };
  };
  const flash = (x, y, n = 10) => { fx.sparkle(x, y, n, 46); fx.confetti(x, y, n, 0.8); };
  /** Things that happen once: a board turns to stone, a squirrel is free, a rocket flies. */
  function follow(dt, t) {
    A.k += dt; fx.update(dt); for (const b of g.boards) if (!b.seen && b.state !== 'fly') { b.seen = true; b.t = 0; b.fx = b.x; b.fy = b.y; if (b.state === 'hit') flash(b.x - b.w / 2 + DISC, b.y); if (b.state === 'stone') { fx.puff(b.x - b.w / 2 + DISC, b.y, 10, '#d6d8dd', 34); fx.splash(b.x - b.w / 2 + DISC, b.y, 8, '#a9adb6', 0.6); } } else if (b.seen) b.t += dt;
    for (const b of g.boards) if (b.state === 'stone' && !b.down && b.t > 0.25 && b.fy + 700 * (b.t - 0.25) ** 2 > 470) { b.down = true; b.land = 0; fx.puff(b.fx - b.w / 2 - 4, 502, 6, '#e8dcc0', 26); fx.puff(b.fx + b.w / 2 + 4, 502, 6, '#e8dcc0', 26); } else if (b.down) b.land += dt;
    if (g.sq && g.sq.state === 'saved' && A.sq !== 'saved') { fx.confetti(g.sq.x, g.sq.y, 12, 0.7); fx.love(g.sq.x, g.sq.y - 6, 4); } A.sq = g.sq ? g.sq.state : '';
    if (g.shown && g.shown !== A.shown && g.phase === 'grand' && g.shown.ok) flash(g.big.x, g.big.y, 18); A.shown = g.shown;
    if (g.over && A.sent < g.right && g.endT > 0.25 + A.sent * 0.24) { const i = A.sent; A.sent += 1; A.boom.push({ i, k: 0, x: RACK.x + 8 + g.marks.map((m, q) => (m === 'right' ? q : -1)).filter((q) => q >= 0)[i] * 10.7, to: [76 + (i * 173) % 410, 60 + (i * 61) % 110] }); }
    for (const r of A.boom) { const was = r.k; r.k += dt / 0.62; if (was < 1 && r.k >= 1) { const cols = [['#ff6a5a', '#ffe08a'], ['#7ac0ff', '#ffffff'], ['#ffcf4a', '#ff8a3a'], ['#c79aff', '#ffd6f2']][r.i % 4]; for (let q = 0; q < 15; q++) { const a = q / 15 * K.TAU + r.i, v = q % 3 ? 210 : 110; fx.add({ kind: 'spark', x: r.to[0], y: r.to[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 60, life: 1.7, r: q % 3 ? 11 : 8, spin: 2, col: cols[q % 3 ? 0 : 1] }); } } } A.boom = A.boom.filter((r) => r.k < 1.4);
  }
  const hangs = (c, b, x, y, t) => { if (b.wheel) { K.line(c, [[x, y - 26], [x, y - 16]], INK, 4.4); K.oval(c, x, y - 27, 5, 5, '#ffe08a', INK, 2); } else drone(c, x, y, b.hue, t + b.i, b.state === 'stone'); };
  function drawBoard(c, b, t, aimed) {
    const bob = b.wheel ? 0 : Math.sin(t * 2.6 + b.i * 1.9) * 2.2, s = b.state; if (s === 'away' || s === 'leave' && b.t > 0.9) return;
    if (s === 'fly') { hangs(c, b, b.x, b.y, t); boardPic(c, b, 'fly', b.x, b.y + bob * 0.3); if (aimed) K.box(c, b.x - b.w / 2 - 4, b.y - 26, b.w + 8, 52, 24, null, '#ffffff', 5), K.box(c, b.x - b.w / 2 - 4, b.y - 26, b.w + 8, 52, 24, null, C.orange, 3); return; }
    if (s === 'leave') { const k = K.clamp(b.t / 0.9); K.at(c, 0, 0, { a: 1 - k }, () => { const y = b.y - k * k * 170; if (!b.wheel) drone(c, b.x, y, b.hue, t); boardPic(c, b, 'fly', b.x, y); }); return; }
    if (s === 'here') { const p = 1 + Math.sin(t * 6) * 0.03; K.oval(c, b.x, b.y, b.w * 0.62, 42, 'rgba(255,250,170,.5)', null); hangs(c, b, b.x, b.y, t); boardPic(c, b, 'here', b.x, b.y, { s: p }); K.tick(c, b.x + b.w / 2, b.y - 18, 12); return; }
    if (s === 'hit') { const k = b.t || 0, jump = Math.exp(-k * 5) * Math.sin(k * 26) * 9; if (g.phase === 'volley') { const y = b.fy + 60 * k + 520 * k * k - 50 * k, r = k * 1.6 * (b.vx > 0 ? 1 : -1); if (y > 620) return; if (k < 0.8) drone(c, b.fx + b.vx * k, b.fy - k * 220, b.hue, t); boardPic(c, b, 'hit', b.fx, y, { r }); stuck(c, b, b.fx, y, r); return; } K.oval(c, b.x, b.y, b.w * 0.62, 42, 'rgba(255,250,170,.45)', null); hangs(c, b, b.x, b.y, t); boardPic(c, b, 'hit', b.x, b.y + jump); stuck(c, b, b.x, b.y + jump); K.tick(c, b.x + b.w / 2, b.y - 18, 12, true, K.clamp(k / 0.3)); return; }
    // a wrong board turns to stone: the robot holds it for a moment, then down it goes
    const k = b.t || 0, held = k < 0.25, y = b.down ? 478 : held ? b.fy + K.shake(k / 0.25, 3) : b.fy + 700 * (k - 0.25) ** 2, r = b.down ? 0.06 : held ? 0 : (k - 0.25) * 0.5; if (b.down && g.phase === 'volley' && b.land > 1.6) return;
    if (!b.wheel && k < 1.1) drone(c, b.fx + Math.sin(k * 20) * 4, b.fy - (held ? 0 : (k - 0.25) * 170), b.hue, t, true); if (b.down) K.shadow(c, b.fx, 500, b.w * 0.5, 7, 0.3); boardPic(c, b, 'stone', b.fx, y, { r, a: b.down && g.phase === 'volley' ? K.clamp((1.6 - b.land) * 3) : 1 }); stuck(c, b, b.fx, y, r); if (b.down && b.land < 0.9) K.label(c, 'CLONK!', b.fx, y - 38 - b.land * 16, 24, '#5a5e68', { halo: '#ffffff' });
  }
  function drawSquirrel(c, t) {
    const s = g.sq; if (!s) return; if (s.state !== 'saved') { balloon(c, s.x, s.y, s.col, t); squirrel(c, s.x, s.y + 74, 40, { t, up: true }); if (s.t > 0.8 && s.t < 5 && s.state === 'fly') { const x = K.clamp(s.x - 52, 10, 446); K.bubble(c, x, s.y - 62, 104, 30, s.x, s.y - 24); K.label(c, 'Help me!', x + 52, s.y - 46, 17); } return; }
    const k = K.clamp((s.k || 0) / 1.3), x = s.from.x + (118 - s.from.x) * K.ease(k), y = s.from.y + 74 + (528 - s.from.y - 74) * k; if (k < 1) { K.shape(c, () => { c.moveTo(x - 26, y - 62); c.quadraticCurveTo(x, y - 104, x + 26, y - 62); c.quadraticCurveTo(x, y - 72, x - 26, y - 62); }, s.col); for (const q of [-1, 1]) K.line(c, [[x + q * 24, y - 63], [x + q * 6, y - 34]], INK, 1.6); }
    squirrel(c, x, y, 40, { t, glad: true, up: k < 1 || (g.shown && g.shown.ok) }); if (k >= 1 && s.k < 2.8) arrowPic(c, x - 8, y - 40, -Math.PI / 2, false, 30);
  }
  function banner(c, t) {
    const b = lines(), id = b.text + '|' + b.tone + (b.low || '') + (b.marks || []).join(); if (id !== A.card) { A.card = id; A.b = b; card.redraw(); } card.draw(c); const sh = g.shown;
    K.stampPortrait(c, g.look, 52, 8 + (b.low ? b.h - 34 : b.h) / 2, 27, { mood: sh ? (sh.ok ? 'glad' : 'oh') : A.k < 1.6 ? 'talk' : 'happy', t }); hearAt(c);
    if (sh || g.over) return;
    if (g.phase === 'volley') { const n = g.step.n, v = Math.max(0, g.tally - g.stones), top = Math.max(g.tally, g.stones); K.card(c, 14, 352, 128, 34, { r: 16, lw: 2.4, lift: 2 }); K.steps(c, 32, 369, Array.from({ length: n }, (_, i) => (i < v ? 'right' : i < top ? 'wrong' : '')), 23, 7); }
    if (g.awake && g.phase !== 'free') K.timeBar(c, 470, 64, 66, g.left / g.limit, { t, h: 9 });
  }
  function aiming(c, t) {
    if (g.phase !== 'gap' || !g.P.gold || !g.step.wheel) return; const b = GOLD, off = g.gold <= 0 && !g.golden; K.button(c, b, '', { state: off ? 'off' : g.golden ? 'pressed' : 'normal', tone: g.golden ? 'orange' : 'sun' }); const y = b.y + (g.golden ? 24 : 21); arrowPic(c, b.x + 46, y, -0.42, true, 34); K.label(c, `x${g.gold}`, b.x + 58, y + 1, 18, off ? '#8d8064' : K.TEXT, { align: 'left' }); K.keycap(c, 'G', b.x + b.w - 3, b.y + 2, 10, off);
    if (g.golden && !g.shown) { K.at(c, 0, 0, { a: 0.6 + Math.sin(t * 6) * 0.3 }, () => K.star(c, 280, 486, 40, 'rgba(255,226,90,.55)', null, 1, 8, 0.6, t)); }
  }
  return (c, t) => {
    const dt = A.last === null ? 0 : K.clamp(t - A.last, 0, 0.1); A.last = t; const key = g.step; if (key !== A.key) { A.key = key; A.k = 0; } if (g.hits !== V.hits) V.hits = g.hits; follow(dt, t);
    const d = g.dir(), hit = !g.over && !g.shown && (g.aim || g.keys) && g.phase !== 'start' ? g.aimed() : null, live = !g.over && !g.shown && (g.aim || g.keys) && !g.arrow && g.shots > 0;
    Object.assign(V, { theme: g.theme, targets: g.targets, falling: g.falling, shots: g.over || g.phase === 'grand' && g.shots < 1 ? 0 : g.shots, arrow: g.arrow, t: g.t, aim: live ? g.aim || { x: 280 - d.x * 58, y: 486 - d.y * 58 } : null }); const tip = V.aim || { x: 280, y: 486 };
    const tg = hit && hit.b.tg; drawRange(c, V, t, { x: tip.x, y: tip.y, d: live ? d : { x: g.keys ? d.x : 0, y: g.keys ? d.y : -1 }, pull: live ? (g.aim ? d.pull : 58) : 0, hit: hit ? { k: hit.k, tg: tg || { x: -900, yy: -900, r: 1 } } : null });
    if (g.phase === 'gap' && g.step.wheel) drawWheel(c, g, t);
    const mk = g.marks.join(); if (mk !== A.rack || g.over && A.sent !== A.gone) { A.rack = mk; A.gone = A.sent; rack.redraw(); } rack.draw(c, RACK.x, RACK.y - 56);
    if (g.phase === 'grand' || g.over && g.big) bigOne(c, t); drawSquirrel(c, t); const list = g.boards; for (const b of list) if (b.state !== 'stone' && b.state !== 'hit') drawBoard(c, b, t, hit && live && hit.b === b); for (const b of list) if (b.state === 'stone' || b.state === 'hit') drawBoard(c, b, t);
    if (hit && live && hit.b === g.sq) K.oval(c, g.sq.x, g.sq.y, 27, 27, null, C.orange, 3); if (g.arrow && g.arrow.gold) arrowPic(c, g.arrow.x, g.arrow.y, Math.atan2(g.arrow.vy, g.arrow.vx), true, 48); else if (g.golden && live && V.aim) arrowPic(c, V.aim.x + d.x * 46, V.aim.y + d.y * 46, Math.atan2(d.y, d.x), true, 48); if (g.bounce) arrowPic(c, g.bounce.x + g.bounce.vx * g.bounce.t, g.bounce.y - 120 * g.bounce.t + 520 * g.bounce.t ** 2, g.bounce.t * 9, true, 40);
    aiming(c, t); if (g.over) dusk(c, t); else banner(c, t); if (g.phase === 'volley' && g.note && g.note.good) { const n = `${g.note.word}: ${g.note.text}`; K.at(c, 150, 352, { a: K.clamp(g.note.t * 3) }, () => { c.font = '800 17px sans-serif'; const w = c.measureText(n).width + 26; K.card(c, 0, 0, w, 34, { r: 16, lw: 2.4, lift: 2, tone: 'good' }); K.label(c, n, w / 2, 17, 17, '#1d5a2a'); }); }
    if (g.phase === 'free' && !g.keys && !g.aim && g.shots === S.FREE && !g.arrow) { const k = (t % 1.8) / 1.8, e = K.ease(K.clamp(k * 1.5)); K.at(c, 0, 0, { a: k > 0.85 ? (1 - k) / 0.15 : 1 }, () => K.hand(c, 280, 484 + e * 34, 0.8)); }
    for (const r of A.boom) if (r.k < 1) { const e = 1 - (1 - r.k) ** 2, x = r.x + (r.to[0] - r.x) * e, y = 510 + (r.to[1] - 510) * e; K.line(c, [[x, y], [x - (r.to[0] - r.x) * 0.06, y + 34]], '#ffe08a', 5); rocket(c, x, y + 14, 34, 'right', r.i); }
    if (g.over) fx.draw(c); else { c.save(); c.beginPath(); c.rect(0, 120, 560, 440); c.clip(); fx.draw(c); c.restore(); }
    for (const p of g.pop) { const best = p.text.startsWith('BULL'), k = 0.9 - p.t; K.at(c, g.phase === 'volley' ? 440 : K.clamp(p.x, best ? 124 : 80, best ? 436 : 480), g.phase === 'volley' ? 374 - k * 10 : p.text[0] === 'T' ? 416 : Math.max(110, p.y - 40 - k * 40), { s: Math.max(0.01, K.pop(K.clamp(k / 0.2))), a: K.clamp(p.t * 2.4) }, () => K.label(c, p.text, 0, 0, best ? 28 : 24, best ? '#d0301c' : '#1d5a2a', { halo: '#fffbea' })); }
    if (g.over) { const w = g.result.goal; levelEnd(c, g.levelRow, { title: `${g.right} / ${S.GAPS}`, line: w ? 'What a day! You read well and you shoot well!' : g.right >= S.NEED ? `Boards: ${g.volley} / ${g.P.need}. Shoot more of the right boards next time!` : 'Good try! Read to the end of the sentence before you shoot.', mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t, y: 236 }); }
  };
  /** The evening comes for the rockets: the fair under a dark sky, its lamps on. */
  function dusk(c, t) {
    c.fillStyle = `rgba(24,26,84,${0.6 * K.clamp(g.endT / 0.5)})`; c.fillRect(0, 0, 560, 560); if (g.endT < 0.3) return; K.stars(c, 560, 230, 22, t);
    for (const r of A.boom) if (r.k >= 1) K.oval(c, r.to[0], r.to[1], 120 * (r.k - 0.9), 120 * (r.k - 0.9), `rgba(255,246,200,${K.clamp(0.5 - (r.k - 1) * 1.3)})`, null); for (const [x, y] of [[134, 384], [232, 398], [374, 396], [452, 384]]) K.oval(c, x, y, 7, 7, 'rgba(255,230,140,.95)', null), K.oval(c, x, y, 17 + Math.sin(t * 4 + x) * 2, 17, 'rgba(255,220,120,.3)', null);
  }
  function bigOne(c, t) {
    const b = g.big, k = b.state === 'hit' ? b.k || 0 : 0, y = b.y + (k ? Math.exp(-k * 5) * Math.sin(k * 26) * 9 : 0); if (g.over) return; for (const q of [-1, 1]) K.line(c, [[b.x + q * 20, y - 26], [b.x + q * 34, y - 62]], INK, 2.4);
    for (const q of [-1, 1]) drone(c, b.x + q * 36, y - 30, q < 0 ? 0 : 1, t + q); for (const [r, col] of [[1, '#fffdf4'], [0.72, '#d8432f'], [0.4, '#ffd23c']]) K.oval(c, b.x, y, b.r * r, b.r * r, col, null); K.oval(c, b.x, y, b.r, b.r, null, INK, 3); K.oval(c, b.x - 13, y - 19, 9, 4, 'rgba(255,255,255,.7)', null, 1, -0.6); stuck(c, b, b.x, y);
  }
}

// ---------------------------------------------------------------- the pictures of the idea cards and the ground of the map
const under = (c) => { K.sky(c, 420, 168, '#7cc6ee', '#c8eaf5', '#fdf1d2'); K.cloud(c, 60, 30, 0.8); K.cloud(c, 350, 44, 0.7); K.hills(c, 420, 150, 12, '#a4d284', { seed: 2 }); c.fillStyle = '#84c65c'; c.fillRect(0, 150, 420, 20); };
const one = (word, w = 104) => ({ word, w, hue: 0, i: 0 });
export const ideaPics = [
  (c, t) => { under(c); K.card(c, 92, 6, 236, 34, { r: 10, lw: 2.2, lift: 2 }); K.label(c, t % 4 > 2 ? 'The cat is sleeping.' : 'The cat _____ sleeping.', 210, 24, 17); ['are', 'is', 'am'].forEach((w, i) => { const x = 76 + i * 134, ok = i === 1 && t % 4 > 2; drone(c, x, 106, i, t); boardPic(c, one(w), ok ? 'hit' : 'fly', x, 106); if (ok) { arrowPic(c, x - 28, 108, -1.2, false, 34); K.tick(c, x + 50, 90, 11); } }); },
  (c, t) => { under(c); const x = 210 + Math.sin(t * 0.9) * 120, y = 420 - x; drone(c, x, 66, 0, t); boardPic(c, one('went'), 'fly', x, 66); drone(c, y, 126, 1, t); boardPic(c, one('go'), 'fly', y, 126); K.arrow(c, x < y ? 24 : 396, 66, 11, x < y ? 'right' : 'left'); balloon(c, 40, 74, '#e8506a', t); squirrel(c, 40, 148, 38, { t, up: true }); },
  (c, t) => { under(c); const hit = t % 4 > 1.4; for (const [r, col] of [[58, '#fffdf4'], [42, '#d8432f'], [23, '#ffd23c']]) K.oval(c, 132, 88, r, r, col, null); K.oval(c, 132, 88, 58, 58, null, INK, 3); if (hit) arrowPic(c, 132, 88, -0.7, true, 74); else arrowPic(c, 78, 134, -0.7, true, 74); { K.star(c, 294, 88, hit ? 46 : 40, '#ffe36e', INK, 3, 10, 0.74, t * 0.5); K.label(c, 'x3', 294, 90, hit ? 38 : 32, '#c8301c'); } },
];
const MAPS = {};
/** The range from the old painter with nobody shooting; theme: the land it stands in. */
export function mapScene(c, t, theme = '') { const v = MAPS[theme] || (MAPS[theme] = { theme, targets: [], falling: [], pop: [], hits: 0, shots: 0, arrow: null, aim: null, t: 0 }); drawRange(c, v, t, { x: 280, y: 486, d: { x: 0, y: -1 }, pull: 0, hit: null }); }
