// (27/11, turn 68) The mini games made for a land, played on the arcade board (ui/arcade.js): Bazaar Bargain, Snow Slide, Gem Mine.
// Rules and words are in core/landgames.js; this file draws them and takes the clicks and keys.
// A game is { title, help, info(), update(dt, held), draw(ctx, w, h, t), click(x, y), key(code), done() -> result | null }.
// (22/12, turn 137) learn: 'reading' or 'listening' for the games made of English: their time counts as learning and their result carries
// { right, asked } for the parent's week. tap: played with taps only, so the arrow pad of a tablet stays away. Lines the game reads by
// itself follow the reading switch; key R or the speaker on the board reads the line again even when it is off.
import { speak, readTime, noEnglishVoice } from './speech.js';
import { bazaarArt, runeArt, tabletBoxes } from './art/market.js';
import * as K from './art/kit.js';
import { pickIndex } from '../core/keys.js';
import { slideArt, balloonArt } from './art/sky.js';
import { mineArt, robotArt } from './art/works.js';
import { shroomArt } from './art/shroom.js';
import { fairyArt } from './art/fairy.js';
import { PRIZES, bazaarRound, slideGate, slideOrder, MINE_SIDE, MINE_PICKS, mineWall, mineGems, mineQuestion, mineHint, mineStart, RUNE_ROUNDS, runeRound, runeOrder, BALLOON_COLS, balloonWords, balloonRow, ROBOT_COLOURS, ROBOT_PARTS, ROBOT_ROUNDS, robotOrder, robotRight, PLACES, RESCUE_ROUNDS, rescueRound, rescueOrder, rescueSay, DREAM_STORIES, dreamStories, dreamRound, SHROOM_N, SHROOM_ROUNDS, shroomPlan, shroomRound, shroomRight, FAIRY_MOVES, FAIRY_RACE, FAIRY_TOSS, FAIRY_HOP, FAIRY_TOTAL, fairyRace, fairyToss, fairyHop, fairyRetell, HOP_COLOURS } from '../core/landgames.js';
import { rescueArt } from './art/rescue.js';
import { dreamArt } from './art/story.js';

