// (22/12, turn 141) The levels of the mini games on the board (docs/KE_HOACH_MINI_GAME_SAU.md, section 1.6): the map with its stones, the card
// of a new idea, the three stars of a level, and withLevel(), which puts a level around a game of ui/deep/<id>.js. The rules are in
// core/levels.js; everything is drawn with ui/art/kit.js.
import * as K from './art/kit.js';
import * as P from './art/pics.js';
import { say, again, HEAR_HIT, inBox } from './landgames.js';
import { noEnglishVoice } from './speech.js';
import { pickIndex } from '../core/keys.js';
import { goalOf, unmended } from '../core/levels.js';

const HEAR = { x: 484, y: 22, w: 48, h: 28 };
const frame = (c, x, y, w, h, r) => { c.moveTo(x + r, y); for (const [a, b, d, e] of [[x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y], [x, y, x + w, y]]) c.arcTo(a, b, d, e, r); };

// ---------------------------------------------------------------- a sentence with some of its words marked
const FITS = new Map();
/** K.fit remembers the last sentences: a card is drawn sixty times a second. */
function fitOnce(c, s, w, h, max, min) { const id = `${s}|${w}|${h}|${max}|${min}`; let f = FITS.get(id); if (!f) { if (FITS.size > 60) FITS.clear(); f = K.fit(c, s, w, h, max, min); FITS.set(id, f); } return f; }
/** Text in a box as K.para, with words marked in it. marks: a phrase or a list of phrases that stand in s (small and capital letters are the
 *  same). style 'glow': a yellow marker behind the words (they decided the answer); 'line': a line under them (the helper). */
export function richText(c, s, x, y, w, h, { max = 22, min = 15, col = K.TEXT, marks = [], style = 'glow', align = 'left' } = {}) {
  const f = fitOnce(c, s, w, h, max, min), gap = f.px * 1.24, low = s.toLowerCase(), hot = [], font = `800 ${f.px}px sans-serif`; let at = 0;
  for (const m of [marks].flat()) { if (!m) continue; const i = low.indexOf(String(m).toLowerCase()); if (i >= 0) hot.push([i, i + m.length]); }
  f.lines.forEach((l, k) => {
    c.font = font; const from = s.indexOf(l, at), yy = y + h / 2 + (k - (f.lines.length - 1) / 2) * gap, x0 = align === 'left' ? x : x + (w - c.measureText(l).width) / 2; at = from + l.length;
    for (const [a, b] of hot) { const p = Math.max(a, from) - from, q = Math.min(b, from + l.length) - from; if (q <= p) continue; c.font = font; const u = x0 + c.measureText(l.slice(0, p)).width, v = c.measureText(l.slice(p, q)).width;
      if (style === 'line') K.line(c, [[u, yy + f.px * 0.6], [u + v, yy + f.px * 0.6]], K.C.orange, 3.4); else K.box(c, u - 3, yy - f.px * 0.62, v + 6, f.px * 1.22, 5, '#ffe36e', '#e0a820', 1.6); }
    K.label(c, l, x0, yy, f.px, col, { align: 'left' });
  });
  return f;
}
/** What somebody says, as K.speech, with marked words (see richText). o: look, name, mood, t, talk, tone, right, max, min, marks, style. */
export function sayCard(c, x, y, w, h, s, o = {}) {
  const { look = '', name = '', mood = 'happy', t = 0, tone = 'paper', right = 0, talk = false } = o; K.card(c, x, y, w, h, { tone }); const r = look ? Math.min(h * 0.36, 34) : 0, left = look ? r * 2 + 24 : 16;
  if (look) K.stampPortrait(c, look, x + 12 + r, y + h / 2, r, { mood: talk ? 'talk' : mood, t });
  if (name) K.label(c, name, x + left, y + 17, 15, '#6a4420', { align: 'left', max: w - left - right - 12 }); const top = name ? 25 : 7;
  return richText(c, s, x + left, y + top, w - left - right - 14, h - top - 8, o);
}
/** The loudspeaker at the right end of the first card (key R); its box to press is HEAR_HIT of ui/landgames.js. */
export const hearAt = (c, y = HEAR.y) => K.hearButton(c, { ...HEAR, y }, noEnglishVoice());

