// (22/12, turn 143) Word Chest, the board of the six locks (section 2.18 of docs/KE_HOACH_MINI_GAME_SAU.md). The rules, the words and the choice of the lock
// stand in core/deep/chest.js, the pictures in ui/deep/chest_art.js. main.js calls chestGame; when it answers null the letter lock of ui/arcade.js opens.
// The story: a small dragon guards the chest and wants to sleep. Five golden pins hold the lock; a mistake or a clue costs one.
import * as K from '../art/kit.js';
import { artOf, passed, calm } from '../art/classic.js';
import { say, inBox } from '../landgames.js';
import { letters, spellable } from '../../core/spell.js';
import * as G from '../../core/deep/chest.js';
import * as A from './chest_art.js';

/** Chests have no levels and no map: main.js opens them with chestGame. */
export const deepGame = null;
export const MAP = {};

const CLUE = { x: 14, y: 130, w: 138, h: 48 }, HEAR = { x: 44, y: 18, w: 176, h: 88 }, SLOW = { x: 230, y: 34, w: 118, h: 58 }, LEVER = { x: 452, y: 392, w: 96, h: 138 }, BUBBLE = { x: 316, y: 124, w: 234, h: 54 };
const HELP = {
  tiles: 'Đọc câu, tìm từ còn thiếu rồi bấm từng chữ theo thứ tự (gõ phím hoặc bấm vào miếng chữ). Sai thì mất một chốt vàng. Phím ? xin gợi ý.',
  twins: 'Chọn chìa viết đúng chính tả: phím 1 2 3, hoặc bấm vào chìa. Gõ cả từ cũng được. Phím ? xin gợi ý.',
  sound: 'Nghe rồi gõ lại từ đó. Space: nghe lại (bao nhiêu lần cũng được). Phím ? xem nghĩa tiếng Việt.',
  rust: 'Có chữ cái bị gỉ thành chữ khác. Bấm vào chữ sai (← → rồi Enter), sau đó gõ chữ đúng. Phím ? xin gợi ý.',
  family: 'Xoay các vòng để ghép từ hợp với câu: ← → chọn vòng, ↑ ↓ xoay, Enter kéo cần. Phím ? xin gợi ý.',
  riddle: 'Đọc câu đố rồi gõ đáp án bằng tiếng Anh. Phím ? xem nghĩa tiếng Việt, bấm nữa thì hiện một chữ.',
};
const { INK } = K, NAME = Object.fromEntries(G.KINDS.map((k, i) => [k, G.LEVELS[i]])), DIAL_NAMES = { 3: ['start', 'middle', 'end'], 2: ['start', 'end'] };

