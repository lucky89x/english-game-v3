// (23/12, turn 147) Pictures of Night Mail: the lit windows with the letters under them, the person who reads, the letter that is written again, the map and the
// idea cards. The rules are in ui/deep/courier.js, the drive in courier_art2.js. Backgrounds: assets/ui/boards/scenes/lantern_courier_*.webp, figures: b_courier
// (tools/boards/scenes_lantern_courier.py, b_courier.py); while they are not there the kit draws simple ones. Everything that stands still is a K.layer.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import * as S from '../../core/deep/courier.js';
import { richText, hearAt, levelEnd, levelMask } from '../levels.js';
import { noEnglishVoice } from '../speech.js';
import { drawDrive, BRAKE_BOX, FIG, STAMP, VAN, lamp, glowAt } from './courier_art2.js';

const W2 = 270, cell = (i, x0, y0, w, h, gx, gy) => ({ x: x0 + (i % 2) * (w + gx), y: y0 + Math.floor(i / 2) * (h + gy), w, h });
export const AT = {
  window: (i) => cell(i, 8, 7, W2, 127, 4, 3), letter: (i) => cell(i, 8, 297, W2, 60, 4, 4), go: { x: 282, y: 426, w: W2, h: 60 }, brake: BRAKE_BOX, hear: { x: 484, y: 264, w: 68, h: 32 },
  piece: (r, k) => ({ x: 8 + k * 274, y: 346 + r * 48, w: W2, h: 44 }), done: { x: 326, y: 494, w: 226, h: 58 }, back: { x: 8, y: 494, w: 150, h: 58 }, next: { x: 392, y: 490, w: 156, h: 58 },
};
/** The host: the postman with his blue cap. */
export const POSTIE = { skin: K.SKIN[1], hair: '#8d8a90', cut: 'short', top: '#2f62a8', kind: 'coat', legs: '#2a3a62', shoe: '#3a2a22', hat: 'cap', hatCol: '#2f62a8', tash: true };
const NIGHT = '#1b2549', PALE = '#fff4d0';

// ---------------------------------------------------------------- the street front (without its picture)
const front = K.layer(560, 560, (c) => {
  const s = c.createLinearGradient(0, 0, 0, 560); s.addColorStop(0, '#26335f'); s.addColorStop(0.5, '#33406e'); s.addColorStop(1, NIGHT); c.fillStyle = s; c.fillRect(0, 0, 560, 560);
  for (let i = 0; i < 2; i++) { K.box(c, i * 280 - 2, -8, 284, 276, 4, i ? '#5a4a78' : '#6c4a52', K.INK, 2.6); for (let r = 0; r < 18; r++) for (let k = 0; k < 7; k++) if (K.chance(i * 200 + r * 9 + k) > 0.55) K.box(c, i * 280 + 4 + k * 40 + (r % 2) * 18, r * 15 + 2, 34, 11, 2, 'rgba(255,220,190,.07)', null); }
  c.fillStyle = '#46517c'; c.fillRect(0, 266, 560, 24); c.fillStyle = '#7e8cb6'; c.fillRect(0, 266, 560, 4); for (let i = 0; i < 90; i++) K.oval(c, K.chance(i) * 560, 300 + K.chance(i + 200) * 260, 14 + K.chance(i + 50) * 12, 6, 'rgba(126,146,206,.13)', null);
  for (const x of [90, 280, 470]) for (let i = 0; i < 9; i++) K.oval(c, x + (i % 3 - 1) * 10, 300 + i * 22, 38 - i * 2, 4, 'rgba(255,206,120,.16)', null);
});
export const street = (c) => { if (!P.scene(c, 'lantern_courier_street')) front.draw(c); };
/** The person at a lit window, in the box (x, y, w, h). dark: only a shape. */
export function pane(c, w, x, y, W, H, { t = 0, on = true, dark = false, mood = 'happy', gone = false } = {}) {
  K.box(c, x - 3, y - 3, W + 6, H + 6, 9, '#5a3420', K.INK, 2.4); K.box(c, x, y, W, H, 6, dark ? '#131a36' : on ? '#ffd47c' : '#3d4a76', null);
  if (!dark && on) { c.save(); c.globalAlpha = 0.9; K.box(c, x + 3, y + 3, W - 6, H * 0.4, 5, '#ffe6a6', null); c.restore(); }
  if (dark) { K.oval(c, x + W / 2, y + H * 0.46, W * 0.24, W * 0.26, '#2b365f', null); K.inside(c, () => c.rect(x, y, W, H), () => K.oval(c, x + W / 2, y + H * 1.02, W * 0.4, H * 0.32, '#2b365f', null)); }
  else K.inside(c, () => c.rect(x, y, W, H), () => { K.at(c, 0, 0, { a: gone ? 0.55 : 1 }, () => K.stampPerson(c, w.who[0], x + W / 2, y + H + H * 0.62, H * 1.42, { mood, t })); });
  K.box(c, x, y, W, H, 6, null, '#ffecc0', 2.2); K.box(c, x - 6, y + H - 1, W + 12, 7, 3, '#8a5a34', K.INK, 2);
}
const ROAD_ICON = { cat: (c) => K.animal(c, 'cat', 0, 14, 30, { shade: false }), frogs: (c) => K.animal(c, 'frog', 0, 13, 30, { shade: false }), sheep: (c) => K.animal(c, 'sheep', 0, 14, 32, { shade: false }), pumpkins: (c) => (P.has('co_pumpkin') ? P.pic(c, 'co_pumpkin', 0, 0, 0.5) : K.oval(c, 0, 1, 10, 9, '#f08a2c')), puddles: (c) => (P.has('co_puddle') ? P.pic(c, 'co_puddle', 0, 0, 0.27) : K.oval(c, 0, 1, 12, 7, '#5a86d0')),
  bus: (c) => (P.has('co_bus') ? P.pic(c, 'co_bus', 0, 0, 0.2) : K.box(c, -8, -11, 16, 22, 4, '#e8b02c')), bike: (c) => (P.has('co_bike') ? P.pic(c, 'co_bike', 0, 0, 0.35) : K.box(c, -4, -11, 8, 22, 4, '#4ea05c')), cones: (c) => (P.has('co_cone') ? P.pic(c, 'co_cone', 0, 0, 0.26) : K.poly(c, [[-8, 9], [0, -10], [8, 9]], '#f07a2c')) };
