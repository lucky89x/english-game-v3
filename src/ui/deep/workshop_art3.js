// (24/12, turn 153) The Clock Workshop, the pictures of levels 4 and 5: the third button (who tells? which word?), the letter of level 5, the two endings and the two idea cards.
// The house and the film: workshop_art.js; notebook, cards and map: workshop_art2.js; the rules: ui/deep/workshop.js.
import * as K from '../art/kit.js';
import * as W from '../../core/deep/workshop.js';
import { AT, doll, head, dial, sign } from './workshop_art.js';

const EDGE = '#6a4420', INKY = '#3a4a8a';
/** The teller of a page as a slot: "I" = (?) or "I" = (face) Anna. Gives back its width. */
export function slot(c, g, x, y, { h = 24, quiet = false } = {}) {
  const who = g.m.me ? g.m.me[g.page] : -1, word = `"${W.tellerOf(g.c, g.page)}"`; c.font = '800 17px sans-serif'; const a = c.measureText(`${word} =`).width; K.label(c, `${word} =`, x, y, 17, INKY, { align: 'left' });
  const u = x + a + 7, name = who < 0 ? (quiet ? '?' : 'Ai kể? Bấm vào đây') : g.people[who].name; c.font = '800 15px sans-serif'; const wide = who < 0 ? 0 : 7, w = c.measureText(name).width + 38 + wide; K.box(c, u, y - h / 2, w, h, h / 2, who < 0 ? '#fff0a8' : '#dff0ff', who < 0 ? '#d8862a' : '#5a94c8', 2);
  if (who < 0) { K.oval(c, u + 14, y, 8, 8, '#fffbe8', '#d8862a', 1.6); K.label(c, '?', u + 14, y + 0.5, 13, '#c8501a'); } else head(c, g.people[who].id, u + 15, y, 9.5); K.label(c, name, u + 28 + wide, y + 0.5, 15, who < 0 ? '#8a4a16' : '#1c4a78', { align: 'left' }); return { x, y: y - h / 2 - 4, w: a + 7 + w, h: h + 8 };
}
/** Level 4, a question about 'the writer' or 'the first witness': who that was, as the child has found out (two pages: 1 and 2). x: the right edge. */
export function tellers(c, g, x, y) {
  if (g.level !== 4 || !/writer|witness/.test(g.c.ask.text)) return; let u = x; const two = g.m.me.length > 1; c.font = '800 15px sans-serif';
  [...g.m.me.keys()].reverse().forEach((k) => { const p = g.people[g.m.me[k]], s = two ? String(k + 1) : `"${W.tellerOf(g.c)}"`; c.font = '800 15px sans-serif'; const a = c.measureText(p.name).width, b = two ? 24 : c.measureText(`${s} =`).width + 12, w = a + b + 44; u -= w; K.box(c, u, y - 11, w, 22, 11, '#dff0ff', '#5a94c8', 1.6); if (two) K.oval(c, u + 13, y, 7.6, 7.6, INKY, null); K.label(c, two ? s : `${s} =`, u + (two ? 13 : 8), y + 0.5, two ? 13 : 15, two ? '#ffffff' : INKY, { align: two ? 'center' : 'left' }); head(c, p.id, u + b + 14, y, 8.6); K.label(c, p.name, u + b + 31, y + 0.5, 15, '#1c4a78', { align: 'left' }); u -= 6; });
}
/** The third button: who tells the page (level 4), the little word (level 5). */
export function thirdButton(c, g, t, film) {
  const b = g.low.hall, L4 = g.level === 4, set = L4 ? g.m.me[g.page] >= 0 : g.m.word >= 0, off = film || (!L4 && g.c.pick === 'flip'); K.box(c, b.x, b.y + 5, b.w, b.h - 5, 13, '#8a6a42', null); K.box(c, b.x, b.y, b.w, b.h - 5, 13, g.press === 'clock' ? '#ffe48a' : set ? '#e2f0fb' : '#fff0a8', set ? EDGE : '#d8862a', 2.4); if (!set && !film) K.box(c, b.x, b.y, b.w, b.h - 5, 13, null, `rgba(232,120,30,${0.35 + 0.35 * Math.sin(t * 5)})`, 3.4);
  if (L4) { const who = g.m.me[g.page]; K.label(c, `"${W.tellerOf(g.c, g.page)}" =`, b.x + 8, b.y + 14, 16, INKY, { align: 'left' }); if (!off) K.keycap(c, 'H', b.x + b.w - 14, b.y + 13, 7.4); if (who < 0) K.label(c, 'Ai kể?', b.x + b.w / 2, b.y + 37, 16, '#8a4a16'); else { head(c, g.people[who].id, b.x + 19, b.y + 35, 11.5); K.label(c, g.people[who].name, b.x + 42, b.y + 37, 16, '#1c4a78', { align: 'left', max: 54 }); } return; }
  const w = g.c.twin.twin.words; K.label(c, off ? 'Trong thư' : 'Đổi chữ', b.x + 8, b.y + 14, 14, '#8a4a16', { align: 'left' }); if (!off) K.keycap(c, 'H', b.x + b.w - 14, b.y + 13, 7.4); if (set) { K.label(c, w[g.m.word].toLowerCase(), b.x + b.w / 2, b.y + 36, 19, '#1c4a78', { max: b.w - 12 }); return; } const both = w.map((s) => s.toLowerCase()); c.font = '800 16px sans-serif'; if (c.measureText(both.join(' / ')).width < b.w - 8) K.label(c, both.join(' / '), b.x + b.w / 2, b.y + 36, 16, '#c8501a'); else both.forEach((s, i) => K.label(c, s, b.x + b.w / 2, b.y + 28 + i * 14.5, 15, '#c8501a'));
}
/** The mark on the tab of an hour nobody has told about yet. */
export const closedTab = (c, x, y, s) => { K.box(c, x, y, 178, 47, 12, '#8d8494', EDGE, 2); K.label(c, s, x + 37, y + 24, 19, '#efe6da'); K.label(c, 'Chưa có tin', x + 122, y + 24, 15, '#fff3cf', { max: 96 }); };