// ---------------------------------------------------------------- the three stars
/** The three star goals of a level, one under the other: a full star for each one that is reached. mask: got of core/levels.js (1 goal, 2 clean, 4 skill). */
export function levelStrip(c, x, y, w, row, mask = 0, { gap = 27, px = 15, k = 1, t = 0 } = {}) {
  [row.goal, row.clean, row.skill].forEach((s, i) => { const on = mask >> i & 1, p = K.pop(K.clamp(k * 3 - i)); if (p <= 0.02) return;
    K.at(c, x + 13, y + i * gap + 12, { s: on ? p : 1, r: on && k < 1 ? Math.sin(t * 9) * 0.1 : 0 }, () => K.star(c, 0, 0, 11.5, on ? K.C.yellow : '#efe6cf', on ? K.INK : '#c4b490', 2.2));
    K.label(c, s, x + 32, y + i * gap + 13, px, on ? K.TEXT : K.SOFT, { align: 'left', weight: 700, max: w - 34 }); });
}

/** The card at the end of a level: the points, one line, the three star goals (the reached ones light up one by one) and the record points. k: 0-1 while
 *  it opens (use 0-3: the stars come after the card). mask: 1 goal, 2 clean, 4 skill, as levelMask(result). */
export function levelEnd(c, row, { title = '', line = '', mask = 0, pts = 0, k = 1, t = 0, x = 80, y = 92, w = 400, h = 250 } = {}) {
  K.at(c, x + w / 2, y + h / 2, { s: Math.max(0.01, K.pop(K.clamp(k))) }, () => K.at(c, -x - w / 2, -y - h / 2, {}, () => {
    K.card(c, x, y, w, h, { r: 20, lw: 4 }); K.ribbon(c, title, x + w / 2, y + 2, { px: 26, col: mask & 1 ? K.C.good : K.C.orange }); K.para(c, line, x + 22, y + 32, w - 44, 50, { max: 22, min: 16 });
    levelStrip(c, x + 26, y + 92, w - 50, row, mask, { gap: 36, px: 17, k: K.clamp((k - 1) / 2), t }); K.item(c, 'trophy', x + w / 2 - 62, y + h - 28, 34); K.label(c, `${pts} điểm`, x + w / 2 - 38, y + h - 27, 19, K.TEXT, { align: 'left' });
  }));
}
export const levelMask = (r) => (r.goal ? 1 | (r.clean ? 2 : 0) | (r.skill && !r.helper ? 4 : 0) : 0);
/** Where word tiles stand: from left to right, row under row; the same boxes for the drawing and for the finger. The width comes from the number of
 *  letters, so the rules need no canvas. Boxes are h high (44 = a finger); returns [{ x, y, w, h, row }]. */
export function flowTiles(words, { x = 14, y = 352, w = 532, h = 44, gap = 5, px = 17 } = {}) {
  const rows = [[]]; let at = 0; for (const s of words) { const n = Math.max(46, Math.round(s.length * px * 0.56 + 20)); if (at && at + n > w) { rows.push([]); at = 0; } rows[rows.length - 1].push(n); at += n + gap; }
  return rows.flatMap((r, i) => { let u = x + (w - r.reduce((a, b) => a + b + gap, -gap)) / 2; return r.map((n) => { const b = { x: u, y: y + i * (h + 4), w: n, h, row: i }; u += n + gap; return b; }); });
}
/** The next tile for an arrow key: left and right go through all of them, up and down to the nearest one of the next row. */
export function stepTile(boxes, i, code) {
  if (code === 'ArrowLeft') return (i + boxes.length - 1) % boxes.length; if (code === 'ArrowRight') return (i + 1) % boxes.length; const d = code === 'ArrowUp' ? -1 : code === 'ArrowDown' ? 1 : 0, b = boxes[i]; if (!d) return i;
  const mid = b.x + b.w / 2, near = boxes.map((q, k) => [Math.abs(q.x + q.w / 2 - mid), k, q.row]).filter((q) => q[2] === b.row + d).sort((p, q) => p[0] - q[0]); return near.length ? near[0][1] : i;
}
/** Word tiles: used ones are pale, sel has an orange frame (the arrow keys). */
export function drawTiles(c, words, boxes, { used = [], sel = -1, px = 17, tones = null } = {}) {
  words.forEach((s, i) => { const b = boxes[i], off = used.includes(i); K.button(c, b, s, { px, state: off ? 'off' : 'normal', tone: tones ? tones(s) : 'cream', r: 10 }); if (i === sel && !off) K.box(c, b.x - 1.5, b.y - 1.5, b.w + 3, b.h + 2, 11, null, K.C.orange, 3.4); });
}

