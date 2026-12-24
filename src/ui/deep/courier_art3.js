// (24/12, turn 153) Pictures of levels 4 and 5 of Night Mail. Level 4: two houses with lines across the street, the notes hang on them; then the two houses read the notes to each other.
// Level 5: four homes that tell what happened, a number for each letter; then every home with its letter, and letters that fly from one to the other; snow. The rules are laterGame in ui/deep/courier.js,
// the street, the van and the end are in courier_art.js and courier_art2.js. Backgrounds: assets/ui/boards/scenes/lantern_courier_two.webp, …_snow.webp (tools/boards/scenes_lantern_courier.py).
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import * as S from '../../core/deep/courier.js';
import { richText } from '../levels.js';
import { noEnglishVoice } from '../speech.js';
import { AT, POSTIE, street, pane, roadSign, drawOver, mini, note, dusk, vanSide } from './courier_art.js';
import { drawDrive, FIG, FIG2, lamp } from './courier_art2.js';

const cell = (i, x0, y0, w, h, gx, gy) => ({ x: x0 + (i % 2) * (w + gx), y: y0 + Math.floor(i / 2) * (h + gy), w, h }), PALE = '#fff4d0', LEFT = ['#fff6d2', '#c4781a'], RIGHT = ['#e4f0ff', '#3f6aa8'], DARK = 'rgba(14,20,48,.78)';
/** Where things stand; t: the task. A chat of 3-4 notes hangs in the middle between two windows, two chats stand side by side. */
export const LT = {
  slot: (t, i) => { const { line, pos } = t.slots[i]; return t.chats.length > 1 ? { x: 6 + line * 278, y: 38 + pos * 75, w: 270, h: 70 } : { x: pos % 2 ? 132 : 90, y: (t.slots.length < 4 ? 40 : 6) + pos * 64, w: 338, h: 58 }; },
  window: (t, i) => (t.homes.length < 3 ? { ...AT.window(i), y: 66 } : t.homes.length < 4 && i === 2 ? { ...AT.window(2), x: 145 } : AT.window(i)), tall: (i) => cell(i, 8, 297, 270, 92, 4, 5),
  home: (t, i) => (t.homes.length < 3 ? { ...cell(i, 8, 110, 270, 212, 4, 6) } : cell(i, 8, 5, 270, 212, 4, 6)), go: { x: 336, y: 492, w: 216, h: 60 }, host: { x: 8, y: 492, w: 320, h: 60 }, hear2: { x: 484, y: 440, w: 68, h: 32 }, next: { x: 400, y: 494, w: 148, h: 56 },
};