// ---------------------------------------------------------------- the letter of level 5
/** The letter as flowing lines: where every word of every sentence stands. Gives back { px, rows, words: [{ s, i, chip, x, row, w }] }. */
function flow(c, list, px, max) { const words = []; let x = 0, row = 0; c.font = `700 ${px}px sans-serif`; const gap = c.measureText(' ').width; for (const { s, i, chip } of list) { c.font = `${chip ? 800 : 700} ${px}px sans-serif`; const w = c.measureText(s).width + (chip ? 14 : 0); if (x && x + w > max) { x = 0; row++; } words.push({ s, i, chip, x, row, w }); x += w + gap; } return { px, rows: row + 1, words, x }; }
const piecesOf = (g) => g.clues.flatMap((q, i) => { if (!q.twin) return q.text.split(' ').map((s) => ({ s, i })); const T = q.twin, cut = (s) => s.trim().split(' ').filter(Boolean).map((z) => ({ s: z, i })), wide = [...T.words].sort((a, b) => b.length - a.length)[0]; const post = cut(T.post), pre = cut(T.pre); void wide; return [...pre, { s: g.m.word < 0 ? '? ? ?' : T.words[g.m.word], i, chip: true }, ...post]; });
/** Level 5: the letter with its sentences to tick and the one word that can be another one. */
export function letter(g, B) {
  let id = '', rows = [], spot = null;
  const paint = (c) => {
    K.box(c, 0, 4, B.w, B.h - 4, 12, '#5a3418', null); K.box(c, 0, 0, B.w, B.h - 4, 12, '#a8683a', EDGE, 2.4); K.box(c, 7, 5, B.w - 14, B.h - 13, 7, '#fffdf2', '#c8a468', 1.6); for (let i = 0; i < 6; i++) K.line(c, [[B.w - 12 - i * 5, 5], [B.w - 8, 9 + i * 5]], 'rgba(200,164,104,.35)', 1); const L = g.c.letter, me = g.people[L.from];
    K.label(c, `Dear ${L.to},`, 20, 19, 18, INKY, { align: 'left', weight: 700 }); K.label(c, g.trial ? 'Lượt tập, không tính điểm' : g.noted || g.free ? `Chữ đã ${g.noted ? 'sửa' : 'đổi'}: xếp lại thoải mái` : `Đổi chỗ: ${g.changes}/${W.spareOf(g.level)}`, B.w - 20, 18, 14, g.changes > W.spareOf(g.level) && !g.noted && !g.free ? '#c8583a' : '#a07a44', { align: 'right', weight: 700 });
    const list = piecesOf(g), max = B.w - 44, room = B.h - 66; let f = flow(c, list, 19, max); while (f.px > 15 && f.rows * f.px * 1.3 > room) f = flow(c, list, f.px - 0.5, max); const gap = Math.min(f.px * 1.42, room / f.rows), y0 = 32; rows = g.clues.map(() => []); spot = null;
    // ticked sentences are pale, the sentence with the word stands on a coloured strip
    for (const q of f.words) { const r = rows[q.i], last = r[r.length - 1], y = y0 + q.row * gap; if (last && last.row === q.row) last.w = q.x + q.w - last.x; else r.push({ row: q.row, x: q.x, y, w: q.w, h: gap }); }
    rows.forEach((r, i) => { const fresh = g.noted && g.fresh === i; if (fresh || g.ticks[i]) for (const b of r) K.box(c, 18 + b.x, b.y + 1, b.w + 8, b.h - 2, 5, fresh ? '#dff0ff' : '#e4f2d4', null); });
    for (const q of f.words) { const x = 22 + q.x, y = y0 + (q.row + 0.5) * gap, on = g.ticks[q.i]; if (q.chip) { const none = g.m.word < 0; K.box(c, x, y - f.px * 0.66, q.w, f.px * 1.32, 6, none ? '#fff0a8' : g.c.pick === 'flip' && !g.noted ? '#fffdf2' : '#ffe08a', none ? '#d8862a' : g.c.pick === 'flip' && !g.noted ? null : '#d8862a', 1.8); if (none) { K.oval(c, x + q.w * 0.2, y + 3, 7, 5, 'rgba(58,74,138,.28)', null); K.oval(c, x + q.w * 0.66, y - 3, 10, 6, 'rgba(58,74,138,.24)', null); } K.label(c, q.s, x + q.w / 2, y + 0.5, f.px, none ? '#c8501a' : '#7a3208'); spot = { x: B.x + x - 5, y: B.y + y - 15, w: q.w + 10, h: 30 }; } else K.label(c, q.s, x, y + 0.5, f.px, on ? '#6f8a5c' : K.TEXT, { align: 'left', weight: 700 }); }
    const yy = B.h - 21; K.label(c, `Love, ${me.name}`, B.w - 48, yy, 18, INKY, { align: 'right', weight: 700 }); head(c, me.id, B.w - 28, yy, 12); K.label(c, `I = ${me.name}`, 20, yy, 15, '#a07a44', { align: 'left', weight: 700 });
  }, L = K.layer(B.w, B.h, paint);
  return (c) => {
    if (g.phase !== 'build' && g.phase !== 'film') { g.lines = []; g.spot = null; return; } const now = `${g.at}|${g.noted}|${g.changes}|${g.ticks.map((x) => +!!x).join('')}|${g.trial}|${g.m.word}|${g.free}`; if (now !== id) { id = now; L.redraw(); } L.draw(c, B.x, B.y); if (g.phase === 'film') { c.fillStyle = 'rgba(40,22,10,.18)'; c.fillRect(B.x, B.y, B.w, B.h); }
    g.lines = rows.map((r) => ({ rows: r.map((b) => ({ x: B.x + 18 + b.x, y: B.y + b.y, w: b.w + 8, h: b.h })) })); g.spot = g.c.pick === 'flip' ? null : spot;
  };
}