const pencil = (c, x, y, s, r) => K.at(c, x, y, { s, r: r + 0.6 }, () => { K.box(c, -4, -16, 8, 24, 1, '#f2b434', K.INK, 1.8); K.box(c, -4, -20, 8, 6, 2, '#e88a9a', K.INK, 1.8); K.poly(c, [[-4, 8], [4, 8], [0, 17]], '#ffe8c4', K.INK, 1.8); });
export const roadSign = (c, kind, x, y) => { if (!ROAD_ICON[kind]) return; K.oval(c, x, y, 16, 16, '#e9f0ff', '#2f62a8', 2.6); K.at(c, x, y, {}, () => ROAD_ICON[kind](c)); };

/** One window with its line. */
function drawWindow(c, g, i, t) {
  const w = g.wins[i]; if (!w) return; const b = AT.window(i), waits = g.second ? w.state === 'again' : !w.state, sel = waits && i === g.sel && g.stage !== 'event', dark = g.street.dark && !['right', 'miss', 'late', 'gone', 'again'].includes(w.state), done = !waits;
  if (sel) { c.save(); c.globalAlpha = 0.75 + Math.sin(t * 5) * 0.2; K.box(c, b.x - 3, b.y - 3, b.w + 6, b.h + 6, 17, '#e9b651', '#ffe08a', 4); c.restore(); }
  pane(c, w, b.x + 12, b.y + 12, 72, 86, { t, on: waits || w.state === 'right' || w.state === 'late', dark, mood: w.state === 'right' || w.state === 'late' ? 'glad' : w.state === 'miss' ? 'think' : 'happy', gone: w.state === 'miss' });
  if (!done && w.road !== 'easy' && (!g.second || g.bonus)) roadSign(c, w.road, b.x + 78, b.y + 20);
  const x = b.x + 96, W = b.w - 102, tone = done ? (w.state === 'miss' ? ['#d9dcea', '#7a80a0'] : ['#e4f4d8', '#4a8a4e']) : sel ? ['#fffdf2', '#c4781a'] : ['#fff4d6', '#6a4420'];
  K.poly(c, [[x + 2, b.y + 48], [x - 9, b.y + 58], [x + 2, b.y + 66]], tone[0], tone[1], 2.4); K.card(c, x, b.y + 5, W, b.h - 13, { tone, r: 12, lw: 2.6 }); const name = dark ? '? ? ?' : w.who[1], role = dark ? '' : w.who[2];
  K.label(c, name, x + 10, b.y + 18, 15, '#8a4a1a', { align: 'left' }); c.font = '800 15px sans-serif'; const q = c.measureText(name).width, one = role && q + role.length * 8.2 < W - 24, top = role && !one ? 40 : 27;
  if (role) K.label(c, role, x + 10 + (one ? q + 6 : 0), b.y + (one ? 18 : 33), 15, '#7a6a50', { align: 'left', weight: 700 });
  richText(c, w.text, x + 10, b.y + top, W - 16, b.h - 10 - top, { max: 17, min: 15, col: done ? '#5a5a62' : K.TEXT });
  if (w.state === 'right' || w.state === 'late') K.tick(c, b.x + b.w - 10, b.y + 12, 13); if (w.state === 'miss' || w.state === 'gone') K.cross(c, b.x + b.w - 10, b.y + 12, 12);
  if (w.fresh && waits) K.ribbon(c, 'NEW', b.x + 47, b.y + 94, { px: 15, col: K.C.red });
}
/** One letter of the bag. */
function drawLetter(c, g, i, t) {
  const n = g.bag[i], b = AT.letter(i); if (!n) return; const on = g.note === i, text = S.textOf(n), y = b.y - (on ? 3 : 0), empty = text === null;
  K.box(c, b.x, y + 5, b.w, b.h - 2, 10, 'rgba(8,12,34,.5)', null); K.box(c, b.x, y, b.w, b.h - 3, 10, on ? '#fff9dc' : empty ? '#e4ebf8' : '#fffaf0', on ? '#ee8a1e' : '#6a5a48', on ? 4 : 2.4);
  c.save(); c.beginPath(); c.rect(b.x + 3, y + 3, 9, b.h - 9); c.clip(); for (let k = 0; k < 9; k++) K.poly(c, [[b.x, y + k * 14], [b.x + 14, y + k * 14 - 9], [b.x + 14, y + k * 14 - 3], [b.x, y + k * 14 + 6]], k % 2 ? '#d8503e' : '#3f74b8', null); c.restore();
  K.keycap(c, String(i + 1), b.x + 30, y + b.h / 2 - 1, 12); const right = n.two && g.helper ? 40 : 10;
  if (empty) { K.para(c, 'An empty letter. Write it again!', b.x + 50, y + 4, b.w - 96, b.h - 12, { max: 17, min: 15, align: 'left', col: '#3a5684' }); pencil(c, b.x + b.w - 26, y + 28, 1, Math.sin(t * 4) * 0.15); } else richText(c, text, b.x + 50, y + 1, b.w - 52 - right, b.h - 4, { max: 17, min: 15 });
  if (right > 20) { K.item(c, 'house', b.x + b.w - 30, y + 24, 24); K.item(c, 'house', b.x + b.w - 16, y + 34, 24); }
}
const hostCard = (c, y, h, en, vi, t, o = {}) => { K.card(c, 8, y, 544, h, { tone: ['#fff8e4', '#6a4420'], r: 14 }); K.stampPortrait(c, POSTIE, 44, y + h / 2, 25, { mood: o.mood || 'happy', t, back: '#bcd2f0' }); if (vi) { K.para(c, en, 80, y + 3, 462, h * 0.42, { max: 17, min: 15, align: 'left' }); K.para(c, vi, 80, y + h * 0.44, 462, h * 0.52, { max: 15, min: 13, align: 'left', col: K.SOFT }); } else K.para(c, en, 80, y + 4, 462, h - 8, { max: 19, min: 15, align: 'left' }); };
const LEAD = { 1: ['Which letter answers this window?', 'Chọn cửa sổ, chọn lá thư trả lời, rồi bấm đi.'], 2: ['Which letter is right for two windows?', 'Tìm lá hợp hai nhà, để dành cho nhà không có lá nào khác.'], 3: ['A friend or not? The words will tell you.', 'Bạn bè thì nói thoải mái, người lớn thì nói lịch sự.'] };