// ---------------------------------------------------------------- two houses, a street between them, lines from window to window
const facing = K.layer(560, 560, (c) => {
  K.sky(c, 560, 560, '#141c40', '#2c3a70', '#4a5490'); K.stars(c, 560, 200, 30); for (const k of [0, 1]) { const x = k ? 464 : -4; K.box(c, x, -8, 100, 440, 4, k ? '#5a4a78' : '#6c4a52', K.INK, 2.6); for (let r = 0; r < 28; r++) for (let q = 0; q < 3; q++) if (K.chance(k * 200 + r * 9 + q) > 0.5) K.box(c, x + 4 + q * 34 + (r % 2) * 10, r * 15 + 2, 28, 11, 2, 'rgba(255,220,190,.08)', null); }
  c.fillStyle = '#2b3a5c'; c.fillRect(0, 430, 560, 130); for (let i = 0; i < 40; i++) K.oval(c, K.chance(i) * 560, 440 + K.chance(i + 200) * 120, 16 + K.chance(i + 50) * 12, 6, 'rgba(126,146,206,.16)', null);
});
const lane = (c) => { if (!P.scene(c, 'lantern_courier_two')) facing.draw(c); };
const peg = (c, x, y) => { K.box(c, x - 3, y - 9, 6, 13, 2.2, '#e0a860', K.INK, 1.5); };
/** A note on the line. o: on (chosen place), mark ('right' | 'wrong' | ''), k: 0-1 while it swings in, low: not read yet. */
function hanging(c, b, n, side, t, { on = false, mark = '', num = '', k = 1, low = false, marks = [], lift = 0, small = false } = {}) {
  const [fill, edge] = side ? RIGHT : LEFT, col = mark === 'wrong' ? '#c0401e' : mark === 'right' ? '#2a8a3e' : edge;
  if (on) { c.save(); c.globalAlpha = 0.6 + Math.sin(t * 5) * 0.25; K.box(c, b.x - 4, b.y - 3, b.w + 8, b.h + 6, 14, 'rgba(255,214,90,.35)', '#ffd84a', 3.6); c.restore(); }
  if (!n) { c.save(); c.setLineDash && c.setLineDash([7, 6]); K.box(c, b.x + 2, b.y + 2, b.w - 4, b.h - 4, 11, 'rgba(20,28,66,.62)', on ? '#ffe08a' : 'rgba(220,230,255,.75)', 2.4); c.setLineDash && c.setLineDash([]); c.restore(); K.arrow(c, side ? b.x + b.w - 20 : b.x + 20, b.y + b.h / 2, 9, side ? 'left' : 'right', side ? '#9fc2f0' : '#f2c46a'); return; }
  const r = (1 - k) * (1 - k) * 0.12 * Math.sin(k * 14); K.at(c, b.x + b.w / 2, b.y, { r, a: low ? 0.66 : 1 }, () => K.at(c, -b.x - b.w / 2, -b.y - lift, {}, () => {
    K.poly(c, side ? [[b.x + b.w - 3, b.y + b.h / 2 - 9], [b.x + b.w + 13, b.y + b.h / 2 + 2], [b.x + b.w - 3, b.y + b.h / 2 + 9]] : [[b.x + 3, b.y + b.h / 2 - 9], [b.x - 13, b.y + b.h / 2 + 2], [b.x + 3, b.y + b.h / 2 + 9]], fill, col, 2.4);
    K.box(c, b.x, b.y + 4, b.w, b.h - 2, 11, 'rgba(8,12,34,.45)', null); K.box(c, b.x, b.y, b.w, b.h - 2, 11, fill, col, mark ? 3.6 : 2.6); for (const x of small ? [b.x + 34, b.x + b.w - 34] : [b.x + 40, b.x + b.w - 40]) peg(c, x, b.y);
    const right = num || mark ? 34 : 12; richText(c, n.text, b.x + 13, b.y + 5, b.w - 15 - right, b.h - 8, { max: small ? 18 : 19, min: 15, marks }); if (mark === 'right') K.tick(c, b.x + b.w - 19, b.y + b.h / 2 + 1, 11); else if (mark === 'wrong') K.cross(c, b.x + b.w - 19, b.y + b.h / 2 + 1, 11); else if (num) K.keycap(c, num, b.x + b.w - 20, b.y + b.h / 2 + 1, 10);
  }));
}
/** The lines, the windows and the notes of a chat. */
function drawChat(c, g, t) {
  const q = g.task, two = q.chats.length > 1, k = g.stage === 'talk' ? g.talk : null, r = k && g.last, done = k && k.over;
  if (two) { for (const l of [0, 1]) { K.box(c, 6 + l * 278, 6, 270, 26, 9, DARK, null); K.label(c, `Cuộc ${l + 1}`, 141 + l * 278, 20, 15, PALE); for (const s of [0, 1]) { const x = 6 + l * 278 + (s ? 250 : 20), who = k ? q.chats[r.order[l]].who[s] : null; if (who) K.stampPortrait(c, who[0], x, 20, 15, { t, back: '#ffe9a8', edge: '#ffe08a' }); else { K.oval(c, x, 20, 12, 12, '#2b365f', '#8a98c8', 2); K.label(c, '?', x, 21, 15, '#c8d4f8'); } } } }
  else { const c0 = q.chats[0], y = q.slots.length < 4 ? 78 : 72, now = k && !done ? q.slots[k.i].pos % 2 : -1; c0.who.forEach((w, s) => { pane(c, { who: w }, s ? 478 : 10, y, 72, 92, { t, mood: k ? (now === s ? 'talk' : r.ok ? 'happy' : done ? 'think' : 'happy') : 'happy' }); K.box(c, s ? 466 : 0, y + 101, 94, 22, 8, DARK, null); K.label(c, w[1], s ? 513 : 47, y + 113, 15, PALE, { max: 90 }); }); }
  q.slots.forEach(({ line, pos }, i) => {
    const b = LT.slot(q, i), side = pos % 2, n = q.placed[i] && q.all.find((x) => x.key === q.placed[i]), y = b.y + 1;
    K.bend(c, [two ? b.x - 6 : 86, y - 1], [b.x + b.w / 2, y + 5], [two ? b.x + b.w + 6 : 474, y - 1], '#d8cfb4', 2.2); const num = n && !k && !q.fixed[i] ? String(q.bag.indexOf(n) + 1) : '';
    let mark = q.fixed[i] && g.second && !k ? 'right' : '', low = false, marks = []; if (k) { if (done && r.solved) mark = r.marks[i] ? 'right' : ''; else if (r.ok ? done || i < k.i : i < k.i && r.marks[i]) mark = 'right'; else if (done && i === r.bad) { mark = 'wrong'; marks = [r.why.mark]; } low = !done && i > k.i; if (done && !r.ok && !r.solved && i > r.bad) low = true; }
    hanging(c, b, n || null, side, t, { on: k ? !done && i === k.i : g.stage === 'choose' && i === g.sel && !q.placed.every(Boolean), mark, num, low, marks, small: two, k: g.hung && g.hung.i === i ? g.hung.k : 1, lift: k && !done && i === k.i ? 2 : 0 });
  });
}