// ---------------------------------------------------------------- the map
/** The ground of a map when the game brings none of its own. */
function plain(c) {
  if (P.scene(c, 'level_meadow', 0, 0, 560, 560)) return;
  K.sky(c, 560, 330); K.sun(c, 486, 116, 24); K.clouds(c, 3, { y: 118, n: 4 }); K.hills(c, 560, 196, 22, '#b4dc92', { seed: 3 }); K.hills(c, 560, 226, 16, '#98cc74', { seed: 8 }); K.meadow(c, 560, 240, 320, '#86c662');
  for (const [x, y, h] of [[28, 262, 84], [534, 268, 92], [70, 252, 60]]) K.tree(c, x, y, h);
  for (const [x, y, q] of [[120, 330, 0.9], [420, 336, 1], [330, 300, 0.8], [40, 338, 0.8]]) K.flower(c, x, y, q, q > 0.85 ? K.C.pink : '#ffffff');
}
/** The grammar label of a level: a small calm tag on the upper edge of the card, clear of its title and of the record; right: its right end. */
function labelAt(c, text, right, y) { c.font = '700 15px sans-serif'; const w = Math.min(330, c.measureText(text).width + 22); K.box(c, right - w, y, w, 23, 11.5, '#e6eefc', '#9db4e0', 1.6); K.label(c, text, right - w / 2, y + 12, 15, '#38528a', { weight: 700, max: w - 14 }); }
/** Where the stones stand: a winding path from left to right. */
export function stonesAt(n) { const gap = n < 2 ? 0 : Math.min(158, 440 / (n - 1)); return Array.from({ length: n }, (_, i) => ({ x: 280 + (i - (n - 1) / 2) * gap, y: n < 2 ? 210 : i % 2 ? 172 : 236 })); }
/** The map of a game's levels: a board for ui/arcade.js that ends with { level }. It costs nothing to look at.
 *  rows: LEVELS, st: lvOf(…). o: { title, name (the host), look (his face in kit.js LOOKS), scene(c, t): the ground, hero, label(level): the grammar of a
 *  level that comes after grade 6 (core/deep/grammar_labels.js), or '' }. */
