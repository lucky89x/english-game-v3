// (24/12, turn 151) The board of Firefly Path: the picture above, Twinkle's wish, the lantern with the child's sentence, 25 fireflies with words over the dark water, the
// cards (right, false, broken), the surprises, the map and the idea cards. The rules are in ui/deep/fireflies.js, the animals in fireflies_art2.js.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import * as S from '../../core/deep/fireflies.js';
import { richText, levelEnd, levelMask } from '../levels.js';
import { noEnglishVoice } from '../speech.js';
import { picture, place, figure, spot, FIG } from './fireflies_art2.js';

const TW = 106, TH = 43, GX = 6, GY = 274, SX = 110.4, SY = 46.4;
/** The box of the firefly i of the 5 x 5. */
export const tileAt = (i) => ({ x: GX + (i % S.SIDE) * SX, y: GY + Math.floor(i / S.SIDE) * SY, w: TW, h: TH });
export const AT = { hear: { x: 494, y: 191, w: 66, h: 45 }, hint: { x: 6, y: 508, w: 158, h: 50 }, clear: { x: 170, y: 508, w: 112, h: 50 }, send: { x: 288, y: 508, w: 266, h: 50 }, next: { x: 372, y: 446, w: 168, h: 52 }, hearRead: { x: 482, y: 276, w: 66, h: 46 } };
const PALE = '#fff4d0', NIGHT = '#10233c', mid = (i) => { const b = tileAt(i); return [b.x + b.w / 2, b.y + b.h / 2]; };

// ---------------------------------------------------------------- the ground: dark water under the fireflies
const water = K.layer(560, 560, (c) => {
  const s = c.createLinearGradient(0, 180, 0, 560); s.addColorStop(0, '#173f55'); s.addColorStop(0.45, '#12324c'); s.addColorStop(1, '#0d2038'); c.fillStyle = s; c.fillRect(0, 0, 560, 560);
  for (let i = 0; i < 26; i++) K.oval(c, K.chance(i) * 560, 206 + K.chance(i + 60) * 350, 26 + K.chance(i + 20) * 34, 3, 'rgba(120,196,214,.10)', null); for (const [x, y, r] of [[20, 536, 26], [540, 262, 22], [548, 520, 30], [14, 300, 20]]) { K.oval(c, x, y, r, r * 0.4, '#2f7a5c', '#1c4a44', 2); K.oval(c, x - 4, y - 2, r * 0.6, r * 0.2, '#3f9670', null); }
});
const ground = (c) => { if (!P.scene(c, 'lantern_fireflies_board')) water.draw(c); };
const motes = (c, t, n = 12, y0 = 200, y1 = 556) => { for (let i = 0; i < n; i++) { const x = (K.chance(i) * 560 + Math.sin(t * 0.5 + i) * 22 + 560) % 560, y = y0 + (K.chance(i + 33) * (y1 - y0) + Math.sin(t * 0.8 + i * 2) * 12), a = 0.25 + 0.55 * Math.max(0, Math.sin(t * 1.4 + i * 1.9)); K.oval(c, x, y, 5, 5, `rgba(255,226,130,${a * 0.25})`, null); K.oval(c, x, y, 1.8, 1.8, `rgba(255,244,180,${a})`, null); } };