// ---------------------------------------------------------------- the strip in the middle, the bag, Postie
function strip(c, g, t, y = 266) {
  K.box(c, 8, y, 470, 27, 10, DARK, null); const name = g.chat ? (g.bonus ? 'Thư hoả tốc' : `Cuộc nói chuyện ${g.at + 1}`) : g.bonus ? 'Thư hoả tốc' : `Phố ${g.at + 1}`;
  if (g.trial) { K.label(c, 'Thử trước, chưa tính điểm', 243, y + 14, 16, PALE); } else {
    K.label(c, name, 20, y + 14, 15, PALE, { align: 'left', max: 140 }); for (let i = 0; i < 4; i++) { const x = 186 + i * 50, a = g.marks[i * 2], b = g.marks[i * 2 + 1], now = !a && i === g.marks.length / 2 && !g.bonus; for (const [d, m] of [[-9, a], [9, b]]) { if (m === 'right') { K.oval(c, x + d, y + 14, 8.5, 8.5, '#e2543c', '#fff0d0', 1.8); K.star(c, x + d, y + 14, 5, '#ffe9a0', null); } else K.oval(c, x + d, y + 14, 7.5, 7.5, m ? '#5a6080' : 'rgba(255,255,255,.12)', now ? '#ffd84a' : '#8a98c8', now ? 2.6 : 1.6); } }
    if (g.chat && !g.bonus) K.label(c, `gỡ: ${g.undo}/2`, 470, y + 14, 15, g.undo > 2 ? '#c8b8b0' : '#ffe08a', { align: 'right', max: 80 }); else if (!g.chat && g.swapping) K.label(c, `đổi: ${g.swaps}`, 470, y + 14, 15, '#ffe08a', { align: 'right', max: 80 });
  }
  K.hearButton(c, { x: 492, y: y + 1, w: 52, h: 26 }, noEnglishVoice());
}
function host(c, g, en, vi, t, b = LT.host) { K.card(c, b.x, b.y, b.w, b.h, { tone: ['#fff8e4', '#6a4420'], r: 14 }); K.stampPortrait(c, POSTIE, b.x + 32, b.y + b.h / 2, 24, { t, back: '#bcd2f0' }); const x = b.x + 62, w = b.w - 70; K.para(c, en, x, b.y + 2, w, b.h * 0.4, { max: 17, min: 15, align: 'left' }); K.para(c, vi, x, b.y + b.h * 0.42, w, b.h * 0.56, { max: 15, min: 13, align: 'left', col: K.SOFT }); }
function goButton(c, g, ready, kind, t) { K.button(c, LT.go, 'Go!', { key: 'Enter', tone: 'green', px: 23, state: g.press === 'go' ? 'pressed' : ready ? 'normal' : 'off' }); if (ready) vanSide(c, LT.go.x + 40, LT.go.y + 28 + (g.press === 'go' ? 4 : 0), 38); if (kind && kind !== 'easy' && !g.second) signAt(c, kind, LT.go.x + LT.go.w - 26, LT.go.y + 28); }
/** The small round sign: what will happen on the way. */
function signAt(c, kind, x, y) { if (kind !== 'cow' && kind !== 'snow') { roadSign(c, kind, x, y); return; } K.oval(c, x, y, 17, 17, '#e9f0ff', '#2f62a8', 2.6); if (kind === 'cow') { if (P.has('co2_cow2')) P.pic(c, 'co2_cow2', x, y + 1, 0.15); else { K.oval(c, x, y, 11, 8, '#fff', K.INK, 1.8); K.oval(c, x - 4, y - 2, 4, 3, '#4a4048', null); K.oval(c, x + 5, y + 3, 3.4, 2.6, '#4a4048', null); } } else for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, p = Math.cos(a) * 11, q = Math.sin(a) * 11; K.line(c, [[x - p, y - q], [x + p, y + q]], '#5a9ad8', 2.8); } }
const handAt = (c, b, t) => { if (b) K.hand(c, b.x + b.w * 0.72, b.y + b.h * 0.5 + Math.sin(t * 5) * 4, 1); };

