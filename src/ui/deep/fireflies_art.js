// (24/12, turn 151) The board of Firefly Path: the picture above, Twinkle's wish, the lantern with the child's sentence, 25 fireflies with words over the dark water, the
// cards (right, false, broken), the surprises, the map and the idea cards. The rules are in ui/deep/fireflies.js, the animals in fireflies_art2.js.
import * as K from '../art/kit.js';
import { HOST_FACES } from '../art/hosts.js';
import * as P from '../art/pics.js';
import * as S from '../../core/deep/fireflies.js';
import { richText, levelEnd, levelMask } from '../levels.js';
import { noEnglishVoice } from '../speech.js';
import { picture, place, figure, spot, FIG, lamp, queen, gem, crown, queenFace } from './fireflies_art2.js';

const TW = 106, TH = 43, GX = 6, GY = 274, SX = 110.4, SY = 46.4;
/** The box of the firefly i of the 5 x 5. */
export const tileAt = (i) => ({ x: GX + (i % S.SIDE) * SX, y: GY + Math.floor(i / S.SIDE) * SY, w: TW, h: TH });
export const AT = { hear: { x: 494, y: 191, w: 66, h: 45 }, hint: { x: 6, y: 508, w: 158, h: 50 }, clear: { x: 170, y: 508, w: 112, h: 50 }, send: { x: 288, y: 508, w: 266, h: 50 }, next: { x: 372, y: 446, w: 168, h: 52 }, hearRead: { x: 482, y: 276, w: 66, h: 46 } };
// ---- levels 4 and 5: the picture is a little smaller; the column on the right carries the six lanterns, or the Queen with the jewels of her crown
const SMALLER = 0.86, COLUMN = 485, HEAR5 = { x: 414, y: 188, w: 66, h: 45 };
export const hearBox = (g) => (g.five ? HEAR5 : AT.hear);
/** Where lantern n hangs, and where jewel k lies. */
export const lampAt = (g, n) => { const l = g.lampList, i = Math.max(0, l.indexOf(n)); return l.length === 1 ? [522, 110] : [504 + (i % 2) * 36, 46 + Math.floor(i / 2) * 76]; };
const gemAt = (k, many = false) => (many ? [495.5 + (k % 4) * 17.7, 132 + Math.floor(k / 4) * 17.4] : [498 + (k % 3) * 24, 132 + Math.floor(k / 3) * 17.6]);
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
function tile(c, w, i, t, { state = '', focus = false, gold = false, order = 0, dy = 0, a = 1, two = false, named = false } = {}) {
  const b = tileAt(i), y = b.y + dy + (state === 'lit' ? 0 : Math.sin(t * 1.6 + i * 1.7) * 0.9), [face, rim, ink] = TONE[sort(w)], lit = state === 'lit' || state === 'glow', far = state === 'far'; c.save(); if (a < 1) c.globalAlpha = a;
  if (lit || gold) spot(c, b.x + b.w / 2, y + b.h / 2, 66, lit ? 0.5 : 0.36 + Math.sin(t * 3) * 0.08);
  K.box(c, b.x + 1, y + 4, b.w - 2, b.h - 3, 14, 'rgba(3,10,24,.45)', null); K.box(c, b.x + 1, y, b.w - 2, b.h - 3, 14, state === 'dead' ? '#3a3a48' : lit ? '#ffeea0' : face, state === 'dead' ? '#6a6a7a' : gold ? '#ffd23a' : lit ? '#ffb52a' : rim, gold || lit ? 3.4 : 2.2); if (!lit && state !== 'dead') K.box(c, b.x + 7, y + 3.6, b.w - 14, 6, 3, 'rgba(255,255,255,.13)', null);
  if (!lit || state === 'glow') word(c, w, b, y, state === 'dead' ? '#a8a8b4' : lit ? '#3a2408' : ink);
  if (named) gem(c, b.x + b.w - 12, y + 9, 15, w); if (two) { K.oval(c, b.x + b.w - 11, y + 9, 8, 8, '#fff6d8', '#c4781a', 1.6); K.label(c, '2', b.x + b.w - 11, y + 9.6, 12, '#8a4a10'); }
  if (gold) { K.star(c, b.x + b.w - 11, y + 7, 10, '#ffd23a', '#7a4a10', 1.8); } if (order) K.label(c, String(order), b.x + 11, y + 10, 11, '#a8650a');
  // the firefly itself holds the word: a small light with wings under the tile
  if (!lit && !far && state !== 'dead') { const q = 0.5 + 0.5 * Math.sin(t * 2.3 + i * 2.1); K.oval(c, b.x + b.w - 10, y + b.h - 6, 6, 6, `rgba(255,226,110,${0.16 + q * 0.26})`, null); K.oval(c, b.x + b.w - 10, y + b.h - 6, 2.6, 2.6, '#fff2a0', null); }
  if (focus) K.box(c, b.x - 2, y - 3, b.w + 4, b.h + 3, 16, null, '#ffffff', 3); c.restore();
}
const thread = (c, path, k = 1, col = '#fff0a0') => { const p = path.map(mid), n = Math.max(1, Math.min(p.length, Math.ceil(k * p.length))); if (p.length < 2) return; for (const [w, a] of [[15, 0.18], [6, 0.7]]) { c.save(); c.globalAlpha = a; K.line(c, p.slice(0, n), col, w); c.restore(); } };