function drawChoose(c, g, t) {
  street(c); if (g.street.dark) { K.box(c, 0, 0, 560, 560, 0, 'rgba(8,11,32,.55)', null); K.stars(c, 560, 290, 18, t); } for (let i = 0; i < 4; i++) drawWindow(c, g, i, t);
  K.box(c, 8, 266, 470, 27, 10, 'rgba(14,20,48,.78)', null); const list = Array.from({ length: S.LETTERS }, (_, i) => g.marks[i] || (i === g.marks.length && !g.trial ? 'now' : ''));
  if (g.trial) K.label(c, 'Thử trước, chưa tính điểm', 243, 280, 16, PALE); else { K.label(c, g.bonus ? 'Thư hoả tốc' : g.second ? 'Chuyến thư bù' : g.at === 1 ? 'Phố 1' : g.street.dark ? 'Phố 2 · mất điện' : 'Phố 2', 22, 280, 15, PALE, { align: 'left', max: 122 }); K.steps(c, 178, 280, list, 38, 7); }
  K.hearButton(c, { x: AT.hear.x + 8, y: AT.hear.y + 2, w: 52, h: 26 }, noEnglishVoice()); K.box(c, 279, 294, 2, 194, 1, 'rgba(255,240,200,.12)', null);
}
function drawBag(c, g, t) {
  for (let i = 0; i < g.bag.length; i++) if (g.note !== i) drawLetter(c, g, i, t); if (g.bag[g.note]) drawLetter(c, g, g.note, t);
  const ready = g.bag[g.note] && g.wins[g.sel], empty = ready && S.textOf(g.bag[g.note]) === null;
  K.button(c, AT.go, empty ? 'Write!' : 'Go!', { key: 'Enter', tone: 'green', px: 23, state: g.press === 'go' ? 'pressed' : ready ? 'normal' : 'off' });
  if (ready && !empty) vanSide(c, AT.go.x + 44, AT.go.y + AT.go.h / 2 - 2 + (g.press === 'go' ? 4 : 0), 38);
  const [en, vi] = g.tip ? [g.tip.en, g.tip.vi] : LEAD[g.level === 2 && !g.bag.some((n) => n.two) ? 1 : g.level]; hostCard(c, 492, 60, en, vi, t);
  const h = g.guide && g.guide(); if (h) K.hand(c, h.x + h.w * 0.72, h.y + h.h * 0.5 + Math.sin(t * 5) * 4, 1);
}
/** The small van from the side: on the button, on the map, at the end. */
export function vanSide(c, x, y, s) { if (P.has('co_side')) { K.at(c, x, y, { s: s / 100 }, () => P.pic(c, 'co_side')); return; } K.at(c, x, y, { s: s / 100 }, () => { K.box(c, -46, -26, 60, 52, 8, '#d8402e'); K.shape(c, () => { c.moveTo(14, -14); c.lineTo(32, -12); c.lineTo(46, 6); c.lineTo(46, 26); c.lineTo(14, 26); }, '#e8584a'); K.poly(c, [[19, -8], [29, -7], [38, 6], [19, 6]], '#cfe9f8'); K.box(c, -34, -13, 30, 20, 3, '#fff6dc'); K.line(c, [[-34, -13], [-19, -1], [-4, -13]], K.INK, 2.4); for (const q of [-26, 26]) { K.oval(c, q, 27, 11, 11, '#2a2a36'); K.oval(c, q, 27, 4.5, 4.5, '#cfd6e2', null); } }); }