/** One letter in the bag of level 4; a letter that hangs on the line leaves a pale place. */
function bagNote(c, g, i) {
  const n = g.task.bag[i], b = AT.letter(i), up = g.task.placed.indexOf(n.key) >= 0; if (up) { K.box(c, b.x, b.y + 1, b.w, b.h - 4, 10, 'rgba(18,26,60,.55)', 'rgba(160,176,220,.5)', 1.8); K.keycap(c, String(i + 1), b.x + 30, b.y + b.h / 2 - 1, 12, true); K.label(c, 'đang treo', b.x + 54, b.y + b.h / 2, 15, '#9fb0dc', { align: 'left', weight: 700 }); return; }
  K.box(c, b.x, b.y + 5, b.w, b.h - 2, 10, 'rgba(8,12,34,.5)', null); K.box(c, b.x, b.y, b.w, b.h - 3, 10, '#fffaf0', '#6a5a48', 2.4); airmail(c, b.x, b.y, b.h); K.keycap(c, String(i + 1), b.x + 30, b.y + b.h / 2 - 1, 12); richText(c, n.text, b.x + 50, b.y + 1, b.w - 60, b.h - 4, { max: 17, min: 15 });
}
const airmail = (c, x, y, h) => { c.save(); c.beginPath(); c.rect(x + 3, y + 3, 9, h - 9); c.clip(); for (let k = 0; k < h / 13; k++) K.poly(c, [[x, y + k * 14], [x + 14, y + k * 14 - 9], [x + 14, y + k * 14 - 3], [x, y + k * 14 + 6]], k % 2 ? '#d8503e' : '#3f74b8', null); c.restore(); };
const LEAD4 = { try: ['Which note is the answer?', 'Lá nào đáp lại lá đang treo?'], half: ['We only have half of this chat!', 'Nhà bên kia đã đáp lại lá nào?'], four: ['Which note comes first?', 'Lá nào mở đầu? Lá nào đáp lại nó?'], twin: ['Two chats, three notes each.', 'Mỗi cuộc ba lá, bên nào cũng được.'] };
function drawChoose4(c, g, t) {
  lane(c); drawChat(c, g, t); strip(c, g, t); for (let i = 0; i < g.task.bag.length; i++) bagNote(c, g, i); const lead = LEAD4[g.task.kind], more = g.task.kind === 'four' && g.task.all.some((n) => n.n < 0) ? ['One note is lost here!', 'Một lá lạc vào đây, đừng treo nó.'] : lead, [en, vi] = g.tip ? [g.tip.en, g.tip.vi] : more;
  host(c, g, en, vi, t); goButton(c, g, g.task.placed.every(Boolean), g.task.road, t); handAt(c, g.guide(), t);
}
/** The two houses read their notes to each other. */
function drawTalk(c, g, t, fx) {
  const q = g.task, k = g.talk, r = g.last; lane(c); drawChat(c, g, t); K.box(c, 0, 268, 560, 292, 0, 'rgba(12,16,42,.25)', null); const s = q.slots[k.i], chat = q.chats[r.order[s.line]], who = chat.who, now = s.pos % 2, end = k.over;
  // near: the one who writes and the one who reads
  for (const i of [0, 1]) { const talks = !end && now === i, reads = end ? !r.ok && now !== i : false, x = i ? 446 : 114; K.shadow(c, x, 448, 54, 10, 0.35); K.inside(c, () => c.rect(0, 262, 560, 184), () => K.person(c, who[i][0], x, 506, 214, { t, mood: end ? (r.ok ? 'glad' : reads ? 'oh' : 'think') : talks ? 'talk' : 'happy', arm: end ? (r.ok ? 'up' : reads ? 'think' : 'down') : talks ? 'point' : 'down', flip: !!i, hop: end && r.ok && g.t - r.shownAt < 1.8 ? Math.abs(Math.sin((g.t - r.shownAt) * 7)) * 0.14 : 0 })); }
  const pic = end && r.ok && chat.pic; if (pic) { const z = K.pop(K.clamp((g.t - r.shownAt) / 0.4)); K.oval(c, 280, 356, 48 * z, 48 * z, '#fff6da', '#e9b651', 3.4); const [name, hour] = chat.pic.split(':'); K.item(c, name, 280, 356, 62 * z, hour ? { hour: +hour } : {}); } else if (end && !r.ok) K.label(c, '?', 280 + Math.sin(t * 3) * 3, 350, 64, '#ffcf4a', { halo: '#4a2a16' }); else if (!end) letterFly(c, now, K.clamp(k.t / 0.7), t); fx.draw(c);
  if (end) result(c, g, t, chat, who[r.ok ? 0 : 1 - now]); else { K.card(c, 8, 444, 544, 108, { tone: ['#fff8e4', '#6a4420'], r: 16 }); const n = q.all.find((x) => x.key === q.placed[k.i]); K.stampPortrait(c, who[now][0], 42, 478, 25, { mood: 'talk', t, back: '#ffe6a6' }); K.para(c, n.text, 78, 450, 460, 52, { max: 21, min: 16, align: 'left' }); K.para(c, `${who[now][1]} viết, ${who[1 - now][1]} đọc. Enter: xem luôn kết quả.`, 24, 508, 510, 34, { max: 15, min: 13, align: 'left', col: K.SOFT }); }
}
const letterFly = (c, from, k, t) => { const e = K.ease(k), x = from ? 384 - e * 208 : 176 + e * 208; K.at(c, x, 356 - Math.sin(e * Math.PI) * 34, { r: Math.sin(t * 6) * 0.08 }, () => { K.box(c, -25, -16, 50, 32, 4, '#fffaf0', K.INK, 2.4); K.line(c, [[-24, -15], [0, 4], [24, -15]], K.INK, 2.2); }); };
/** The card under everything: what is said, why, the postmarks, Next. */
function result(c, g, t, chat, who, y = 444) {
  const r = g.last, ok = r.ok, e = K.ease(K.clamp((g.t - (r.shownAt || 0)) / 0.3)); K.at(c, 0, (1 - e) * 60, { a: e }, () => {
    K.card(c, 8, y, 544, 552 - y, { tone: ok ? ['#f0fbe6', '#2a8a3e'] : ['#fff3e6', '#c0501e'], r: 16 }); const x = who ? 78 : 24; if (who) K.stampPortrait(c, who[0], 42, y + 34, 25, { mood: ok ? 'glad' : 'oh', t, back: '#ffe6a6' }); K.para(c, r.line, x, y + 5, (r.seals && !g.trial && !g.bonus ? 398 : r.points > 0 ? 490 : 536) - x, 48, { max: 20, min: 15, align: 'left' });
    const tail = r.solved ? ` ${g.chat ? 'Đúng thứ tự là như trên dây.' : r.swapping ? 'Bác đưa thư đổi giúp rồi, con xem lại nhé.' : 'Bác đưa thư đã sửa số cho đúng.'}` : '', vi = !ok ? r.why.vi + tail : g.trial ? (g.chat || r.swapping ? 'Hiểu rồi! Bây giờ làm thật nhé.' : 'Đúng rồi! Giờ thử đổi thư về đúng nhà nhé.') : g.bonus ? 'Thư hoả tốc tới nơi rồi!' : r.wet ? 'Đúng rồi! Nhưng thư hơi ướt: lần sau đi khéo hơn nhé.' : r.swapping && g.swaps > g.task.least && !g.second ? `Đúng rồi! Thật ra chỉ cần ${g.task.least} lần đổi.` : r.seals === 1 ? 'Lần này đúng rồi!' : 'Đúng ngay lần đầu, thư khô ráo!';
    K.para(c, vi, 24, y + 54, 366, 498 - y, { max: 16, min: 13, align: 'left', col: K.SOFT }); if (r.seals && !g.trial && !g.bonus) for (let i = 0; i < r.seals; i++) K.at(c, 420 + i * 34, y + 28, { s: Math.max(0.02, K.pop(K.clamp((g.t - r.shownAt - 0.3 - i * 0.2) / 0.3))), r: -0.15 + i * 0.2 }, () => { K.oval(c, 0, 0, 15, 15, '#e2543c', '#fff0d0', 2.4); K.star(c, 0, 0, 9, '#ffe9a0', null); });
    if (r.points > 0) K.label(c, `+${r.points}đ`, 520, y + 28, 16, '#2a7a34', { max: 50 }); if (g.shown && g.shown.min <= 0) K.button(c, LT.next, 'Next', { key: 'Enter', tone: ok ? 'green' : 'orange', px: 20 });
  });
}