// ---------------------------------------------------------------- the pictures above
const small = (c, f) => { c.save(); c.scale(SMALLER, SMALLER); K.inside(c, () => c.rect(0, 0, 560, 190), f); c.restore(); };
/** The cloud before the moon: only the open eyes of the animals shine. */
function night(c, sc, k, t) { c.fillStyle = `rgba(4,9,24,${0.955 * k})`; c.fillRect(0, 0, 560, 190); c.save(); c.globalAlpha = k; for (let i = 0; i < 7; i++) K.oval(c, 560 * (1 - k) + 210 + i * 26 + Math.sin(t * 0.7 + i) * 3, 18 + (i % 2) * 5, 26, 12, 'rgba(58,74,112,.75)', null); for (const f of sc.figs) if (f.doing !== 'sleeping' && Math.sin(t * 1.1 + f.id * 2) > -0.93) for (const q of [-4, 4]) K.oval(c, f.x + q, f.y - 34, 2.3, 2.8, '#ffe98a', null); c.restore(); }
/** The column on the right. */
function column(c, g, t) {
  K.box(c, 482, 0, 78, 236, 0, '#0c1a30', null); K.box(c, COLUMN, 3, 73, 230, 12, '#17304f', '#3a5a86', 2); const n = S.wordsIn(g.tiles()), open = g.stage === 'play' ? g.leftNow() : [], L = g.stage === 'read' ? g.last : null;
  if (g.level === 4) {
    const all = g.lampList = g.trial ? g.q.left : S.lampsOf(g.grade); if (all.length > 1) for (let r = 0; r < 3; r++) K.bend(c, [COLUMN + 2, 8 + r * 76], [522, 18 + r * 76], [COLUMN + 71, 8 + r * 76], '#8a6a44', 2.4);
    for (const x of all) { const [X, Y] = lampAt(g, x), fresh = L && L.lamp === x && g.t < g.shownFor(), done = (x in g.mine || (g.trial && L && L.ok)) && !fresh, wind = g.stage === 'event' && g.ev.kind === 'wind' && x === Math.max(...g.st.left), want = open.includes(x), big = all.length === 1 ? 1.9 : 1; lamp(c, X, Y, 66 * big, x, { t, on: done || (fresh && L.ok && g.t > L.run + 0.7), mine: g.mine[x] !== false, sway: wind ? 3.4 : 1, want: want && open.length === 1, hit: want && n === x, off: g.stage === 'play' && !done && !want }); }
    return;
  }
  const k = g.jewels.length, all = Object.keys(g.mine); queen(c, 522, 116, 92, { t, mood: g.stage === 'read' && L.ok ? 'glad' : 'happy', gems: k }); K.box(c, COLUMN + 2, 122, 69, 109, 9, '#0e2039', null); const many = all.length > 18, big = many ? 16 : 18.4; for (let i = 0; i < (many ? 24 : 18); i++) { const [x, y] = gemAt(i, many); if (i < all.length) { const age = L && L.gems && L.gems.includes(all[i]) && !L.known.includes(all[i]) ? K.clamp((g.t - L.run - 0.7) * 3) : 1; if (age > 0) K.at(c, x, y, { s: Math.max(0.05, K.pop(age)) }, () => gem(c, 0, 0, big, all[i], g.mine[all[i]], true)); } else { K.box(c, x - big / 2, y - 7.6, big, 15.2, 6, 'rgba(255,255,255,.05)', i < S.CROWN ? '#6a83ac' : '#3a5274', 1.4); } }
}
const LABELS = { night: ['Last night', 'Tonight'], live: ['Before', 'Now'] };
function pictures(c, g, t, { show = null, glad = 0, hot = [] } = {}) {
  const w = g.world; if (g.five) { column(c, g, t); if (!w) { small(c, () => place(c, 'wide')); return; } small(c, () => { picture(c, show ? show.scene : w.now, t, { hot, glad }); if (g.dark && g.stage === 'play') night(c, w.now, g.dark, t); }); K.box(c, 0, 163.4, 482, 4, 0, '#0c1a30', null); return; } if (!w) { place(c, 'wide'); return; }
  if (!w.past) { picture(c, show ? show.scene : w.now, t, { hot, glad }); }
  else { const names = g.q.event === 'live' || g.q.wish.live ? LABELS.live : LABELS.night; [[w.past, 0], [w.now, 288]].forEach(([sc, x], k) => { const s = show && show.past === !k ? show.scene : sc; c.save(); c.translate(x, 0); K.inside(c, () => c.rect(0, 0, 272, 186), () => picture(c, s, t + (k ? 0 : 0), { hot, glad: k ? glad : 0 })); if (!k) { c.fillStyle = 'rgba(40,30,92,.20)'; c.fillRect(0, 0, 272, 186); } K.box(c, 136 - 52, 2, 104, 23, 9, k ? '#ffe9a8' : '#c9c4f0', '#2a2348', 2); K.label(c, names[k], 136, 14, 16, k ? '#5a3408' : '#2f2a64'); c.restore(); }); K.box(c, 272, 0, 16, 190, 0, NIGHT, null); K.arrow(c, 280, 96, 9, 'right', '#ffd86a'); }
  K.box(c, 0, 186, 560, 5, 0, '#0c1a30', null);
}
/** The wish of levels 4 and 5: beside the column, with a line below it (Twinkle's own sentence, or what to do). */
const wish5 = (c, g, t) => {
  const lit = g.wishEn() !== g.q.wish.en, q = lit ? { ...g.q.wish, en: g.wishEn(), vi: 'Trăng sáng lại rồi, tranh hiện ra. Nhìn kỹ nhé.' } : g.q.wish, retry = g.tries > 0 && !g.trial && !(g.stage === 'read' && g.last.first), base = q.base && S.written(q.base), w = 354; K.card(c, 4, 169, 476, 64, { tone: retry ? ['#ffeedd', '#b0561e'] : ['#fffaf0', '#6a4420'], r: 13, lw: 2.6 }); if (g.level === 5) queenFace(c, 29, 201, 21, t); else K.stampPortrait(c, HOST_FACES.Twinkle, 28, 201, 19, { mood: 'happy', t, back: '#b8d8ee' });
  const vi = base ? 'Giữ đủ các từ trên, thêm từ cho đủ số.' : g.level === 4 ? (q.exact ? `${q.vi} · đúng ${q.exact} từ` : `${q.vi} · mấy từ thì đèn số đó sáng`) : q.vi, again_ = retry ? ' (thử lại)' : '';
  if (base) { richText(c, q.en, 56, 170, w + 60, 22, { max: 18, min: 15 }); K.box(c, 54, 192, w, 22, 7, '#fff0c4', '#e0b45c', 1.4); K.label(c, base, 61, 203.5, 16, '#5a3408', { align: 'left', max: w - 14 }); K.label(c, vi + again_, 57, 223, 13, K.SOFT, { align: 'left', max: w, weight: 700 }); } else { richText(c, q.en, 56, 171, w, 38, { max: 20, min: 15 }); K.para(c, vi + again_, 56, 208, w, 23, { max: 13.5, min: 12, align: 'left', col: K.SOFT }); }
  K.hearButton(c, { x: HEAR5.x + 10, y: HEAR5.y + 7, w: 48, h: 29 }, noEnglishVoice());
};
const wishCard = (c, g, t) => {
  if (g.five) { wish5(c, g, t); return; }
  const q = g.q.wish, retry = g.tries > 0 && !g.trial && !(g.stage === 'read' && g.last.first); K.card(c, 5, 191, 550, 43, { tone: retry ? ['#ffeedd', '#b0561e'] : ['#fffaf0', '#6a4420'], r: 13, lw: 2.6 }); K.stampPortrait(c, HOST_FACES.Twinkle, 29, 212, 18, { mood: 'happy', t, back: '#b8d8ee' }); if (retry) { richText(c, q.en, 56, 191, 430, 24, { max: 19, min: 15 }); K.label(c, q.vi + ' (thử lại, tính điểm kỷ lục)', 57, 224, 13.5, K.SOFT, { align: 'left', max: 430, weight: 700 }); } else richText(c, q.en, 56, 193, 430, 38, { max: 21, min: 15 });
  K.hearButton(c, { x: AT.hear.x + 8, y: AT.hear.y + 6, w: 48, h: 29 }, noEnglishVoice());
};
const lantern = (c, x, y, n, t) => { spot(c, x, y, 20 + Math.min(12, n) * 2.2, 0.25 + Math.min(12, n) * 0.05); K.item(c, 'lantern', x, y, 34, { lit: n > 0, t }); };
const own = (c, s, w) => K.para(c, s[0].toUpperCase() + s.slice(1), 50, 235.5, w, 38, { max: 20, min: 15, align: 'left', col: '#fff3b8' });
/** The child's sentence in the lantern line. */
function line(c, g, t) {
  const words = g.tiles(), n = S.wordsIn(words); K.box(c, 5, 236, 550, 36, 11, 'rgba(8,18,38,.86)', '#4a6a94', 2); lantern(c, 26, 252, n, t); if (!words.length) { K.label(c, 'Nối các từ cạnh nhau thành một câu…', 52, 254, 15, '#a8c0de', { align: 'left', weight: 700 }); return; }
  const s = words.join(' '); own(c, s, 436); if (g.level === 5) { const k = S.nouns(words); for (let i = 0; i < Math.min(4, k.length); i++) gem(c, 540 - i * 17, 254, 17, k[k.length - 1 - i]); return; } if (g.level === 4) { const ok = g.leftNow().includes(n); K.box(c, 490, 241, 60, 26, 8, ok ? '#ffeea0' : 'rgba(255,255,255,.08)', ok ? '#ffb52a' : '#4a6a94', 2); K.label(c, `${n} từ`, 520, 254.5, 16, ok ? '#5a3408' : '#a8c0de'); return; } K.label(c, `${n} từ`, 546, 254, 15, g.q.wish.long && n < g.q.wish.long ? '#ff9c86' : '#9fe0b4', { align: 'right' });
}
function buttons(c, g, t) {
  const ready = g.path.length > 1; if (g.trial && g.tip && g.tip.t > 1e8) { K.button(c, AT.send, 'Send!', { key: 'Enter', tone: 'green', px: 23, state: g.press === 'send' ? 'pressed' : ready ? 'normal' : 'off' }); K.card(c, 5, 506, 278, 51, { tone: ['#fff6d8', '#c4781a'], r: 12, lw: 2.6, lift: 0 }); K.para(c, g.tip.vi, 12, 508, 264, 47, { max: 15, min: 12, col: K.SOFT }); return; } K.button(c, AT.hint, g.trial ? 'Twinkle' : `Twinkle ×${g.hints}`, { key: 'H', tone: 'purple', px: 17, state: g.press === 'hint' ? 'pressed' : g.hints > 0 || g.trial ? 'normal' : 'off' }); K.button(c, AT.clear, 'Xoá', { key: 'X', tone: 'stone', px: 18, state: g.path.length ? 'normal' : 'off' }); K.button(c, AT.send, 'Send!', { key: 'Enter', tone: 'green', px: 23, state: g.press === 'send' ? 'pressed' : ready ? 'normal' : 'off' });
}
function bubble(c, g, t) {
  const p = g.tip; if (!p || (g.trial && p.t > 1e8)) return; const k = K.pop(K.clamp(p.at / 0.2)), h = p.vi ? 58 : 36; const W = g.five ? 236 : 270; K.at(c, g.five ? 242 : 280, g.five ? 164 : 186, { s: Math.max(0.02, k) }, () => { K.card(c, -W, -h, W * 2, h, { tone: ['#fff6d8', '#c4781a'], r: 14, lw: 2.8 }); K.poly(c, [[-W + 22, -1], [-W + 36, 9], [-W + 44, -1]], '#fff6d8', '#c4781a', 2.4); K.line(c, [[-W + 24, -2], [-W + 43, -2]], '#fff6d8', 4); K.para(c, p.en, -W + 10, -h + 2, W * 2 - 20, 26, { max: 19, min: 15 }); if (p.vi) K.para(c, p.vi, -W + 10, -h + 27, W * 2 - 20, 30, { max: 14.5, min: 12, col: K.SOFT }); });
}
const board = (c, g, t, o = {}) => {
  const last = g.path[g.path.length - 1], open = (i) => last === undefined || S.neighbours(last, i); g.grid.forEach((w, i) => { if (!w) return; const n = g.path.indexOf(i), named = g.level === 5 && g.named(i); tile(c, w, i, t, { named, two: g.level === 4 && w.includes(' '), state: named ? 'dead' : n >= 0 ? 'lit' : g.glow && g.glow.i === i ? 'glow' : open(i) ? '' : 'far', a: named ? 0.55 : n < 0 && !open(i) ? 0.62 : 1, focus: g.keys && g.cur === i, gold: g.gold === i, order: n >= 0 ? n + 1 : 0, ...o }); });
};
function drawPlay(c, g, t) {
  pictures(c, g, t); wishCard(c, g, t); line(c, g, t); board(c, g, t); thread(c, g.path); lit(c, g, g.path);
  if (!g.path.length || g.shake > 0) { if (g.shake > 0) K.box(c, tileAt(g.cur).x - 1 + Math.sin(g.shake * 60) * 3, tileAt(g.cur).y - 1, TW + 2, TH, 14, null, '#ff8a70', 4); } buttons(c, g, t); bubble(c, g, t); const h = g.guide && g.guide(); if (h) K.hand(c, h.x + h.w * 0.6, h.y + h.h * 0.45 + Math.sin(t * 5) * 4, 1);
}