/** o: { card: { id, word, vi, example }, profile, voice, kind: only for tests and pictures }. Gives a game for ui/arcade.js, or null. */
export function chestGame(rnd = Math.random, o = {}) {
  const { card, profile = null, voice = false } = o; if (!card || !card.word || !spellable(card.word)) return null;
  const rank = G.rankOf(profile), region = profile && profile.region, want = o.kind && G.has(o.kind, card, voice || o.kind === 'sound') ? o.kind : G.pickKind(card, profile, voice, rnd), first = !rank.met[want];
  const L = G.makeLock(want, card, rnd, { first, hard: G.knows(profile, card.id) }), kind = L.kind, find = G.FINDS[(rank.n * 5 + String(card.word).length) % G.FINDS.length];
  const g = { title: '🔒 Word Chest', tap: true, help: HELP[kind], card, kind, state: L, lock: L, endT: 0, clock: 0, dead: 0, enterDead: 0, msg: null, news: first && kind !== 'tiles', find, region, pinT: 9, press: null, roll: [], pullT: 1, sayT: -1 };
  const w = L.kind === 'tiles' ? L.tiles : [];
  if (kind === 'tiles') { const cols = Math.min(7, w.length), rows = Math.ceil(w.length / cols); g.size = Math.min(70, Math.floor(500 / cols) - 8); g.tiles = w; g.tileAt = (i) => { const r = Math.floor(i / cols), n = Math.min(cols, w.length - r * cols); return [280 - (n * (g.size + 8)) / 2 + (i % cols) * (g.size + 8) + 4, (rows > 1 ? 390 : 416) + r * (g.size + 10)]; }; }
  if (kind === 'twins') g.keyAt = (i) => { const n = L.holes[Math.min(L.at, L.holes.length - 1)].opts.length, wide = 164; return { x: 280 - (n * (wide + 14) - 14) / 2 + i * (wide + 14), y: 396, w: wide, h: 142 }; };
  if (kind === 'family') { const n = L.dials.length, wide = n > 2 ? 138 : 208; g.dialAt = (k) => ({ x: 12 + k * (wide + 8), y: 392, w: wide, h: 138 }); }
  g.row = rowOf(L);
  const talk = (s, t = 0) => { if (s) g.msg = { s, t: Math.max(2.4, t, 1.3 + s.length * 0.06) }; };
  /** What the rules answered: pins, dragon, words. */
  const after = (res, x = 280, y = A.ROW) => {
    if (res.r === 'none') { talk(res.line); return res; } g.last = { r: res.r, x, y, n: (g.last ? g.last.n : 0) + 1 };
    if (res.r === 'wrong' || res.r === 'reset' || res.r === 'clue') g.pinT = 0; if (res.line) talk(res.line, res.r === 'reset' ? 4 : 0); else if (g.msg && g.last.r === 'ok') g.msg.t = Math.min(g.msg.t, 1.2);
    if (L.done) { g.msg = null; if (voice && kind !== 'sound') say(g, L.kind === 'family' ? L.answer : L.word); } return res;
  };
  const type = (ch) => {
    if (kind === 'tiles') { const i = L.tiles.findIndex((q) => !q.used && q.ch === ch); if (i < 0) return; tile(i); return; }
    g.press = { ch, k: 0 }; const before = L.typed.length; after(G.typeLetter(L, ch), kind === 'rust' ? g.row.cells[Math.max(0, L.cur - 1)]?.x : slotX(g, before), A.ROW);
  };
  const tile = (i) => { const [x, y] = g.tileAt(i), ch = L.tiles[i].ch, before = L.typed.length, res = G.typeLetter(L, ch, i); if (res.r === 'ok' || res.r === 'done') g.fly = { ch, x: x + g.size / 2, y: y + g.size / 2, k: 0, to: before }; after(res, x + g.size / 2, y); };
  const choose = (i) => { const at = L.at, b = g.keyAt(i), res = G.pickKey(L, i); if (res.r !== 'none') { if (L.at !== at) g.dead = 0.4; after(res, b.x + b.w / 2, b.y); } };
  const roll = (k, step) => { const res = G.turn(L, k, step); if (res.r === 'ok') { g.roll[k] = step; g.last = { r: 'turn', n: (g.last ? g.last.n : 0) + 1 }; } };
  const pull = () => { g.pullT = 0; after(G.pull(L), 280, A.ROW); }, listen = (slow) => { g.hearT = 0; say(g, L.word, slow ? 0.55 : 0.85); };
  const help = () => after(G.clue(L), CLUE.x + 60, CLUE.y);
  const closeNews = () => { g.news = false; g.enterDead = 0.35; g.dead = 0.35; if (kind === 'sound') g.sayT = 0.25; };
  if (kind === 'sound' && !g.news) g.sayT = 0.5;
  g.info = () => `Chốt ${L.pins}/5 · Bậc ${rank.rank}${rank.rank < G.KINDS.length || rank.clean < G.RANK_UP ? ` (${Math.min(G.RANK_UP, rank.clean)}/${G.RANK_UP})` : ''}`;
  g.key = (code) => {
    const go = code === 'Enter' || code === 'NumpadEnter' || code === 'Space', m = /^Key([A-Z])$/.exec(code), d = /^(?:Digit|Numpad)([1-9])$/.exec(code);
    if (L.done) { if (go && g.endT > 0.7) g.endT = 99; return; } if (g.news) { if (!go && !m) return; closeNews(); if (go) return; }
    if (m) { type(m[1].toLowerCase()); return; } if (code === 'Slash' || code === 'IntlRo') { help(); return; } if (go && g.enterDead > 0) return; if (kind === 'sound' && go) { listen(false); return; }
    const side = code === 'ArrowRight' ? 1 : code === 'ArrowLeft' ? -1 : 0, up = code === 'ArrowUp' ? -1 : code === 'ArrowDown' ? 1 : 0;
    if (kind === 'twins') { const p = L.holes[L.at]; if (d && p.opts[+d[1] - 1] !== undefined) choose(+d[1] - 1); else if (side) { let i = L.sel; for (let q = 0; q < p.opts.length; q++) { i = i < 0 ? (side > 0 ? 0 : p.opts.length - 1) : (i + side + p.opts.length) % p.opts.length; if (!p.out.includes(p.opts[i])) break; } L.sel = i; L.buf = ''; } else if (go) { const at = L.at, res = G.enterKey(L); if (res.r !== 'none') after(res, 280, A.ROW); if (L.at !== at) g.dead = 0.4; } }
    else if (kind === 'rust') { if (side && L.sel < 0) { L.cur = (L.cur + side + L.need.length) % L.need.length; L.run = 0; } else if (go && L.sel < 0) plateAt(L.cur); }
    else if (kind === 'family') { if (side) { const n = L.dials.length; for (let q = 0, k = L.cur; q < n; q++) { k = (k + side + n) % n; if (!L.dials[k].locked) { L.cur = k; break; } } } else if (up) roll(L.cur, up); else if (go) pull(); }
  };
  const plateAt = (i) => { const c = g.row.cells.find((q) => q.letter === i); after(G.tapPlate(L, i), c ? c.x : 280, A.ROW); };
  g.click = (x, y) => {
    if (L.done) { if (g.endT > 0.7) g.endT = 99; return; } if (g.news) { closeNews(); return; } if (g.dead > 0) return; if (inBox(x, y, CLUE)) { help(); g.dead = 0.4; return; }
    if (kind === 'tiles') { for (let i = 0; i < L.tiles.length; i++) { const [a, b] = g.tileAt(i); if (x >= a - 2 && x <= a + g.size + 2 && y >= b - 2 && y <= b + g.size + 2) { if (!L.tiles[i].used) tile(i); return; } } return; }
    if (kind === 'twins') { const n = L.holes[L.at].opts.length; for (let i = 0; i < n; i++) if (inBox(x, y, g.keyAt(i))) { choose(i); return; } return; }
    if (kind === 'family') { if (inBox(x, y, LEVER)) { pull(); return; } for (let k = 0; k < L.dials.length; k++) { const b = g.dialAt(k); if (inBox(x, y, b)) { roll(k, y < b.y + b.h / 2 ? -1 : 1); return; } } return; }
    if (kind === 'sound') { if (inBox(x, y, HEAR)) { listen(false); return; } if (inBox(x, y, SLOW)) { listen(true); return; } }
    if (kind === 'rust' && Math.abs(y - A.ROW) < 30) { let best = null; for (const q of g.row.cells) if (q.letter >= 0 && (!best || Math.abs(q.x - x) < Math.abs(best.x - x))) best = q; if (best && Math.abs(best.x - x) < best.w * 0.75) plateAt(best.letter); return; }
    const b = A.BOARD.find((q) => x >= q.x - 2 && x <= q.x + q.w + 2 && y >= q.y - 3 && y <= q.y + q.h + 3); if (b) type(b.ch);
  };
  g.update = (dt) => {
    g.clock += dt; g.dead = Math.max(0, g.dead - dt); g.enterDead = Math.max(0, g.enterDead - dt); g.pinT += dt; g.pullT = Math.min(1, g.pullT + dt / 0.4); if (g.press) g.press.k += dt / 0.2; if (g.hearT !== undefined) g.hearT += dt;
    if (g.msg && (g.msg.t -= dt) <= 0) g.msg = null; g.roll = g.roll.map((v) => { const n = Math.abs(v || 0) - dt / 0.16; return n > 0 ? Math.sign(v) * n : 0; }); if (g.sayT > 0 && (g.sayT -= dt) <= 0 && !L.done) listen(false); if (L.done) g.endT += dt;
  };
  g.done = () => (L.done && g.endT > 3.4 ? G.result(L, voice) : null);
  g.rank = rank; g.draw = (c, W, H, t) => draw(c, g, t); return g;
}