// ---------------------------------------------------------------- the letter that is written again
function drawWrite(c, g, t) {
  const n = g.bag[g.note]; if (!n) return; K.card(c, 4, 294, 552, 48, { tone: ['#fffdf2', '#c4781a'], r: 12 }); const slots = [0, 1, 2].map((r) => n.chosen[r] || '. . . . .');
  K.para(c, slots.join(' '), 40, 297, 500, 42, { max: 20, min: 15 }); pencil(c, 24, 318, 1, Math.sin(t * 5) * 0.12);
  for (let r = 0; r < 3; r++) { const open = r <= n.chosen.length, now = r === g.writeRow && open; if (now) K.box(c, 4, AT.piece(r, 0).y - 3, 552, 50, 14, 'rgba(255,220,120,.45)', '#ffcf4a', 2.6); for (let k = 0; k < 2; k++) { const s = n.pieces[r][k], on = n.chosen[r] === s; K.button(c, AT.piece(r, k), s, { tone: on ? 'orange' : 'cream', px: 18, key: now ? String(k + 1) : '', state: open ? (on ? 'pressed' : 'normal') : 'off' }); } }
  K.button(c, AT.back, 'Để sau', { tone: 'stone', px: 17 }); K.button(c, AT.done, 'Write it!', { key: 'Enter', tone: 'green', px: 21, state: g.press === 'done' ? 'pressed' : n.chosen.length === 3 ? 'normal' : 'off' });
  K.box(c, 164, 500, 156, 46, 12, 'rgba(14,20,46,.78)', null); K.para(c, g.tip ? g.tip.vi : 'Chọn đủ 3 mảnh', 170, 502, 144, 42, { max: 15, min: 12, col: g.tip ? '#ffd84a' : PALE });
}