// ---------------------------------------------------------------- what came of the sentence
/** Levels 4 and 5: the words hang over the pond, where the sky is empty, so that no hat and no face is behind them; when somebody flies there they hang in the middle. */
const quietSide = (g, L) => ([...g.world.now.figs, ...(L.show && L.show.now ? L.show.now.figs : [])].some((f) => f.x < 210 && f.y < 110) ? 241 : 118);
/** The words over the picture. With two pictures the other one goes dark and carries them, so that nothing is hidden in the one to look at. */
function banner(c, g, L, text, col) {
  const y = L.r.why && L.r.why.c, past = L.show ? L.show.past : y ? !!y.past : null; if (!g.world.past || past === null) { K.ribbon(c, text, g.five ? quietSide(g, L) : 280, 18, { px: 17, col }); return; }
  const x = past ? 288 : 0; c.fillStyle = 'rgba(8,16,36,.72)'; c.fillRect(x, 0, 272, 186); K.box(c, 272, 0, 16, 190, 0, NIGHT, null); K.ribbon(c, text, x + 136, 92, { px: 17, col }); K.arrow(c, past ? 306 : 254, 92, 13, past ? 'left' : 'right', '#ffd86a');
}
const DREAM = (c, t) => { c.fillStyle = 'rgba(120,70,190,.16)'; c.fillRect(0, 0, 560, 190); for (let i = 0; i < 9; i++) { const x = i * 70, y = 187 + Math.sin(t * 1.2 + i) * 3; K.oval(c, x, y, 46, 13, 'rgba(236,226,255,.9)', null); K.oval(c, x + 30, 1 - Math.sin(t * 1.1 + i) * 3, 44, 9, 'rgba(236,226,255,.85)', null); } };
function drawRead(c, g, t, fx) {
  const L = g.last, k = K.clamp(g.t / L.run), at = Math.min(L.path.length - 1, Math.floor(k * (L.kind === 'broken' ? L.from + 1 : L.path.length))), after = g.t - L.run, open = after > (g.shown ? g.shown.card - L.run : 0), dream = L.show && after > 0 && (L.ok || !open);
  pictures(c, g, t, { show: dream ? L.show : null, hot: L.ok ? (g.level === 5 ? g.world.now.figs.filter((f) => L.gems.includes(f.kind)).map((f) => f.id) : g.q.wish.who) : [], glad: L.ok && after > 0 ? Math.abs(Math.sin(g.t * 6)) : 0 }); if (dream) { if (g.five) small(c, () => DREAM(c, t)); else DREAM(c, t); banner(c, g, L, L.ok ? 'A dream!' : 'Your sentence says…', '#8a5ac8'); } else if (L.kind === 'false' && open) banner(c, g, L, 'But look!', K.C.orange); wishCard(c, g, t);
  K.box(c, 5, 236, 550, 36, 11, 'rgba(8,18,38,.86)', '#4a6a94', 2); lantern(c, 26, 252, L.ok ? L.words + 3 : 1, t); const words = L.tiles.slice(0, at + 1).join(' '); own(c, words, 494);
  const aim = g.level === 4 && L.lamp ? lampAt(g, L.lamp) : g.level === 5 && L.gems ? gemAt(Math.max(0, Object.keys(g.mine).length - 1)) : [26, 252];
  g.grid.forEach((w, i) => { if (!w) return; const n = L.path.indexOf(i), gone = L.ok && after > 0.1 && n >= 0, dead = L.kind === 'broken' && n >= L.from && k >= 1; if (gone) { const q = K.clamp((after - 0.1 - n * 0.05) / 0.6), [x, y] = mid(i); if (q < 1) { const e = q * q, X = x + (aim[0] - x) * e, Y = y + (aim[1] - y) * e - Math.sin(q * Math.PI) * 40; spot(c, X, Y, 26 - q * 10, 0.8); K.oval(c, X, Y, 6 - q * 2, 6 - q * 2, '#fff6b0', null); } return; } tile(c, w, i, t, { state: n < 0 ? 'far' : dead ? 'dead' : n <= at ? 'lit' : 'far', a: n < 0 ? 0.4 : 1 }); });
  if (!L.ok || after < 0.1) { const p = L.kind === 'broken' && k >= 1 ? L.path.slice(0, L.from) : L.path; thread(c, p, k); lit(c, g, L.kind === 'broken' && k >= 1 ? p : L.path.slice(0, at + 1)); }
  if (L.kind === 'broken' && k >= 1) { const [x, y] = mid(L.path[L.from]); K.cross(c, x + 40, y - 14, 13); } fx.draw(c); if (!open) return;
  const e = K.ease(K.clamp((g.t - g.shown.card) / 0.25)); K.at(c, 0, (1 - e) * 50, { a: e }, () => {
    if (L.ok) { K.card(c, 40, 300, 480, g.trial ? 150 : 128, { tone: ['#f1fce4', '#2a8a3e'], r: 18, lw: 3.6 }); if (g.level === 5) queenFace(c, 84, 344, 30, t); else K.stampPortrait(c, HOST_FACES.Twinkle, 84, 344, 27, { mood: 'glad', t, back: '#b8d8ee' }); K.para(c, L.en, 124, 306, 384, 40, { max: 22, min: 16, align: 'left' }); if (g.trial) { K.para(c, L.vi, 124, 346, 384, 46, { max: 16, min: 13, align: 'left', col: K.SOFT }); K.button(c, { x: 340, y: 396, w: 168, h: 46 }, 'Next', { key: 'Enter', tone: 'green', px: 19 }); } else { richText(c, L.text, 124, 346, 384, 46, { max: 18, min: 15, col: '#2a6a34' }); K.label(c, `${L.words} từ · +${L.points}đ`, 124, 406, 18, '#8a5a14', { align: 'left' }); if (g.level === 5) L.gems.slice(0, 5).forEach((x, i) => gem(c, 300 + i * 34, 405, 30, x, true, true)); else if (g.level === 4) lamp(c, 474, 404, 44, L.lamp, { t, on: true }); else if (L.words >= 8) for (let i = 0; i < Math.min(5, L.words - 7); i++) K.star(c, 330 + i * 26, 405, 10); } return; }
    K.card(c, 14, 278, 532, 226, { tone: ['#fff4e8', '#c0501e'], r: 18, lw: 3.6 }); K.box(c, 26, 286, 450, 56, 10, '#fffdf6', '#e2b890', 2); richText(c, L.text, 34, 287, 434, 54, { max: 20, min: 15, marks: L.to > L.from ? [L.tiles.slice(L.from, L.to).join(' ')] : [], style: L.kind === 'broken' ? 'line' : 'glow' }); K.hearButton(c, { x: AT.hearRead.x + 6, y: AT.hearRead.y + 24, w: 52, h: 29 }, noEnglishVoice());
    if (g.level === 5) queenFace(c, 52, 374, 27, t); else K.stampPortrait(c, HOST_FACES.Twinkle, 52, 372, 24, { mood: L.kind === 'broken' ? 'oh' : 'think', t, back: '#b8d8ee' }); K.para(c, L.en, 88, 347, 446, 28, { max: 20, min: 15, align: 'left' }); K.para(c, L.vi, 88, 375, 446, 42, { max: 16, min: 13, align: 'left', col: K.SOFT });
    if (L.fix) { K.box(c, 26, 420, 338, 76, 11, '#f1fce4', '#2a8a3e', 2); K.label(c, g.level === 5 ? 'Nữ hoàng nói thế này:' : 'Twinkle nói thế này:', 36, 433, 14, '#2a7a34', { align: 'left', weight: 700 }); richText(c, L.fixText, 36, 442, 320, 52, { max: 18, min: 15 }); } else K.para(c, g.trial ? 'Đang thử thôi, làm lại nhé!' : L.free ? 'Lần đầu được bỏ qua, con chưa mất gì cả. Thử lại nhé!' : 'Con thử lại một lần nữa nhé!', 28, 438, 330, 40, { max: 16, min: 13, align: 'left', col: '#8a5a24' });
    if (g.shown && g.t > g.shown.min) K.button(c, AT.next, L.fix ? 'Next' : 'Try again', { key: 'Enter', tone: 'orange', px: 20 });
  });
}