export function levelMap(rows, st, { title = '', name = '', look = 'nam', scene = null, hero = 'nam', music = 'acoustic', label = () => '' } = {}) {
  P.want('b_map'); const n = rows.length, at = stonesAt(n), top = Math.min(n, st.top), start = { x: 396, y: 478, w: 144, h: 62 };
  const g = { title: `${title} · Chọn màn`, help: 'Bấm vào một viên đá (hoặc phím ← →, phím số) để chọn màn, rồi bấm Start (Enter). Xem bản đồ không tốn vàng; được 1 sao là mở màn tiếp theo.', tap: true, music, isMap: true,
    sel: top - 1, over: false, endT: 0, no: 0, noAt: -1, moved: 0, from: top - 1 };
  const choose = (i) => { if (g.over || i < 0 || i >= n) return; if (i + 1 > top) { g.no = 1.8; g.noAt = i; return; } g.no = 0; if (i !== g.sel) { g.from = g.sel; g.sel = i; g.moved = 0; } };
  const go = () => { if (!g.over) { g.over = true; g.endT = 0.01; } };
  g.info = () => `Màn ${g.sel + 1} · ★ ${st.stars.slice(0, n).reduce((a, b) => a + b, 0)}/${n * 3}`;
  g.key = (code) => { if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') go(); else if (code === 'ArrowLeft' || code === 'KeyA' || code === 'ArrowDown') choose(g.sel - 1); else if (code === 'ArrowRight' || code === 'KeyD' || code === 'ArrowUp') choose(g.sel + 1); else choose(pickIndex(code, n)); };
  g.click = (x, y) => { if (inBox(x, y, start)) { go(); return; } const i = at.findIndex((p) => Math.abs(x - p.x) <= 40 && y >= p.y - 62 && y <= p.y + 44); if (i >= 0) { if (i === g.sel) go(); else choose(i); } };
  g.update = (dt) => { g.moved += dt; g.no = Math.max(0, g.no - dt); if (g.over) g.endT += dt; };
  g.done = () => (g.over && g.endT > 0.12 ? { level: g.sel + 1 } : null);
  // the path and the stones stand still
  const path = K.layer(560, 350, (c) => {
    if (n > 1) for (const [w, col] of [[34, 'rgba(70,40,14,.22)'], [30, '#c89a5e'], [24, '#efcf98']]) { c.beginPath(); at.forEach((p, i) => { const y = p.y + 14; if (!i) c.moveTo(p.x, y); else { const q = at[i - 1], m = (p.x + q.x) / 2; c.bezierCurveTo(m, q.y + 14, m, y, p.x, y); } }); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
    at.forEach((p, i) => { const open = i < top, won = st.stars[i] > 0, [face, side] = !open ? ['#d6d3c8', '#a29d90'] : won ? ['#bfe59a', '#6fae4c'] : ['#ffe08a', '#e0a13c'];
      K.shadow(c, p.x, p.y + 27, 44, 10, 0.26); if (P.has('lm_stone')) P.pic(c, 'lm_stone', p.x, p.y, 1, { face, side }); else { K.shape(c, () => { c.moveTo(p.x - 37, p.y); c.lineTo(p.x - 37, p.y + 16); c.quadraticCurveTo(p.x, p.y + 40, p.x + 37, p.y + 16); c.lineTo(p.x + 37, p.y); }, side); K.oval(c, p.x, p.y, 37, 14, face); K.oval(c, p.x, p.y - 1, 28, 9, K.lighter(face, 0.4), null); }
      K.label(c, String(i + 1), p.x, p.y + 22, 16.5, '#ffffff', { halo: K.darker(side, 0.45) }); if (!open) K.item(c, 'lock', p.x, p.y - 18, 34);
      if (open) for (let q = 0; q < 3; q++) K.star(c, p.x + (q - 1) * 21, p.y + 41 - (q === 1 ? -3 : 0), 9.5, q < st.stars[i] ? K.C.yellow : '#fff7e2', q < st.stars[i] ? K.INK : '#b9a67e', 2);
      const f = K.fit(c, rows[i].en, n > 4 ? 100 : 136, 40, 16, 15); f.lines.forEach((l, k) => K.label(c, l, p.x, p.y + (open ? 62 : 46) + k * 18, f.px, open ? '#24401a' : '#5c5a4e', { halo: '#f6ffe8' })); });
  });
  const back = scene ? null : K.layer(560, 560, plain), low = K.layer(560, 216, (c) => {
    const row = rows[g.sel], y = 8; K.card(c, 14, y, 532, 196, { r: 18 }); K.badge(c, g.sel + 1, 44, y + 29, 16, st.stars[g.sel] ? '#5a9c3c' : K.C.orange); K.label(c, row.en, 70, y + 23, 21, K.TEXT, { align: 'left', max: 330 }); K.label(c, row.vi, 70, y + 45, 15, K.SOFT, { align: 'left', weight: 700, max: 330 });
    if (st.pts[g.sel] > 0) { K.item(c, 'trophy', 424, y + 30, 36); K.label(c, `Kỷ lục ${st.pts[g.sel]}`, 446, y + 31, 15, K.SOFT, { align: 'left', weight: 700, max: 92 }); }
    K.box(c, 28, y + 60, 504, 34, 9, '#fff0c4', '#e0b45c', 1.6); K.para(c, `Mới: ${row.idea.vi}`, 38, y + 61, 484, 32, { max: 16, min: 12, align: 'left', col: '#5a3a10' }); levelStrip(c, 28, y + 103, 340, row, st.got[g.sel]);
    const left = unmended(st, g.sel + 1); if (left) { K.box(c, 380, y + 98, 160, 26, 13, '#ffe9d6', '#e2a06a', 1.6); K.label(c, `Còn ${left} câu chưa đúng`, 460, y + 111.5, 15, '#8a3f10', { weight: 700, max: 148 }); }      // (25/12, turn 157) of the last visit: what to come back for
  }); let shown = g.sel, tagOf = -1, tag = '';
  g.draw = (c, w, h, t) => {
    if (scene) scene(c, t); else back.draw(c);
    K.speech(c, 14, 10, 532, 72, 'Which level would you like to play?', { look, name: name ? `${name} says…` : '', t, talk: t < 1.8, max: 22, min: 17 });
    const p = at[g.sel], glow = 1 + Math.sin(t * 4) * 0.05; K.oval(c, p.x, p.y + 8, 52 * glow, 30 * glow, 'rgba(255,250,190,.55)', null); path.draw(c); K.oval(c, p.x, p.y, 37, 14, null, '#ffffff', 4); K.oval(c, p.x, p.y, 37, 14, null, K.C.orange, 2.4);
    const k = K.clamp(g.moved / 0.38), q = at[g.from], e = K.ease(k); K.stampPerson(c, hero, q.x + (p.x - q.x) * e, q.y + (p.y - q.y) * e - 5 - (q === p ? 0 : Math.sin(Math.PI * k) * 40), 56, { arm: k < 1 && q !== p ? 'up' : 'wave', mood: 'glad', hop: g.over ? 0.5 : Math.max(0, Math.sin(t * 3.2)) * 0.12 });
    if (shown !== g.sel) { shown = g.sel; low.redraw(); } low.draw(c, 0, 342); if (shown !== tagOf) { tagOf = shown; tag = label(shown + 1) || ''; } if (tag) labelAt(c, tag, 530, 334);
    K.button(c, start, 'Start', { key: 'Enter', tone: 'green', px: 24, state: g.over ? 'pressed' : 'normal' });
    if (g.no > 0) { const b = at[g.noAt], x = K.clamp(b.x - 118, 12, 312); K.at(c, 0, 0, { a: K.clamp(g.no * 3) }, () => { K.bubble(c, x + K.shake((1.8 - g.no) / 0.5), b.y - 98, 236, 46, b.x, b.y - 36); K.para(c, `Cần 1 sao ở màn ${g.noAt} để mở màn này.`, x + 8, b.y - 96, 220, 42, { max: 15 }); }); }
  };
  return g;
}

// ---------------------------------------------------------------- the card of a new idea
/** The card a child sees the first time she plays a level: one picture, one line in English, one in Vietnamese. row: a row of LEVELS; pic(c, t):
 *  the picture, drawn in a box 420 wide and 168 high with (0, 0) at its top left corner. Nothing in the game moves while it is open. */
export function ideaCard(row, level, { pic = null, look = '', name = '' } = {}) {
  const b = { x: 190, y: 444, w: 180, h: 58 }, o = { open: true, t: 0, line: '' };
  o.update = (dt) => { if (!o.t) say(o, row.idea.en, 0.85); o.t += dt; };
  const close = () => { if (o.t > 0.4) o.open = false; };
  o.key = (code) => { if (['Enter', 'NumpadEnter', 'Space'].includes(code)) close(); }; o.click = (x, y) => { if (inBox(x, y, b)) close(); else if (inBox(x, y, { x: 446, y: 306, w: 72, h: 52 })) again(o); }; o.hear = () => again(o);
  o.draw = (c, t) => {
    const k = K.pop(K.clamp(o.t / 0.3)); K.veil(c, 560, 560, 0.42 * K.clamp(o.t / 0.2));
    K.at(c, 280, 280, { s: Math.max(0.02, k) }, () => K.at(c, -280, -280, {}, () => {
      K.card(c, 50, 66, 460, 448, { r: 22, lw: 4 }); K.ribbon(c, `Level ${level}: ${row.en}`, 280, 66, { px: 22, col: K.C.orange });
      K.box(c, 70, 100, 420, 168, 14, '#e3f4d8', '#6a4420', 2.6); if (pic) K.inside(c, () => frame(c, 71.5, 101.5, 417, 165, 13), () => K.at(c, 70, 100, {}, () => pic(c, o.t))); K.box(c, 70, 100, 420, 168, 14, null, '#6a4420', 2.6);
      const x = look ? 132 : 74; if (look) K.stampPortrait(c, look, 98, 332, 28, { mood: o.t < 2.4 ? 'talk' : 'happy', t }); K.para(c, row.idea.en, x, 284, 446 - x, 84, { max: 23, min: 17, align: 'left' }); K.hearButton(c, { x: 454, y: 316, w: 48, h: 30 }, noEnglishVoice());
      K.para(c, row.idea.vi, 74, 376, 412, 52, { max: 17, min: 14, col: K.SOFT }); K.button(c, b, "Let's try!", { key: 'Enter', tone: 'green', px: 22 });
    }));
  };
  return o;
}

// ---------------------------------------------------------------- a level around a game
/** What a level still wants from the child, one line for the talk after a visit ('' when she has all three stars). got: the stars she has
 *  (1 goal, 2 clean, 4 skill). Without the goal the other two do not count yet, so only the goal is named. */
export function stillMissing(row, got) {
  if (!row) return ''; const list = got & 1 ? [got & 2 ? '' : row.clean, got & 4 ? '' : row.skill].filter(Boolean) : [row.goal];
  return list.length ? `Còn thiếu: ${list.join(' · ')}.` : '';
}
/** Points on the line beside the title: '40đ' looks like money in Vietnam. */
export const inWords = (line) => String(line).replace(/(\d)đ(?= |$)/g, '$1 điểm');
/** Puts a level around a game: its name shows the level, the first visit begins with the card of the idea, and the result carries the level and
 *  the helper. (25/12, turn 155) The record is on the map and in the talk after the visit; beside the title it was cut off. lv: { level, rows, st, helper, first }. The game may bring ideaPic(c, t), the picture of the card, and
 *  look / hostName for the face beside it. Takes the place of withTier: in a level the LEVEL sets the numbers, never the level of the hero. */
export function withLevel(g, id, lv) {
  const { level, rows, helper = false, first = false } = lv, row = rows[level - 1];
  g.title = `${g.title} · Màn ${level}`; g.level = level; g.levelRow = row; g.gameId = id; g.winAt = goalOf(id); g.foldHelp = !first;
  const { info, done } = g; g.info = () => inWords(info()); g.done = () => { const r = done(); return r ? { ...r, level, helper: !!helper || g.askedWhy } : r; };
  // (25/12, turn 156) the meanings of the words ("Chưa hiểu" of ui/arcade.js) take the third star of this visit in the same way as the helper of the
  // host does: the result says helper, also on the end card. Nothing is taken from a child who has that star already or who has the helper.
  const noStar = (r) => (g.askedWhy && r && typeof r === 'object' ? Object.assign(r, { skill: false, helper: true }) : r); let result = g.result; g.askedWhy = false; g.whyCosts = !helper && !(((lv.st && lv.st.got) || [])[level - 1] & 4);
  Object.defineProperty(g, 'result', { configurable: true, enumerable: true, get: () => (typeof result === 'function' ? () => noStar(result()) : noStar(result)), set: (r) => { result = r; } });
  if (!first) return g;
  const card = ideaCard(row, level, { pic: g.ideaPic, look: g.look, name: g.hostName }), { update, draw } = g; g.card = card;
  g.update = (dt, held) => { if (card.open) card.update(dt); else update(dt, held); }; g.draw = (c, w, h, t) => { draw(c, w, h, t); if (card.open) card.draw(c, t); };
  for (const k of ['key', 'click', 'hear']) { const old = g[k]; g[k] = (...a) => { if (card.open) card[k](...a); else if (old) old(...a); }; } for (const k of ['down', 'drag', 'up']) if (g[k]) { const old = g[k]; g[k] = (...a) => { if (!card.open) old(...a); }; }
  return g;
}
export { HEAR_HIT };