// ---------------------------------------------------------------- one firefly with its word
const DOTS = { red: '#ff5a44', blue: '#5aa8ff', yellow: '#ffe04a', green: '#5cd06a', white: '#ffffff', black: '#26222e', brown: '#b07a44', orange: '#ffa23a', purple: '#b48af0' };
const sort = (w) => (S.STARS.includes(w) ? 'star' : S.nounOf(w) ? 'thing' : S.DOING[w] || /^(is|are|was|were|has|have|looks|look|used to|be|has moved|have moved)$|n't$/.test(w) ? 'do' : 'small');
const TONE = { thing: ['#4a3c22', '#e2b04a', '#ffeebc'], do: ['#164a4c', '#4cc4b0', '#d4fff2'], small: ['#2c3560', '#8492d4', '#e6eaff'], star: ['#5a2c56', '#f08ad0', '#ffe2f6'] };
/** The word on a firefly: a star in front of a joining word, a dot of paint in front of a colour. */
function word(c, w, b, y, col, halo = null) { const star = sort(w) === 'star', dot = DOTS[w], left = star || dot ? 9 : 0, px = w.length > 9 ? 16 : 18.5, max = b.w - 14 - left * 2; K.label(c, w, b.x + b.w / 2 + left, y + b.h / 2 - 1, px, col, { max, halo }); if (!left) return; c.font = `800 ${px}px sans-serif`; const x0 = b.x + b.w / 2 + left - Math.min(max, c.measureText(w).width) / 2 - 11; if (star) K.star(c, x0, y + b.h / 2 - 2, 8, '#ffd23a', '#7a4a10', 1.6); else K.oval(c, x0, y + b.h / 2 - 1, 5.4, 5.4, dot, halo ? '#7a4a10' : '#fff6e0', 1.6); }
const lit = (c, g, path) => { for (const i of path) { const b = tileAt(i); word(c, g.grid[i], b, b.y, '#3a2408', '#ffeea0'); } };
/** state: '' | 'lit' | 'dead' | 'far' (cannot be reached now) | 'glow' (Twinkle shows it). */
function tile(c, w, i, t, { state = '', focus = false, gold = false, order = 0, dy = 0, a = 1 } = {}) {
  const b = tileAt(i), y = b.y + dy + (state === 'lit' ? 0 : Math.sin(t * 1.6 + i * 1.7) * 0.9), [face, rim, ink] = TONE[sort(w)], lit = state === 'lit' || state === 'glow', far = state === 'far'; c.save(); if (a < 1) c.globalAlpha = a;
  if (lit || gold) spot(c, b.x + b.w / 2, y + b.h / 2, 66, lit ? 0.5 : 0.36 + Math.sin(t * 3) * 0.08);
  K.box(c, b.x + 1, y + 4, b.w - 2, b.h - 3, 14, 'rgba(3,10,24,.45)', null); K.box(c, b.x + 1, y, b.w - 2, b.h - 3, 14, state === 'dead' ? '#3a3a48' : lit ? '#ffeea0' : face, state === 'dead' ? '#6a6a7a' : gold ? '#ffd23a' : lit ? '#ffb52a' : rim, gold || lit ? 3.4 : 2.2); if (!lit && state !== 'dead') K.box(c, b.x + 7, y + 3.6, b.w - 14, 6, 3, 'rgba(255,255,255,.13)', null);
  if (!lit || state === 'glow') word(c, w, b, y, state === 'dead' ? '#a8a8b4' : lit ? '#3a2408' : ink);
  if (gold) { K.star(c, b.x + b.w - 11, y + 7, 10, '#ffd23a', '#7a4a10', 1.8); } if (order) K.label(c, String(order), b.x + 11, y + 10, 11, '#a8650a');
  // the firefly itself holds the word: a small light with wings under the tile
  if (!lit && !far && state !== 'dead') { const q = 0.5 + 0.5 * Math.sin(t * 2.3 + i * 2.1); K.oval(c, b.x + b.w - 10, y + b.h - 6, 6, 6, `rgba(255,226,110,${0.16 + q * 0.26})`, null); K.oval(c, b.x + b.w - 10, y + b.h - 6, 2.6, 2.6, '#fff2a0', null); }
  if (focus) K.box(c, b.x - 2, y - 3, b.w + 4, b.h + 3, 16, null, '#ffffff', 3); c.restore();
}
const thread = (c, path, k = 1, col = '#fff0a0') => { const p = path.map(mid), n = Math.max(1, Math.min(p.length, Math.ceil(k * p.length))); if (p.length < 2) return; for (const [w, a] of [[15, 0.18], [6, 0.7]]) { c.save(); c.globalAlpha = a; K.line(c, p.slice(0, n), col, w); c.restore(); } };

// ---------------------------------------------------------------- the pictures above
const LABELS = { night: ['Last night', 'Tonight'], live: ['Before', 'Now'] };
function pictures(c, g, t, { show = null, glad = 0, hot = [] } = {}) {
  const w = g.world; if (!w) { place(c, 'wide'); return; }
  if (!w.past) { picture(c, show ? show.scene : w.now, t, { hot, glad }); }
  else { const names = g.q.event === 'live' || g.q.wish.live ? LABELS.live : LABELS.night; [[w.past, 0], [w.now, 288]].forEach(([sc, x], k) => { const s = show && show.past === !k ? show.scene : sc; c.save(); c.translate(x, 0); K.inside(c, () => c.rect(0, 0, 272, 186), () => picture(c, s, t + (k ? 0 : 0), { hot, glad: k ? glad : 0 })); if (!k) { c.fillStyle = 'rgba(40,30,92,.20)'; c.fillRect(0, 0, 272, 186); } K.box(c, 136 - 52, 2, 104, 23, 9, k ? '#ffe9a8' : '#c9c4f0', '#2a2348', 2); K.label(c, names[k], 136, 14, 16, k ? '#5a3408' : '#2f2a64'); c.restore(); }); K.box(c, 272, 0, 16, 190, 0, NIGHT, null); K.arrow(c, 280, 96, 9, 'right', '#ffd86a'); }
  K.box(c, 0, 186, 560, 5, 0, '#0c1a30', null);
}
const wishCard = (c, g, t) => {
  const q = g.q.wish, retry = g.tries > 0 && !g.trial && !(g.stage === 'read' && g.last.first); K.card(c, 5, 191, 550, 43, { tone: retry ? ['#ffeedd', '#b0561e'] : ['#fffaf0', '#6a4420'], r: 13, lw: 2.6 }); K.stampPortrait(c, 'fairy', 29, 212, 18, { mood: 'happy', t, back: '#b8d8ee' }); if (retry) { richText(c, q.en, 56, 191, 430, 24, { max: 19, min: 15 }); K.label(c, q.vi + ' (thử lại, tính điểm kỷ lục)', 57, 224, 13.5, K.SOFT, { align: 'left', max: 430, weight: 700 }); } else richText(c, q.en, 56, 193, 430, 38, { max: 21, min: 15 });
  K.hearButton(c, { x: AT.hear.x + 8, y: AT.hear.y + 6, w: 48, h: 29 }, noEnglishVoice());
};
const lantern = (c, x, y, n, t) => { spot(c, x, y, 20 + Math.min(12, n) * 2.2, 0.25 + Math.min(12, n) * 0.05); K.item(c, 'lantern', x, y, 34, { lit: n > 0, t }); };
const own = (c, s, w) => K.para(c, s[0].toUpperCase() + s.slice(1), 50, 235.5, w, 38, { max: 20, min: 15, align: 'left', col: '#fff3b8' });
/** The child's sentence in the lantern line. */
function line(c, g, t) {
  const words = g.tiles(), n = S.wordsIn(words); K.box(c, 5, 236, 550, 36, 11, 'rgba(8,18,38,.86)', '#4a6a94', 2); lantern(c, 26, 252, n, t); if (!words.length) { K.label(c, 'Nối các từ cạnh nhau thành một câu…', 52, 254, 15, '#a8c0de', { align: 'left', weight: 700 }); return; }
  const s = words.join(' '); own(c, s, 436); K.label(c, `${n} từ`, 546, 254, 15, g.q.wish.long && n < g.q.wish.long ? '#ff9c86' : '#9fe0b4', { align: 'right' });
}
function buttons(c, g, t) {
  const ready = g.path.length > 1; if (g.trial && g.tip && g.tip.t > 1e8) { K.button(c, AT.send, 'Send!', { key: 'Enter', tone: 'green', px: 23, state: g.press === 'send' ? 'pressed' : ready ? 'normal' : 'off' }); K.card(c, 5, 506, 278, 51, { tone: ['#fff6d8', '#c4781a'], r: 12, lw: 2.6, lift: 0 }); K.para(c, g.tip.vi, 12, 508, 264, 47, { max: 15, min: 12, col: K.SOFT }); return; } K.button(c, AT.hint, g.trial ? 'Twinkle' : `Twinkle ×${g.hints}`, { key: 'H', tone: 'purple', px: 17, state: g.press === 'hint' ? 'pressed' : g.hints > 0 || g.trial ? 'normal' : 'off' }); K.button(c, AT.clear, 'Xoá', { key: 'X', tone: 'stone', px: 18, state: g.path.length ? 'normal' : 'off' }); K.button(c, AT.send, 'Send!', { key: 'Enter', tone: 'green', px: 23, state: g.press === 'send' ? 'pressed' : ready ? 'normal' : 'off' });
}
function bubble(c, g, t) {
  const p = g.tip; if (!p || (g.trial && p.t > 1e8)) return; const k = K.pop(K.clamp(p.at / 0.2)), h = p.vi ? 58 : 36; K.at(c, 280, 186, { s: Math.max(0.02, k) }, () => { K.card(c, -270, -h, 540, h, { tone: ['#fff6d8', '#c4781a'], r: 14, lw: 2.8 }); K.poly(c, [[-248, -1], [-234, 9], [-226, -1]], '#fff6d8', '#c4781a', 2.4); K.line(c, [[-246, -2], [-227, -2]], '#fff6d8', 4); K.para(c, p.en, -260, -h + 2, 520, 26, { max: 19, min: 15 }); if (p.vi) K.para(c, p.vi, -260, -h + 27, 520, 30, { max: 14.5, min: 12, col: K.SOFT }); });
}
const board = (c, g, t, o = {}) => {
  const last = g.path[g.path.length - 1], open = (i) => last === undefined || S.neighbours(last, i); g.grid.forEach((w, i) => { if (!w) return; const n = g.path.indexOf(i); tile(c, w, i, t, { state: n >= 0 ? 'lit' : g.glow && g.glow.i === i ? 'glow' : open(i) ? '' : 'far', a: n < 0 && !open(i) ? 0.62 : 1, focus: g.keys && g.cur === i, gold: g.gold === i, order: n >= 0 ? n + 1 : 0, ...o }); });
};
function drawPlay(c, g, t) {
  pictures(c, g, t); wishCard(c, g, t); line(c, g, t); board(c, g, t); thread(c, g.path); lit(c, g, g.path);
  if (!g.path.length || g.shake > 0) { if (g.shake > 0) K.box(c, tileAt(g.cur).x - 1 + Math.sin(g.shake * 60) * 3, tileAt(g.cur).y - 1, TW + 2, TH, 14, null, '#ff8a70', 4); } buttons(c, g, t); bubble(c, g, t); const h = g.guide && g.guide(); if (h) K.hand(c, h.x + h.w * 0.6, h.y + h.h * 0.45 + Math.sin(t * 5) * 4, 1);
}

// ---------------------------------------------------------------- what came of the sentence
/** The words over the picture. With two pictures the other one goes dark and carries them, so that nothing is hidden in the one to look at. */
function banner(c, g, L, text, col) {
  const y = L.r.why && L.r.why.c, past = L.show ? L.show.past : y ? !!y.past : null; if (!g.world.past || past === null) { K.ribbon(c, text, 280, 18, { px: 17, col }); return; }
  const x = past ? 288 : 0; c.fillStyle = 'rgba(8,16,36,.72)'; c.fillRect(x, 0, 272, 186); K.box(c, 272, 0, 16, 190, 0, NIGHT, null); K.ribbon(c, text, x + 136, 92, { px: 17, col }); K.arrow(c, past ? 306 : 254, 92, 13, past ? 'left' : 'right', '#ffd86a');
}
const DREAM = (c, t) => { c.fillStyle = 'rgba(120,70,190,.16)'; c.fillRect(0, 0, 560, 190); for (let i = 0; i < 9; i++) { const x = i * 70, y = 187 + Math.sin(t * 1.2 + i) * 3; K.oval(c, x, y, 46, 13, 'rgba(236,226,255,.9)', null); K.oval(c, x + 30, 1 - Math.sin(t * 1.1 + i) * 3, 44, 9, 'rgba(236,226,255,.85)', null); } };
function drawRead(c, g, t, fx) {
  const L = g.last, k = K.clamp(g.t / L.run), at = Math.min(L.path.length - 1, Math.floor(k * (L.kind === 'broken' ? L.from + 1 : L.path.length))), after = g.t - L.run, open = after > (g.shown ? g.shown.card - L.run : 0), dream = L.show && after > 0 && (L.ok || !open);
  pictures(c, g, t, { show: dream ? L.show : null, hot: L.ok ? g.q.wish.who : [], glad: L.ok && after > 0 ? Math.abs(Math.sin(g.t * 6)) : 0 }); if (dream) { DREAM(c, t); banner(c, g, L, L.ok ? 'A dream!' : 'Your sentence says…', '#8a5ac8'); } else if (L.kind === 'false' && open) banner(c, g, L, 'But look!', K.C.orange); wishCard(c, g, t);
  K.box(c, 5, 236, 550, 36, 11, 'rgba(8,18,38,.86)', '#4a6a94', 2); lantern(c, 26, 252, L.ok ? L.words + 3 : 1, t); const words = L.tiles.slice(0, at + 1).join(' '); own(c, words, 494);
  g.grid.forEach((w, i) => { if (!w) return; const n = L.path.indexOf(i), gone = L.ok && after > 0.1 && n >= 0, dead = L.kind === 'broken' && n >= L.from && k >= 1; if (gone) { const q = K.clamp((after - 0.1 - n * 0.05) / 0.6), [x, y] = mid(i); if (q < 1) { const e = q * q, X = x + (26 - x) * e, Y = y + (252 - y) * e - Math.sin(q * Math.PI) * 40; spot(c, X, Y, 26 - q * 10, 0.8); K.oval(c, X, Y, 6 - q * 2, 6 - q * 2, '#fff6b0', null); } return; } tile(c, w, i, t, { state: n < 0 ? 'far' : dead ? 'dead' : n <= at ? 'lit' : 'far', a: n < 0 ? 0.4 : 1 }); });
  if (!L.ok || after < 0.1) { const p = L.kind === 'broken' && k >= 1 ? L.path.slice(0, L.from) : L.path; thread(c, p, k); lit(c, g, L.kind === 'broken' && k >= 1 ? p : L.path.slice(0, at + 1)); }
  if (L.kind === 'broken' && k >= 1) { const [x, y] = mid(L.path[L.from]); K.cross(c, x + 40, y - 14, 13); } fx.draw(c); if (!open) return;
  const e = K.ease(K.clamp((g.t - g.shown.card) / 0.25)); K.at(c, 0, (1 - e) * 50, { a: e }, () => {
    if (L.ok) { K.card(c, 40, 300, 480, g.trial ? 150 : 128, { tone: ['#f1fce4', '#2a8a3e'], r: 18, lw: 3.6 }); K.stampPortrait(c, 'fairy', 84, 344, 27, { mood: 'glad', t, back: '#b8d8ee' }); K.para(c, L.en, 124, 306, 384, 40, { max: 22, min: 16, align: 'left' }); if (g.trial) { K.para(c, L.vi, 124, 346, 384, 46, { max: 16, min: 13, align: 'left', col: K.SOFT }); K.button(c, { x: 340, y: 396, w: 168, h: 46 }, 'Next', { key: 'Enter', tone: 'green', px: 19 }); } else { richText(c, L.text, 124, 346, 384, 46, { max: 18, min: 15, col: '#2a6a34' }); K.label(c, `${L.words} từ · +${L.points}đ`, 124, 406, 18, '#8a5a14', { align: 'left' }); if (L.words >= 8) for (let i = 0; i < Math.min(5, L.words - 7); i++) K.star(c, 330 + i * 26, 405, 10); } return; }
    K.card(c, 14, 278, 532, 226, { tone: ['#fff4e8', '#c0501e'], r: 18, lw: 3.6 }); K.box(c, 26, 286, 450, 56, 10, '#fffdf6', '#e2b890', 2); richText(c, L.text, 34, 287, 434, 54, { max: 20, min: 15, marks: L.to > L.from ? [L.tiles.slice(L.from, L.to).join(' ')] : [], style: L.kind === 'broken' ? 'line' : 'glow' }); K.hearButton(c, { x: AT.hearRead.x + 6, y: AT.hearRead.y + 24, w: 52, h: 29 }, noEnglishVoice());
    K.stampPortrait(c, 'fairy', 52, 372, 24, { mood: L.kind === 'broken' ? 'oh' : 'think', t, back: '#b8d8ee' }); K.para(c, L.en, 88, 347, 446, 28, { max: 20, min: 15, align: 'left' }); K.para(c, L.vi, 88, 375, 446, 42, { max: 16, min: 13, align: 'left', col: K.SOFT });
    if (L.fix) { K.box(c, 26, 420, 338, 76, 11, '#f1fce4', '#2a8a3e', 2); K.label(c, 'Twinkle nói thế này:', 36, 433, 14, '#2a7a34', { align: 'left', weight: 700 }); richText(c, L.fixText, 36, 442, 320, 52, { max: 18, min: 15 }); } else K.para(c, g.trial ? 'Đang thử thôi, làm lại nhé!' : L.free ? 'Lần đầu Twinkle bỏ qua, con chưa mất gì cả. Thử lại nhé!' : 'Con thử lại một lần nữa nhé!', 28, 438, 330, 40, { max: 16, min: 13, align: 'left', col: '#8a5a24' });
    if (g.shown && g.t > g.shown.min) K.button(c, AT.next, L.fix ? 'Next' : 'Try again', { key: 'Enter', tone: 'orange', px: 20 });
  });
}

// ---------------------------------------------------------------- the surprises
function moth(c, x, y, s, t) { K.at(c, x, y, { s, r: Math.sin(t * 5) * 0.15 }, () => { const f = Math.abs(Math.sin(t * 13)); if (P.has('ff_moth')) { c.scale(0.7 + f * 0.36, 1); P.pic(c, 'ff_moth', 0, 0, 1.1); return; } for (const q of [-1, 1]) { K.shape(c, () => { c.moveTo(0, -4); c.quadraticCurveTo(q * 50 * (0.45 + f * 0.55), -46, q * 56 * (0.45 + f * 0.55), -8); c.quadraticCurveTo(q * 40 * (0.45 + f * 0.55), 14, 0, 8); }, '#d8c4a0', '#5a4632', 2.6); K.shape(c, () => { c.moveTo(0, 4); c.quadraticCurveTo(q * 36 * (0.45 + f * 0.55), 10, q * 30 * (0.45 + f * 0.55), 34); c.quadraticCurveTo(q * 10, 30, 0, 12); }, '#bfa67c', '#5a4632', 2.4); K.oval(c, q * 34 * (0.45 + f * 0.55), -16, 7 * (0.5 + f * 0.5), 7, '#8a6a4a', '#f4e8cc', 2.4); K.bend(c, [q * 3, -18], [q * 8, -34], [q * 18, -36], '#5a4632', 2.4); } K.oval(c, 0, 6, 9, 20, '#e6d6b4', '#5a4632', 2.4); K.oval(c, 0, -12, 11, 10, '#f2e6ca', '#5a4632', 2.4); for (const q of [-1, 1]) { K.oval(c, q * 4.4, -13, 3, 3.6, '#2a1c14', null); K.oval(c, q * 4.4 + 1, -14.4, 1, 1.2, '#fff', null); } K.oval(c, 0, -6, 3.4, 1.6 + f * 2.4, '#8a2a22', null); }); }
function drawEvent(c, g, t, fx) {
  const e = g.ev, k = g.t, w = g.world;
  if (e.kind === 'live') { const q = K.ease(K.clamp((k - 0.5) / 1.4)), who = g.q.wish.who[0], a = w.past.figs.find((f) => f.id === who), b = w.now.figs.find((f) => f.id === who), half = { ...w.now, figs: w.now.figs.map((f) => (f.id !== who ? f : q >= 1 ? b : { ...f, x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q - Math.sin(q * Math.PI) * 34, pl: q <= 0 ? a.pl : 'free', doing: null })) }; pictures(c, { ...g, world: { past: w.past, now: half }, q: g.q }, t, { hot: [who] }); } else pictures(c, g, t); if (e.kind === 'dream') DREAM(c, t);
  K.box(c, 5, 191, 550, 43, 13, 'rgba(8,18,38,.6)', null); if (e.kind === 'moth') { const p = K.clamp(k / 2.2), X = -60 + p * 700, Y = 380 + Math.sin(p * 9) * 84; g.grid.forEach((_, i) => { const [x, y] = mid(i), eats = i % 5 === (i * 3 + 1) % 4 || i % 6 === 2; tile(c, eats && x > X + 10 ? 'is' : '. . .', i, t, { state: 'far', a: eats && x > X + 10 ? 1 : 0.4 }); if (eats && Math.abs(x - X) < 5) fx.puff(x, y, 3, '#ffe9a0', 30); }); fx.draw(c); moth(c, X, Y, 1.35, t); } else g.grid.forEach((x, i) => { if (x) tile(c, x, i, t, { state: 'far', a: 0.35 }); });
  const q = K.pop(K.clamp((k - e.show) / 0.3)); if (k > e.show) K.at(c, 280, 380, { s: Math.max(0.02, q) }, () => { K.card(c, -240, -92, 480, 184, { r: 20, lw: 4 }); if (e.kind === 'moth') moth(c, -190, -40, 0.6, t); else K.stampPortrait(c, 'fairy', -192, -42, 32, { mood: e.kind === 'dream' ? 'glad' : 'oh', t, back: '#b8d8ee' }); K.para(c, e.en, -148, -84, 376, 60, { max: 22, min: 16, align: 'left' }); K.para(c, e.vi, -148, -24, 376, 62, { max: 16, min: 13, align: 'left', col: K.SOFT }); if (k > e.show + 1) K.button(c, { x: 52, y: 38, w: 176, h: 46 }, 'OK', { key: 'Enter', tone: 'green', px: 19 }); });
}

// ---------------------------------------------------------------- the end, the map, the idea cards
const glade = K.layer(560, 560, (c) => { if (!P.scene(c, 'glow_pond')) { K.sky(c, 560, 560, '#0f2040', '#1a4a5c', '#205a5a'); K.moon(c, 440, 90, 28); K.hills(c, 560, 250, 30, '#184450', { seed: 1 }); c.fillStyle = '#235a50'; c.fillRect(0, 290, 560, 270); K.oval(c, 280, 440, 210, 70, '#2a6a9a', '#1a3a5c', 3); K.oval(c, 280, 446, 180, 52, '#3a86b4', null); for (const [x, h] of [[40, 190], [520, 210]]) K.pine(c, x, 330, h, { col: '#1f5a4a' }); } });
export function scene(c, t) { if (!P.scene(c, 'lantern_fireflies_map')) glade.draw(c); motes(c, t, 22, 20, 540); }
function drawOver(c, g, t, fx) {
  scene(c, t); K.veil(c, 560, 560, 0.12); const r = g.result, figs = [...new Map(g.rounds.flatMap((q) => q.world.now.figs).map((f) => [f.kind, f])).values()].slice(0, 6); lantern(c, 280, 396, 6 + g.right * 2, t); figs.forEach((f, i) => figure(c, { ...f, x: 280 + (i - (figs.length - 1) / 2) * 88, y: 508 + (i % 2) * 16, pl: 'under', doing: r.goal ? 'jumping' : null, size: null, hold: [], mood: r.goal ? 'happy' : null }, t, { geo: 'wide' })); fx.draw(c);
  levelEnd(c, g.levelRow, { title: r.goal ? 'The lantern glows!' : g.right > 2 ? 'Nearly there!' : 'Good try!', line: r.goal ? `${g.right} of ${S.WISHES} sentences right the first time!` : `${g.right} of ${S.WISHES} right the first time. You need ${S.NEED}!`, mask: levelMask(r), pts: g.pts, k: g.endT / 0.35, t });
}
const mini = (c, w, x, y, on, star = false, W = 74) => { if (on) spot(c, x + W / 2, y + 17, 44, 0.5); K.box(c, x, y, W, 34, 12, on ? '#ffeea0' : star ? TONE.star[0] : '#22406a', on ? '#ffb52a' : star ? TONE.star[1] : '#6a86c0', 2.6); if (star) K.star(c, x + 13, y + 17, 7, '#ffd23a', '#7a4a10', 1.5); K.label(c, w, x + W / 2 + (star ? 8 : 0), y + 17.5, 17, on ? '#3a2408' : '#e6eeff'); };
const dusk = K.layer(420, 168, (c) => { K.sky(c, 420, 168, '#12284a', '#1c4a5e', '#1f5560'); K.stars(c, 420, 80, 22); K.oval(c, 210, 166, 240, 30, '#174058', null); });
const frogOn = (c, x, y, t, o = {}) => figure(c, { id: 1, kind: 'frog', col: 'green', x, y, pl: 'log', size: null, wear: [], hold: [], doing: null, ...o }, t, { geo: 'half' }), logAt = (c, x, y, w = 96) => { K.box(c, x - w / 2, y - 4, w, 22, 10, '#9a6236', K.INK, 2.2); K.oval(c, x + w / 2 - 5, y + 7, 7, 11, '#e6bd84', K.INK, 2); }, pondAt = (c, x, y, w = 100) => { K.oval(c, x, y, w / 2, 15, '#3a8cc0', '#1a4a6c', 2.4); K.oval(c, x, y + 2, w / 2 - 12, 8, '#54a8d6', null); };
const path = (c, p) => { K.line(c, p, 'rgba(255,240,160,.35)', 13); K.line(c, p, '#fff0a0', 4.5); };
export const IDEAS = [
  (c, t) => { dusk.draw(c); logAt(c, 78, 118); frogOn(c, 78, 118, t); const n = Math.floor(t * 1.6) % 8, W = [['the', 170, 18], ['frog', 252, 18], ['is', 252, 60], ['on', 170, 60], ['the', 170, 102], ['log', 252, 102]]; path(c, W.slice(0, Math.max(1, Math.min(6, n + 1))).map(([, x, y]) => [x + 37, y + 17])); W.forEach(([w, x, y], i) => mini(c, w, x, y, i <= n)); mini(c, 'pond', 334, 60, false); mini(c, 'in', 334, 18, false); mini(c, 'red', 334, 102, false); if (n >= 5) K.tick(c, 134, 26, 15); },
  (c, t) => { dusk.draw(c); logAt(c, 66, 118, 84); frogOn(c, 66, 118, t); figure(c, { id: 22, kind: 'owl', col: 'brown', x: 362, y: 130, pl: 'log', size: null, wear: [], hold: [], doing: 'sleeping' }, t, { geo: 'half' }); K.box(c, 12, 12, 148, 34, 10, '#ffeea0', '#ffb52a', 2.4); K.label(c, 'the frog is here', 86, 29.5, 17, '#3a2408'); mini(c, 'and', 172, 12 + Math.sin(t * 3) * 3, false, true, 78); K.box(c, 262, 12, 148, 34, 10, '#ffeea0', '#ffb52a', 2.4); K.label(c, 'the owl is asleep', 336, 29.5, 17, '#3a2408'); K.label(c, '9 từ!', 210, 78, 26, '#ffe27a', { halo: '#12284a' }); K.item(c, 'lantern', 210, 122, 62, { lit: true, t }); },
  (c, t) => { dusk.draw(c); K.box(c, 8, 8, 196, 152, 14, 'rgba(60,46,124,.45)', '#c9c4f0', 2); K.box(c, 216, 8, 196, 152, 14, 'rgba(255,220,130,.12)', '#ffe9a8', 2); logAt(c, 106, 112); frogOn(c, 106, 112, t); pondAt(c, 314, 118, 120); frogOn(c, 314, 122, t, { pl: 'pond' }); K.label(c, 'Last night', 106, 24, 17, '#dcd8ff'); K.label(c, 'Tonight', 314, 24, 17, '#ffe9a8'); K.box(c, 72, 38, 68, 28, 9, '#c9c4f0', K.INK, 2); K.label(c, 'was', 106, 52.5, 20, '#2f2a64'); K.box(c, 280, 38, 68, 28, 9, '#ffe9a8', K.INK, 2); K.label(c, 'is', 314, 52.5, 20, '#5a3408'); K.arrow(c, 210, 92, 12, 'right', '#ffd86a'); },
];
/** The painter of the board: draw(c, t). */
export function painter(g) {
  P.want(FIG); P.want('b_lantern'); for (const n of ['wide', 'half', 'board', 'map', 'rock']) P.scene({ drawImage() {} }, 'lantern_fireflies_' + n); const fx = new K.Fx(); let last = 0, was = '', told = false;
  return (c, t) => {
    const dt = K.clamp(t - last, 0, 0.1); last = t; fx.update(dt); if (was !== g.stage) { was = g.stage; told = false; if (g.stage === 'over' && g.result.goal) { fx.confetti(50, 470, 18); fx.confetti(510, 470, 18); } } if (g.stage === 'read' && g.last.ok && !told && g.t > g.last.run + 0.5) { told = true; fx.sparkle(26, 252, 10, 40); }
    if (g.stage === 'over') { drawOver(c, g, t, fx); return; } ground(c); motes(c, t, 9); if (g.stage === 'wait' || !g.q) { if (g.world) pictures(c, g, t); else place(c, 'wide'); K.card(c, 120, 300, 320, 70, { r: 16 }); K.stampPortrait(c, 'fairy', 156, 335, 22, { t, back: '#b8d8ee' }); K.para(c, 'The fireflies are coming…', 190, 306, 240, 58, { max: 19, min: 15 }); return; }
    if (g.stage === 'play') drawPlay(c, g, t); else if (g.stage === 'read') drawRead(c, g, t, fx); else if (g.stage === 'event') drawEvent(c, g, t, fx);
  };
}