// ---------------------------------------------------------------- somebody reads the letter
const near = K.layer(560, 560, (c) => { front.draw(c); K.box(c, 96, 118, 368, 300, 16, '#6c4030', K.INK, 3); K.box(c, 112, 134, 336, 268, 10, '#ffd98a', K.INK, 3); K.box(c, 118, 140, 324, 96, 8, '#ffe9b4', null); K.box(c, 82, 404, 396, 22, 6, '#9a6238', K.INK, 3); });
function drawRead(c, g, t, fx) {
  const r = g.last, w = r.w, ok = r.ok; if (!P.scene(c, 'lantern_courier_window')) near.draw(c); lamp(c, 280, 250, 1.5, 0.28 + Math.sin(t * 2) * 0.03);
  const k = K.pop(K.clamp(g.t / 0.45)), puzzled = !ok, hop = ok && g.t < 1.6 ? Math.abs(Math.sin(g.t * 7)) * 0.16 : 0;
  K.inside(c, () => c.rect(116, 120, 328, 284), () => K.person(c, w.who[0], 280, 498, 268, { t, mood: g.t < 0.5 ? 'oh' : ok ? 'glad' : 'think', arm: ok ? 'up' : 'think', hop, lean: puzzled ? Math.sin(t * 2) * 0.03 : 0 }));
  if (ok && g.t > 0.4) for (let i = 0; i < 3; i++) { const q = (g.t * 0.55 + i * 0.33) % 1; c.globalAlpha = 1 - q; K.heart(c, 170 + i * 110 + Math.sin(g.t * 3 + i) * 8, 300 - q * 110, 9); c.globalAlpha = 1; } if (!ok) K.label(c, '?', 356 + Math.sin(t * 3) * 3, 196, 54, '#c0401e', { halo: '#fff4d0' });
  fx.draw(c);
  // what was said yesterday, and the letter that has come
  K.card(c, 10, 8, 540, 58, { tone: ['#fff4d6', '#6a4420'], r: 13 }); K.label(c, `${w.who[1]}:`, 22, 22, 15, '#8a4a1a', { align: 'left', max: 200 }); richText(c, w.text, 22, 29, 446, 34, { max: 18, min: 15, marks: ok && !r.stuck ? [] : [r.mark || w.mark] }); hearAt(c);
  K.at(c, 280, 98, { s: Math.max(0.02, k), r: -0.012 }, () => { K.card(c, -252, -28, 504, 54, { tone: r.wet ? ['#d3e4f6', '#4a78a8'] : ['#ffffff', ok ? '#2a8a3e' : '#c0501e'], r: 10 }); STAMP.draw(c, 208, -22, 0.9); richText(c, r.text, -238, -25, 440, 46, { max: 20, min: 15, marks: ok ? [] : [r.noteMark], style: 'line' }); if (r.wet) for (const [x, y] of [[-200, 18], [40, -20], [150, 16]]) K.oval(c, x, y, 7, 5, 'rgba(110,160,220,.5)', null); });
  // what the person says, the reason, and what is next
  const e = K.ease(K.clamp((g.t - 0.25) / 0.3)), vi = ok && !r.stuck ? (g.trial ? '' : r.wet ? 'Đúng rồi! Nhưng lá thư bị ướt: lần sau tránh vũng nước nhé.' : g.bonus ? 'Thư hoả tốc tới nơi rồi!' : g.second ? 'Giao lại thành công!' : 'Đúng và khô ráo!') : r.vi, fix = r.fix; K.at(c, 0, (1 - e) * 60, { a: e }, () => {
    const Y = ok && !r.stuck ? 446 : 412; K.card(c, 10, Y, 540, 552 - Y, { tone: ok ? ['#f0fbe6', '#2a8a3e'] : ['#fff3e6', '#c0501e'], r: 16 }); K.poly(c, [[262, Y + 2], [280, Y - 16], [298, Y + 2]], ok ? '#f0fbe6' : '#fff3e6', null); K.line(c, [[262, Y], [280, Y - 16], [298, Y]], ok ? '#2a8a3e' : '#c0501e', 3);
    K.para(c, r.line, 26, Y + 5, 508, 46, { max: 21, min: 15, align: 'left' }); K.para(c, fix ? `${vi} Lá thư đúng: “${fix}”` : vi, 26, Y + 53, ok && !r.stuck ? 286 : 356, 494 - Y, { max: 16, min: 13, align: 'left', col: K.SOFT });
    if (r.points > 0) K.label(c, ok ? `+${r.points}đ` : `tem +${r.points}đ`, ok && !r.stuck ? 350 : 470, ok && !r.stuck ? 521 : 474, 19, '#2a7a34'); if (g.shown && g.shown.min <= 0) K.button(c, AT.next, 'Next', { key: 'Enter', tone: ok ? 'green' : 'orange', px: 20 });
  });
}