// ---------------------------------------------------------------- level 5: who got what
const wetTone = ['#cfe2f6', '#4a78a8'], drops = (c, b) => { for (const [x, y, r] of [[0.72, 0.2, 7], [0.93, 0.7, 9], [0.52, 0.86, 6]]) K.oval(c, b.x + b.w * x, b.y + b.h * y, r * 1.3, r * 0.8, 'rgba(86,140,204,.35)', null); };
function teller(c, g, i, t) {
  const q = g.task, h = q.homes[i], b = LT.window(q, i), k = q.pins[i], ans = g.stage === 'answer', r = ans ? g.last : null, right = ans ? r.ok || r.solved : q.locked[i], no = ans && !right && i === r.bad, sel = !ans && g.stage === 'choose' && i === g.sel && !q.locked[i], mood = right && ans ? 'glad' : no ? 'oh' : h.mood;
  if (sel) { c.save(); c.globalAlpha = 0.75 + Math.sin(t * 5) * 0.2; K.box(c, b.x - 3, b.y - 3, b.w + 6, b.h + 6, 17, '#e9b651', '#ffe08a', 4); c.restore(); }
  pane(c, h, b.x + 12, b.y + 12, 72, 86, { t, mood }); const x = b.x + 96, W = b.w - 102, tone = right ? ['#e4f4d8', '#4a8a4e'] : no ? ['#ffe9dc', '#c0501e'] : sel ? ['#fffdf2', '#c4781a'] : ['#fff4d6', '#6a4420']; K.poly(c, [[x + 2, b.y + 48], [x - 9, b.y + 58], [x + 2, b.y + 66]], tone[0], tone[1], 2.4); K.card(c, x, b.y + 5, W, b.h - 13, { tone, r: 12, lw: 2.6 });
  K.label(c, h.who[1], x + 10, b.y + 18, 15, '#8a4a1a', { align: 'left', max: 84 }); richText(c, h.line, x + 10, b.y + 27, W - 16, b.h - 37, { max: 17, min: 15, marks: ans && !r.ok && i === r.bad ? [h.clue] : [] });
  const a = { x: b.x + 48, y: b.y + 104 }; K.at(c, a.x, a.y, { s: k >= 0 ? 1 : 0.92 }, () => { K.box(c, -30, -15, 60, 30, 5, k >= 0 ? '#fffaf0' : 'rgba(255,250,236,.55)', k >= 0 ? '#c4781a' : '#8a7a68', 2.4); K.line(c, [[-29, -14], [0, 5], [29, -14]], k >= 0 ? '#c4781a' : '#a89a86', 2); if (k >= 0) K.badge(c, k + 1, 0, 0, 12, right ? K.C.good : no ? K.C.bad : '#2f62a8'); else K.label(c, '?', 0, 1, 18, '#5a4a3a'); }); if (right) K.tick(c, b.x + b.w - 10, b.y + 12, 12);
}
function tallLetter(c, g, i, t) {
  const q = g.task, b = LT.tall(i), k = q.shown[i], wet = q.wet === k, home = q.pins.indexOf(i), text = S.letterText(q, k); K.box(c, b.x, b.y + 5, b.w, b.h - 2, 12, 'rgba(8,12,34,.5)', null); K.box(c, b.x, b.y, b.w, b.h - 3, 12, wet ? wetTone[0] : '#fffaf0', wet ? wetTone[1] : '#6a5a48', 2.6); if (wet) drops(c, b); airmail(c, b.x, b.y, b.h);
  K.keycap(c, String(i + 1), b.x + 32, b.y + b.h / 2 - 2, 13); richText(c, text, b.x + 54, b.y + 4, b.w - 62 - (home >= 0 ? 38 : 0), b.h - 10, { max: 19, min: 15 }); if (home >= 0) K.stampPortrait(c, q.homes[home].who[0], b.x + b.w - 25, b.y + b.h / 2 - 2, 18, { t, back: '#ffe6a6' });
}
const snowOver = (c, g, t, n = 46) => { if (!g.trial && g.at >= 1) K.snowfall(c, 560, 560, t, n, 'rgba(240,248,255,.85)'); };
/** Snow on the ledges of the windows, drawn over the street. */
const caps = K.layer(560, 300, (c) => { for (const [x, w] of [[2, 274], [284, 274]]) for (const y of [2, 134]) { K.shape(c, () => { c.moveTo(x, y + 5); for (let i = 0; i < 6; i++) c.quadraticCurveTo(x + (i + 0.5) * w / 6, y + 13 + (i * 7) % 5, x + (i + 1) * w / 6, y + 5); c.lineTo(x + w, y - 5); c.quadraticCurveTo(x + w / 2, y - 12, x, y - 5); c.closePath(); }, '#eef5ff', '#a9bfe4', 1.8); } });
function back5(c, g, t) { if (g.trial || g.at < 1) { street(c); return; } if (!P.scene(c, 'lantern_courier_eve')) { street(c); caps.draw(c); } snowOver(c, g, t); }
function drawFind(c, g, t) {
  back5(c, g, t); g.task.homes.forEach((h, i) => teller(c, g, i, t)); strip(c, g, t); g.task.shown.forEach((k, i) => tallLetter(c, g, i, t)); const [en, vi] = g.tip ? [g.tip.en, g.tip.vi] : ['Which letter did they get?', 'Nhà này nhận lá nào? Bấm số lá đó.']; host(c, g, en, vi, t); goButton(c, g, g.task.pins.every((p) => p >= 0), g.task.roads[0], t); handAt(c, g.guide(), t);
}

