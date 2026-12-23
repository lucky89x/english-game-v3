// (23/12, turn 150) The Clock Workshop, the pictures around the house: the three hours, the notebook, the buttons of the dolls, the cards (story, broken sentence, note,
// question, answer), the pictures of the idea cards and the ground of the level map. The house and the film: workshop_art.js.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import * as W from '../../core/deep/workshop.js';
import { richText, sayCard, hearAt, levelEnd, levelMask } from '../levels.js';
import { AT, DOLLS, doll, head, dial, sign, table } from './workshop_art.js';

const HOURS = ['7 – 8', '8 – 9', '9 – 10'], EDGE = '#6a4420';
const span = (h) => `${h + 7} – ${h + 8}`, CLOCKS = { 0: ['đúng giờ', '#4a8a4a'], 1: ['nhanh 1 giờ', '#c8583a'], [-1]: ['chậm 1 giờ', '#3f78b0'] };

// ---------------------------------------------------------------- the hours and the dolls
export function tray(g) {
  const tab = (c, h, x, y, lift = false) => {
    const now = g.shownH === h, b = g.phase === 'after' && g.c.ask ? g.c.e2 : g.b, lock = g.locked.includes(h) && g.phase === 'build', full = [0, 1, 2].every((p) => b[h * 3 + p] >= 0); if (lift) K.box(c, x + 4, y + 7, 178, 50, 12, 'rgba(20,10,4,.35)', null);
    K.box(c, x, y + 3, 178, 47, 12, '#6a4420', null); K.box(c, x, y, 178, 47, 12, now ? '#ffe9a0' : lock ? '#dfe6d6' : '#f4e2bc', now ? '#d8862a' : EDGE, now ? 3.4 : 2); const L3 = g.level === 3;
    K.label(c, HOURS[h], x + 37, y + (L3 ? 15 : 24), L3 ? 17 : 19, K.TEXT); if (L3) { const s = ['film', 'why', 'note', 'after'].includes(g.phase) ? g.m.shift : g.clock; K.box(c, x + 6, y + 26, 62, 17, 5, s ? '#ffdcc4' : '#e8f0dc', s ? '#c8583a' : '#8aa87a', 1.4); dial(c, x + 16, y + 34.5, 6, 9); K.label(c, `${h + 7 + s}–${h + 8 + s}`, x + 45, y + 35, 15, CLOCKS[s][1]); }
    for (let p = 0; p < 3; p++) { const r = b[h * 3 + p], u = x + 86 + p * 35; if (r < 0) { K.oval(c, u, y + 17, 11, 11, 'rgba(120,80,40,.14)', '#b08a58', 1.6); K.label(c, '?', u, y + 18, 13, '#b08a58'); } else { head(c, g.people[p].id, u, y + 18, 11.5); K.label(c, g.rooms[r].key, u, y + 38, 14, '#8a4a16'); } }
    if (lock) K.item(c, 'lock', x + 168, y + 40, 17); else if (g.phase === 'build' && !full && !now && g.b.slice(g.h * 3, g.h * 3 + 3).every((r) => r >= 0)) K.box(c, x, y, 178, 47, 12, null, `rgba(255,190,60,${0.55 + 0.45 * Math.sin(g.t * 5)})`, 3.4);
  };
  return {
    tab,
    hours(c, t, v) { g.shownH = v.h; for (let h = 0; h < 3; h++) { const b = AT.tabs[h], d = g.hand && g.hand.on && g.hand.kind === 'tab' ? g.hand : null; K.at(c, 0, 0, { a: d && d.h === h ? 0.4 : 1 }, () => tab(c, h, b.x, b.y)); if (d && d.h !== h && d.x > b.x && d.x < b.x + b.w && d.y > b.y - 30 && d.y < b.y + b.h + 30) K.box(c, b.x, b.y, b.w, b.h - 3, 12, 'rgba(255,240,150,.35)', '#ff9a3a', 3.4); } if (g.film && g.phase === 'film') { const b = AT.tabs[v.h], q = K.clamp(v.hour - 7 - v.h); K.box(c, b.x + 8, b.y + 41, (b.w - 16) * q, 4, 2, '#d8862a', null); } },
    bottom(c, t) {
      if (g.phase !== 'build' && g.phase !== 'film') return; const film = g.phase === 'film';
      g.people.forEach((w, p) => { const b = AT.faces[p], on = g.sel === p && !film, r = g.b[g.h * 3 + p], y = b.y - (on ? 4 : 0); K.box(c, b.x, y + 5, b.w, b.h - 5, 13, on ? '#c8702a' : '#8a6a42', null); K.box(c, b.x, y, b.w, b.h - 5, 13, on ? '#ffe48a' : r >= 0 || film ? '#e2d2b0' : '#fff3cf', on ? '#c8501a' : EDGE, on ? 3.4 : 2.2); head(c, w.id, b.x + 23, y + 26, 16.5, { t: on ? t : 0, mood: on ? 'glad' : 'happy' }); K.label(c, w.name, b.x + 64, y + 16, 15, K.TEXT, { max: 45 }); if (r >= 0 && !film) K.label(c, g.rooms[r].key, b.x + 64, y + 37, 15, '#8a4a16'); else K.keycap(c, String(p + 1), b.x + 64, y + 37, 8.6); });
      if (g.level === 3) { const b = AT.hall, s = film ? g.m.shift : g.clock, [vi, col] = CLOCKS[s]; K.box(c, b.x, b.y + 5, b.w, b.h - 5, 13, '#8a6a42', null); K.box(c, b.x, b.y, b.w, b.h - 5, 13, g.press === 'clock' ? '#ffe48a' : '#fff3cf', EDGE, 2.2); dial(c, b.x + 21, b.y + 18, 13, 9 + s); K.label(c, 'Sảnh', b.x + 61, b.y + 14, 14, K.TEXT); if (!film) K.keycap(c, 'H', b.x + 88, b.y + 14, 7.4); K.label(c, vi, b.x + 50, b.y + 40, 14, col, { max: 92 }); }
      const b = { ...AT.play }; if (g.level !== 3) { b.x = 296; b.w = 256; } const left = g.b.filter((r) => r < 0).length, full = !left; K.button(c, b, film ? 'Watch!' : 'PLAY', { key: g.level === 3 && !film ? '' : film ? '' : 'Space', tone: full ? 'green' : 'stone', px: 22, state: g.press === 'play' ? 'pressed' : film ? 'off' : 'normal' }); if (full && !film) { const k = 0.5 + 0.5 * Math.sin(t * 4); K.box(c, b.x - 2, b.y - 2, b.w + 4, b.h, 15, null, `rgba(255,240,140,${k})`, 3); }
    },
  };
}