// ---------------------------------------------------------------- the surprises of street 2
function drawEvent(c, g, t, fx) {
  const e = g.ev, k = g.t, face = e.kind === 'turn' ? g.wins[e.i].who[0] : POSTIE; drawChoose(c, g, t);
  if (e.kind === 'wind') { for (let i = 0; i < 9; i++) { const x = ((k * 420 + i * 131) % 760) - 100, y = 306 + (i * 67) % 236 + Math.sin(k * 4 + i) * 12; K.bend(c, [x, y], [x + 46, y - 16], [x + 92, y], 'rgba(226,238,255,.75)', 3.2); K.at(c, x - 20, y + 14, { r: k * 5 + i }, () => K.oval(c, 0, 0, 10, 5, ['#d8863a', '#c0502e', '#e0b040'][i % 3], K.INK, 1.6)); } const q = K.clamp(k / 2.3), x = 70 + q * 640, y = 420 - Math.sin(q * 9) * 62 - q * 30; K.at(c, x, y, { r: k * 3 }, () => { K.box(c, -40, -24, 80, 48, 6, '#fffaf0', K.INK, 2.6); K.line(c, [[-38, -22], [0, 6], [38, -22]], K.INK, 2.4); }); K.at(c, x - 90, y + 40 + Math.sin(k * 8) * 10, { r: -0.2 }, () => (P.has('co_cat1') ? P.pic(c, Math.floor(k * 8) % 2 ? 'co_cat1' : 'co_cat2', 0, 0, 1.5, { col: '#f0a850' }) : K.animal(c, 'cat', 0, 30, 84, { t }))); }
  if (e.kind === 'dark') { const f = k < 0.9 ? (Math.sin(k * 40) > 0 ? 0.65 : 0.1) : Math.min(0.72, k); K.box(c, 0, 0, 560, 560, 0, `rgba(5,7,24,${f})`, null); }
  if (e.kind === 'turn') { const b = AT.window(e.i); c.save(); c.globalAlpha = 0.5 + Math.sin(t * 8) * 0.3; K.box(c, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 18, null, '#ffcf4a', 7); c.restore(); drawWindow(c, g, e.i, t); }
  const y = e.kind === 'turn' ? 312 : 300, q = K.pop(K.clamp((k - e.show) / 0.35)); if (k > e.show) K.at(c, 280, y + 88, { s: Math.max(0.02, q) }, () => K.at(c, -280, -y - 88, {}, () => { K.card(c, 40, y, 480, 176, { r: 18, lw: 4 }); K.stampPortrait(c, face, 92, y + 62, 34, { mood: 'oh', t, back: '#bcd2f0' }); K.para(c, e.en, 140, y + 8, 368, 62, { max: 22, min: 16, align: 'left' }); K.para(c, e.vi, 140, y + 70, 366, 54, { max: 17, min: 14, align: 'left', col: K.SOFT }); if (k > e.show + 1.2) K.button(c, { x: 330, y: y + 122, w: 176, h: 46 }, 'OK', { key: 'Enter', tone: 'green', px: 19 }); }));
}

