// (24/12, turn 151) The Card Vault, the board: the room with its candle and door, what the child holds, the three piles, the reading strip, the cards of the events and the end.
// The rules are in ui/deep/vault.js, the single pictures (figures, door, candle, map) in vault_art2.js. Everything that stands still is a K.layer.
import * as K from '../art/kit.js';
import * as P from '../art/pics.js';
import * as S from '../../core/deep/vault.js';
import { richText, hearAt, levelEnd, levelMask } from '../levels.js';
import { noEnglishVoice } from '../speech.js';
import { figure, candle, door, room, hostOf, KEEPER, IDEAS, scene, GOLD, PALE } from './vault_art2.js';
export { hostOf, KEEPER, IDEAS, scene };

const X = [8, 191, 374], W = 178;
const WHY = { lost: 'Hết tim rồi!', wax: 'Hết nến rồi!', key: 'Không còn đủ chìa khoá!', stuck: 'Không lấy được lá nào nữa!' };
export const AT = {
  /* tall: a room without a third row has bigger cards */ top: (i, tall) => ({ x: X[i], y: 198, w: W, h: tall ? 192 : 146 }), low: (i, j, tall) => ({ x: X[i], y: (tall ? 348 : 302) + j * 47, w: W, h: 44 }), panel: { x: 262, y: 8, w: 290, h: 106 }, hold: { x: 262, y: 118, w: 290, h: 72 },
  strip: { x: 8, y: 441, w: 544, h: 66 }, hand: (j) => ({ x: 8 + j * 172, y: 511, w: 168, h: 45 }), take: { x: 360, y: 511, w: 192, h: 45 }, hear: { x: 486, y: 443, w: 66, h: 34 }, hear2: { x: 436, y: 310, w: 48, h: 28 }, skip: { x: 92, y: 452, w: 170, h: 52 }, next: { x: 284, y: 452, w: 184, h: 52 },
};
const EDGE = '#5a3a1e', TONE = { key: '#ffe9a8', bat: '#e4d8f4', ghost: '#e2e8fa', shield: '#d2f0e2', potion: '#fbdce0', doctor: '#e0f0f8', lamp: '#ffe4b4', thief: '#dcdde8', wind: '#d8edf8', dragon: '#dcefc8', gold: '#ffd968', cloak: '#f6d4dc', umbrella: '#d8e2fa', cake: '#fbe4ec', mirror: '#dff2f4', bell: '#fff0b4' };