// ---------------------------------------------------------------- the notebook
export function notebook(g) {
  let id = '', lay = null; const B = { x: 8, y: 309, w: 544, h: 187 };
  const paint = (c) => {
    K.box(c, 0, 4, B.w, B.h - 4, 12, '#5a3418', null); K.box(c, 0, 0, B.w, B.h - 4, 12, '#a8683a', EDGE, 2.4); K.box(c, 7, 5, B.w - 14, B.h - 13, 7, '#fffbe8', '#c8a468', 1.6); K.label(c, g.trial ? 'Lượt tập, không tính điểm' : `Sổ tay của ${g.hostName}`, 18, 17, 14, '#a07a44', { align: 'left', weight: 700 });
    if (!g.trial) K.label(c, g.noted ? 'Sau tờ giấy: đổi chỗ thoải mái' : `Đổi chỗ: ${g.changes}/${W.SPARE}`, B.w - 18, 17, 14, g.changes > W.SPARE && !g.noted ? '#c8583a' : '#a07a44', { align: 'right', weight: 700 });
    const w = B.w - 60, room = B.h - 40, n = (px) => g.clues.map((q) => K.wrapText(c, q.text, px, w).length); let px = 18, l = n(px); while (px > 15 && l.reduce((a, b) => a + b, 0) * px * 1.17 + g.clues.length * 1.5 > room) l = n(px -= 0.5); const all = l.reduce((a, b) => a + b, 0), gap = Math.min(px * 1.32, (room - g.clues.length * 1.5) / all), pad = Math.min(7, (room - all * gap) / g.clues.length); let y = 29; lay = [];
    g.clues.forEach((q, i) => { const h = l[i] * gap + pad, on = g.ticks[i], fresh = g.noted && g.fresh === i; if (fresh) K.box(c, 10, y, B.w - 20, h, 5, '#dff0ff', '#5a94c8', 1.6); else if (q.meta) K.box(c, 10, y, B.w - 20, h, 5, '#fff0c4', null); K.box(c, 17, y + h / 2 - 8, 16, 16, 4, on ? '#bfe59a' : '#ffffff', '#a07a44', 1.8); if (on) K.tick(c, 25, y + h / 2, 11, false);
      K.wrapText(c, q.text, px, w).forEach((s, k) => K.label(c, s, 42, y + pad / 2 + gap * (k + 0.52), px, on ? '#9a8a6a' : fresh ? '#1c4a78' : K.TEXT, { align: 'left', weight: 700 })); lay.push({ x: B.x + 8, y: B.y + y, w: B.w - 16, h }); y += h; });
  }, L = K.layer(B.w, B.h, paint);
  return (c, t) => {
    if (g.phase !== 'build' && g.phase !== 'film') { g.lines = []; return; } const now = `${g.at}|${g.noted}|${g.changes}|${g.ticks.map((x) => +!!x).join('')}|${g.trial}`; if (now !== id) { id = now; L.redraw(); } if (g.phase === 'film') { L.draw(c, B.x, B.y); c.fillStyle = 'rgba(40,22,10,.18)'; c.fillRect(B.x, B.y, B.w, B.h); } else L.draw(c, B.x, B.y); g.lines = lay || [];
  };
}