// ---------------------------------------------------------------- level 5: every letter goes home
function homeCell(c, g, i, t) {
  const q = g.task, h = q.homes[i], b = LT.home(q, i), ans = g.stage === 'answer', r = ans ? g.last : null, right = ans ? r.ok || r.solved : g.lock[i], no = ans && !right && i === r.bad, sel = !ans && i === g.sel && !right, up = g.picked === i, k = q.got[i], text = ans ? (right ? h.x.joy : h.x.wait) : h.x.wait;
  K.box(c, b.x, b.y, b.w, b.h, 16, right ? 'rgba(70,130,80,.55)' : 'rgba(22,30,70,.6)', sel || up ? '#ffd84a' : 'rgba(210,222,255,.45)', sel || up ? 4 : 2); pane(c, h, b.x + 14, b.y + 14, 68, 84, { t, mood: right ? 'glad' : no ? 'oh' : 'happy' });
  const x = b.x + 96, W = b.w - 102, tone = right ? ['#e4f4d8', '#4a8a4e'] : no ? ['#ffe9dc', '#c0501e'] : ['#fff4d6', '#6a4420']; K.poly(c, [[x + 2, b.y + 50], [x - 9, b.y + 60], [x + 2, b.y + 68]], tone[0], tone[1], 2.4); K.card(c, x, b.y + 7, W, 108, { tone, r: 12, lw: 2.6 }); K.label(c, h.who[1], x + 10, b.y + 20, 15, '#8a4a1a', { align: 'left', max: 110 }); richText(c, text, x + 10, b.y + 29, W - 16, 82, { max: 18, min: 15, marks: no ? [h.x.key] : [] });
  if (!ans) K.keycap(c, String(i + 1), b.x + b.w - 20, b.y + 20, 11); if (right) K.tick(c, b.x + b.w - 12, b.y + 14, 12); if (!(g.fly && (g.fly.a === i || g.fly.b === i))) strip5(c, g, i, k, b.x + 8, b.y + 126 - (up ? 7 : 0), up, t);
}
function strip5(c, g, i, k, x, y, up, t) { const W = 254, H = 78; K.box(c, x, y + 5, W, H - 2, 11, 'rgba(8,12,34,.5)', null); K.box(c, x, y, W, H - 3, 11, up ? '#fff3b8' : '#fffaf0', up ? '#ee8a1e' : '#6a5a48', up ? 4 : 2.4); airmail(c, x, y, H); richText(c, g.task.items[k].letter, x + 20, y + 3, W - 30, H - 8, { max: 18, min: 15 }); }
function drawSwap(c, g, t, fx) {
  const q = g.task, ans = g.stage === 'answer'; back5(c, g, t); K.box(c, 0, 0, 560, 560, 0, 'rgba(10,14,40,.28)', null); q.homes.forEach((h, i) => homeCell(c, g, i, t));
  if (g.fly) { const { a, b, k } = g.fly, e = K.ease(k), A = LT.home(q, a), B = LT.home(q, b); for (const [from, to, i, s] of [[A, B, b, 1], [B, A, a, -1]]) { const x = from.x + (to.x - from.x) * e + 8, y = from.y + (to.y - from.y) * e + 126 - Math.sin(e * Math.PI) * 26 * s; strip5(c, g, i, q.got[i], x, y, true, t); } }
  if (!ans) { strip(c, g, t, 441); const [en, vi] = g.tip ? [g.tip.en, g.tip.vi] : g.picked >= 0 ? ['Swap it with which home?', 'Bấm nhà thứ hai để đổi thư.'] : ['Bring every letter home!', 'Bấm hai nhà để đổi. Đổi thật ít lần!']; host(c, g, en, vi, t); goButton(c, g, (g.second ? g.moved : g.swaps) > 0, q.roads[1], t); handAt(c, g.guide(), t); }
}
function drawAnswer(c, g, t, fx) {
  const r = g.last, q = g.task; if (r.swapping) { drawSwap(c, g, t, fx); fx.draw(c); result(c, g, t, null, r.ok ? null : q.homes[r.bad].who, 442); return; }
  back5(c, g, t); q.homes.forEach((h, i) => teller(c, g, i, t)); strip(c, g, t); lamp(c, 280, 360, 1.2, 0.35); const who = r.ok ? POSTIE : q.homes[r.bad].who[0];
  K.inside(c, () => c.rect(0, 296, 560, 146), () => K.person(c, who, 150, r.ok ? 520 : 512, r.ok ? 224 : 200, { t, mood: r.ok ? 'glad' : 'oh', arm: r.ok ? 'up' : 'think' })); const i = r.ok ? -1 : r.bad;
  if (r.ok) q.homes.forEach((h, j) => { const x = q.homes[j], y = 324 + (j % 2) * 56, X = 270 + Math.floor(j / 2) * 150, z = K.pop(K.clamp((g.t - 0.2 - j * 0.14) / 0.3)); if (z > 0.02) K.at(c, X, y, { s: z }, () => { K.box(c, -10, -24, 136, 50, 12, 'rgba(255,250,232,.94)', '#4a8a4e', 2.4); K.stampPortrait(c, x.who[0], 14, 1, 19, { mood: 'glad', t, back: '#ffe6a6' }); K.arrow(c, 48, 1, 9, 'left'); K.badge(c, q.pins[j] + 1, 72, 1, 14, '#2f62a8'); const p = q.items[q.truth[j]].pic; if (p) K.item(c, p, 104, 1, 34); }); });
  else { const h = q.homes[i]; K.at(c, 380, 368, { s: K.pop(K.clamp(g.t / 0.35)), r: -0.02 }, () => { K.card(c, -130, -44, 292, 88, { tone: ['#fff4d6', '#c0501e'], r: 13 }); richText(c, h.line, -116, -38, 266, 74, { max: 19, min: 15, marks: [h.clue] }); }); } fx.draw(c); result(c, g, t, null, r.ok ? null : q.homes[r.bad].who);
}