// ---------------------------------------------------------------- cards
/** One card face, painted once and kept; only the shine of a changed rule moves. */
const FACES = new Map(), PAD = 12;
function face(c, card, b, g, o = {}) {
  const { on = false, n = '', big = false, gold = false, t = 0 } = o, id = `${card.r}${card.v}|${g.band}|${b.w}|${b.h}|${+on}${n}${+big}`; let l = FACES.get(id);
  if (!l) { if (FACES.size > 60) FACES.clear(); l = K.layer(b.w + PAD * 2, b.h + PAD * 2, (d) => paintFace(d, card, { x: PAD, y: PAD, w: b.w, h: b.h }, g, { on, n, big })); FACES.set(id, l); } l.draw(c, b.x - PAD, b.y - PAD);
  if (gold) { const y = b.y - (on && big ? 3 : 0); c.save(); c.globalAlpha = 0.75 + Math.sin(t * 4) * 0.2; K.box(c, b.x - 1, y - 1, b.w + 2, b.h + 2, 12, null, '#ffcf3a', 4); c.restore(); K.star(c, b.x + b.w - 8, y + b.h - 8, 11, GOLD); }
}
/** big: with its text. */
function paintFace(c, card, b, g, { on, n, big }) {
  const kind = S.RULE[card.r].kind, y = b.y - (on && big ? 3 : 0), edge = on ? '#f08a1e' : kind === 'gold' ? '#c8861a' : EDGE; K.box(c, b.x, y + 4, b.w, b.h, 11, 'rgba(14,8,18,.45)', null); K.box(c, b.x, y, b.w, b.h, 11, kind === 'gold' ? '#fff0b0' : '#fffaec', edge, on ? 4 : 2.6);
  if (big) {
    K.inside(c, () => c.roundRect ? c.roundRect(b.x + 2, y + 2, b.w - 4, b.h - 4, 9) : c.rect(b.x + 2, y + 2, b.w - 4, b.h - 4), () => { c.fillStyle = TONE[kind]; c.fillRect(b.x, y, b.w, 34); }); K.line(c, [[b.x + 3, y + 34], [b.x + b.w - 3, y + 34]], 'rgba(90,58,30,.35)', 1.6);
    figure(c, kind, b.x + 27, y + 18, 42); K.label(c, S.NAME[kind], b.x + 52, y + 18, 17, '#5a3414', { align: 'left', max: b.w - 86 }); if (n) K.keycap(c, n, b.x + b.w - 19, y + 18, 10);
    richText(c, S.textOf(card, g.band), b.x + 9, y + 38, b.w - 15, b.h - 41, { max: b.h > 160 ? 19 : 18, min: 15 });
  } else {
    K.inside(c, () => c.rect(b.x + 3, y + 3, 44, b.h - 6), () => { c.fillStyle = TONE[kind]; c.fillRect(b.x, y, 48, b.h); }); figure(c, kind, b.x + 25, y + b.h / 2, 38); K.label(c, S.NAME[kind], b.x + 54, y + b.h / 2 + 1, 16, '#5a3414', { align: 'left', max: b.w - 84 });
  }
}
const changed = (g, card) => g.st.gold && S.RULE[g.st.gold].gold[0] === S.RULE[card.r].kind;
function piles(c, g, t) {
  for (let i = 0; i < 3; i++) {
    const p = g.deal.piles[i]; if (!p) continue; const from = g.st.p[i], left = p.length - from; if (!left) { const b = AT.top(i, g.tall); K.box(c, b.x, b.y, b.w, b.h, 11, 'rgba(20,12,28,.35)', 'rgba(255,230,180,.35)', 2); K.label(c, 'hết bài', b.x + b.w / 2, b.y + b.h / 2, 16, 'rgba(255,236,200,.7)'); continue; }
    for (let j = left - 1; j >= 1; j--) { const b = AT.low(i, j, g.tall), on = !!g.sel && g.sel.i === i && g.sel.j === j, read = g.isRead(i, j), card = p[from + j]; face(c, card, b, g, { on, gold: changed(g, card), t }); if (read) K.tick(c, b.x + b.w - 17, b.y + b.h / 2, 9); else { K.oval(c, b.x + b.w - 17, b.y + b.h / 2, 11, 11, '#fff3cf', '#c8963a', 2); K.label(c, '?', b.x + b.w - 17, b.y + b.h / 2 + 1, 16, '#8a5a1a'); } }
    const flying = g.phase === 'fly' && g.last.m === i && g.last.ev.no, b = AT.top(i, g.tall), x = flying ? K.shake(g.t / 0.6, 8) : 0; face(c, p[from], { ...b, x: b.x + x }, g, { on: !!g.sel && g.sel.i === i && g.sel.j === 0, n: String(i + 1), big: true, gold: changed(g, p[from]), t }); if (flying) K.cross(c, b.x + b.w / 2, b.y + b.h / 2, 30, true, g.t / 0.2);
  }
}
/** The card that has just been taken goes to the door side and disappears. */
function flying(c, g) { if (g.phase !== 'fly' || g.last.ev.no) return; const m = g.last.m, a = m < 3 ? AT.top(m, g.tall) : AT.hand(m - 3), k = K.ease(K.clamp(g.t / 0.55)), kept = g.last.ev.kept, to = kept ? AT.hand(g.st.hand.length - 1) : { x: 330, y: 120, w: 150, h: 60 }, x = a.x + a.w / 2 + (to.x + to.w / 2 - a.x - a.w / 2) * k, y = a.y + a.h / 2 + (to.y + to.h / 2 - a.y - a.h / 2) * k - Math.sin(Math.PI * k) * 30; K.at(c, x, y, { s: 1 - k * 0.62, a: kept ? 1 : 1 - Math.max(0, k - 0.7) * 3 }, () => face(c, g.last.card, { x: -W / 2, y: -60, w: W, h: 120 }, g, { big: true })); }