// ---------------------------------------------------------------- the cards
const bench = (c) => K.inside(c, () => c.rect(0, 306, 560, 254), () => table.draw(c));
const NEXT = { x: 196, y: 508, w: 168, h: 46 };
function cardsBack(c, tone) { bench(c); K.card(c, 8, 311, 544, 190, { tone, r: 16 }); }
export function cards(g) {
  const talk = () => g.open < 1.8, who = (c, i, x, y, r, t, mood) => { K.oval(c, x, y, r * 1.24, r * 1.24, '#cfe9f2', EDGE, 2.4); head(c, g.people[i].id, x, y + (g.city ? 0 : 1), r * 0.86, { t, mood }); };
  const next = (c, s = 'OK') => K.button(c, NEXT, s, { key: 'Enter', tone: 'green', px: 21, state: g.open < 0.45 ? 'off' : 'normal' });
  const pageOf = {
    intro(c, t) { const C = g.c; cardsBack(c); K.ribbon(c, C.title, 280, 318, { px: 21, col: K.C.orange }); if (C.story) (C.story.item === 'cat' || C.story.item === 'dog' ? K.animal(c, C.story.item, 70, 440, 76, { t }) : C.story.item === 'moon' ? K.moon(c, 70, 402, 30) : C.story.item === 'star' ? K.star(c, 70, 402, 34) : K.item(c, C.story.item, 70, 402, 84, { t })); else K.item(c, 'clock', 70, 402, 84, { t });
      sayCard(c, 128, 344, 412, 88, C.intro, { look: g.look, name: g.hostName, t, talk: talk(), max: 21, min: 16 }); K.para(c, g.trial ? 'Lượt tập: không tính điểm. Hai khung giờ đã xếp sẵn, con chỉ xếp một khung.' : C.note ? 'Con dựng lại cả ba khung giờ nhé. Nghe chuông đồng hồ lúc 9 giờ!' : C.no === 1 ? 'Một khung giờ đã xếp sẵn. Con dựng lại hai khung kia nhé.' : 'Vụ cuối: con dựng lại cả ba khung giờ nhé.', 128, 438, 412, 52, { max: 17, min: 14, col: K.SOFT }); next(c, 'Open the notebook'); },
    why(c, t) { const C = g.clues[g.brk.i]; cardsBack(c, 'bad'); K.label(c, `Buổi tối dừng ở khung ${span(g.brk.h)} giờ: câu này chưa đúng.`, 280, 330, 16, '#8a2c14', { max: 510 }); K.card(c, 22, 346, 516, 78, { lift: 0 }); richText(c, C.text, 36, 350, 488, 70, { max: 22, min: 17, marks: C.mark, align: 'center' }); K.para(c, C.vi, 26, 430, 508, 58, { max: 18, min: 14, col: '#6a3410' }); next(c, "Let's change it"); void t; },
    note(c, t) { const N = g.c.note, old = g.clues[N.old]; cardsBack(c, 'sun'); const k = K.pop(K.clamp(g.open * 2.4)); K.at(c, 280, 380, { s: Math.max(0.02, k), r: -0.008 }, () => K.at(c, -280, -380, {}, () => { if (N.from < 0) { sayCard(c, 20, 320, 520, 96, N.say, { look: g.look, name: g.hostName, t, talk: talk(), max: 21, min: 16 }); return; } K.card(c, 20, 320, 520, 96); who(c, N.from, 62, 366, 27, t, 'sorry'); K.label(c, g.people[N.from].name, 106, 337, 15, '#6a4420', { align: 'left' }); richText(c, N.say, 106, 346, 420, 64, { max: 21, min: 16 }); }));
      if (old) { const rows = K.wrapText(c, old.text, 15, 504, 700); rows.forEach((l, i) => { const y = (rows.length > 1 ? 427 : 434) + i * 17; c.font = '700 15px sans-serif'; const w = c.measureText(l).width; K.label(c, l, 280, y, 15, '#9a7a5a', { weight: 700 }); K.line(c, [[280 - w / 2 - 6, y], [280 + w / 2 + 6, y]], '#c8443c', 2.4); }); } K.para(c, g.level === 1 ? 'Một câu đã được sửa. Con đổi lại khung 9 – 10 giờ nhé.' : 'Câu đầu trong sổ đã được sửa, nên giờ giấc đổi hết! Mẹo: kéo cả một khung giờ sang chỗ khác (phím S).', 26, 451, 508, 46, { max: 17, min: 14, col: '#6a3410' }); next(c, 'Change the evening'); },
    ask(c, t) { bench(c); sayCard(c, 8, 311, 544, 94, g.c.ask.text, { look: g.look, name: g.hostName, t, talk: talk(), max: 21, min: 16 }); options(c, t); const y = g.c.ask.options.length === 3 ? 532 : 0; if (y) K.label(c, 'Muốn xem lại thì bấm vào ô giờ (7, 8, 9).', 280, y, 15, '#f4dcae', { weight: 700 }); },
    after(c, t) {
      if (g.trial) { cardsBack(c, 'good'); sayCard(c, 20, 336, 520, 88, 'Well done! Now we can start.', { look: g.look, name: g.hostName, t, talk: talk(), max: 23 }); K.para(c, 'Đúng rồi! Bây giờ vào vụ thật nhé.', 24, 432, 512, 40, { max: 18, col: '#2c5a2a' }); next(c, 'Start'); return; }
      const a = g.c.ask, p = a.who; bench(c); K.card(c, 8, 311, 544, 190, { tone: g.good ? 'good' : 'bad', r: 16 });
      if (g.good) { if (p >= 0) who(c, p, 62, 372, 34, t, 'glad'); else K.animal(c, g.city ? 'dog' : 'cat', 62, 410, 74, { t, mood: 'happy' }); K.label(c, `Đúng rồi: ${nameOf(g, a.answer)}!`, 116, 336, 18, '#2c6a2a', { align: 'left', max: 420 }); K.bubble(c, 116, 354, 424, 62, 96, 380); K.para(c, g.c.story.say, 128, 357, 400, 56, { max: 21, min: 16 }); K.label(c, g.gotBoard ? 'Vụ này được trọn 2 điểm!' : 'Câu hỏi: +1 điểm', 280, 458, 17, '#4a6a2a', { max: 500 }); }
      else { richText(c, a.text, 24, 318, 512, 58, { max: 20, min: 15, marks: a.mark, align: 'center' }); K.label(c, `Đáp án: ${nameOf(g, a.answer)}`, 280, 396, 19, '#8a2c14', { max: 500 }); K.para(c, `${a.vi} Con nhìn lên nhà búp bê nhé.`.replace('búp bê', g.city ? 'robot' : 'búp bê'), 24, 412, 512, 78, { max: 18, min: 14, col: '#6a3410' }); }
      next(c, g.at + 1 < W.CASES ? 'Next case' : 'Finish'); },
    over(c, t) { K.veil(c, 560, 560, 0.5); const r = g.result; levelEnd(c, g.levelRow, { title: r.goal ? 'Case closed!' : 'Nearly there!', line: r.goal ? 'The evening is clear now. Thank you!' : 'Read the little words: until, after, never.', mask: levelMask(r), pts: g.pts, k: Math.min(3, g.endT * 1.6), t, x: 70, y: 120, w: 420, h: 256 }); g.people.forEach((w, i) => doll(c, w.id, 150 + i * 130, 520, 104, { t: t + i, arm: r.goal ? 'up' : 'wave', mood: r.goal ? 'glad' : 'calm', hop: r.goal ? Math.abs(Math.sin(t * 5 + i)) * 0.35 : 0 })); },
  };
  const options = (c, t) => { const a = g.c.ask; AT.options(a.options.length).forEach((b, i) => { const o = a.options[i], s = nameOf(g, i), icon = a.type === 'who' ? (d, x, y, z) => head(d, g.people[o].id, x, y, z * 0.4, { t }) : a.type === 'where' ? (d, x, y, z) => K.keycap(d, g.rooms[o].key, x, y, z * 0.28) : a.type === 'doing' ? (d, x, y, z) => thing(d, g.c.acts[o].pic, x, y, z * 0.9, t) : (d, x, y, z) => dial(d, x, y, z * 0.36, o + 7.5); K.button(c, b, s, { key: String(i + 1), tone: 'sun', px: 20, icon, iconW: 46, state: g.open < 0.35 ? 'off' : 'normal' }); }); };
  return (c, t) => { const f = pageOf[g.over ? 'over' : g.phase]; if (f) f(c, t); if (!g.over && ['intro', 'note', 'ask'].includes(g.phase)) hearAt(c); };
}
const nameOf = (g, i) => { const a = g.c.ask, o = a.options[i]; return a.type === 'who' ? g.people[o].name : a.type === 'where' ? `the ${g.rooms[o].en}` : a.type === 'doing' ? g.c.acts[o].en : W.HALF(o); };
const thing = (c, pic, x, y, s, t) => { if (pic === 'cat' || pic === 'dog') K.animal(c, pic, x, y + s * 0.42, s * 0.86, { t, shade: false }); else if (pic === 'pine') K.pine(c, x, y + s * 0.45, s * 0.95); else if (pic === 'flower') K.flower(c, x, y + s * 0.42, s / 36, K.C.pink); else K.stamp(c, pic, x, y, 48, { s: s / 48 }); };