// ---------------------------------------------------------------- the cards
/** A sentence in which one word was corrected: the old word crossed out, the new one beside it. */
export function flipped(c, tw, word, x, y, w) {
  const bits = [...tw.pre.trim().split(' ').map((t) => ({ t })), { t: tw.words[1 - word], old: true }, { t: tw.words[word], neu: true }, ...tw.post.trim().split(' ').map((t) => ({ t }))].filter((b) => b.t);
  let px = 18; const size = (t) => { c.font = `800 ${px}px sans-serif`; return c.measureText(t).width; }, wide = (b) => size(b.t) + (b.neu ? 10 : 0), gap = () => px * 0.3, row = (list) => list.reduce((n, b) => n + wide(b) + gap(), -gap());
  while (px > 16 && row(bits) > w) px--;
  const rows = [bits]; if (row(bits) > w) { const one = [...bits], two = []; while (row(one) > row(two) || one.at(-1).old) two.unshift(one.pop()); rows.splice(0, 1, one, two); }
  rows.forEach((list, k) => { const v = y + (k - (rows.length - 1) / 2) * 20; let u = x + (w - row(list)) / 2;
    for (const b of list) { const l = wide(b); if (b.neu) K.box(c, u, v - px * 0.7, l, px * 1.4, 6, '#ffe08a', '#d8862a', 2); K.label(c, b.t, u + (b.neu ? 5 : 0), v, px, b.old ? '#a88a6a' : b.neu ? '#7a3208' : K.TEXT, { align: 'left' }); if (b.old) K.line(c, [[u - 2, v], [u + l + 2, v]], '#c8443c', 2.8); u += l + gap(); } });
}
/** Level 5, the last case: what happened with each of the two words, side by side as two pictures in frames. */
export function twoEnds(c, g, x, y, t) {
  g.c.ends.forEach((e, i) => { const u = x + i * 262, on = e.word === g.m.word, a = e.ask, o = a.options[a.answer], word = g.c.twin.twin.words[e.word].toLowerCase(); K.box(c, u, y + 3, 250, 60, 9, 'rgba(60,30,10,.25)', null); K.box(c, u, y, 250, 60, 9, on ? '#ffe9a0' : '#efe2c4', on ? '#c8702a' : '#a8875a', on ? 4 : 2.6); K.label(c, 'Với chữ', u + 12, y + 17, 14, '#8a5a24', { align: 'left', weight: 700 }); K.box(c, u + 10, y + 27, 112, 25, 7, '#fffdf2', '#d8862a', 1.8); K.label(c, word, u + 66, y + 40, 17, '#7a3208', { max: 104 });
    K.arrow(c, u + 137, y + 32, 9, 'right'); if (a.type === 'who') { K.oval(c, u + 171, y + 30, 19, 19, '#cfe9f2', EDGE, 1.8); head(c, g.people[o].id, u + 171, y + 31, 14, { t, mood: on ? 'glad' : 'happy' }); K.label(c, g.people[o].name, u + 195, y + 31, 16, K.TEXT, { align: 'left', max: 50 }); } else K.label(c, g.rooms[o].en, u + 200, y + 31, 16, K.TEXT, { max: 88 }); });
}