// ---------------------------------------------------------------- what the child holds
const chip = (c, x, y, w, on) => K.box(c, x, y, w, 30, 9, on ? '#fff6de' : 'rgba(255,246,222,.18)', on ? '#8a5a2a' : 'rgba(255,236,200,.35)', 2);
function hold(c, g, t) {
  const b = AT.hold, s = g.st, hurt = g.floats.some((f) => f.k === 'h' && f.d < 0 && f.t < 0.6), dx = hurt ? K.shake(g.floats[0].t / 0.6, 6) : 0; K.box(c, b.x, b.y, b.w, b.h, 13, 'rgba(28,18,36,.82)', '#c8963e', 2.2); K.hearts(c, b.x + 22 + dx, b.y + 19, s.h, S.MAX_H, 11.5, hurt ? K.clamp(g.floats[0].t) : 0);
  for (let i = 0; i < g.deal.need; i++) { const x = b.x + b.w - 20 - (g.deal.need - 1 - i) * 29, on = i < s.k; K.oval(c, x, b.y + 19, 13, 13, on ? '#fff0b8' : 'rgba(255,240,200,.12)', on ? '#c8861a' : 'rgba(255,236,200,.5)', 2); figure(c, 'key', x, b.y + 19, 25, { a: on ? 1 : 0.28 }); }
  let x = b.x + 9; const y = b.y + 37; chip(c, x, y, 58, s.s > 0); figure(c, 'shield', x + 16, y + 15, 28, { a: s.s ? 1 : 0.35 }); K.label(c, `× ${s.s}`, x + 41, y + 16, 16, s.s ? K.TEXT : PALE); x += 62; chip(c, x, y, 36, s.l > 0); figure(c, 'lamp', x + 18, y + 15, 28, { a: s.l ? 1 : 0.3 }); x += 40;
  const fx = [[s.safe, 'cloak', s.safe > 1 ? '2' : '1'], [s.dry, 'umbrella', ''], [s.hush, 'bell', ''], [s.two, 'mirror', '× 2']]; for (const [on, k, n] of fx) if (on) { K.box(c, x, y, n ? 54 : 34, 30, 9, '#d8f4d0', '#4a9a4a', 2.2); figure(c, k, x + 17, y + 15, 26); if (n) K.label(c, n, x + 41, y + 16, 15, '#2a5a2a'); x += n ? 58 : 38; }
  for (const q of s.later) { const k = q.k ? 'key' : q.s ? 'shield' : q.h === -2 ? 'dragon' : 'bat', bad = q.h < 0; if (x > b.x + b.w - 52) break; K.box(c, x, y, 50, 30, 9, bad ? '#ffd8cc' : '#fff0b8', bad ? '#c8503a' : '#c8861a', 2.2); figure(c, k, x + 15, y + 15, 25); K.label(c, `${q.n}`, x + 38, y + 16, 16, bad ? '#a03020' : '#7a4a10'); x += 54; }
}
const WHERE = { h: [330, 134], s: [300, 168], l: [352, 168], k: [505, 134] };
function floats(c, g) { for (const f of g.floats) { if (f.t > 1.5 || f.k === 'later') continue; const [x, y] = f.k === 'w' ? [52, 176 - Math.max(0, g.deal.wax - g.st.cost) * 15 - 30] : WHERE[f.k], k = K.clamp(f.t / 1.5), bad = f.d < 0; if (f.k === 'w' && f.d > -2) continue; K.at(c, x, y - k * 22, { a: K.clamp((1.5 - f.t) * 3), s: K.pop(K.clamp(f.t * 5)) }, () => { K.box(c, -19, -14, 38, 28, 10, bad ? '#e0503a' : '#4a9a4a', '#ffffff', 2.4); K.label(c, `${bad ? '−' : '+'}${Math.abs(f.d)}`, 0, 1, 18, '#ffffff'); }); } }