// ---------------------------------------------------------------- the surprises
function moth(c, x, y, s, t) { K.at(c, x, y, { s, r: Math.sin(t * 5) * 0.15 }, () => { const f = Math.abs(Math.sin(t * 13)); if (P.has('ff_moth')) { c.scale(0.7 + f * 0.36, 1); P.pic(c, 'ff_moth', 0, 0, 1.1); return; } for (const q of [-1, 1]) { K.shape(c, () => { c.moveTo(0, -4); c.quadraticCurveTo(q * 50 * (0.45 + f * 0.55), -46, q * 56 * (0.45 + f * 0.55), -8); c.quadraticCurveTo(q * 40 * (0.45 + f * 0.55), 14, 0, 8); }, '#d8c4a0', '#5a4632', 2.6); K.shape(c, () => { c.moveTo(0, 4); c.quadraticCurveTo(q * 36 * (0.45 + f * 0.55), 10, q * 30 * (0.45 + f * 0.55), 34); c.quadraticCurveTo(q * 10, 30, 0, 12); }, '#bfa67c', '#5a4632', 2.4); K.oval(c, q * 34 * (0.45 + f * 0.55), -16, 7 * (0.5 + f * 0.5), 7, '#8a6a4a', '#f4e8cc', 2.4); K.bend(c, [q * 3, -18], [q * 8, -34], [q * 18, -36], '#5a4632', 2.4); } K.oval(c, 0, 6, 9, 20, '#e6d6b4', '#5a4632', 2.4); K.oval(c, 0, -12, 11, 10, '#f2e6ca', '#5a4632', 2.4); for (const q of [-1, 1]) { K.oval(c, q * 4.4, -13, 3, 3.6, '#2a1c14', null); K.oval(c, q * 4.4 + 1, -14.4, 1, 1.2, '#fff', null); } K.oval(c, 0, -6, 3.4, 1.6 + f * 2.4, '#8a2a22', null); }); }
function drawEvent(c, g, t, fx) {
  const e = g.ev, k = g.t, w = g.world;
  if (e.kind === 'live') { const q = K.ease(K.clamp((k - 0.5) / 1.4)), who = g.q.wish.who[0], a = w.past.figs.find((f) => f.id === who), b = w.now.figs.find((f) => f.id === who), half = { ...w.now, figs: w.now.figs.map((f) => (f.id !== who ? f : q >= 1 ? b : { ...f, x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q - Math.sin(q * Math.PI) * 34, pl: q <= 0 ? a.pl : 'free', doing: null })) }; pictures(c, { ...g, world: { past: w.past, now: half }, q: g.q }, t, { hot: [who] }); } else if (e.kind === 'guest') { const id = g.q.guest, f = w.now.figs.find((z) => z.id === id), q = K.ease(K.clamp((k - 0.2) / 1.4)), from = f.x > 280 ? 610 : -50, half = { ...w.now, figs: w.now.figs.map((z) => (z.id !== id || q >= 1 ? z : { ...z, x: from + (z.x - from) * q, y: z.y - Math.abs(Math.sin(q * 12)) * 12, pl: 'free', doing: null })) }; pictures(c, { ...g, world: { ...w, now: half } }, t, { hot: [id] }); } else pictures(c, g, t); if (e.kind === 'dream') DREAM(c, t);
  if (EVENT5[e.kind]) { EVENT5[e.kind](c, g, t, fx, e, k); return; }
  K.box(c, 5, 191, 550, 43, 13, 'rgba(8,18,38,.6)', null); if (e.kind === 'moth') { const p = K.clamp(k / 2.2), X = -60 + p * 700, Y = 380 + Math.sin(p * 9) * 84; g.grid.forEach((_, i) => { const [x, y] = mid(i), eats = i % 5 === (i * 3 + 1) % 4 || i % 6 === 2; tile(c, eats && x > X + 10 ? 'is' : '. . .', i, t, { state: 'far', a: eats && x > X + 10 ? 1 : 0.4 }); if (eats && Math.abs(x - X) < 5) fx.puff(x, y, 3, '#ffe9a0', 30); }); fx.draw(c); moth(c, X, Y, 1.35, t); } else g.grid.forEach((x, i) => { if (x) tile(c, x, i, t, { state: 'far', a: 0.35 }); });
  const q = K.pop(K.clamp((k - e.show) / 0.3)); if (k > e.show) K.at(c, 280, 380, { s: Math.max(0.02, q) }, () => { K.card(c, -240, -92, 480, 184, { r: 20, lw: 4 }); if (e.kind === 'moth') moth(c, -190, -40, 0.6, t); else K.stampPortrait(c, HOST_FACES.Twinkle, -192, -42, 32, { mood: e.kind === 'dream' ? 'glad' : 'oh', t, back: '#b8d8ee' }); K.para(c, e.en, -148, -84, 376, 60, { max: 22, min: 16, align: 'left' }); K.para(c, e.vi, -148, -24, 376, 62, { max: 16, min: 13, align: 'left', col: K.SOFT }); if (k > e.show + 1) K.button(c, { x: 52, y: 38, w: 176, h: 46 }, 'OK', { key: 'Enter', tone: 'green', px: 19 }); });
}