// ---------------------------------------------------------------- the surprises
function drawEvent(c, g, t) {
  const e = g.ev, k = g.t; if (g.chat) { lane(c); if (e.kind === 'express') drawChat(c, g, t); strip(c, g, t); } else { back5(c, g, t); if (e.kind === 'snow') { K.box(c, 0, 0, 560, 560, 0, `rgba(170,200,240,${0.18 * K.clamp(k)})`, null); K.snowfall(c, 560, 560, t * 1.8, 90, 'rgba(255,255,255,.95)'); } g.task.homes.forEach((h, i) => teller(c, g, i, t)); strip(c, g, t); }
  if (e.kind === 'twin') for (let i = 0; i < 6; i++) { const q = K.clamp((k - i * 0.09) / 0.7), b = AT.letter(i), y = -70 + (b.y + 66) * K.ease(q) - Math.sin(q * Math.PI) * 30, col = i % 2 ? '#e4f0ff' : '#fff6d2'; K.at(c, b.x + b.w / 2, y + b.h / 2, { r: (1 - q) * (i % 2 ? 1.6 : -1.6) }, () => { K.box(c, -52, -26, 104, 52, 7, col, K.INK, 2.6); K.line(c, [[-50, -24], [0, 7], [50, -24]], K.INK, 2.4); }); }
  const q = K.pop(K.clamp((k - e.show) / 0.35)), y = 306; if (k > e.show) K.at(c, 280, y + 88, { s: Math.max(0.02, q) }, () => K.at(c, -280, -y - 88, {}, () => { K.card(c, 34, y, 492, 184, { r: 18, lw: 4 }); K.stampPortrait(c, POSTIE, 88, y + 62, 34, { mood: 'oh', t, back: '#bcd2f0' }); K.para(c, e.en, 136, y + 8, 378, 62, { max: 22, min: 16, align: 'left' }); K.para(c, e.vi, 136, y + 70, 376, 58, { max: 17, min: 14, align: 'left', col: K.SOFT }); if (k > e.show + 1.2) K.button(c, { x: 336, y: y + 130, w: 176, h: 46 }, 'OK', { key: 'Enter', tone: 'green', px: 19 }); }));
}