// ---------------------------------------------------------------- the idea cards and the map
const wall = K.layer(420, 168, (c) => { if (!P.scene(c, 'lantern_workshop_map', 0, -84, 420, 420)) { c.fillStyle = '#c89058'; c.fillRect(0, 0, 420, 168); c.fillStyle = '#a86a3a'; c.fillRect(0, 136, 420, 32); } });
const box2 = (c, x, y, w, h, col) => { K.box(c, x, y, w, h, 8, col, '#6a4420', 2.6); c.fillStyle = 'rgba(120,70,30,.35)'; c.fillRect(x + 2, y + h - 10, w - 4, 8); };
const trio = (city) => (city ? ['rusty', 'bonnie', 'sparky'] : ['anna', 'ben', 'lily']);
export const IDEAS = [
  (c, t, city) => { wall.draw(c); const k = Math.floor(t / 1.5) % 4, ids = trio(city), H = W.houseOf(city ? 'city' : ''); [[14, 0], [146, 1], [278, 3]].forEach(([x, r], i) => { const on = k > i; box2(c, x, 42, 126, 112, on ? '#ffe2a0' : '#b8a48c'); sign(c, H.rooms[r], x + 63, 56, false); const y = on ? 148 : 128; if (on) doll(c, ids[i], x + 63, y, 72, { t: t + i, arm: k === 3 ? 'up' : 'down', mood: 'glad' }); else K.label(c, '?', x + 63, 112, 38, '#7a5a3a'); }); dial(c, 210, 24, 18, 7.5 + Math.min(k, 3) * 0.8); },
  (c, t, city) => { wall.draw(c); const off = t % 4 > 1.8, ids = trio(city); box2(c, 14, 14, 190, 142, '#ffe2a0'); box2(c, 216, 14, 190, 142, '#cfe4c0'); K.item(c, 'teapot', 158, 110, 50, { t }); K.item(c, 'book', 362, 112, 46); doll(c, ids[0], 84, 150, 92, { t, mood: off ? 'oh' : 'happy' }); doll(c, ids[1], 288, 150, 92, { t: t + 1, mood: off ? 'oh' : 'happy' });
    if (off) { c.fillStyle = 'rgba(10,14,44,.8)'; c.fillRect(0, 0, 420, 168); for (const x of [84, 288]) for (const q of [-1, 1]) { K.oval(c, x + q * 7.5, 84, 5, t % 1.9 > 0.12 ? 6 : 1, '#fffbe8', null); K.oval(c, x + q * 7.5, 84, 2.2, 2.8, '#1a1430', null); } } K.label(c, 'making tea', 109, 32, 17, off ? '#ffe9a0' : K.TEXT); K.label(c, 'reading a book', 311, 32, 17, off ? '#ffe9a0' : K.TEXT); },
  (c, t) => { wall.draw(c); const k = t % 3.4 > 1.4; K.box(c, 26, 20, 150, 132, 14, '#8a5228', '#4a2a16', 3); dial(c, 101, 78, 48, 9, { shake: k ? 0 : Math.sin(t * 30) * 0.02 }); K.label(c, 'the hall clock', 101, 139, 16, '#fff0c8'); K.arrow(c, 210, 84, 20, 'right'); K.box(c, 244, 20, 150, 132, 14, '#dfe8f4', '#4a5a80', 3); dial(c, 319, 78, 48, k ? 8 : 9 - K.clamp((t % 3.4) / 1.4) , { rim: '#8fb0dc' }); K.label(c, 'really: eight', 319, 139, 16, '#24406a'); },
];
const desk = K.layer(560, 560, (c) => { if (P.scene(c, 'lantern_workshop_map', 0, 0, 560, 560)) return; const g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#7a4a2a'); g.addColorStop(0.5, '#b8783e'); g.addColorStop(1, '#8a5228'); c.fillStyle = g; c.fillRect(0, 0, 560, 560); for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(60,30,10,.12)'; c.fillRect(i * 70, 0, 2, 350); } K.box(c, 30, 92, 96, 92, 8, '#24346c', '#5a3418', 5); K.stars(c, 96, 80, 0, 0); K.oval(c, 96, 118, 10, 10, '#fff0b8', null); dial(c, 470, 130, 44, 8.5); c.fillStyle = '#9a6232'; c.fillRect(0, 300, 560, 260); c.fillStyle = '#c08a50'; c.fillRect(0, 300, 560, 6); });
const deskCity = K.layer(560, 560, (c) => { desk.draw(c); c.fillStyle = 'rgba(70,110,170,.16)'; c.fillRect(0, 0, 560, 560); });
/** The ground of the level map: the workbench of Leo (or of Pixel). */
export function mapScene(c, t, theme) { (theme === 'city' ? deskCity : desk).draw(c); void t; void DOLLS; }