// ---------------------------------------------------------------- the end, the map, the idea cards
const village = K.layer(560, 560, (c) => {
  K.sky(c, 560, 360, '#141c40', '#2c3a70', '#5a5c96'); K.moon(c, 470, 110, 26); K.hills(c, 560, 270, 26, '#24335e', { seed: 1 }); c.fillStyle = '#2b3a5c'; c.fillRect(0, 300, 560, 260); K.shape(c, () => { c.moveTo(-10, 420); c.quadraticCurveTo(200, 330, 570, 350); c.lineTo(570, 440); c.quadraticCurveTo(240, 420, -10, 540); }, '#56628c', K.INK, 2.4);
  [[60, 296, 108], [180, 286, 92], [330, 282, 104], [470, 296, 116]].forEach(([x, y, s]) => { K.item(c, 'house', x, y - s * 0.45 + 20, s); K.box(c, x - 10, y - 22, 14, 16, 3, '#ffd678', K.INK, 2); });
});
const lampsAt = [[120, 330], [270, 318], [420, 322]];
/** The village at night: the ground of the map and of the end. */
export function scene(c, t) {
  if (!P.scene(c, 'lantern_courier_map')) { village.draw(c); for (const [x, y] of lampsAt) { K.line(c, [[x, y + 40], [x, y - 14]], '#1a2240', 5); lamp(c, x, y - 18, 0.45, 0.9); } }
  K.stars(c, 560, 120, 26, t); const k = (t * 0.045) % 1.25, x = -60 + k * 620; if (x < 620) { const y = 322 - Math.sin(k * 2.2) * 10; vanSide(c, x, y, 46); glowAt(c, x + 34, y + 6, 26, '255,232,160', 0.55); }
}
export function drawOver(c, g, t, fx) {
  scene(c, t); K.veil(c, 560, 560, 0.18); const r = g.result, wins = g.guests ? [] : g.streets.flatMap((s) => s.wins).slice(0, 8), happy = g.guests || wins.filter((w) => w.state === 'right' || w.state === 'late');
  happy.slice(0, 7).forEach((w, i) => { const n = Math.min(7, happy.length), x = 280 + (i - (n - 1) / 2) * 76; K.stampPerson(c, w.who[0], x, 520 + (i % 2) * 12, 104, { mood: 'glad', arm: i % 2 ? 'up' : 'wave', hop: Math.max(0, Math.sin(t * 4 + i * 1.3)) * 0.16 }); }); fx.draw(c);
  levelEnd(c, g.levelRow, { title: r.goal ? 'Good night, village!' : 'Nearly there!', line: g.endLine || (r.goal ? `${g.right} of ${S.LETTERS} letters right the first time!` : `${g.right} of ${S.LETTERS} right the first time. You need ${S.NEED}!`), mask: levelMask(r), pts: g.pts, k: g.endT / 0.35, t });
}
export const mini = (c, look, x, y, s) => { K.box(c, x - 34 * s, y - 40 * s, 68 * s, 80 * s, 7, '#5a3420', K.INK, 2.4); K.box(c, x - 29 * s, y - 35 * s, 58 * s, 70 * s, 5, '#ffd98a', null); K.inside(c, () => c.rect(x - 29 * s, y - 35 * s, 58 * s, 70 * s), () => K.stampPerson(c, look, x, y + 84 * s, 106 * s, {})); };
export const note = (c, s, x, y, w, h, { on = true, px = 17, r = 0 } = {}) => K.at(c, x + w / 2, y + h / 2, { r }, () => { K.box(c, -w / 2, -h / 2 + 4, w, h, 7, 'rgba(8,12,34,.4)', null); K.box(c, -w / 2, -h / 2, w, h, 7, '#fffdf4', on ? K.C.good : '#8a5a34', 2.8); K.para(c, s, -w / 2 + 6, -h / 2 + 2, w - 12, h - 4, { max: px, min: 15 }); });
export const dusk = K.layer(420, 168, (c) => { K.sky(c, 420, 168, '#1c2750', '#33447e', '#4a5688'); K.stars(c, 420, 90, 24); c.fillStyle = '#39456e'; c.fillRect(0, 140, 420, 28); });
export const IDEAS = [
  (c, t) => { dusk.draw(c); mini(c, 'lily', 52, 84, 1.12); K.bubble(c, 98, 16, 142, 54, 88, 66); K.para(c, "I'm sorry I broke your cup.", 104, 19, 130, 48, { max: 17, min: 15 }); note(c, 'Never mind.', 260, 26, 142, 40, { r: Math.sin(t * 3) * 0.03 }); K.tick(c, 402, 26, 13); note(c, 'I like tea.', 260, 98, 142, 40, { on: false }); K.cross(c, 402, 98, 12); K.arrow(c, 244, 122, 11, 'left', '#8a93b8'); vanSide(c, 150 + Math.sin(t) * 14, 122, 62); },
  (c, t) => { dusk.draw(c); mini(c, 'tom', 48, 62, 0.95); mini(c, 'zoe', 372, 62, 0.95); note(c, 'Yes, of course.', 138, 20, 144, 38, { r: Math.sin(t * 3) * 0.03 }); K.arrow(c, 112, 40, 12, 'left'); K.arrow(c, 308, 40, 12, 'right'); note(c, "It's on my desk.", 138, 76, 144, 38, { on: false }); K.arrow(c, 112, 96, 12, 'left'); K.cross(c, 308, 96, 12); K.box(c, 8, 114, 92, 40, 8, '#fff4d6', K.INK, 2); K.para(c, 'Your ruler?', 10, 115, 88, 38, { max: 16, min: 15 }); K.box(c, 320, 114, 94, 40, 8, '#fff4d6', K.INK, 2); K.para(c, 'Can I go?', 322, 115, 90, 38, { max: 16, min: 15 }); vanSide(c, 210, 136, 50); },
  (c, t) => { dusk.draw(c); mini(c, 'ben', 52, 82, 1.1); mini(c, 'woman', 368, 82, 1.1); note(c, 'Thanks! Cool!', 100, 28, 124, 40, { r: Math.sin(t * 3) * 0.03 }); note(c, 'Thank you so much.', 196, 88, 126, 48, { r: -Math.sin(t * 3) * 0.03 }); K.arrow(c, 112, 86, 12, 'left'); K.arrow(c, 304, 66, 12, 'right'); },
];
/** The painter of the board: draw(c, t). */
export function painter(g) {
  P.want(FIG); for (const n of ['street', 'road', 'window', 'map']) P.scene({ drawImage() {} }, 'lantern_courier_' + n); const fx = new K.Fx(); let last = 0, was = '', hit = 0;
  return (c, t) => {
    const dt = K.clamp(t - last, 0, 0.1); last = t; fx.update(dt);
    if (was !== g.stage) { was = g.stage; if (g.stage === 'read' && g.last.ok) { fx.confetti(150, 330, 14, 0.9); fx.confetti(410, 330, 14, 0.9); } if (g.stage === 'over' && g.result.goal) { fx.confetti(60, 420, 18); fx.confetti(500, 420, 18); } }
    if (g.stage === 'drive' && g.hit && g.hitT < 0.06 && hit !== g.drive.t) { hit = g.drive.t; const x = g.drive.x; if (g.hit === 'splash') fx.splash(x, 410, 16, '#9fc8ff', 1.2); else if (g.hit === 'bump') { fx.puff(x, 400, 7, '#cfd6ea', 40); for (let i = 0; i < 6; i++) fx.add({ kind: 'paper', x, y: 400, vx: (Math.random() - 0.5) * 260, vy: -160 - Math.random() * 120, g: 330, life: 1.1, r: 9, spin: 8, a: i, col: '#fffaf0' }); } else fx.word('+1', x + [-26, 0, 26][g.drive.stamps % 3], 384, '#ffd84a', 20); }
    if (g.stage === 'drive') { drawDrive(c, g, t, fx); return; } if (g.stage === 'over') { drawOver(c, g, t, fx); return; } if (g.stage === 'start' || !g.wins.length) { street(c); return; } if (g.stage === 'read') { drawRead(c, g, t, fx); return; } if (g.stage === 'event') { drawEvent(c, g, t, fx); return; }
    drawChoose(c, g, t); if (g.stage === 'write') drawWrite(c, g, t); else drawBag(c, g, t);
  };
}