/** The card of a surprise in levels 4 and 5. */
function eventCard(c, g, t, e, k, y = 380, who = null) { const q = K.pop(K.clamp((k - e.show) / 0.3)); if (k > e.show) K.at(c, 280, y, { s: Math.max(0.02, q) }, () => { K.card(c, -250, -96, 500, 192, { r: 20, lw: 4 }); if (who) who(c); else queenFace(c, -198, -40, 38, t); K.para(c, e.en, -146, -88, 382, 56, { max: 22, min: 16, align: 'left' }); K.para(c, e.vi, -146, -32, 382, 72, { max: 16, min: 13, align: 'left', col: K.SOFT }); if (k > e.show + 1) K.button(c, { x: 60, y: 44, w: 176, h: 46 }, 'OK', { key: 'Enter', tone: 'green', px: 19 }); }); }
const pale = (c, g, t) => g.grid.forEach((x, i) => { if (x) tile(c, '. . .', i, t, { state: 'far', a: 0.3 }); });
const EVENT5 = {
  // a gust over the whole board: the biggest lantern swings, leaves fly by
  wind: (c, g, t, fx, e, k) => { pale(c, g, t); for (let i = 0; i < 9; i++) { const q = (k * 0.55 + K.chance(i)) % 1, y = 60 + K.chance(i + 30) * 440, x = -120 + q * 800; K.bend(c, [x, y], [x + 70, y - 16], [x + 150, y + Math.sin(k * 4 + i) * 9], 'rgba(214,236,255,.4)', 4); K.at(c, x + 170, y + Math.sin(q * 12 + i) * 16, { r: q * 14 }, () => K.shape(c, () => { c.moveTo(-9, 0); c.quadraticCurveTo(0, -9, 10, 0); c.quadraticCurveTo(0, 8, -9, 0); }, ['#7ac06a', '#e0a13c', '#4fae86'][i % 3], '#24503a', 1.4)); } const n = Math.max(...g.st.left), big = K.pop(K.clamp(k / 0.5)); K.at(c, 280, 236, { s: Math.max(0.05, big), r: Math.sin(k * 7) * 0.22 * Math.max(0.35, 1 - k * 0.2) }, () => { spot(c, 0, 0, 86, 0.3); lamp(c, 0, 0, 104, n, { t, want: true, sway: 0 }); }); eventCard(c, g, t, e, k, 398, (c2) => K.stampPortrait(c2, HOST_FACES.Twinkle, -198, -40, 34, { mood: 'oh', t, back: '#b8d8ee' })); },
  // the fireflies come together and are the Queen
  queen: (c, g, t, fx, e, k) => { c.fillStyle = `rgba(6,14,34,${0.72 * K.clamp(k / 0.5)})`; c.fillRect(0, 0, 560, 560); const q = K.clamp((k - 1.1) / 1.2), r = 210 * (1 - K.ease(K.clamp(k / 1.9))) + 20; spot(c, 280, 158, 200, 0.12 + q * 0.42); for (let i = 0; i < 34; i++) { const a = i * 2.4 + k * (1.2 + (i % 3) * 0.3), R = r * (0.6 + K.chance(i) * 0.7) + q * 96 * (0.8 + 0.4 * K.chance(i + 9)), x = 280 + Math.cos(a) * R * 1.25, y = 158 + Math.sin(a) * R * 0.86; spot(c, x, y, 13, 0.7); K.oval(c, x, y, 2.6, 2.6, '#fff6c0', null); } if (q > 0) K.at(c, 280, 288, { s: 0.6 + 0.4 * K.pop(q), a: q }, () => queen(c, 0, 0, 262, { t, mood: 'glad', gems: 0 })); eventCard(c, g, t, e, k, 408); },
  dark: (c, g, t, fx, e, k) => { pale(c, g, t); small(c, () => { for (let i = 0; i < 7; i++) K.oval(c, 420 + i * 22 - Math.min(1, k * 0.5) * 60 + Math.sin(t * 0.7 + i) * 3, 14 + (i % 2) * 5, 24, 11, 'rgba(70,88,130,.9)', null); }); eventCard(c, g, t, e, k); },
  guest: (c, g, t, fx, e, k) => { pale(c, g, t); eventCard(c, g, t, e, k); },
};