// ---------------------------------------------------------------- the idea cards
/** Level 4: a page without a name; the face at its top changes until it fits. */
export const teller = (wall) => (c, t, city, late) => {
  const ids = late ? (city ? ['rusty', 'sparky'] : ['anna', 'lily']) : city ? ['rusty', 'bonnie', 'sparky'] : ['anna', 'ben', 'lily'], n = ids.length, turn = 3.6 / n, q = t % 5.8, i = Math.min(n - 1, Math.floor(q / turn)), ok = q > 3.6, he = late ? (city ? 'he' : 'she') : 'I', other = city ? 'Bonnie' : 'Ben';
  const lines = late ? ['The witness said that', `${he} had seen ${other} …`] : ['I was in the garden.', `I saw ${other} …`]; wall.draw(c); K.at(c, 118, 84, { r: -0.035 }, () => { K.box(c, -92, -66, 196, 138, 6, 'rgba(50,24,8,.3)', null); K.box(c, -96, -70, 196, 138, 6, '#fffdf2', EDGE, 2.4); lines.forEach((l, k) => K.label(c, l, -84, -46 + k * 26, 17, INKY, { align: 'left', max: 176 })); for (const y of [4, 24, 44]) K.line(c, [[-84, y], [y === 44 ? 10 : 84, y]], '#b8b0c8', 3); });
  K.box(c, 226, 62, 78, 42, 10, '#fff6dc', EDGE, 2.6); K.label(c, `"${he}" =`, 265, 84, 22, INKY, { max: 68 }); const pop = 1 + Math.max(0, 0.16 - (q % turn)) * 1.6; K.at(c, 358, 84, { s: ok ? 1.05 : pop }, () => { K.oval(c, 0, 0, 46, 46, ok ? '#c8efb0' : '#fff0c0', ok ? '#3f9a48' : EDGE, 4); head(c, ids[ok ? n - 1 : i], 0, 3, 31, { t, mood: ok ? 'glad' : 'think' }); if (!ok) K.label(c, '?', 36, -32, 32, '#ffe27a', { halo: '#8a3a10' }); else { K.oval(c, 36, -32, 15, 15, '#fffdf2', '#3f9a48', 3); K.tick(c, 36, -32, 17, false); } });
};
/** Level 5: one word changes, and the doll is in another hour. */
export const oneWord = (wall) => (c, t, city) => {
  wall.draw(c); const late = t % 4.4 > 2.2, id = city ? 'zippy' : 'tom', room = (city ? 'lab' : 'attic'); K.box(c, 22, 12, 376, 40, 10, '#fffdf2', EDGE, 2.4); const a = `in the ${room}`, b = "nine o'clock"; c.font = '800 21px sans-serif'; const w1 = c.measureText(a).width, w2 = c.measureText(b).width, x0 = 210 - (w1 + w2 + 92) / 2; K.label(c, a, x0, 33, 21, K.TEXT, { align: 'left' }); K.at(c, x0 + w1 + 46, 32, { s: 1 + Math.max(0, 0.3 - (t % 2.2)) * 0.5 }, () => { K.box(c, -36, -15, 72, 30, 8, '#ffe08a', '#d8862a', 2.6); K.label(c, late ? 'after' : 'until', 0, 1, 21, '#7a3208'); }); K.label(c, b, x0 + w1 + 92, 33, 21, K.TEXT, { align: 'left' });
  ['7 – 8', '8 – 9', '9 – 10'].forEach((s, h) => { const x = 22 + h * 128, on = late === (h === 2); K.box(c, x, 60, 120, 96, 9, on ? '#ffe2a0' : '#8d7f8a', EDGE, 2.6); c.fillStyle = 'rgba(120,70,30,.35)'; c.fillRect(x + 2, 146, 116, 8); K.label(c, s, x + 32, 76, 17, on ? K.TEXT : '#efe6da'); if (on) doll(c, id, x + 76, 151, 78, { t: t + h, mood: 'glad', hop: Math.max(0, 0.5 - (t % 2.2)) * 0.6 }); }); void dial; void sign; void AT;
};