export const IDEAS2 = [
  (c, t) => { dusk.draw(c); mini(c, 'lily', 40, 74, 1); mini(c, 'tom', 380, 74, 1); [['Are you free?', 0], ['Yes, I am. Why?', 1], ["Let's play chess!", 0]].forEach(([s, r], i) => { const b = { x: r ? 150 : 82, y: 10 + i * 52, w: 188 }; K.bend(c, [74, b.y + 2], [210, b.y + 8], [346, b.y + 2], '#d8cfb4', 2); note(c, s, b.x, b.y + 2 + Math.sin(t * 2 + i) * 1.2, b.w, 38, { on: false }); K.badge(c, i + 1, r ? b.x + b.w + 2 : b.x - 2, b.y + 6, 11, '#2f62a8'); }); },
  (c, t) => { dusk.draw(c); mini(c, 'grandma', 46, 60, 1); mini(c, 'ben', 374, 60, 1); note(c, 'I ran for an hour!', 88, 12, 132, 48, { on: false }); note(c, 'They are too small!', 206, 62, 132, 48, { on: false }); const k = (Math.sin(t * 1.6) + 1) / 2, e = K.ease(k); for (const [a, b, s, r] of [[60, 220, 'Football at five!', -1], [220, 60, 'Your new glasses', 1]]) note(c, s, a + (b - a) * e, 118 + Math.sin(e * Math.PI) * 10 * r, 140, 40, { px: 16 }); },
];

/** The painter of levels 4 and 5: draw(c, t). */
export function laterPainter(g) {
  P.want(FIG); P.want(FIG2); for (const n of g.chat ? ['two', 'road', 'map'] : ['street', 'eve', 'road', 'snow', 'map']) P.scene({ drawImage() {} }, 'lantern_courier_' + n); const fx = new K.Fx(); let last = 0, was = '', hit = 0, party = null;
  return (c, t) => {
    const dt = K.clamp(t - last, 0, 0.1); last = t; fx.update(dt); if (g.shown && g.last !== party) { party = g.last; if (g.last.ok) { fx.confetti(40, 420, 14, 0.8); fx.confetti(520, 420, 14, 0.8); } } if (was !== g.stage) { was = g.stage; if (g.stage === 'over' && g.result.goal) { fx.confetti(60, 420, 18); fx.confetti(500, 420, 18); } }
    if (g.stage === 'drive' && g.hit && g.hitT < 0.06 && hit !== g.drive.t) { hit = g.drive.t; const x = g.drive.x; if (g.hit === 'splash') fx.splash(x, 410, 16, '#9fc8ff', 1.2); else if (g.hit === 'bump') { fx.puff(x, 400, 9, g.street.roads ? '#ffffff' : '#cfd6ea', 40); for (let i = 0; i < 6; i++) fx.add({ kind: 'paper', x, y: 400, vx: (Math.random() - 0.5) * 260, vy: -160 - Math.random() * 120, g: 330, life: 1.1, r: 9, spin: 8, a: i, col: '#fffaf0' }); } else fx.word('+1', x + [-26, 0, 26][g.drive.stamps % 3], 384, '#ffd84a', 20); }
    switch (g.stage) {
      case 'start': (g.chat ? lane : street)(c); break; case 'drive': drawDrive(c, g, t, fx); break; case 'over': drawOver(c, g, t, fx); break; case 'event': drawEvent(c, g, t); break; case 'talk': drawTalk(c, g, t, fx); break; case 'answer': drawAnswer(c, g, t, fx); break; case 'swap': drawSwap(c, g, t, fx); break; default: if (g.chat) drawChoose4(c, g, t); else drawFind(c, g, t);
    }
  };
}