// ---------------------------------------------------------------- the end, the map, the idea cards
const glade = K.layer(560, 560, (c) => { if (!P.scene(c, 'glow_pond')) { K.sky(c, 560, 560, '#0f2040', '#1a4a5c', '#205a5a'); K.moon(c, 440, 90, 28); K.hills(c, 560, 250, 30, '#184450', { seed: 1 }); c.fillStyle = '#235a50'; c.fillRect(0, 290, 560, 270); K.oval(c, 280, 440, 210, 70, '#2a6a9a', '#1a3a5c', 3); K.oval(c, 280, 446, 180, 52, '#3a86b4', null); for (const [x, h] of [[40, 190], [520, 210]]) K.pine(c, x, 330, h, { col: '#1f5a4a' }); } });
export function scene(c, t) { if (!P.scene(c, 'lantern_fireflies_map')) glade.draw(c); motes(c, t, 22, 20, 540); }
/** Six lanterns over the pond; the Queen with her crown. */
function over5(c, g, t, fx) {
  const r = g.result, good = r.goal; if (g.level === 4) { scene(c, t); K.veil(c, 560, 560, 0.12); K.bend(c, [-6, 372], [280, 414], [566, 372], '#8a6a44', 3); S.lampsOf(g.grade).forEach((n, i) => { const x = 50 + i * 92, y = 436 + Math.sin((i + 0.5) / 6 * Math.PI) * 20; lamp(c, x, y, 104, n, { t: t + i, on: n in g.mine, mine: g.mine[n] !== false }); }); }
  else { if (!P.scene(c, 'lantern_fireflies_queen')) { glade.draw(c); K.veil(c, 560, 560, 0.2); } spot(c, 280, 430, 230, 0.36); motes(c, t, 26, 330, 556); for (let i = 0; i < 16; i++) { const a = i * 0.393 + t * 0.35; K.oval(c, 280 + Math.cos(a) * 176, 452 + Math.sin(a) * 62, 3, 3, '#fff6c0', null); } queen(c, 280, 556, 206, { t, mood: good ? 'glad' : 'happy', gems: g.jewels.length }); g.jewels.forEach((x, i) => { const n = g.jewels.length, left = i < n / 2, m = left ? i : i - Math.ceil(n / 2); gem(c, (left ? 40 : 408) + (m % 3) * 44 + (left ? 0 : 24), 394 + Math.floor(m / 3) * 44 + Math.sin(t * 2 + i) * 2, 38, x, true, true); }); }
  fx.draw(c); const n = g.level === 4 ? Object.values(g.mine).filter(Boolean).length : g.jewels.length; levelEnd(c, g.levelRow, { title: good ? (g.level === 4 ? 'All six are shining!' : 'What a crown!') : g.right > 2 ? 'Nearly there!' : 'Good try!', line: g.level === 5 ? `${g.right} of ${S.WISHES} right the first time. ${n} jewels in the crown!` : `${g.right} of ${S.WISHES} sentences right the first time!`, mask: levelMask(r), pts: g.pts, k: g.endT / 0.35, t });
}
function drawOver(c, g, t, fx) {
  if (g.five) { over5(c, g, t, fx); return; }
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
  (c, t) => { dusk.draw(c); K.bend(c, [-4, 4], [210, 26], [424, 4], '#8a6a44', 2.6); [5, 6, 7, 8].forEach((n, i) => { const x = 60 + i * 100; lamp(c, x, 60 + (i === 1 || i === 2 ? 6 : 0), 84, n, { t: t + i, on: i < 1 || (i === 2 && t % 5 > 2.4), want: i === 2 && t % 5 <= 2.4 }); }); const w = ['the', 'green', 'frog', 'is', 'on', 'the', 'log'], k = Math.min(7, Math.floor((t % 5) / 0.32)); w.forEach((x, i) => { const b = 11 + i * 57.4; K.box(c, b, 122, 54, 30, 9, i < k ? '#ffeea0' : '#22406a', i < k ? '#ffb52a' : '#6a86c0', 2.2); K.label(c, x, b + 27, 137, 16.5, i < k ? '#3a2408' : '#e6eeff'); K.label(c, String(i + 1), b + 27, 160, 11, '#ffe9a8'); }); },
  (c, t) => { dusk.draw(c); spot(c, 74, 92, 90, 0.4); queen(c, 74, 166, 158, { t, mood: 'glad', gems: 6 }); K.box(c, 150, 14, 262, 34, 10, '#ffeea0', '#ffb52a', 2.4); K.label(c, 'the frog is on the log', 281, 31.5, 18, '#3a2408'); K.box(c, 150, 60, 262, 34, 10, '#ffeea0', '#ffb52a', 2.4); K.label(c, 'the owl is in the tree', 281, 77.5, 18, '#3a2408'); ['frog', 'log', 'owl', 'tree'].forEach((x, i) => gem(c, 184 + i * 64, 128 + Math.sin(t * 2.4 + i) * 3, 46, x, true, true)); },
];
/** The painter of the board: draw(c, t). */
export function painter(g) {
  g.lampList = S.lampsOf(g.grade); P.want(FIG); P.want('b_lantern'); for (const n of ['wide', 'half', 'board', 'map', 'rock', ...(g.level === 5 ? ['queen'] : [])]) P.scene({ drawImage() {} }, 'lantern_fireflies_' + n); const fx = new K.Fx(); let last = 0, was = '', told = false;
  return (c, t) => {
    const dt = K.clamp(t - last, 0, 0.1); last = t; fx.update(dt); if (was !== g.stage) { was = g.stage; told = false; if (g.stage === 'over' && g.result.goal) { fx.confetti(50, 470, 18); fx.confetti(510, 470, 18); } } if (g.stage === 'read' && g.last.ok && !told && g.t > g.last.run + 0.5) { told = true; const at = g.level === 4 ? lampAt(g, g.last.lamp) : g.level === 5 ? [522, 170] : [26, 252]; fx.sparkle(at[0], at[1], 10, 40); }
    if (g.stage === 'over') { drawOver(c, g, t, fx); return; } ground(c); motes(c, t, 9); if (g.stage === 'wait' || !g.q) { if (g.world) pictures(c, g, t); else place(c, 'wide'); K.card(c, 120, 300, 320, 70, { r: 16 }); K.stampPortrait(c, HOST_FACES.Twinkle, 156, 335, 22, { t, back: '#b8d8ee' }); K.para(c, 'The fireflies are coming…', 190, 306, 240, 58, { max: 19, min: 15 }); return; }
    if (g.stage === 'play') drawPlay(c, g, t); else if (g.stage === 'read') drawRead(c, g, t, fx); else if (g.stage === 'event') drawEvent(c, g, t, fx);
  };
}