// ---------------------------------------------------------------- the wall on the right: the rule of the room, the golden rule, or the host
function panel(c, g, t) {
  const b = AT.panel, sign = g.deal.sign && g.phase !== 'event', gold = g.st.gold && S.RULE[g.st.gold].short;
  if (sign) { const h = gold ? 74 : b.h, k = g.signT > 0 ? 0.5 + 0.5 * Math.sin(t * 9) : 0; K.box(c, b.x, b.y + 4, b.w, h, 9, 'rgba(14,8,18,.5)', null); K.box(c, b.x, b.y, b.w, h, 9, '#e9dfcb', k ? '#ff9a2a' : '#7a6248', k ? 4 : 3); for (const q of [9, b.w - 9]) K.oval(c, b.x + q, b.y + 9, 3, 3, '#a88a5a', '#5a4630', 1.2); richText(c, S.SIGN[g.deal.sign][g.band], b.x + 14, b.y + 5, b.w - 26, h - 10, { max: 18, min: 15, align: 'center' }); if (gold) goldRule(c, g, b.x, b.y + 78, b.w, 28); return; }
  if (gold) { goldRule(c, g, b.x, b.y + 62, b.w, 44); } const h = gold ? 58 : 78, y = b.y + (gold ? 0 : 12); K.box(c, b.x + 58, y, b.w - 58, h, 13, '#fff8e6', EDGE, 2.4); K.poly(c, [[b.x + 60, y + h * 0.4], [b.x + 47, y + h * 0.56], [b.x + 60, y + h * 0.68]], '#fff8e6', EDGE, 2.4); c.fillStyle = '#fff8e6'; c.fillRect(b.x + 59.4, y + h * 0.42, 3, h * 0.25); K.stampPortrait(c, g.host.look, b.x + 26, y + h * 0.55, 25, { t, mood: g.phase === 'open' ? 'glad' : g.phase === 'lost' ? 'oh' : g.t < 1.8 && g.phase === 'play' ? 'talk' : 'happy', back: '#e8d4b0' }); K.para(c, g.speech, b.x + 68, y + 3, b.w - 78, h - 6, { max: 18, min: 15 });
}
function goldRule(c, g, x, y, w, h) { K.box(c, x, y + 3, w, h, 10, 'rgba(14,8,18,.45)', null); K.box(c, x, y, w, h, 10, '#ffe28a', '#c8861a', 2.8); K.star(c, x + 20, y + h / 2, 11, '#fff6c8', '#c8861a', 2); K.para(c, S.RULE[g.st.gold].short, x + 36, y + 1, w - 42, h - 2, { max: 17, min: 15, col: '#5a3408' }); }

// ---------------------------------------------------------------- the strip where a card is read, and the row under it
function strip(c, g, t) {
  const b = AT.strip, sel = g.cardAt(), tip = g.tip, last = g.last; K.box(c, b.x, b.y + 3, b.w, b.h, 13, 'rgba(14,8,18,.45)', null);
  const lay = (tone, edge) => K.box(c, b.x, b.y, b.w, b.h, 13, tone, edge, 2.6), two = (en, vi, x, w, marks = [], bad = false) => { richText(c, en, x, b.y + 4, w, vi ? 36 : b.h - 8, { max: vi ? 17 : 19, min: 15, marks }); if (vi) K.para(c, vi, x, b.y + 41, b.w - (x - b.x) - 10, 21, { max: 15, min: 12, align: 'left', col: bad ? '#a03a1e' : K.SOFT }); };
  if (tip) { lay('#fff8e4', '#c8861a'); K.stampPortrait(c, g.host.look, b.x + 32, b.y + b.h / 2, 23, { t, back: '#e8d4b0' }); two(tip.en, tip.vi, b.x + 64, b.w - 130); } else if (sel) { const kind = S.RULE[sel.r].kind; lay('#fffdf4', '#f08a1e'); K.box(c, b.x + 5, b.y + 5, 54, b.h - 10, 9, TONE[kind], null); figure(c, kind, b.x + 32, b.y + b.h / 2, 50); two(S.textOf(sel, g.band), '', b.x + 68, b.w - 134); }
  else if (last && g.phase !== 'open') { const kind = S.RULE[last.card.r].kind; lay(last.mixed ? '#fff2cc' : last.bad ? '#ffeade' : '#effae2', last.mixed ? '#d8962a' : last.bad ? '#d8603a' : '#5a9a48'); K.box(c, b.x + 5, b.y + 5, 54, b.h - 10, 9, TONE[kind], null); figure(c, kind, b.x + 32, b.y + b.h / 2, 46); two(last.sign ? S.SIGN[g.deal.sign][g.band] : S.textOf(last.card, g.band), last.vi, b.x + 68, b.w - 134, last.mark, last.bad && !last.mixed); }
  else { lay('#fff8e4', EDGE); two('Tap a card to read it. Reading is free!', g.level > 2 ? 'Lấy một lá thì nến cháy một mẩu. Dùng lá để dành thì nến không cháy.' : 'Chạm lá nào cũng đọc được, đọc không mất gì. Lấy một lá thì nến cháy một mẩu.', b.x + 16, b.w - 84); }
  K.hearButton(c, { x: b.x + b.w - 56, y: b.y + 5, w: 48, h: 26 }, noEnglishVoice());
}
function bottom(c, g, t) {
  if (g.level > 2) for (let j = 0; j < 2; j++) { const b = AT.hand(j), card = g.st.hand[j], hide = g.phase === 'fly' && g.last.ev.kept && j === g.st.hand.length - 1; if (!card || hide) { K.box(c, b.x, b.y, b.w, b.h - 2, 11, 'rgba(28,18,36,.55)', 'rgba(255,232,190,.5)', 2); K.label(c, 'để dành', b.x + b.w / 2, b.y + b.h / 2, 15, 'rgba(255,236,204,.75)'); continue; } face(c, card, { ...b, h: b.h - 3 }, g, { on: !!g.sel && g.sel.hand === j, t }); K.keycap(c, String(4 + j), b.x + b.w - 18, b.y + b.h / 2 - 1, 10); }
  else { K.box(c, 8, 511, 346, 43, 12, 'rgba(28,18,36,.7)', 'rgba(255,232,190,.35)', 2); if (g.trial) K.label(c, 'Thử trước, chưa tính điểm', 181, 533, 17, PALE); else { K.label(c, `Phòng ${g.room}`, 24, 533, 16, PALE, { align: 'left' }); K.steps(c, 118, 533, rooms(g), 40, 8); } }
  const sel = g.cardAt(), under = sel && g.sel.j > 0, hand = sel && g.sel.hand !== undefined; K.button(c, AT.take, under ? 'Read only' : hand ? 'Play it!' : 'Take it!', { key: under ? '' : 'Enter', tone: hand ? 'blue' : 'green', px: 21, state: g.press === 'take' ? 'pressed' : sel && !under && g.phase === 'play' ? 'normal' : 'off' });
}
const rooms = (g) => Array.from({ length: S.LETTERS }, (_, i) => g.marks[i] || (i === g.room - 1 ? 'now' : ''));