const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const text = (c, s, x, y, font, col = '#3a2008', align = 'center') => { c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
/** Words wrapped to a width: the lines. */
function wrap(c, s, font, max) { c.font = font; const out = []; let line = ''; for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
const inBox = (x, y, b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
const prizeNote = (id, guest) => (guest ? `Trò khách ở Làng: chơi cho vui và để luyện; quà nhận khi chơi ${PRIZES[id].where}.` : PRIZES[id].of ? `Đúng ${PRIZES[id].score}/${PRIZES[id].of} trở lên lần đầu: nhận một món đồ trang trí cho nhà.` : `Được ${PRIZES[id].score} viên trở lên lần đầu: nhận một món đồ trang trí cho nhà.`);

/** A picture sign, or a table, a lake or a puddle drawn by hand (there are no such signs; a chair and a drop of water stood for them). */
function pic(c, icon, x, y, size) {
  if (icon === 'lake' || icon === 'puddle') {
    const lake = icon === 'lake', rx = size * (lake ? 0.72 : 0.56), ry = size * (lake ? 0.32 : 0.2), cy = y + size * 0.08, oval = (k, col, dy = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, cy + dy, rx * k, ry * k, 0, 0, 7); c.fill(); };
    oval(1.12, lake ? '#6aa84a' : '#a8875a'); oval(1, '#3a86c8'); oval(0.86, '#62b4ee', ry * 0.06);
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1.5, size * 0.045); c.lineCap = 'round'; c.beginPath(); for (const [dx, dy, l] of [[-0.45, -0.2, 0.4], [0.05, 0.28, 0.45], [0.25, -0.4, 0.28]]) { c.moveTo(x + dx * rx, cy + dy * ry); c.lineTo(x + (dx + l) * rx, cy + dy * ry); } c.stroke();
    if (lake) { c.strokeStyle = '#3e7a34'; c.lineWidth = size * 0.05; for (const dx of [-0.98, -0.86, 0.9, 1.02]) { c.beginPath(); c.moveTo(x + dx * rx, cy + ry * 0.2); c.quadraticCurveTo(x + dx * rx, cy - ry, x + dx * rx * 1.05, cy - ry * (dx === -0.86 || dx === 0.9 ? 2 : 1.4)); c.stroke(); } }
    return;
  }
  if (icon !== 'table') { text(c, icon, x, y, `${size}px sans-serif`); return; }
  const w = size * 1.15, h = size * 0.8, x0 = x - w / 2, top = y - h * 0.45, lip = top + h * 0.3;
  c.fillStyle = '#5e3616'; c.fillRect(x0 + w * 0.17, lip, w * 0.08, h * 0.46); c.fillRect(x0 + w * 0.75, lip, w * 0.08, h * 0.46);
  c.fillStyle = '#8a5426'; c.fillRect(x0 + w * 0.03, lip, w * 0.1, h * 0.7); c.fillRect(x0 + w * 0.87, lip, w * 0.1, h * 0.7);
  c.fillStyle = '#d09a58'; c.beginPath(); c.moveTo(x0 + w * 0.14, top); c.lineTo(x0 + w * 0.86, top); c.lineTo(x0 + w, lip); c.lineTo(x0, lip); c.closePath(); c.fill();
  c.fillStyle = '#a8703a'; c.fillRect(x0, lip, w, h * 0.14);
}
// The answers of the four story games stay on screen until their sentence has been read aloud: `min` seconds always, the rest can be
// skipped with a key or a click. Without a voice (switched off, none on the machine, tests) only `min` counts. After an answer that could be
// skipped, presses do nothing for CALM seconds: the second click of a double click must not answer the next question before it is read.
const CALM = 0.5;
const hold = (min, line, max = 6) => ({ min, t: Math.max(min, Math.min(max, readTime(line))) });
const skip = (g) => { if (!g.shown) return g.calm > 0; if (g.shown.min <= 0) { g.shown.t = 0; g.shown.min = -1; } return true; };
const wane = (g, dt) => { g.shown.t -= dt; g.shown.min -= dt; if (g.shown.t > 0) return false; if (g.shown.min < g.shown.t - 0.01) g.calm = CALM; return true; };
const rest = (g, dt) => { if (g.calm > 0) g.calm -= dt; };
/** Seconds to answer: the usual limit, or the time to hear the order and six seconds more. */
const room = (limit, line) => Math.max(limit, readTime(line) + 6);
const say = (g, line, rate = 0.9) => { g.line = line; speak(line, false, rate); };
const again = (g) => { if (!g.line) return; speak(g.line, true, 0.85); if (g.shown) g.shown.t = Math.max(g.shown.t, Math.min(6, readTime(g.line, true))); };
const HEAR = { x: 484, y: 22, w: 48, h: 28 }, HEAR_HIT = { x: 474, y: 12, w: 72, h: 48 };
const drawHear = (c, line) => { rr(c, HEAR.x, HEAR.y, HEAR.w, HEAR.h, 9); c.fillStyle = '#ffe9a8'; c.fill(); c.strokeStyle = line; c.lineWidth = 2; c.stroke(); text(c, `${noEnglishVoice() ? '🔇' : '🔊'} R`, HEAR.x + HEAR.w / 2, HEAR.y + HEAR.h / 2 + 1, '800 15px sans-serif', '#3a2008'); };
const drawSkip = (c, g, col) => { if (g.shown && g.shown.min <= 0 && g.shown.t > 0.3) text(c, 'bấm để đi tiếp ▶', 548, 549, '700 12px sans-serif', col, 'right'); };
// (22/12, turn 139) shared with the games that have their own files: ui/crane.js, ui/torch.js, ui/camels.js
export { rr, text, wrap, inBox, prizeNote, hold, skip, wane, rest, room, say, again, HEAR_HIT, drawHear, drawSkip };

// ---------------------------------------------------------------- Bazaar Bargain
export function bazaarGame(rnd = Math.random, grade = 6) {
  const ROUNDS = PRIZES.bazaar.of, TIME = 16;
  const g = { title: '🧺 Bazaar Bargain', help: 'Khách hỏi giá bằng tiếng Anh. Giá từng món ghi trên quầy; cộng lại rồi bấm đáp án đúng (số viết bằng chữ) hoặc phím 1, 2, 3. Khách sau đưa tờ tiền và hỏi "What is my change?": lấy tờ tiền trừ tổng giá để thối lại. ' + prizeNote('bazaar'), music: 'jazz', learn: 'reading', tap: true,
    n: 0, right: 0, left: TIME, q: null, shown: null, endT: 0, over: false };
  const btn = (i) => ({ x: 40 + i * 166, y: 468, w: 150, h: 62 });
  const next = () => { if (g.n >= ROUNDS) { g.over = true; return; } g.q = bazaarRound(g.n, rnd, grade); g.left = TIME; g.shown = null; speak(g.q.ask, false, 0.9); };
  const answer = (i) => { if (g.over || g.shown || !g.q) return; const ok = i === g.q.a; if (ok) g.right += 1; g.shown = { i, ok, t: ok ? 0.9 : 2.2 }; if (ok) speak(`${g.q.options[g.q.a]} gold`); };
  g.info = () => `Khách ${Math.min(g.n + 1, ROUNDS)}/${ROUNDS} · đúng ${g.right} · ⏱ ${Math.max(0, Math.ceil(g.left))} s`;
  g.click = (x, y) => { for (let i = 0; i < 3; i++) if (inBox(x, y, btn(i))) answer(i); };
  g.key = (code) => { const i = pickIndex(code, 3); if (i >= 0) answer(i); };
  g.update = (dt) => {
    if (!g.q && !g.over) next();
    if (g.over) { g.endT += dt; return; }
    if (g.shown) { g.shown.t -= dt; if (g.shown.t <= 0) { g.n += 1; next(); } return; }
    g.left -= dt; if (g.left <= 0) g.shown = { i: -1, ok: false, t: 2.2 };
  };
  g.done = () => (g.over && g.endT > 1.2 ? { id: 'bazaar', score: g.right, right: g.right, asked: ROUNDS, text: `Bazaar Bargain: ${g.right} of ${ROUNDS} customers got the right price!` } : null);
  const art = bazaarArt({ TIME, ROUNDS, need: PRIZES.bazaar.score, btn });
  g.draw = (c, w, h, t) => art(g, c, t);
  return g;
}

// ---------------------------------------------------------------- Snow Slide
export function slideGame(rnd = Math.random) {
  const GATES = PRIZES.slide.of, LX = [130, 280, 430], order = slideOrder(rnd);
  const g = { title: '🛷 Snow Slide', help: 'Câu ở trên thiếu một từ so sánh. Lái xe trượt vào làn có dạng ĐÚNG: phím ← → (hoặc A D), hoặc bấm vào làn. Sai mất một ♥. ' + prizeNote('slide'), music: 'race', learn: 'reading',
    lane: 1, x: LX[1], k: 0, right: 0, hearts: 3, gate: null, y: -60, speed: 150, flash: null, endT: 0, over: false, t: 0 };
  const next = () => { if (g.k >= GATES || g.hearts <= 0) { g.over = true; return; } g.gate = slideGate(g.k, order, rnd); g.y = -70; g.speed = 150 + g.k * 9; speak(g.gate.sentence.replace('___', 'what'), false, 1); };
  g.info = () => `Cổng ${Math.min(g.k + 1, GATES)}/${GATES} · đúng ${g.right} · ${'♥'.repeat(Math.max(0, g.hearts))}`;
  g.key = (code) => { if (code === 'ArrowLeft' || code === 'KeyA') g.lane = Math.max(0, g.lane - 1); if (code === 'ArrowRight' || code === 'KeyD') g.lane = Math.min(2, g.lane + 1); };
  g.click = (x) => { g.lane = x < 205 ? 0 : x < 355 ? 1 : 2; };
  g.update = (dt) => {
    g.t += dt; g.x += (LX[g.lane] - g.x) * Math.min(1, dt * 12);
    if (!g.gate && !g.over) next();
    if (g.over) { g.endT += dt; return; }
    if (g.flash) { g.flash.t -= dt; if (g.flash.t <= 0) { g.flash = null; g.k += 1; next(); } return; }
    g.y += g.speed * dt;
    if (g.y >= 430) { const ok = g.lane === g.gate.a; if (ok) { g.right += 1; speak(g.gate.sentence.replace('___', g.gate.right), false, 1); } else g.hearts -= 1; g.flash = { ok, t: ok ? 0.8 : 2.0 }; }
  };
  g.done = () => (g.over && g.endT > 1.2 ? { id: 'slide', score: g.right, right: g.right, asked: g.k, text: `Snow Slide: ${g.right} of ${GATES} gates!` } : null);
  // (22/12, turn 140) the picture is in ui/art/sky.js; it only reads the game
  const art = slideArt(); g.of = GATES; g.need = PRIZES.slide.score; g.draw = (c, w, h, t) => art.draw(c, g, t);
  return g;
}

// ---------------------------------------------------------------- Gem Mine
export function mineGame(cards = [], rnd = Math.random) {
  const N = MINE_SIDE, S = 86, X0 = (560 - N * S) / 2, Y0 = 74;
  const g = { title: '💎 Gem Mine', help: `Có ${MINE_PICKS} nhát cuốc. Mỗi tảng đã mở có số ✨: bao nhiêu viên đá quý nằm ở 8 tảng xung quanh nó. Đọc số để đoán chỗ đào. Có viên bị khoá sau một từ tiếng Anh: chọn đúng nghĩa (hoặc phím 1, 2, 3) được 2 viên. ` + prizeNote('mine'), music: 'chiptune', tap: true,
    wall: mineWall(rnd), open: [], picks: MINE_PICKS, gems: 0, q: null, qi: -1, shown: null, endT: 0, words: [] };
  { const s0 = mineStart(g.wall); if (s0 >= 0) g.open[s0] = 'none'; }      // (18/12, turn 130) one empty rock is open from the start: its sparkles are where to begin
  const btn = (i) => ({ x: 60, y: 300 + i * 62, w: 440, h: 52 });
  const answer = (i) => { if (!g.q || g.shown) return; const ok = i === g.q.a; g.shown = { i, ok, t: ok ? 0.8 : 2.0 }; if (ok) { g.gems += mineGems('lock', true); g.open[g.qi] = 'gem2'; } else g.open[g.qi] = 'none'; g.words.push(g.q.card); speak(g.q.card.word); };
  g.info = () => `⛏ ${g.picks} nhát · 💎 ${g.gems}`;
  g.click = (x, y) => {
    if (g.q) { for (let i = 0; i < 3; i++) if (inBox(x, y, btn(i))) answer(i); return; }
    if (g.picks <= 0) return; const cx = Math.floor((x - X0) / S), cy = Math.floor((y - Y0) / S); if (cx < 0 || cy < 0 || cx >= N || cy >= N) return; const i = cy * N + cx; if (g.open[i]) return;
    g.picks -= 1; const kind = g.wall[i];
    if (kind === 'lock') { const q = mineQuestion(cards, rnd); if (q) { g.q = q; g.qi = i; g.open[i] = 'lock'; speak(q.card.word, false, 0.85); return; } g.open[i] = 'gem'; g.gems += 1; }
    else { g.open[i] = kind; g.gems += mineGems(kind); }
  };
  g.key = (code) => { const i = pickIndex(code, 3); if (i >= 0) answer(i); };
  const art = mineArt({ X0, Y0, S, btn });
  g.update = (dt) => {
    art.update(g, dt);
    if (g.shown) { g.shown.t -= dt; if (g.shown.t <= 0) { g.shown = null; g.q = null; } return; }
    if (g.picks <= 0 && !g.q) g.endT += dt;
  };
  g.done = () => (g.endT > 1.4 ? { id: 'mine', score: g.gems, words: g.words, text: `Gem Mine: ${g.gems} gems!` } : null);
  g.drag = (x, y) => { g.mx = x; g.my = y; };
  g.draw = (c, w, h, t) => art.draw(c, g, t);
  return g;
}

// ---------------------------------------------------------------- Rune Decoder (27/11)
export function runeGame(rnd = Math.random) {
  const ROUNDS = RUNE_ROUNDS, TIME = 40, order = runeOrder(rnd);
  const g = { title: '🗿 Rune Decoder', help: 'Các phiến đá bị xáo trộn. Bấm lần lượt từng phiến để xếp thành câu ĐÚNG thứ tự (chữ viết hoa đứng đầu câu). Sai quá một lần thì câu đó không tính điểm. ' + prizeNote('rune'), music: 'chiptune', learn: 'reading', tap: true,
    k: 0, right: 0, q: null, placed: 0, used: [], miss: 0, bad: -1, badT: 0, left: TIME, shown: null, endT: 0, over: false, boxes: [] };
  const next = () => { if (g.k >= ROUNDS) { g.over = true; return; } g.q = runeRound(g.k, order, rnd); g.placed = 0; g.used = g.q.tiles.map(() => false); g.miss = 0; g.left = TIME; g.shown = null; g.boxes = []; };
  const finish = (ok) => { if (ok) g.right += 1; g.shown = { ok, t: ok ? 1.4 : 3 }; speak(g.q.text, false, 0.95); };
  g.info = () => `Câu ${Math.min(g.k + 1, ROUNDS)}/${ROUNDS} · đúng ${g.right} · ⏱ ${Math.max(0, Math.ceil(g.left))} s`;
  g.click = (x, y) => {
    if (g.over || g.shown || !g.q) return; const i = g.boxes.findIndex((b) => b && inBox(x, y, b)); if (i < 0 || g.used[i]) return;
    if (g.q.tiles[i] === g.q.words[g.placed]) { g.used[i] = true; g.placed += 1; if (g.placed === g.q.words.length) finish(g.miss <= 1); } else { g.miss += 1; g.bad = i; g.badT = 0.5; }
  };
  g.update = (dt) => {
    if (!g.q && !g.over) next();
    if (g.over) { g.endT += dt; return; }
    g.badT = Math.max(0, g.badT - dt);
    if (g.shown) { g.shown.t -= dt; if (g.shown.t <= 0) { g.k += 1; next(); } return; }
    g.left -= dt; if (g.left <= 0) finish(false);
  };
  g.done = () => (g.over && g.endT > 1.2 ? { id: 'rune', score: g.right, right: g.right, asked: ROUNDS, text: `Rune Decoder: ${g.right} of ${ROUNDS} sentences!` } : null);
  // the places of the stones are measured with the letters of the board, once for every sentence
  const art = runeArt({ TIME, ROUNDS, need: PRIZES.rune.score });
  g.draw = (c, w, h, t) => { if (g.q && !g.boxes.length) g.boxes = tabletBoxes(c, g.q.tiles); art(g, c, t); };
  return g;
}

// ---------------------------------------------------------------- Balloon Ride (27/11)
export function balloonGame(cards = [], rnd = Math.random) {
  const list = balloonWords(cards, rnd), CX = (col) => 80 + col * 100;
  const g = { title: '🎈 Balloon Ride', help: 'Nghe và nhớ từ, rồi lái khinh khí cầu (← → hoặc A D, hoặc bấm vào cột) hứng các chữ cái THEO THỨ TỰ để đánh vần. Hứng nhầm mất một ♥. Bỏ lỡ thì đúng ba chữ ấy quay lại. ' + prizeNote('balloon'), music: 'lofi',
    col: 2, x: CX(2), n: 0, i: 0, right: 0, hearts: 3, row: null, y: -50, showT: 0, flash: null, endT: 0, over: false, t: 0, words: [] };
  const word = () => list[g.n];
  const nextRow = () => { g.row = { ...balloonRow(word().word, g.i, rnd), grey: [] }; g.y = -50; };
  // (22/12, turn 142) A missed row comes back with the SAME three letters in new columns (new letters each time showed the right one to whoever waited).
  // Only the letter that has cost a heart is known to be wrong: it comes back grey and is only air.
  const sameRow = () => {
    const { letters, cols, a, grey } = g.row, bad = cols.indexOf(g.col), free = [0, 1, 2, 3, 4], col = () => free.splice(Math.floor(rnd() * free.length), 1)[0], live = letters.filter((_, k) => k !== bad);
    g.row = { letters: live, cols: live.map(col), a: live.indexOf(letters[a]), grey: [...grey.map((q) => q.ch), ...(bad >= 0 ? [letters[bad]] : [])].map((ch) => ({ ch, col: col() })) }; g.y = -50;
  };
  const nextWord = () => { if (g.n >= list.length || g.hearts <= 0) { g.over = true; return; } g.i = 0; g.showT = 2.2; g.row = null; speak(word().word, false, 0.85); };
  g.info = () => `Từ ${Math.min(g.n + 1, list.length)}/${list.length} · xong ${g.right} · ${'♥'.repeat(Math.max(0, g.hearts))}`;
  g.key = (code) => { if (code === 'ArrowLeft' || code === 'KeyA') g.col = Math.max(0, g.col - 1); if (code === 'ArrowRight' || code === 'KeyD') g.col = Math.min(BALLOON_COLS - 1, g.col + 1); };
  g.click = (x) => { g.col = Math.max(0, Math.min(BALLOON_COLS - 1, Math.round((x - 80) / 100))); };
  let started = false;
  g.update = (dt) => {
    g.t += dt; g.x += (CX(g.col) - g.x) * Math.min(1, dt * 12);
    if (!started) { started = true; nextWord(); }
    if (g.over) { g.endT += dt; return; }
    if (g.flash) { g.flash.t -= dt; if (g.flash.t <= 0) { const f = g.flash; g.flash = null; if (f.end) { g.n += 1; nextWord(); } else if (g.hearts <= 0) g.over = true; else if (f.ok) nextRow(); else sameRow(); } return; }
    if (g.showT > 0) { g.showT -= dt; if (g.showT <= 0) nextRow(); return; }
    g.y += (110 + g.n * 8) * dt;
    if (g.y >= 400) {
      const k = g.row.cols.indexOf(g.col);
      if (k < 0) { sameRow(); return; }      // flew between the clouds, or through a grey one
      if (k === g.row.a) { g.i += 1; if (g.i >= word().word.length) { g.right += 1; g.words.push(word()); speak(word().word); g.flash = { ok: true, end: true, t: 1.3 }; } else g.flash = { ok: true, t: 0.25 }; }
      else { g.hearts -= 1; g.flash = { ok: false, t: 1.2 }; }
    }
  };
  g.done = () => (g.over && g.endT > 1.2 ? { id: 'balloon', score: g.right, words: g.words.filter((x) => x.id), text: `Balloon Ride: ${g.right} of ${list.length} words spelled!` } : null);
  // (22/12, turn 140) the picture is in ui/art/sky.js; it only reads the game
  const art = balloonArt(); g.need = PRIZES.balloon.score; g.draw = (c) => {
    art.draw(c, g, { word: word() || list[list.length - 1], total: list.length });
    if (g.row && g.showT <= 0 && !g.over) for (const q of g.row.grey) K.at(c, CX(q.col), 147 + (Math.min(400, g.y) + 50) / 450 * 223 + Math.sin(g.t * 2.6 + q.col) * 2.4, { a: g.flash ? 0.35 : 0.85 }, () => { K.oval(c, 0, 0, 25, 25, '#cfd7de', '#8492a0', 2.4); K.label(c, q.ch, 0, 1, 27, '#5a6673'); K.cross(c, 18, -18, 9, true); });
  };
  return g;
}

// ---------------------------------------------------------------- Robot Builder (27/11)
export function robotGame(rnd = Math.random) {
  const ROUNDS = ROBOT_ROUNDS;
  const g = { title: '🤖 Robot Builder', help: 'Đọc đơn đặt hàng bằng tiếng Anh. Bấm vào đầu, thân, chân của robot (hoặc phím 1, 2, 3) để đổi màu, rồi bấm BUILD (Enter). ' + prizeNote('robot'), music: 'synthwave', learn: 'reading', tap: true,
    k: 0, right: 0, q: null, got: {}, left: 0, time: 30, shown: null, endT: 0, over: false, t: 0 };
  const BOX = { head: { x: 215, y: 196, w: 130, h: 84 }, body: { x: 195, y: 288, w: 170, h: 110 }, legs: { x: 215, y: 404, w: 130, h: 70 } }, BUILD = { x: 400, y: 420, w: 130, h: 54 };
  const next = () => { if (g.k >= ROUNDS) { g.over = true; return; } g.q = robotOrder(g.k, rnd); g.got = { head: '', body: '', legs: '' }; g.time = g.k < 2 ? 25 : g.k < 4 ? 32 : 45; g.left = g.time; g.shown = null; speak(g.q.text, false, 0.95); };
  const turn = (p) => { if (g.over || g.shown || !g.q) return; const i = ROBOT_COLOURS.indexOf(g.got[p]); g.got[p] = ROBOT_COLOURS[(i + 1) % ROBOT_COLOURS.length]; };
  const build = () => { if (g.over || g.shown || !g.q) return; const ok = robotRight(g.q.want, g.got); if (ok) g.right += 1; g.shown = { ok, t: ok ? 1.3 : 3 }; };
  g.info = () => `Robot ${Math.min(g.k + 1, ROUNDS)}/${ROUNDS} · đúng ${g.right} · ⏱ ${Math.max(0, Math.ceil(g.left))} s`;
  g.click = (x, y) => { if (inBox(x, y, BUILD)) return build(); for (const p of ROBOT_PARTS) if (inBox(x, y, BOX[p])) turn(p); };
  g.key = (code) => { const i = pickIndex(code, 3); if (i >= 0) turn(ROBOT_PARTS[i]); if (code === 'Enter' || code === 'NumpadEnter') build(); };
  const art = robotArt({ BOX, BUILD, ROUNDS });
  g.update = (dt) => {
    art.update(g, dt);
    g.t += dt; if (!g.q && !g.over) next();
    if (g.over) { g.endT += dt; return; }
    if (g.shown) { g.shown.t -= dt; if (g.shown.t <= 0) { g.k += 1; next(); } return; }
    g.left -= dt; if (g.left <= 0) g.shown = { ok: false, t: 3 };
  };
  g.done = () => (g.over && g.endT > 1.2 ? { id: 'robot', score: g.right, right: g.right, asked: ROUNDS, text: `Robot Builder: ${g.right} of ${ROUNDS} robots built right!` } : null);
  g.drag = (x, y) => { g.mx = x; g.my = y; };
  g.draw = (c, w, h, t) => art.draw(c, g, t);
  return g;
}

// ---------------------------------------------------------------- (20/12, turn 133) Rescue Run (the Volcano Valley)
export function rescueGame(rnd = Math.random, grade = 6, guest = false) {
  const ROUNDS = RESCUE_ROUNDS, TIME = grade >= 8 ? 22 : 18, order = rescueOrder(rnd);
  const g = { title: '🚨 Rescue Run', help: 'Đọc lời cảnh báo bằng tiếng Anh rồi đưa dân làng tới chỗ AN TOÀN: bấm vào một trong ba chỗ hoặc phím 1, 2, 3 (phím R: nghe lại). Đọc tới hết câu: có câu dặn tránh xa một chỗ. ' + prizeNote('rescue', guest), music: 'race', learn: 'reading', tap: true,
    n: 0, saved: 0, left: TIME, limit: TIME, q: null, shown: null, endT: 0, over: false, walkers: [] };
  const btn = (i) => ({ x: 30 + i * 172, y: 380, w: 156, h: 132 });
  const next = () => { if (g.n >= ROUNDS) { g.over = true; return; } g.q = rescueRound(g.n, order, grade, rnd); g.left = g.limit = room(TIME, g.q.text); g.shown = null; say(g, g.q.text); };
  const show = (i, how) => { const ok = how === 'right', line = rescueSay(g.q.id, how); g.shown = { i, ok, line, ...hold(ok ? 1.1 : 2.6, line) }; say(g, line, 0.85); };
  const answer = (i) => { if (g.over || g.shown || !g.q) return; const ok = i === g.q.a; if (ok) { g.saved += 1; g.walkers.push({ to: i, t: 0 }); } show(i, ok ? 'right' : 'wrong'); };
  g.hear = () => again(g);
  g.info = () => `⏱ ${Math.max(0, Math.ceil(g.left))} s · ${Math.min(g.n + 1, ROUNDS)}/${ROUNDS} · ✔ ${g.saved}`;
  g.click = (x, y) => { if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (skip(g)) return; for (let i = 0; i < 3; i++) if (inBox(x, y, btn(i))) answer(i); };
  g.key = (code) => { if (skip(g)) return; const i = pickIndex(code, 3); if (i >= 0) answer(i); };
  g.update = (dt) => {
    rest(g, dt); for (const w of g.walkers) w.t = Math.min(1, w.t + dt * 1.4);
    if (!g.q && !g.over) next();
    if (g.over) { g.endT += dt; return; }
    if (g.shown) { if (wane(g, dt)) { g.n += 1; g.walkers = []; next(); } return; }
    g.left -= dt; if (g.left <= 0) show(-1, 'slow');
  };
  g.done = () => (g.over && g.endT > 1.2 ? { id: 'rescue', score: g.saved, right: g.saved, asked: ROUNDS, text: `Rescue Run: ${g.saved} of ${ROUNDS} villages are safe!` } : null);
  // (22/12, turn 140) the drawing is in ui/art/rescue.js
  const art = rescueArt(), look = { btn, PLACES, HEAR, rounds: ROUNDS, good: PRIZES.rescue.score };
  g.draw = (c, w, h, t) => art.draw(c, g, t, { ...look, off: noEnglishVoice() });
  return g;
}

// ---------------------------------------------------------------- (20/12, turn 134) Dream Weaver (the Dream Kingdom)
export function dreamGame(rnd = Math.random, grade = 6, guest = false) {
  const STEPS = 4, TOTAL = DREAM_STORIES * STEPS, stories = dreamStories(grade, rnd);
  const g = { title: '🌙 Dream Weaver', help: 'Câu đầu của truyện đã có. Chọn câu TIẾP THEO cho truyện liền mạch (bấm vào câu hoặc phím 1, 2, 3; phím R: nghe lại). Hai câu kia nói ngược với điều vừa kể hoặc thuộc truyện khác. ' + prizeNote('dream', guest), music: 'lofi', learn: 'reading', tap: true,
    si: 0, k: 1, right: 0, q: null, shown: null, endT: 0, over: false, pause: 0, hold: 0, held: 0 };
  const btn = (i) => ({ x: 24, y: 352 + i * 62, w: 512, h: 54 }), NEXT = { x: 180, y: 424, w: 200, h: 56 };
  const ask = () => { g.q = dreamRound(stories[g.si], g.k, grade, rnd); g.shown = null; if (g.k === 1) say(g, g.q.so[0]); };
  // (22/12, turn 137) a finished story stays on its page until the child turns it (or for a while): there was one second to read it, and the last
  // line was cut off by the next story. After the second story the game is over already, so leaving here keeps the result.
  const finish = () => { g.hold = 8 + readTime(g.q.right); g.held = 0; g.shown = null; g.line = [...g.q.so, g.q.right].join(' '); if (g.si + 1 >= DREAM_STORIES) g.over = true; };
  const turn = () => { g.hold = 0; if (g.over) return; g.si += 1; g.k = 1; g.pause = 1.2; ask(); };
  const answer = (i) => { if (g.over || g.shown || !g.q || g.pause > 0 || g.hold > 0) return; const ok = i === g.q.a; if (ok) g.right += 1; g.shown = { i, ok, ...(ok ? { min: 1.0, t: 1.0 } : hold(2.4, g.q.right)) }; say(g, g.q.right, 0.95); };      // a right line goes on being read while the next three appear
  g.hear = () => { again(g); if (g.hold > 0) g.hold = Math.max(g.hold, readTime(g.line, true) + 2); };
  g.info = () => `📖 ${Math.min(g.si + 1, DREAM_STORIES)}/${DREAM_STORIES} · câu ${Math.min(g.k, STEPS)}/${STEPS} · ✔ ${g.right}/${TOTAL}`;
  g.click = (x, y) => { if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (g.hold > 0) { if (g.held > 0.5 && inBox(x, y, NEXT)) turn(); return; } if (skip(g)) return; for (let i = 0; i < 3; i++) if (inBox(x, y, btn(i))) answer(i); };
  g.key = (code) => { if (g.hold > 0) { if (g.held > 0.5 && (code === 'Space' || code === 'Enter' || code === 'NumpadEnter')) turn(); return; } if (skip(g)) return; const i = pickIndex(code, 3); if (i >= 0) answer(i); };
  g.update = (dt) => {
    rest(g, dt); if (!g.q && !g.over) ask();
    if (g.hold > 0) { g.held += dt; g.hold -= dt; if (g.hold <= 0) turn(); return; }
    if (g.over) { g.endT += dt; return; }
    if (g.pause > 0) { g.pause -= dt; return; }
    if (g.shown && wane(g, dt)) { if (g.k >= STEPS) finish(); else { g.k += 1; ask(); } }
  };
  g.done = () => (g.over && g.hold <= 0 && g.endT > 1.4 ? { id: 'dream', score: g.right, right: g.right, asked: TOTAL, text: `Dream Weaver: ${g.right} of ${TOTAL} lines in the right place!` } : null);
  // (22/12, turn 140) the drawing is in ui/art/story.js
  const art = dreamArt(), look = { btn, NEXT, HEAR, steps: STEPS, total: TOTAL, good: PRIZES.dream.score, guest };
  g.draw = (c, w, h, t) => art.draw(c, g, t, { ...look, off: noEnglishVoice() });
  return g;
}

// ---------------------------------------------------------------- (21/12, turn 135) Mushroom Says (the Forest of Memories)
export function shroomGame(rnd = Math.random, grade = 6, guest = false) {
  const ROUNDS = SHROOM_ROUNDS, TIME = grade >= 8 ? 13 : 11, plan = shroomPlan(rnd);
  const g = { title: '🍄 Mushroom Says', help: 'Nghe lệnh của cô Clover (phím R: nghe lại). Có "Mushroom says": bấm đúng cây nấm (phím 1–6). KHÔNG có "Mushroom says": đứng yên, bấm Stay still (phím 0, Space) hoặc chờ hết giờ. ' + prizeNote('shroom', guest), music: 'acoustic', learn: 'listening', tap: true,
    n: 0, right: 0, left: TIME, limit: TIME, q: null, shown: null, endT: 0, over: false };
  const cap = (i) => ({ x: 52 + i * 91, y: 330 });
  const hit = (i) => { const m = g.q.row[i], c = cap(i), r = m.size === 'big' ? 40 : 28; return { x: c.x - 44, y: c.y - (m.size === 'big' ? 120 : 84) - r, w: 88, h: (m.size === 'big' ? 120 : 84) + r + 26 }; };
  const stay = { x: 170, y: 456, w: 220, h: 54 };
  const next = () => { if (g.n >= ROUNDS) { g.over = true; return; } g.q = shroomRound(plan[g.n], grade, rnd); g.left = g.limit = room(TIME, g.q.text); g.shown = null; say(g, g.q.text); };
  const answer = (pick) => {
    if (g.over || g.shown || !g.q) return; const ok = shroomRight(g.q, pick); if (ok) g.right += 1;
    const line = ok ? (g.q.says ? 'Well done!' : 'Good! Mushroom did not say it.') : g.q.says ? `No, ${g.q.np}.` : 'Oops! Mushroom did not say it!';
    g.shown = { pick, ok, ...hold(ok ? 1.0 : 2.6, line) }; say(g, line, 0.85);
  };
  g.hear = () => again(g);
  g.info = () => `⏱ ${Math.max(0, Math.ceil(g.left))} s · ${Math.min(g.n + 1, ROUNDS)}/${ROUNDS} · ✔ ${g.right}`;
  g.click = (x, y) => { if (!g.q) return; if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (skip(g)) return; if (inBox(x, y, stay)) { answer(-1); return; } for (let i = 0; i < SHROOM_N; i++) if (inBox(x, y, hit(i))) { answer(i); return; } };
  g.key = (code) => { if (skip(g)) return; if (code === 'Space' || code === 'Digit0' || code === 'Numpad0') { answer(-1); return; } const i = pickIndex(code, SHROOM_N); if (i >= 0) answer(i); };
  g.update = (dt) => {
    rest(g, dt); if (!g.q && !g.over) next();
    if (g.over) { g.endT += dt; return; }
    if (g.shown) { if (wane(g, dt)) { g.n += 1; next(); } return; }
    g.left -= dt; if (g.left <= 0) answer(-1);      // time is up: the child stayed still (right on a trap, too late on a real order)
  };
  g.done = () => (g.over && g.endT > 1.2 ? { id: 'shroom', score: g.right, right: g.right, asked: ROUNDS, text: `Mushroom Says: ${g.right} of ${ROUNDS} orders done right!` } : null);
  // the pictures: ui/art/shroom.js
  const art = shroomArt({ at: cap, stay, hear: HEAR, off: noEnglishVoice, rounds: ROUNDS, win: PRIZES.shroom.score });
  g.draw = (c, w, h, t) => art(c, g, t);
  return g;
}

// ---------------------------------------------------------------- (21/12, turn 136) Fairy Games (the Fairy Isle)
const MOVE_KEYS = { ArrowUp: 'jump', KeyW: 'jump', ArrowDown: 'crawl', KeyS: 'crawl', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
/** [id, title, what to do (on the card before the stage), sign in the head line, help under the board]. */
const PHASES = [
  ['race', '🏃 Fairy Race', 'Listen and move!', '🏃', '1) Chạy: nghe lệnh rồi bấm ⬆ nhảy qua (W), ⬇ bò dưới (S), ⬅ rẽ trái (A), ➡ rẽ phải (D). Lệnh có hai việc: bấm hai phím theo thứ tự.'],
  ['toss', '💍 Ring Toss', 'Throw the ring onto the correct peg!', '💍', '2) Ném vòng: đọc lệnh xem là cọc nào, rồi bấm Space (hoặc bấm chuột) khi mũi tên ở trên chỉ đúng cọc đó.'],
  ['hop', '🍄 Mushroom Hop', 'Hop in the right order!', '🍄', '3) Nhảy nấm: bấm phím 1–4 (hoặc bấm vào cây nấm) theo đúng thứ tự trong lệnh.'],
  ['retell', '📜 Tell the story', 'What happened? Answer in the past!', '📜', '4) Kể lại: chọn câu đúng với chuyện con vừa làm, ở thì quá khứ đơn (phím 1–3 hoặc bấm vào câu).'],
];
export function fairyGame(rnd = Math.random, grade = 6, guest = false) {
  const hard = grade >= 8, race = fairyRace(grade, rnd), tosses = Array.from({ length: FAIRY_TOSS }, () => fairyToss(grade, rnd)), hops = Array.from({ length: FAIRY_HOP }, () => fairyHop(grade, rnd));
  const helpOf = (ph) => `${PHASES[ph][4]} Phím R: nghe lại. ${guest ? '🎪 Trò khách: quà nhận ở Đảo thần tiên.' : `🎁 Đạt ${PRIZES.fairygames.score}/${PRIZES.fairygames.of} lần đầu: quà cho nhà.`}`;
  const g = { title: '🧚 Fairy Games', help: helpOf(0), music: 'chiptune', learn: 'listening', tap: true,
    ph: 0, k: 0, right: 0, rings: 0, q: null, shown: null, pause: 1.6, left: 0, limit: 1, endT: 0, over: false, got: [], aim: 0, aimV: hard ? 0.95 : 0.75, fly: null, at: -1, retell: null, did: { moves: [], first: -1 } };
  const LIMIT = { race: hard ? 11 : 9, hop: hard ? 18 : 14 }, phase = () => (PHASES[g.ph] || ['end'])[0];      // after the last stage: 'end' (reading past the list stopped the board from closing)
  const btnMove = (i) => ({ x: 60 + i * 115, y: 446, w: 100, h: 60 }), ORDER = ['left', 'jump', 'crawl', 'right'];
  const shroom = (i) => ({ x: 55 + i * 120, y: 300, w: 90, h: 110 }), opt = (i) => ({ x: 24, y: 290 + i * 70, w: 512, h: 60 });
  const PEG_X = 110, PEG_W = 85, pegAt = (x) => Math.max(0, Math.min(3, Math.floor((x - PEG_X) / PEG_W)));
  const start = () => {
    const p = phase(); g.shown = null; g.got = []; g.at = -1;
    if (p === 'race') { g.q = race[g.k]; g.left = g.limit = room(LIMIT.race, g.q.text); }
    else if (p === 'toss') { g.q = tosses[g.k]; g.aim = 0; g.fly = null; }
    else if (p === 'hop') { g.q = hops[g.k]; g.left = g.limit = room(LIMIT.hop, g.q.text); }
    else { if (!g.retell) g.retell = fairyRetell(race, g.rings, hops[hops.length - 1], rnd, g.did); g.q = g.retell[g.k]; }
    say(g, g.q.text || g.q.ask);
  };
  const count = () => [FAIRY_RACE, FAIRY_TOSS, FAIRY_HOP, 3][Math.min(g.ph, 3)];
  const finish = (ok, line, min = ok ? 1.0 : 2.4, more = {}) => { if (ok) g.right += 1; g.shown = { ok, ...hold(min, line), ...more }; say(g, line, 0.9); };
  const twice = (x) => g.got.length > 0 && g.got[g.got.length - 1] === x;      // (22/12, turn 137) a double click is one press: the next right one is never the same
  const move = (m) => {
    if (g.over || g.pause > 0 || g.shown || phase() !== 'race' || twice(m)) return; const n = g.got.length, want = g.q.moves[n]; g.got.push(m); g.anim = { m, t: 0 };
    if (m !== want) { finish(false, 'No! ' + g.q.moves.map((x) => FAIRY_MOVES[x][1]).join(', then ')); return; }
    g.did.moves.push(g.q.said[n]); if (g.got.length === g.q.moves.length) finish(true, 'Great!');
  };
  const toss = () => { if (g.over || g.pause > 0 || g.shown || g.fly || phase() !== 'toss') return; const x = PEG_X + g.aim * PEG_W * 4; g.fly = { to: pegAt(x), x, t: 0 }; };
  const hop = (i) => {
    if (g.over || g.pause > 0 || g.shown || phase() !== 'hop' || twice(i)) return; g.at = i; const want = g.q.seq[g.got.length]; if (!g.got.length && g.k === FAIRY_HOP - 1) g.did.first = i; g.got.push(i);
    if (i !== want) { finish(false, 'Oops! ' + g.q.seq.map((x) => HOP_COLOURS[x]).join(', '), 2.6); return; }
    if (g.got.length === g.q.seq.length) finish(true, 'Hop hop hooray!');
  };
  const answer = (i) => { if (g.over || g.pause > 0 || g.shown || phase() !== 'retell') return; g.pick = i; const ok = i === g.q.a; finish(ok, g.q.options[g.q.a], ok ? 1.0 : 4.0, { note: g.q.notes[i] }); };
  g.hear = () => again(g);
  g.info = () => (['race', 'hop'].includes(phase()) && !g.over ? `⏱ ${Math.max(0, Math.ceil(g.left))} s · ` : '') + `${PHASES[Math.min(g.ph, 3)][3]} ${Math.min(g.k + 1, count())}/${count()} · ✔ ${g.right}/${FAIRY_TOTAL}`;
  g.click = (x, y) => {
    if (g.q && inBox(x, y, HEAR_HIT)) { again(g); return; } if (skip(g)) return; const p = phase();
    if (p === 'race') { for (let i = 0; i < 4; i++) if (inBox(x, y, btnMove(i))) move(ORDER[i]); }
    else if (p === 'toss') toss();
    else if (p === 'hop') { for (let i = 0; i < 4; i++) if (inBox(x, y, shroom(i))) hop(i); }
    else for (let i = 0; i < 3; i++) if (inBox(x, y, opt(i))) answer(i);
  };
  g.key = (code) => {
    if (skip(g)) return; const p = phase();
    if (p === 'race' && MOVE_KEYS[code]) move(MOVE_KEYS[code]);
    else if (p === 'toss' && (code === 'Space' || code === 'Enter')) toss();
    else if (p === 'hop') { const i = pickIndex(code, 4); if (i >= 0) hop(i); }
    else if (p === 'retell') { const i = pickIndex(code, 3); if (i >= 0) answer(i); }
  };
  g.update = (dt) => {
    rest(g, dt); if (g.anim) g.anim.t += dt;
    if (g.over) { g.endT += dt; return; }
    if (g.pause > 0) { g.pause -= dt; if (g.pause <= 0) start(); return; }
    if (g.shown) { if (wane(g, dt)) { g.k += 1; g.anim = null; if (g.k >= count()) { g.ph += 1; g.k = 0; if (g.ph >= PHASES.length) { g.over = true; return; } g.pause = 1.6; g.q = null; g.shown = null; g.line = ''; g.help = helpOf(g.ph); return; } start(); } return; }
    const p = phase();
    if (p === 'toss') {
      if (g.fly) { g.fly.t += dt * 1.6; if (g.fly.t >= 1) { const ok = g.fly.to === g.q.a; if (ok) g.rings += 1; g.landed = g.fly.to; g.fly = null; finish(ok, ok ? 'Well done! It is on the peg!' : `It is ${g.q.np}.`); } }
      else { g.aim += g.aimV * dt * 0.5; if (g.aim > 1) { g.aim = 1; g.aimV = -Math.abs(g.aimV); } if (g.aim < 0) { g.aim = 0; g.aimV = Math.abs(g.aimV); } }
      return;
    }
    if (p === 'race' || p === 'hop') { g.left -= dt; if (g.left <= 0) finish(false, 'Too slow!', 2.4, { slow: true }); }
  };
  g.done = () => (g.over && g.endT > 1.4 ? { id: 'fairygames', score: g.right, right: g.right - g.rings, asked: FAIRY_TOTAL - FAIRY_TOSS, text: `Fairy Games: ${g.right} of ${FAIRY_TOTAL} points!` } : null);      // the throws are a test of the hand: they do not count as answers
  // the pictures: ui/art/fairy.js
  const art = fairyArt({ move: btnMove, order: ORDER, moves: FAIRY_MOVES, shroom, opt, pegX: PEG_X, pegW: PEG_W, phases: PHASES, hear: HEAR, off: noEnglishVoice, total: FAIRY_TOTAL, win: PRIZES.fairygames.score, guest });
  g.draw = (c, w, h, t) => art(c, g, t);
  return g;
}