// ---------------------------------------------------------------- the row under the chest
/** The places of the letters: cells = [{ ch, x, w, letter: number of the letter, −1 = not a letter, hole }]. */
function rowOf(L) {
  const list = []; if (L.kind === 'twins') for (const p of L.parts) { if (p.opts) list.push({ hole: p.hole, k: Math.max(...p.opts.map((s) => s.length)) * 0.8 + 0.5, letter: -1 }); else for (const ch of p.fix) list.push({ ch, k: /[ \-']/.test(ch) ? 0.5 : 0.86, letter: -1, fix: true }); }
  else { let n = 0; for (const ch of String(L.word)) list.push(/[ \-'.]/.test(ch) ? { ch, k: 0.45, letter: -1 } : { ch, k: 1, letter: n++ }); }
  const all = list.reduce((s, q) => s + q.k, 0), unit = Math.min(L.kind === 'rust' ? 50 : 46, 516 / all); let x = 280 - all * unit / 2; for (const q of list) { q.w = q.k * unit; q.x = x + q.w / 2; x += q.w; } return { cells: list, x0: 280 - all * unit / 2, x1: 280 + all * unit / 2, unit };
}
const slotX = (g, i) => (g.row.cells.find((q) => q.letter === i) || { x: 280 }).x;
function drawRow(c, g, a, t) {
  const L = g.lock, y = A.ROW, side = K.shake(1 - a.bad / 0.4, 8), done = L.done, R = g.row, wave = (i) => (done ? 1 + Math.max(0, Math.sin(g.endT * 12 - i * 0.7)) * 0.12 : 1);
  const panel = (x0, x1) => { K.box(c, x0 - 10 + side, y - 28, x1 - x0 + 20, 56, 13, '#4a3c5c', INK, 2.8); K.line(c, [[x0 + side, y - 23], [x1 + side, y - 23]], '#7a6a90', 2.2); };
  if (L.kind === 'family') { panel(70, 490); const s = G.dialWord(L), px = 32; if (done) K.label(c, L.answer, 280, y, px, '#c9f5b4', { max: 400 }); else K.label(c, s, 280 + side, y, px, L.buf ? '#ffffff' : '#ffe9b8', { max: 400 }); return; }
  panel(R.x0, R.x1); const typed = L.typed.length;
  R.cells.forEach((q, i) => {
    const x = q.x + side, px = Math.min(32, R.unit * 0.8); if (q.ch && !q.fix && q.letter < 0) { if (q.ch !== ' ') K.label(c, q.ch, x, y, 28, '#ffe9b8'); return; }
    if (q.fix) { K.at(c, x, y, { s: wave(i) }, () => K.label(c, q.ch === ' ' ? '' : q.ch, 0, 1, px * 1.02, done ? '#c9f5b4' : '#fff1c4')); return; }
    if (q.hole !== undefined) { const p = L.holes[q.hole], now = !done && q.hole === L.at, s = p.got ? p.right : now ? L.buf : ''; K.box(c, x - q.w / 2 + 2, y - 21, q.w - 4, 42, 8, p.got ? '#c9f5b4' : '#2a2038', now ? '#ffd84a' : p.got ? '#5c9c44' : '#7a6a90', now ? 3 + Math.sin(t * 5) * 0.5 : 2.2); if (s) K.at(c, x, y, { s: wave(i) }, () => K.label(c, s, 0, 1, px, p.got ? '#1d6a30' : '#ffe9b8', { max: q.w - 8 })); else K.label(c, '?', x, y + 1, 24, now ? '#ffe27a' : '#8a7a9c'); return; }
    if (L.kind === 'rust') { const n = q.letter, w = Math.max(20, Math.round(q.w - 3)), pick = L.sel === n, look = done || L.fixed.includes(n) ? 'new' : pick ? 'pick' : L.fine.includes(n) ? 'fine' : 'rust'; A.plate(c, L.now[n], x - w / 2, y - 23, w, 46, look, { s: pick ? 1.08 + Math.sin(t * 6) * 0.03 : wave(i) }); if (!done && !pick && L.sel < 0 && L.cur === n && a.keys) K.box(c, x - w / 2 - 2, y - 26, w + 4, 52, 12, null, '#ffffff', 3); return; }
    const full = q.letter < typed && !(g.fly && g.fly.to === q.letter), next = q.letter === typed && !done, h = Math.min(44, q.w * 1.2);
    K.box(c, x - q.w / 2 + 1.5, y - h / 2, q.w - 3, h, 7, full ? done ? '#c9f5b4' : '#fff1c4' : '#2a2038', next ? '#ffd84a' : full ? '#c98a2a' : '#7a6a90', next ? 2.6 + Math.sin(t * 5) * 0.5 : 2);
    if (full) K.at(c, x, y, { s: wave(i) }, () => K.label(c, q.ch, 0, 0.5, Math.min(31, q.w * 0.8), done ? '#1d6a30' : '#4a2410')); else K.line(c, [[x - q.w * 0.24, y + h * 0.26], [x + q.w * 0.24, y + h * 0.26]], next ? '#ffe9a0' : '#a99ab6', 2.8);
  });
}

// ---------------------------------------------------------------- the whole picture
const HERO = K.LOOKS.explorer;
/** Pictures that never change: the clue button with one golden pin, the z of the sleeping dragon. */
const CLUE_PIC = K.layer(CLUE.w + 12, CLUE.h + 12, (d) => { K.button(d, { x: 6, y: 6, w: CLUE.w, h: CLUE.h }, 'Clue −1', { key: '?', px: 18, tone: 'sun', align: 'left' }); K.box(d, 119, 21, 14, 13, 4, '#f3bf4c', INK, 2); K.box(d, 121.5, 23, 9, 3, 1.5, '#fff1c4', null); });
const ZED = K.layer(32, 32, (d) => K.label(d, 'z', 16, 16, 24, '#ffffff', { halo: 'rgba(60,40,80,.8)' }));
/** The sign: what to do now. The rusty word says how many letters are still wrong. */
const signOf = (L) => (L.kind === 'tiles' ? 'Which word?' : L.kind === 'twins' ? 'Which key?' : L.kind === 'sound' ? 'Type the word!' : L.kind === 'family' ? 'Turn and pull!' : L.kind === 'riddle' ? 'What is it?' : L.sel >= 0 ? 'Type it right!' : L.bad.length - L.fixed.length > 1 ? 'Find 2 letters!' : 'Find 1 letter!');
const signLayer = (a, text) => { if (a.signKey !== text) { a.signKey = text; a.sign = K.layer(162, 64, (d) => K.at(d, -156, -112, null, () => A.drawSign(d, text))); } return a.sign; };
/** What stands on the scroll now. */
function scrollOf(g) {
  const L = g.lock, card = g.card, done = L.done, vi = L.vi || done;
  if (L.kind === 'family') return { text: L.family.text, fill: done ? L.answer : '', room: L.answer, vi: vi ? L.family.vi || card.vi : '' };
  if (L.kind === 'riddle' && !done) return { text: L.riddle, vi: vi ? card.vi : '' }; if (L.kind === 'sound' && !done) return { text: '', vi: vi ? card.vi : '', left: vi ? 356 : 0 };
  return card.example ? { text: card.example, fill: done ? card.word : '', room: '', vi: card.vi } : { text: done ? card.word : '', vi: card.vi };
}
function newsCard(c, g, k) {
  const q = NAME[g.kind]; K.at(c, 280, 470, { s: Math.max(0.01, K.pop(k)) }, () => { K.card(c, -262, -84, 524, 168, { tone: 'paper', r: 16 }); K.ribbon(c, 'New lock!', -150, -58, { px: 18, col: K.C.red }); K.label(c, q.en, 60, -56, 25, '#7a2e10', { max: 300 }); K.para(c, q.idea.en, -244, -34, 488, 50, { max: 19, min: 16 }); K.para(c, q.idea.vi, -244, 18, 488, 34, { max: 16, min: 13, col: '#6a4a2a' }); K.label(c, 'Lỗi đầu tiên không mất chốt.', -244, 66, 14, '#2f7a3a', { align: 'left', weight: 700 }); K.keycap(c, 'Enter', 212, 64, 11); });
}
function draw(c, g, t) {
  const L = g.lock, kind = g.kind, done = L.done, a = artOf(g, () => ({ n: 0, good: 0, bad: 0, open: 0, newsK: 0, key: '', paper: null, keys: false })), dt = passed(a, t); a.good = Math.max(0, a.good - dt); a.bad = Math.max(0, a.bad - dt); a.keys = true;
  if (g.last && g.last.n > a.n) { a.n = g.last.n; const { r, x, y } = g.last; if (r === 'ok' || r === 'done') { a.good = 0.4; a.fx.sparkle(x, y - 24, 6, 30); } else if (r !== 'turn') { if (r !== 'clue') a.bad = 0.4; if (r !== 'free') a.fx.puff(280, 300, 6, '#e8d8c0'); } }
  if (done && !a.open) { a.fx.confetti(150, 200, 18, 0.9); a.fx.confetti(410, 200, 18, 0.9); } if (done) a.open = Math.min(1, a.open + dt / 0.4 + 0.001);
  c.imageSmoothingQuality = 'low'; A.drawRoom(c, g.region); A.torch(c, 120, 226, t); A.torch(c, 440, 226, t + 1.3);
  const k = kind === 'twins' ? L.at / L.holes.length : kind === 'rust' ? L.fixed.length / L.bad.length : kind === 'family' ? L.dials.filter((d) => d.locked || d.know).length / (L.dials.length + 1) : L.typed.length / L.need.length, [thing, joke] = g.find, jump = a.good > 0 ? Math.sin(a.good * 18) * a.good * 5 : 0;
  A.drawChest(c, kind, done ? 1 : k, a.open, t, K.shake(1 - a.bad / 0.4, 6), jump, (d, up) => { const s = 76, y = -76 - 34 * K.pop(K.clamp(g.endT / 0.7)) - Math.abs(Math.sin(g.endT * 5)) * 5 * up; if (K.ANIMAL_NAMES.includes(thing)) K.animal(d, thing, 0, y + 20, s, { t, mood: 'happy', shade: false }); else K.item(d, thing, 0, y - 8, s, { r: Math.sin(g.endT * 4) * 0.12 }); });
  A.drawPins(c, L.pins, g.pinT / 0.6, t);
  const wake = a.bad > 0 || (g.msg && !done); K.person(c, HERO, 78, 322, 108, { t, mood: done ? 'glad' : a.bad ? 'sorry' : a.good ? 'happy' : 'calm', arm: done ? 'up' : a.bad ? 'cover' : a.good ? 'wave' : 'point', hop: done ? Math.abs(Math.sin(g.endT * 8)) * 0.3 : 0 });
  K.animal(c, 'dragon', 486, 322, 90, { t, flip: true, mood: done ? 'happy' : a.bad ? 'oh' : wake ? 'talk' : 'sleep', hop: done ? Math.abs(Math.sin(g.endT * 8 + 1)) * 0.3 : 0 });
  if (!done && !wake) for (let i = 0; i < 3; i++) { const q = (t * 0.35 + i / 3) % 1; K.at(c, 0, 0, { a: Math.sin(q * Math.PI) * 0.9 }, () => { const n = 0.55 + q * 0.45; ZED.draw(c, 514 + q * 22 + Math.sin(q * 7) * 4 - 16 * n, 246 - q * 44 - 16 * n, n); }); }
  drawRow(c, g, a, t);
  if (done) { drawEnd(c, g, a, joke); a.fx.draw(c); } else {
    if (g.news) { a.newsK = Math.min(1, a.newsK + dt / 0.3 + 0.001); newsCard(c, g, a.newsK); }
    else if (kind === 'tiles') L.tiles.forEach((q, i) => { const [x, y] = g.tileAt(i), hint = !q.used && G.shining(L) === q.ch; A.plate(c, q.ch, x, y, g.size, g.size, q.used ? 'used' : q.off ? 'off' : hint ? 'hint' : '', hint ? { s: 1 + 0.04 * Math.sin(t * 6) } : null); });
    else if (kind === 'twins') { const p = L.holes[L.at]; p.opts.forEach((s, i) => { const b = g.keyAt(i), out = p.out.includes(s); A.twinKey(c, s, b.x, b.y, b.w, b.h, i + 1, out ? 'off' : L.sel === i ? 'sel' : '', { y: out ? 0 : Math.sin(t * 2 + i) * 2 }); }); }
    else if (kind === 'family') { const names = DIAL_NAMES[L.dials.length] || []; L.dials.forEach((d, i) => A.drawDial(c, g.dialAt(i), d, L.cur === i && !d.locked, g.roll[i] || 0, L.dials.length === 2 && L.dials[1].opts.every((s) => s.length > 2) && !L.dials[0].opts.includes('') ? '' : names[i])); A.drawLever(c, LEVER, g.pullT < 1 ? g.pullT : 0, G.dialWord(L) !== L.last); }
    else K.at(c, 0, 0, { a: kind === 'rust' && L.sel < 0 ? 0.45 : 1 }, () => A.drawBoard(c, L.tried, G.shining(L), g.press, t));      // first the rusty letter, then the letter board
    a.fx.draw(c); const more = G.clueNext(L); if (more && !g.news) CLUE_PIC.draw(c, CLUE.x - 6, CLUE.y - 6); if (!g.news) signLayer(a, signOf(L)).draw(c, 156, 112);
  }
  if (g.fly) { g.fly.k += dt / 0.2; const q = g.row.cells.find((s) => s.letter === g.fly.to); if (g.fly.k >= 1 || !q) g.fly = null; else { const e = K.ease(K.clamp(g.fly.k)), f = g.fly; A.plate(c, f.ch, f.x + (q.x - f.x) * e - g.size / 2, f.y + (A.ROW - f.y) * e - Math.sin(e * Math.PI) * 26 - g.size / 2, g.size, g.size, '', { s: 1 - 0.38 * e }); } }
  const s = scrollOf(g), id = JSON.stringify(s) + kind; if (a.key !== id) { a.key = id; a.paper = K.layer(560, 128, (d) => A.drawScroll(d, s)); } a.paper.draw(c);
  if (kind === 'sound' && !done) { const p = g.hearT < 0.9 ? g.hearT : 1; K.button(c, HEAR, 'Hear it', { key: 'Space', px: 25, tone: 'sky', state: g.hearT < 0.15 ? 'pressed' : 'normal', icon: (d, x, y) => K.speaker(d, x + 6, y - 4, 19 + Math.sin(p * Math.PI * 3) * 2 * (1 - p)), iconW: 44 }); K.button(c, SLOW, 'Slow', { px: 19, tone: 'sun', icon: (d, x, y) => K.animal(d, 'snail', x + 3, y + 16, 34, { t, shade: false }), iconW: 36 }); if (!L.vi) K.label(c, '? ? ?', 434, 62, 34, '#c9a468'); }
  if (g.msg && !done) { const b = BUBBLE; K.bubble(c, b.x, b.y, b.w, b.h, 478, 226); K.para(c, g.msg.s, b.x + 8, b.y + 3, b.w - 16, b.h - 6, { max: 18, min: 15 }); }
  calm(c);
}
function drawEnd(c, g, a, joke) {
  const L = g.lock, r = g.rank, k = K.clamp(a.open * 1.2 - 0.2), clean = L.wrong === 0, got = Math.min(G.RANK_UP, r.clean + (clean ? 1 : 0)); K.at(c, 280, 412, { s: Math.max(0.01, K.pop(k)) }, () => K.ribbon(c, clean ? 'Perfect!' : 'Opened!', 0, 0, { px: 30, col: '#2f9e48' }));
  if (g.endT > 0.35) K.at(c, 280, 466, { s: K.pop(K.clamp((g.endT - 0.35) / 0.25)) }, () => { K.card(c, -236, -24, 472, 48, { tone: 'paper', r: 14 }); K.label(c, joke, 0, 0, 20, K.TEXT, { max: 450 }); });
  if (g.endT > 0.6) A.drawRank(c, 280, 522, r.rank, got, clean && r.clean < G.RANK_UP, K.clamp((g.endT - 0.8) / 0.3));
}