// ---------------------------------------------------------------- the cards over the room
const more = (c, b, s, ready, tone = 'green') => K.button(c, b, s, { key: 'Enter', tone, px: 21, state: ready ? 'normal' : 'off' });
function eventCard(c, g, t) {
  const e = g.ev, k = K.pop(K.clamp(g.t / 0.3)); K.veil(c, 560, 560, 0.5 * K.clamp(g.t / 0.2)); K.at(c, 280, 290, { s: Math.max(0.02, k) }, () => K.at(c, -280, -290, {}, () => {
    K.card(c, 56, 116, 448, 340, { r: 22, lw: 4 }); K.ribbon(c, e.last ? 'The last door' : e.kind === 'gold' ? 'A golden card!' : 'A rule on the wall', 280, 118, { px: 23, col: e.kind === 'gold' ? '#d8901e' : K.C.orange });
    if (e.kind === 'gold') { const b = { x: 176, y: 152, w: 208, h: 146 }; for (let i = 0; i < 10; i++) { const a = i * 0.628 + t * 0.4; K.poly(c, [[280, 224], [280 + Math.cos(a) * 140, 224 + Math.sin(a) * 84], [280 + Math.cos(a + 0.24) * 140, 224 + Math.sin(a + 0.24) * 84]], 'rgba(255,214,90,.3)', null); } face(c, e.card, b, g, { big: true, t }); } else if (e.kind === 'sign') { K.box(c, 84, 154, 392, 142, 12, '#e9dfcb', '#7a6248', 3.4); for (const x of [96, 464]) for (const y of [166, 284]) K.oval(c, x, y, 3.4, 3.4, '#a88a5a', '#5a4630', 1.2); richText(c, e.sign, 104, 160, 352, 130, { max: 23, min: 18, align: 'center' }); } else for (let i = 0; i < 3; i++) { const x = 180 + i * 100; K.oval(c, x, 224, 40, 40, '#d8a450', EDGE, 3); K.oval(c, x, 224, 30, 30, '#5a3a24', null); figure(c, 'key', x, 224 + Math.sin(t * 3 + i) * 3, 50); }
    K.stampPortrait(c, g.host.look, 100, 344, 25, { t, mood: g.t < 2 ? 'talk' : 'happy', back: '#e8d4b0' }); K.para(c, e.en, 134, 312, 288, 30, { max: 18, min: 15, align: 'left' }); K.para(c, e.vi, 134, 342, 346, 44, { max: 16, min: 13, align: 'left', col: K.SOFT }); K.hearButton(c, AT.hear2, noEnglishVoice()); more(c, { x: 200, y: 394, w: 160, h: 50 }, 'OK', g.t > 1.2);
  }));
}
function lostCard(c, g, t) {
  const l = g.lost, k = K.pop(K.clamp(g.t / 0.35)); K.veil(c, 560, 560, 0.55 * K.clamp(g.t / 0.3)); K.at(c, 280, 330, { s: Math.max(0.02, k) }, () => K.at(c, -280, -330, {}, () => {
    K.card(c, 40, 200, 480, 318, { r: 22, lw: 4 }); K.stampPortrait(c, g.host.look, 88, 246, 28, { t, mood: 'oh', back: '#ffe2a0' }); K.para(c, l.en, 128, 214, 376, 34, { max: 20, min: 16, align: 'left' }); K.label(c, `${WHY[l.end] || ''} ${l.card ? 'Lá quyết định là lá này:' : 'Mình thử lại nhé!'}`.trim(), 128, 262, 16, K.SOFT, { align: 'left', weight: 700, max: 376 });
    if (l.card) { K.box(c, 60, 284, 440, 86, 12, '#fffdf4', EDGE, 2.4); K.box(c, 66, 290, 62, 74, 9, TONE[S.RULE[l.card.r].kind], null); figure(c, S.RULE[l.card.r].kind, 97, 327, 54); richText(c, l.ev.br === 'g' ? S.RULE[l.gold || g.st.gold].short : l.ev.no === 'sign' ? S.SIGN[g.deal.sign][g.band] : S.textOf(l.card, g.band), 138, 288, 354, 78, { max: 20, min: 15, marks: l.mark }); K.para(c, l.vi, 60, 374, 440, 60, { max: 17, min: 14, col: '#a03a1e' }); }
    if (g.trial) more(c, { x: 180, y: 452, w: 200, h: 52 }, 'Try again', g.t > 1.1); else if (g.second) more(c, { x: 160, y: 452, w: 240, h: 52 }, 'Show me the way', g.t > 1.1); else { K.button(c, AT.skip, 'Next room', { key: 'N', tone: 'cream', px: 18, state: g.t > 1.1 ? 'normal' : 'off' }); more(c, AT.next, 'Try again', g.t > 1.1); }
  }));
}
function wayCard(c, g, t) {
  K.veil(c, 560, 560, 0.5); K.card(c, 34, 190, 492, 300, { r: 22, lw: 4 }); K.ribbon(c, 'The shortest way', 280, 192, { px: 22, col: K.C.orange }); const n = g.way.length, gap = Math.min(78, 460 / n), x0 = 280 - gap * (n - 1) / 2; let shown = null;
  g.way.forEach((w, i) => { const x = x0 + i * gap, now = Math.floor(g.t / 1.3) % (n + 1) === i, y = 270 - (now ? 5 : 0); if (now) shown = w; K.box(c, x - gap / 2 + 4, y - 36, gap - 8, 72, 10, w.play ? '#d8f4d0' : TONE[S.RULE[w.card.r].kind], now ? '#f08a1e' : EDGE, now ? 4 : 2.2); figure(c, S.RULE[w.card.r].kind, x, y - 6, Math.min(48, gap - 14)); K.label(c, w.play ? 'play' : `chồng ${w.pile + 1}`, x, y + 25, 13, '#5a3414', { max: gap - 12 }); if (i) K.label(c, '›', x - gap / 2, y, 20, EDGE); });
  const w = shown || g.way[n - 1]; K.box(c, 56, 322, 448, 80, 12, '#fffdf4', EDGE, 2); richText(c, S.textOf(w.card, g.band), 72, 326, 416, 72, { max: 20, min: 16, align: 'center' }); more(c, { x: 180, y: 422, w: 200, h: 52 }, g.room < S.LETTERS ? 'Next room' : 'OK', g.t > 1.1);
}
function openCard(c, g, t) {
  const k = K.pop(K.clamp((g.t - 1) / 0.35)); if (g.t < 1) return; K.at(c, 280, 330, { s: Math.max(0.02, k) }, () => K.at(c, -280, -330, {}, () => {
    K.card(c, 76, 262, 408, 150, { r: 20, lw: 4, tone: 'paper' }); K.ribbon(c, 'The door is open!', 280, 264, { px: 23, col: K.C.good }); K.para(c, g.line, 96, 290, 368, 40, { max: 22, min: 17 }); if (!g.trial) { const s = g.second ? `+${g.points} điểm kỷ lục` : `+${g.points} điểm${g.leftNow > 0 ? ` · còn thừa ${g.leftNow} mẩu nến` : ''}`; K.label(c, s, 280, 344, 17, '#7a4a14', { max: 370 }); } else K.label(c, 'Thử xong rồi, giờ vào phòng thật nhé!', 280, 344, 17, '#7a4a14');
    more(c, { x: 200, y: 360, w: 160, h: 44 }, 'Next', g.t > 1.5);
  }));
}
function theEnd(c, g, t) {
  room(c, g.theme); K.veil(c, 560, 560, 0.25); levelEnd(c, g.levelRow, { title: g.result.goal ? 'The vault is open!' : 'Good try!', line: g.result.goal ? S.LINES.end[g.level - 1] : S.LINES.bad, mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t, y: 74 });
  K.card(c, 40, 362, 480, 150, { r: 18, lw: 3 }); K.label(c, 'Behind the doors', 280, 384, 18, '#6a4420'); const n = g.finds.length; g.finds.forEach(([id], i) => { const x = 280 + (i - (n - 1) / 2) * 76, on = g.marks[i] === 'right' || g.found.includes(g.finds[i]); K.box(c, x - 34, 402, 68, 76, 10, on ? '#fff0c4' : '#e4dccc', on ? '#c8963a' : '#b8ac98', 2); if (on) { if (id === 'cat' || id === 'snail') K.animal(c, id, x, 470, 56, { t }); else K.item(c, id, x, 440, 54, { t }); } else K.item(c, 'lock', x, 440, 34); }); K.label(c, `${g.found.length}/${n}`, 280, 494, 15, K.SOFT);
}

/** The next room is not ready yet (a very quick child): the host shuffles the cards. */
function waiting(c, g, t) {
  K.box(c, 90, 210, 380, 96, 16, '#fff8e6', EDGE, 3); K.stampPortrait(c, g.host.look, 138, 258, 32, { t, back: '#e8d4b0' }); K.para(c, 'One moment! I am getting the cards ready.', 182, 218, 276, 80, { max: 21, min: 16 });
  for (let i = 0; i < 3; i++) K.at(c, 220 + i * 60, 370 - Math.abs(Math.sin(t * 4 + i * 0.8)) * 26, { r: Math.sin(t * 3 + i) * 0.12 }, () => { K.box(c, -22, -30, 44, 60, 8, '#8a4a5a', '#ffe2a0', 3); K.star(c, 0, 0, 11, GOLD); });
}

export function painter(g) {
  P.want('b_vault');
  return (c, t) => {
    if (g.over) { theEnd(c, g, t); return; } room(c, g.theme); if (!g.deal) { waiting(c, g, t); return; } const open = g.phase === 'open' ? g.t / 1 : 0, left = Math.max(0, g.deal.wax - g.st.cost), burn = g.phase === 'fly' && g.t < 0.5 ? -1 : 0;
    door(c, 172, 100, 82, { open, locks: g.deal.need, on: Math.min(g.deal.need, g.st.k), t, theme: g.theme, find: g.find && g.find[0] }); candle(c, 46, 176, burn ? left + (g.st.cost - g.last.before.cost) : left, t, { theme: g.theme, burn: burn ? K.clamp(g.t / 0.5) * 0.9 : 0, out: !left && g.phase === 'lost' });
    if (left || g.phase !== 'lost') K.badge(c, left, 82, 178, 13, left < 2 ? K.C.red : '#c8781a'); panel(c, g, t); hold(c, g, t); piles(c, g, t); strip(c, g, t); bottom(c, g, t); flying(c, g); floats(c, g);
    const h = g.guide(); if (h) K.hand(c, h.x + h.w * 0.7, h.y + h.h * 0.55 + Math.sin(t * 5) * 5, 1); if (g.phase === 'event') eventCard(c, g, t); if (g.phase === 'open') openCard(c, g, t); if (g.phase === 'lost') lostCard(c, g, t); if (g.phase === 'way') wayCard(c, g, t);
  };
}
