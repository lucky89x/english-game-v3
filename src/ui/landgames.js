// (27/11, turn 68) The mini games made for a land, played on the arcade board (ui/arcade.js): Bazaar Bargain, Snow Slide, Gem Mine.
// Rules and words are in core/landgames.js; this file draws them and takes the clicks and keys.
// A game is { title, help, info(), update(dt, held), draw(ctx, w, h, t), click(x, y), key(code), done() -> result | null }.
// (22/12, turn 137) learn: 'reading' or 'listening' for the games made of English: their time counts as learning and their result carries
// { right, asked } for the parent's week. tap: played with taps only, so the arrow pad of a tablet stays away. Lines the game reads by
// itself follow the reading switch; key R or the speaker on the board reads the line again even when it is off.
import { speak, readTime, noEnglishVoice } from './speech.js';
import { pickIndex } from '../core/keys.js';
import { PRIZES, bazaarRound, slideGate, slideOrder, MINE_SIDE, MINE_PICKS, mineWall, mineGems, mineQuestion, mineHint, mineStart, RUNE_ROUNDS, runeRound, runeOrder, BALLOON_COLS, balloonWords, balloonRow, ROBOT_COLOURS, ROBOT_PARTS, ROBOT_ROUNDS, robotOrder, robotRight, PLACES, RESCUE_ROUNDS, rescueRound, rescueOrder, rescueSay, DREAM_STORIES, dreamStories, dreamRound, SHROOM_N, SHROOM_ROUNDS, shroomPlan, shroomRound, shroomRight, FAIRY_MOVES, FAIRY_RACE, FAIRY_TOSS, FAIRY_HOP, FAIRY_TOTAL, fairyRace, fairyToss, fairyHop, fairyRetell, HOP_COLOURS } from '../core/landgames.js';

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
// The colours of the caps and the pegs (22/12, turn 137): light blue and dark purple, and a pattern for each colour, so a colour-blind
// child can tell them apart too (red: dots, blue: arches or bands, yellow: a zigzag, purple: rays, green: slanting stripes).
const CAP_PAINT = { red: ['#e0402e', '#9a2416'], blue: ['#5ab0ff', '#1e5a9a'], yellow: ['#f2c832', '#a8841a'], purple: ['#5a2a90', '#2e1250'] };
function drawCap(c, colour, x, y, rx, ry) {
  const [col, dark] = CAP_PAINT[colour], dome = () => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 0); c.closePath(); };
  dome(); c.fillStyle = col; c.fill(); c.save(); dome(); c.clip();
  if (colour === 'red') { c.fillStyle = 'rgba(255,255,255,.88)'; for (const [dx, dy, s] of [[-0.45, -0.38, 0.17], [0.16, -0.62, 0.13], [0.52, -0.26, 0.12], [-0.02, -0.18, 0.09]]) { c.beginPath(); c.arc(x + dx * rx, y + dy * ry, s * rx, 0, 7); c.fill(); } }
  else if (colour === 'blue') { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = ry * 0.13; for (const k of [0.34, 0.7]) { c.beginPath(); c.ellipse(x, y, rx * k, ry * k, 0, Math.PI, 0); c.stroke(); } }
  else if (colour === 'yellow') { c.strokeStyle = '#8a5a10'; c.lineWidth = ry * 0.12; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(x - rx + rx * i / 4, y - ry * (i % 2 ? 0.5 : 0.18)); c.stroke(); }
  else { c.strokeStyle = '#d9b8ff'; c.lineWidth = rx * 0.1; for (const a of [-0.95, -0.48, 0, 0.48, 0.95]) { c.beginPath(); c.moveTo(x + Math.sin(a) * rx * 0.18, y - ry * 0.92); c.lineTo(x + Math.sin(a) * rx * 1.05, y); c.stroke(); } }
  c.restore(); dome(); c.strokeStyle = dark; c.lineWidth = 3; c.stroke();
}
const PEG_PAINT = { red: '#e0402e', blue: '#5ab0ff', yellow: '#f2c832', green: '#3aa850' };
function drawPeg(c, colour, x, top, w, bottom) {
  const box = () => rr(c, x - w / 2, top, w, bottom - top, 6); box(); c.fillStyle = PEG_PAINT[colour]; c.fill(); c.save(); box(); c.clip();
  c.fillStyle = 'rgba(255,255,255,.9)'; c.strokeStyle = colour === 'yellow' ? '#8a5a10' : 'rgba(255,255,255,.9)'; c.lineWidth = 4;
  for (let y = top + 12, k = 0; y < bottom; y += 18, k++) {
    if (colour === 'red') { c.beginPath(); c.arc(x + (k % 2 ? 4 : -4), y, 3.6, 0, 7); c.fill(); }
    else if (colour === 'blue') c.fillRect(x - w / 2, y - 3, w, 6);
    else if (colour === 'yellow') { c.beginPath(); c.moveTo(x - w / 2, y + 4); c.lineTo(x, y - 5); c.lineTo(x + w / 2, y + 4); c.stroke(); }
    else { c.beginPath(); c.moveTo(x - w / 2 - 2, y + 8); c.lineTo(x + w / 2 + 2, y - 8); c.stroke(); }
  }
  c.restore(); box(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2; c.stroke();
}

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
  g.draw = (c, w, h, t) => {
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#ffe2a8'); sky.addColorStop(1, '#f6c878'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e8b25a'; c.fillRect(0, 430, w, 130);
    // the awning and the stall
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#e2483e' : '#fff6e0'; c.beginPath(); c.moveTo(20 + i * 65, 150); c.lineTo(85 + i * 65, 150); c.lineTo(85 + i * 65, 196); c.arc(52.5 + i * 65, 196, 32.5, 0, Math.PI); c.closePath(); c.fill(); }
    c.fillStyle = '#8a5a2a'; c.fillRect(20, 300, 520, 26); c.fillStyle = '#a8703a'; c.fillRect(30, 326, 500, 100);
    if (!g.q) return;
    g.q.shelf.forEach((gd, i) => { const x = 62 + i * 87, bob = Math.sin(t * 2 + i) * 2; text(c, gd.icon, x, 268 + bob, '44px sans-serif'); rr(c, x - 30, 336, 60, 44, 8); c.fillStyle = '#fff6e0'; c.fill(); c.strokeStyle = '#7a4a1a'; c.lineWidth = 2; c.stroke(); text(c, String(gd.price), x - 6, 352, '800 20px sans-serif'); text(c, '●', x + 16, 352, '16px sans-serif', '#d9a020'); text(c, gd.en, x, 370, '600 10px sans-serif', '#6a4a20'); });
    // the customer and what they ask
    text(c, ['🧕', '👳', '🧔', '👩'][g.n % 4], 70, 84, '64px sans-serif');
    if (g.q.pay) { rr(c, 30, 128, 80, 40, 8); c.fillStyle = '#bfe8a8'; c.fill(); c.strokeStyle = '#3a7a2a'; c.lineWidth = 2; c.stroke(); text(c, `💵 ${g.q.pay}`, 70, 148, '800 18px sans-serif', '#1e4a14'); }
    rr(c, 120, 30, 420, 104, 16); c.fillStyle = '#fffaf0'; c.fill(); c.strokeStyle = '#7a4a1a'; c.lineWidth = 3; c.stroke();
    const lines = wrap(c, g.q.ask, '800 22px sans-serif', 390); lines.forEach((ln, i) => text(c, ln, 330, 82 - (lines.length - 1) * 14 + i * 28, '800 22px sans-serif'));
    for (let i = 0; i < 3; i++) { const b = btn(i), sh = g.shown, right = sh && i === g.q.a, bad = sh && sh.i === i && !sh.ok; rr(c, b.x, b.y, b.w, b.h, 14); c.fillStyle = right ? '#8fe0a0' : bad ? '#f6a090' : '#ffd98a'; c.fill(); c.strokeStyle = '#7a4a1a'; c.lineWidth = 3; c.stroke(); text(c, `${i + 1}. ${g.q.options[i]}`, b.x + b.w / 2, b.y + b.h / 2, '800 20px sans-serif'); }
    const sum = g.q.buy.map(([gd, n]) => `${n} × ${gd.price}`).join(' + ');
    if (g.shown && !g.shown.ok) text(c, g.q.pay ? `${g.q.pay} − (${sum}) = ${g.q.pay} − ${g.q.total} = ${g.q.change}` : `${sum} = ${g.q.total}`, 280, 446, `800 ${g.q.pay ? 17 : 20}px sans-serif`, '#b0301e');
    else text(c, g.q.pay ? 'What is my change? · Thối lại bao nhiêu vàng?' : 'How much is it? · Tất cả bao nhiêu vàng?', 280, 446, '700 16px sans-serif', '#6a4a20');
    c.fillStyle = '#7a4a1a'; c.fillRect(40, 544, 480 * Math.max(0, g.left / TIME), 6);
    if (g.over) { c.fillStyle = 'rgba(255,244,220,.94)'; c.fillRect(90, 220, 380, 110); text(c, `${g.right} / ${ROUNDS}`, 280, 258, '800 40px sans-serif'); text(c, g.right >= PRIZES.bazaar.score ? 'The bazaar thanks you!' : 'Come and try again!', 280, 302, '700 20px sans-serif'); }
  };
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
  g.draw = (c, w, h, t) => {
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#bfe2ff'); sky.addColorStop(0.35, '#eef7ff'); sky.addColorStop(1, '#ffffff'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    c.fillStyle = '#dcecfa'; for (let i = 0; i < 2; i++) c.fillRect(203 + i * 150, 120, 4, 440);
    for (let i = 0; i < 14; i++) { const yy = ((i * 47 + g.t * (g.over ? 0 : g.speed)) % 470) + 110, side = i % 2 ? 30 : 510; text(c, '🌲', side + Math.sin(i) * 14, yy, '30px sans-serif'); }
    rr(c, 20, 14, 520, 92, 14); c.fillStyle = '#fffaf0'; c.fill(); c.strokeStyle = '#3a6a9a'; c.lineWidth = 3; c.stroke();
    if (g.gate) { const shown = g.flash ? g.gate.sentence.replace('___', g.gate.right) : g.gate.sentence, lines = wrap(c, shown, '800 21px sans-serif', 490); lines.forEach((ln, i) => text(c, ln, 280, 46 - (lines.length - 1) * 13 + i * 26, '800 21px sans-serif', g.flash ? (g.flash.ok ? '#1e7a3a' : '#b0301e') : '#1e3a5a')); text(c, `(${g.gate.adj})`, 280, 88, '700 16px sans-serif', '#3a6a9a'); }
    if (g.gate && !g.over) g.gate.signs.forEach((s, i) => { const y = Math.min(g.y, 430), right = g.flash && i === g.gate.a, bad = g.flash && !g.flash.ok && i === g.lane; rr(c, LX[i] - 68, y - 24, 136, 48, 10); c.fillStyle = right ? '#8fe0a0' : bad ? '#f6a090' : '#ffe9a8'; c.fill(); c.strokeStyle = '#7a4a1a'; c.lineWidth = 3; c.stroke(); text(c, s, LX[i], y, `800 ${s.length > 14 ? 13 : 17}px sans-serif`); });
    text(c, '🛷', g.x, 492 + Math.sin(g.t * 9) * 2, '48px sans-serif');
    if (g.over) { c.fillStyle = 'rgba(255,255,255,.94)'; c.fillRect(90, 220, 380, 110); text(c, `${g.right} / ${GATES}`, 280, 258, '800 40px sans-serif'); text(c, g.hearts > 0 ? 'What a ride!' : 'Brr… try again!', 280, 302, '700 20px sans-serif'); }
  };
  return g;
}

// ---------------------------------------------------------------- Gem Mine
export function mineGame(cards = [], rnd = Math.random) {
  const N = MINE_SIDE, S = 86, X0 = (560 - N * S) / 2, Y0 = 74;
  const g = { title: '💎 Gem Mine', help: `Có ${MINE_PICKS} nhát cuốc. Mỗi tảng đã mở có số ✨: bao nhiêu viên đá quý nằm ở 8 tảng xung quanh nó. Đọc số để đoán chỗ đào. Có viên bị khoá sau một từ tiếng Anh: chọn đúng nghĩa (hoặc phím 1, 2, 3) được 2 viên. ` + prizeNote('mine'), music: 'chiptune', tap: true,
    wall: mineWall(rnd), open: [], picks: MINE_PICKS, gems: 0, q: null, qi: -1, shown: null, pop: [], endT: 0, words: [] };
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
    g.pop.push({ x: X0 + cx * S + S / 2, y: Y0 + cy * S + S / 2, t: 0.7, s: kind === 'none' ? '…' : '+1' });
  };
  g.key = (code) => { const i = pickIndex(code, 3); if (i >= 0) answer(i); };
  g.update = (dt) => {
    g.pop = g.pop.filter((p) => (p.t -= dt) > 0);
    if (g.shown) { g.shown.t -= dt; if (g.shown.t <= 0) { g.shown = null; g.q = null; } return; }
    if (g.picks <= 0 && !g.q) g.endT += dt;
  };
  g.done = () => (g.endT > 1.4 ? { id: 'mine', score: g.gems, words: g.words, text: `Gem Mine: ${g.gems} gems!` } : null);
  g.draw = (c, w, h, t) => {
    const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#2a2650'); bg.addColorStop(1, '#4a4484'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    text(c, `⛏ × ${g.picks}`, 110, 38, '800 26px sans-serif', '#ffe9a8'); text(c, `💎 × ${g.gems}`, 450, 38, '800 26px sans-serif', '#9ae8ff');
    for (let i = 0; i < N * N; i++) { const x = X0 + (i % N) * S, y = Y0 + Math.floor(i / N) * S, o = g.open[i];
      rr(c, x + 4, y + 4, S - 8, S - 8, 12); c.fillStyle = o ? '#3a3668' : ['#6e6aa8', '#7a76b4', '#646098'][i % 3]; c.fill(); c.strokeStyle = o ? '#2a2650' : '#9a96d0'; c.lineWidth = 2; c.stroke();
      if (!o) text(c, '🪨', x + S / 2, y + S / 2, '38px sans-serif'); else if (o === 'gem') text(c, '💎', x + S / 2, y + S / 2 + Math.sin(t * 3 + i) * 2, '40px sans-serif'); else if (o === 'gem2') { text(c, '💎', x + S / 2 - 12, y + S / 2, '34px sans-serif'); text(c, '💎', x + S / 2 + 12, y + S / 2 + 4, '34px sans-serif'); } else if (o === 'lock') text(c, '🔒', x + S / 2, y + S / 2, '38px sans-serif');
      if (o && o !== 'lock') { const n = mineHint(g.wall, i); if (o === 'none') text(c, n ? `✨${n}` : '·', x + S / 2, y + S / 2, `800 ${n ? 26 : 30}px sans-serif`, n ? '#ffe98a' : '#8a86c0'); else text(c, `✨${n}`, x + S - 22, y + 20, '800 14px sans-serif', '#ffe98a'); } }
    for (const p of g.pop) text(c, p.s, p.x, p.y - (0.7 - p.t) * 50, '800 24px sans-serif', '#fff');
    if (g.q) { c.fillStyle = 'rgba(20,16,50,.9)'; c.fillRect(30, 190, 500, 310); text(c, '🔒 What does it mean?', 280, 222, '700 18px sans-serif', '#c8c4ff'); text(c, g.q.card.word, 280, 262, '800 34px sans-serif', '#ffffff');
      for (let i = 0; i < 3; i++) { const b = btn(i), sh = g.shown, right = sh && i === g.q.a, bad = sh && sh.i === i && !sh.ok; rr(c, b.x, b.y, b.w, b.h, 12); c.fillStyle = right ? '#8fe0a0' : bad ? '#f6a090' : '#ffe9a8'; c.fill(); const s = `${i + 1}. ${g.q.options[i]}`; text(c, s.length > 44 ? s.slice(0, 43) + '…' : s, b.x + b.w / 2, b.y + b.h / 2, `700 ${s.length > 34 ? 14 : 18}px sans-serif`); } }
    if (g.picks <= 0 && !g.q) { c.fillStyle = 'rgba(255,255,255,.94)'; c.fillRect(90, 220, 380, 110); text(c, `💎 × ${g.gems}`, 280, 258, '800 40px sans-serif'); text(c, g.gems >= PRIZES.mine.score ? 'A rich day in the mine!' : 'Dig again!', 280, 302, '700 20px sans-serif'); }
  };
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
  g.draw = (c, w, h, t) => {
    const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#5a6a5a'); bg.addColorStop(1, '#2e3a34'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(160,255,210,.08)'; c.beginPath(); c.arc(60 + i * 110, 520 + Math.sin(t + i) * 6, 40, 0, 7); c.fill(); }
    rr(c, 24, 24, 512, 150, 14); c.fillStyle = '#e8e2cc'; c.fill(); c.strokeStyle = '#7a7a5a'; c.lineWidth = 3; c.stroke();
    if (!g.q) return;
    const done = g.shown ? g.q.text : g.q.words.slice(0, g.placed).join(' '), lines = wrap(c, done || '…', '800 23px sans-serif', 480); lines.forEach((ln, i) => text(c, ln, 280, 86 - (lines.length - 1) * 15 + i * 30, '800 23px sans-serif', g.shown ? (g.shown.ok ? '#1e7a3a' : '#b0301e') : '#2e3a34'));
    text(c, g.shown ? (g.shown.ok ? '✔ Well done!' : 'The right sentence:') : `${g.placed}/${g.q.words.length} words · sai ${g.miss}`, 280, 154, '700 15px sans-serif', '#6a6a4a');
    // the tiles, wrapped in rows
    c.font = '800 21px sans-serif'; let x = 30, y = 210; g.boxes = [];
    g.q.tiles.forEach((wd, i) => { const tw = Math.max(64, c.measureText(wd).width + 30); if (x + tw > 530) { x = 30; y += 70; } const b = { x, y, w: tw, h: 56 }; g.boxes[i] = b; x += tw + 12;
      if (g.used[i]) { rr(c, b.x, b.y, b.w, b.h, 10); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill(); return; }
      const bad = g.bad === i && g.badT > 0, dx = bad ? Math.sin(g.badT * 50) * 4 : 0; rr(c, b.x + dx, b.y, b.w, b.h, 10); c.fillStyle = bad ? '#f6a090' : '#cfd6c0'; c.fill(); c.strokeStyle = '#8ad8b0'; c.lineWidth = 3; c.stroke(); text(c, wd, b.x + dx + b.w / 2, b.y + 28, '800 21px sans-serif', '#2e3a34'); });
    c.fillStyle = '#8ad8b0'; c.fillRect(40, 544, 480 * Math.max(0, g.left / TIME), 6);
    if (g.over) { c.fillStyle = 'rgba(240,240,220,.95)'; c.fillRect(90, 220, 380, 110); text(c, `${g.right} / ${ROUNDS}`, 280, 258, '800 40px sans-serif'); text(c, g.right >= PRIZES.rune.score ? 'The runes shine again!' : 'The stones are still mixed up…', 280, 302, '700 19px sans-serif'); }
  };
  return g;
}

// ---------------------------------------------------------------- Balloon Ride (27/11)
export function balloonGame(cards = [], rnd = Math.random) {
  const list = balloonWords(cards, rnd), CX = (col) => 80 + col * 100;
  const g = { title: '🎈 Balloon Ride', help: 'Nghe và nhớ từ, rồi lái khinh khí cầu (← → hoặc A D, hoặc bấm vào cột) hứng các chữ cái THEO THỨ TỰ để đánh vần. Hứng nhầm mất một ♥. ' + prizeNote('balloon'), music: 'lofi',
    col: 2, x: CX(2), n: 0, i: 0, right: 0, hearts: 3, row: null, y: -50, showT: 0, flash: null, endT: 0, over: false, t: 0, words: [] };
  const word = () => list[g.n];
  const nextRow = () => { g.row = balloonRow(word().word, g.i, rnd); g.y = -50; };
  const nextWord = () => { if (g.n >= list.length || g.hearts <= 0) { g.over = true; return; } g.i = 0; g.showT = 2.2; g.row = null; speak(word().word, false, 0.85); };
  g.info = () => `Từ ${Math.min(g.n + 1, list.length)}/${list.length} · xong ${g.right} · ${'♥'.repeat(Math.max(0, g.hearts))}`;
  g.key = (code) => { if (code === 'ArrowLeft' || code === 'KeyA') g.col = Math.max(0, g.col - 1); if (code === 'ArrowRight' || code === 'KeyD') g.col = Math.min(BALLOON_COLS - 1, g.col + 1); };
  g.click = (x) => { g.col = Math.max(0, Math.min(BALLOON_COLS - 1, Math.round((x - 80) / 100))); };
  let started = false;
  g.update = (dt) => {
    g.t += dt; g.x += (CX(g.col) - g.x) * Math.min(1, dt * 12);
    if (!started) { started = true; nextWord(); }
    if (g.over) { g.endT += dt; return; }
    if (g.flash) { g.flash.t -= dt; if (g.flash.t <= 0) { const f = g.flash; g.flash = null; if (f.end) { g.n += 1; nextWord(); } else if (g.hearts <= 0) g.over = true; else nextRow(); } return; }
    if (g.showT > 0) { g.showT -= dt; if (g.showT <= 0) nextRow(); return; }
    g.y += (110 + g.n * 8) * dt;
    if (g.y >= 400) {
      const k = g.row.cols.indexOf(g.col);
      if (k < 0) { nextRow(); return; }      // flew between the clouds: the same letter comes again
      if (k === g.row.a) { g.i += 1; if (g.i >= word().word.length) { g.right += 1; g.words.push(word()); speak(word().word); g.flash = { ok: true, end: true, t: 1.3 }; } else g.flash = { ok: true, t: 0.25 }; }
      else { g.hearts -= 1; g.flash = { ok: false, t: 1.2 }; }
    }
  };
  g.done = () => (g.over && g.endT > 1.2 ? { id: 'balloon', score: g.right, words: g.words.filter((x) => x.id), text: `Balloon Ride: ${g.right} of ${list.length} words spelled!` } : null);
  g.draw = (c, w, h, t) => {
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#7ec8ff'); sky.addColorStop(1, '#e6f6ff'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { const yy = ((i * 97 + g.t * 30) % 600) - 20; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(60 + ((i * 173) % 460), yy, 46, 16, 0, 0, 7); c.fill(); }
    rr(c, 20, 14, 520, 92, 14); c.fillStyle = '#fffaf0'; c.fill(); c.strokeStyle = '#3a7ab0'; c.lineWidth = 3; c.stroke();
    const wd = word() || list[list.length - 1], full = g.showT > 0 || (g.flash && g.flash.end) || g.over;
    if (wd) { text(c, full ? wd.word.split('').join(' ') : wd.word.split('').map((ch, i) => (i < g.i ? ch : '_')).join(' '), 280, 46, '800 30px monospace', full ? '#1e7a3a' : '#1e3a5a'); text(c, `${wd.vi}${g.showT > 0 ? ' · Remember the word!' : ''}`, 280, 84, '700 16px sans-serif', '#6a7a8a'); }
    if (g.row && g.showT <= 0 && !g.over) g.row.cols.forEach((col, k) => { const y = Math.min(g.y, 400), right = g.flash && k === g.row.a && !g.flash.ok, bad = g.flash && !g.flash.ok && col === g.col; c.fillStyle = right ? '#8fe0a0' : bad ? '#f6a090' : '#ffffff'; c.beginPath(); c.ellipse(CX(col), y, 40, 26, 0, 0, 7); c.fill(); c.strokeStyle = '#8ab8e0'; c.lineWidth = 3; c.stroke(); text(c, g.row.letters[k], CX(col), y + 1, '800 28px sans-serif', '#1e3a5a'); });
    text(c, '🎈', g.x, 478 + Math.sin(g.t * 3) * 4, '54px sans-serif'); c.strokeStyle = '#7a5a3a'; c.lineWidth = 2; c.strokeRect(g.x - 9, 510, 18, 14);
    if (g.over) { c.fillStyle = 'rgba(255,255,255,.94)'; c.fillRect(90, 220, 380, 110); text(c, `${g.right} / ${list.length}`, 280, 258, '800 40px sans-serif'); text(c, g.hearts > 0 ? 'A lovely flight!' : 'The balloon came down…', 280, 302, '700 20px sans-serif'); }
  };
  return g;
}

// ---------------------------------------------------------------- Robot Builder (27/11)
const PAINT = { red: '#e2483e', blue: '#3a7bd5', green: '#3aa860', yellow: '#f2c230', pink: '#f08ab8', '': '#b8bcc4' };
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
  g.update = (dt) => {
    g.t += dt; if (!g.q && !g.over) next();
    if (g.over) { g.endT += dt; return; }
    if (g.shown) { g.shown.t -= dt; if (g.shown.t <= 0) { g.k += 1; next(); } return; }
    g.left -= dt; if (g.left <= 0) g.shown = { ok: false, t: 3 };
  };
  g.done = () => (g.over && g.endT > 1.2 ? { id: 'robot', score: g.right, right: g.right, asked: ROUNDS, text: `Robot Builder: ${g.right} of ${ROUNDS} robots built right!` } : null);
  g.draw = (c, w, h, t) => {
    const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#1e2a4a'); bg.addColorStop(1, '#3a4a7a'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,220,255,.18)'; c.lineWidth = 1; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, 190 + i * 32); c.lineTo(w, 190 + i * 32); c.stroke(); }
    rr(c, 20, 14, 520, 160, 14); c.fillStyle = '#f2f8ff'; c.fill(); c.strokeStyle = '#5ad0ff'; c.lineWidth = 3; c.stroke();
    if (!g.q) return;
    const lines = wrap(c, g.q.text, '700 19px sans-serif', 490); lines.forEach((ln, i) => text(c, ln, 280, 94 - (lines.length - 1) * 13 + i * 26, '700 19px sans-serif', '#1e2a4a'));
    const show = g.shown && !g.shown.ok ? g.q.want : g.got, hop = g.shown && g.shown.ok ? Math.abs(Math.sin(g.t * 9)) * 10 : 0;
    const part = (p) => { const b = BOX[p]; rr(c, b.x, b.y - hop, b.w, b.h, 14); c.fillStyle = PAINT[show[p]] || PAINT['']; c.fill(); c.strokeStyle = '#0e1630'; c.lineWidth = 4; c.stroke(); };
    c.strokeStyle = '#0e1630'; c.lineWidth = 5; c.beginPath(); c.moveTo(280, 196 - hop); c.lineTo(280, 178 - hop); c.stroke(); c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(280, 174 - hop, 7, 0, 7); c.fill();
    part('head'); part('body'); part('legs'); c.fillStyle = '#3a4a7a'; c.fillRect(273, 410 - hop, 14, 64);
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(252, 232 - hop, 12, 0, 7); c.arc(308, 232 - hop, 12, 0, 7); c.fill(); c.fillStyle = '#0e1630'; c.beginPath(); c.arc(252, 232 - hop, 5, 0, 7); c.arc(308, 232 - hop, 5, 0, 7); c.fill(); c.fillRect(255, 258 - hop, 50, 6);
    c.fillStyle = '#8a94a8'; c.fillRect(165, 300 - hop, 26, 80); c.fillRect(369, 300 - hop, 26, 80);
    ROBOT_PARTS.forEach((p, i) => { const b = BOX[p]; text(c, `${i + 1}. ${p}: ${show[p] || '?'}`, 28, b.y + b.h / 2, '700 17px sans-serif', '#d8ecff', 'left'); });
    rr(c, BUILD.x, BUILD.y, BUILD.w, BUILD.h, 12); c.fillStyle = '#ffd24a'; c.fill(); c.strokeStyle = '#0e1630'; c.lineWidth = 3; c.stroke(); text(c, 'BUILD ⏎', BUILD.x + BUILD.w / 2, BUILD.y + 28, '800 20px sans-serif', '#0e1630');
    if (g.shown) text(c, g.shown.ok ? '✔ Perfect!' : '✘ This is the right robot', 280, 500, '800 20px sans-serif', g.shown.ok ? '#8fe0a0' : '#ffb0a0');
    c.fillStyle = '#5ad0ff'; c.fillRect(40, 544, 480 * Math.max(0, g.left / g.time), 6);
    if (g.over) { c.fillStyle = 'rgba(240,248,255,.95)'; c.fillRect(90, 220, 380, 110); text(c, `${g.right} / ${ROUNDS}`, 280, 258, '800 40px sans-serif', '#1e2a4a'); text(c, g.right >= PRIZES.robot.score ? 'The workshop loves you!' : 'Read the order again!', 280, 302, '700 20px sans-serif', '#1e2a4a'); }
  };
  return g;
}

// ---------------------------------------------------------------- (20/12, turn 133) Rescue Run (the Volcano Valley)
/** (22/12, turn 137) The sky of each warning (top, middle, bottom), under the id of its safe place: the picture no longer shows an
 *  erupting volcano when the warning is about snow. */
const RESCUE_SKY = { hill: ['#3a2230', '#8a3a2a', '#4a3028'], shelter: ['#262e3c', '#4e5a6a', '#343a40'], roof: ['#37475a', '#6a7f90', '#2c4250'], table: ['#7a6a54', '#b0946a', '#54422e'], lake: ['#4a2e26', '#c0622a', '#46291c'], road: ['#55524e', '#8c8272', '#48402f'], tower: ['#234252', '#4a8a98', '#1f4854'], hut: ['#66788e', '#a4b6c8', '#4c5e74'] };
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
  g.draw = (c, w, h, t) => {
    const id = g.q ? g.q.id : 'hill', [s0, s1, s2] = RESCUE_SKY[id], hot = id === 'hill', gone = g.limit - g.left;
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, s0); sky.addColorStop(0.55, s1); sky.addColorStop(1, s2); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    c.save(); if (id === 'table' && !g.shown && gone < 1.6) c.translate(Math.sin(t * 42) * 3 * (1 - gone / 1.6), 0);      // the ground shakes for a moment; the words stay still
    // the volcano behind, with a lit side; it glows and smokes only when the warning is about it
    const slope = () => { c.beginPath(); c.moveTo(96, 366); c.quadraticCurveTo(212, 318, 250, 194); c.lineTo(264, 200); c.lineTo(282, 195); c.lineTo(298, 201); c.lineTo(310, 193); c.quadraticCurveTo(348, 318, 464, 366); c.closePath(); };
    slope(); c.fillStyle = hot ? '#33242a' : '#4a4048'; c.fill(); c.save(); slope(); c.clip();
    c.fillStyle = 'rgba(255,255,255,.09)'; c.beginPath(); c.moveTo(282, 180); c.quadraticCurveTo(262, 290, 300, 380); c.lineTo(480, 380); c.lineTo(330, 180); c.closePath(); c.fill();
    if (id === 'hut') { c.fillStyle = '#eef4fa'; c.beginPath(); c.moveTo(200, 180); c.lineTo(360, 180); c.lineTo(340, 262); c.lineTo(322, 244); c.lineTo(304, 270); c.lineTo(286, 246); c.lineTo(266, 272); c.lineTo(248, 248); c.lineTo(222, 268); c.closePath(); c.fill(); }
    if (hot) { c.strokeStyle = '#ff7a2a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(284, 196); c.quadraticCurveTo(300, 240, 286, 276); c.quadraticCurveTo(272, 310, 300, 372); c.stroke(); c.strokeStyle = '#ffd25a'; c.lineWidth = 2.5; c.stroke(); }
    c.restore();
    if (hot) { c.fillStyle = `rgba(255,${120 + Math.round(40 * Math.sin(t * 4))},40,.9)`; c.beginPath(); c.ellipse(280, 196, 30, 7, 0, 0, 7); c.fill();
      for (let i = 0; i < 5; i++) { const k = (t * 0.35 + i / 5) % 1; c.fillStyle = `rgba(90,80,90,${0.5 * (1 - k)})`; c.beginPath(); c.arc(280 + Math.sin(i * 2 + t) * 20 * k, 184 - k * 150, 14 + k * 30, 0, 7); c.fill(); } }
    if (id === 'tower') { const crest = (x) => 268 + x * 0.12 + Math.sin(x * 0.03 - t * 1.3) * 12; for (const [dy, col] of [[-10, '#7fc4d2'], [8, '#3f93a8'], [30, '#2a7088']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, 380); for (let x = 0; x <= w; x += 14) c.lineTo(x, crest(x + dy * 4) + dy); c.lineTo(w, 380); c.closePath(); c.fill(); }
      c.strokeStyle = '#f2fdff'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); for (let x = 0; x <= w; x += 14) c.lineTo(x, crest(x - 40) - 10); c.stroke(); c.fillStyle = 'rgba(242,253,255,.8)'; for (let i = 0; i < 26; i++) { const x = (i * 43 + t * 20) % w; c.beginPath(); c.arc(x, crest(x - 40) - 16 - (i % 4) * 5, 1.8 + (i % 3), 0, 7); c.fill(); } }
    if (id === 'road') for (let i = 0; i < 5; i++) { const k = (t * 0.45 + i / 5) % 1, side = i % 2 ? 1 : -1; c.fillStyle = '#b0a48c'; c.strokeStyle = '#4a4238'; c.lineWidth = 2; c.beginPath(); c.arc(280 + side * (30 + k * k * 130), 200 + k * 150 - Math.abs(Math.sin(k * 14)) * 9, 6 + (i % 3) * 3, 0, 7); c.fill(); c.stroke(); }
    c.fillStyle = s2; c.beginPath(); c.ellipse(280, 428, 420, 78, 0, 0, 7); c.fill(); c.fillRect(-10, 428, w + 20, h); c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.ellipse(280, 366, 250, 14, 0, 0, 7); c.fill(); c.restore();      // the ground the villagers stand on
    if (id === 'roof' || id === 'shelter') { c.strokeStyle = 'rgba(200,220,240,.42)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 60; i++) { const x = (i * 97) % (w + 60), y = 170 + ((i * 61 + t * 420) % 210), lean = id === 'shelter' ? 13 : 5; c.moveTo(x, y); c.lineTo(x - lean, y + 16); } c.stroke(); }
    if (id === 'hut') { c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc((i * 83 + Math.sin(t + i) * 14 + t * 26) % w, 170 + ((i * 47 + t * 46) % 210), 1.6 + (i % 3), 0, 7); c.fill(); } }
    if (id === 'lake') for (let i = 0; i < 26; i++) { const k = (t * 0.3 + i / 26) % 1; c.fillStyle = `rgba(255,${150 + (i % 4) * 22},60,${0.85 * (1 - k)})`; c.beginPath(); c.arc((i * 71) % w + Math.sin(t * 2 + i) * 8, 366 - k * 190, 2 + (i % 3), 0, 7); c.fill(); }
    // the warning board
    rr(c, 20, 18, 520, 150, 14); c.fillStyle = '#fff6e8'; c.fill(); c.strokeStyle = '#c0301e'; c.lineWidth = 4; c.stroke();
    text(c, '🚨 WARNING', 280, 40, '800 18px sans-serif', '#c0301e'); drawHear(c, '#c0301e');
    if (g.q) { const font = `700 ${g.q.text.length > 110 ? 17 : 19}px sans-serif`, lines = wrap(c, g.q.text, font, 490); lines.forEach((ln, i) => text(c, ln, 280, 109 + i * 24 - (lines.length - 1) * 12, font, '#2a1a10')); }
    // the three places
    if (g.q) for (let i = 0; i < 3; i++) {
      const b = btn(i), [icon, en] = PLACES[g.q.places[i]], sh = g.shown, right = sh && i === g.q.a, bad = sh && sh.i === i && !sh.ok;
      rr(c, b.x, b.y, b.w, b.h, 16); c.fillStyle = right ? '#9ee0a8' : bad ? '#f6a090' : '#ffe9c0'; c.fill(); c.strokeStyle = '#5a2a10'; c.lineWidth = 3; c.stroke();
      pic(c, icon, b.x + b.w / 2, b.y + 44, 46); const words = wrap(c, en, '800 16px sans-serif', b.w - 12); words.forEach((ln, k) => text(c, ln, b.x + b.w / 2, b.y + 90 + k * 18, '800 16px sans-serif'));
      text(c, String(i + 1), b.x + 14, b.y + 16, '800 14px sans-serif', '#8a5a30');
    }
    // the villagers: a little crowd that walks to the chosen place when it is safe
    const crowd = ['🧑‍🌾', '👵', '👦', '👧', '🐕'];
    crowd.forEach((p, k) => { let x = 216 + k * 32, y = 346; const wk = g.walkers[0]; if (wk) { const b = btn(wk.to); x += (b.x + b.w / 2 - 64 + k * 32 - x) * wk.t; y += (b.y - 14 - y) * wk.t; } text(c, p, x, y + Math.sin(t * 8 + k) * 2, '26px sans-serif'); });
    if (g.shown) text(c, g.shown.ok ? `✔ ${g.shown.line}` : `${g.shown.i < 0 ? '⏱ ' : ''}✔ ${PLACES[id][1]} · ${PLACES[id][2]}`, 280, 529, '800 17px sans-serif', g.shown.ok ? '#c8ffc8' : '#ffe0a0');
    else { c.fillStyle = '#ffd27a'; c.fillRect(30, 540, 500 * Math.max(0, g.left / g.limit), 6); }
    drawSkip(c, g, '#fff0d0');
    if (g.over) { c.fillStyle = 'rgba(255,246,232,.95)'; c.fillRect(90, 210, 380, 120); text(c, `🏠 × ${g.saved} / ${ROUNDS}`, 280, 252, '800 38px sans-serif'); text(c, g.saved >= PRIZES.rescue.score ? 'You saved the valley!' : 'Read the warnings again!', 280, 298, '700 20px sans-serif'); }
  };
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
  g.draw = (c, w, h, t) => {
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#2a2458'); sky.addColorStop(0.6, '#6a4aa0'); sky.addColorStop(1, '#d98ac0'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 44; i++) { const x = (i * 97) % w, y = (i * 53) % h, k = 0.5 + 0.5 * Math.sin(t * 2 + i); c.fillStyle = `rgba(255,250,220,${0.3 + 0.6 * k})`; c.fillRect(x, y, 2, 2); }
    // the page of the story so far
    const page = g.hold > 0 || (g.over && g.q), PAGE = page ? 380 : 326;
    rr(c, 20, 14, 520, PAGE, 16); c.fillStyle = 'rgba(255,250,240,.97)'; c.fill(); c.strokeStyle = '#7a5aa8'; c.lineWidth = 3; c.stroke();
    if (g.q) {
      text(c, `📖 ${g.q.title}`, 280, 38, '800 19px sans-serif', '#4a2a78'); drawHear(c, '#7a5aa8');
      const told = g.shown || page, lines = [...g.q.so, ...(told ? [g.q.right] : [])], size = page ? 17 : 16, font = `600 ${size}px sans-serif`; let y = page ? 74 : 68;
      for (let li = 0; li < lines.length; li++) { const fresh = g.shown && li === lines.length - 1, s = fresh && !g.shown.ok ? `✔ ${lines[li]}` : lines[li]; for (const ln of wrap(c, s, font, 490)) { text(c, ln, 32, y, font, fresh ? '#1e7a3a' : '#2a1a40', 'left'); y += size + 5; } y += page ? 9 : 6; }
      if (!told && g.pause <= 0) text(c, '… ?', 32, y + 4, '800 18px sans-serif', '#7a5aa8', 'left');
      if (page) text(c, '✨ The end ✨', 280, 372, '800 18px sans-serif', '#7a5aa8');
      if (g.pause > 0) text(c, '✨ A new story begins… ✨', 280, 300, '800 18px sans-serif', '#7a5aa8');
    }
    if (g.hold > 0) { rr(c, NEXT.x, NEXT.y, NEXT.w, NEXT.h, 14); c.fillStyle = '#ffe9a8'; c.fill(); c.strokeStyle = '#5a3a88'; c.lineWidth = 3; c.stroke(); text(c, 'Next ▶', NEXT.x + NEXT.w / 2, NEXT.y + 22, '800 21px sans-serif', '#3a1a60'); text(c, 'Space', NEXT.x + NEXT.w / 2, NEXT.y + 43, '700 12px sans-serif', '#6a4a90'); }
    if (g.q && g.pause <= 0 && !page) for (let i = 0; i < 3; i++) {
      const b = btn(i), sh = g.shown, right = sh && i === g.q.a, bad = sh && sh.i === i && !sh.ok, font = '700 15px sans-serif';
      rr(c, b.x, b.y, b.w, b.h, 12); c.fillStyle = right ? '#9ee0a8' : bad ? '#f6a090' : '#f3e8ff'; c.fill(); c.strokeStyle = '#5a3a88'; c.lineWidth = 2; c.stroke();
      const ls = wrap(c, `${i + 1}. ${g.q.options[i]}`, font, b.w - 20); ls.slice(0, 2).forEach((ln, k) => text(c, ln, b.x + 10, b.y + b.h / 2 - (ls.length > 1 ? 9 : 0) + k * 18, font, '#2a1a40', 'left'));
    }
    drawSkip(c, g, '#ffffff');
    if (g.over && g.hold <= 0) { c.fillStyle = 'rgba(255,250,240,.98)'; rr(c, 90, 416, 380, 120, 16); c.fill(); c.strokeStyle = '#7a5aa8'; c.lineWidth = 3; c.stroke(); text(c, `🌙 ${g.right} / ${TOTAL}`, 280, 458, '800 38px sans-serif', '#4a2a78'); text(c, g.right >= PRIZES.dream.score ? (guest ? 'What a lovely story!' : 'Your story became a painting!') : 'Weave another story!', 280, 504, '700 20px sans-serif', '#4a2a78'); }
  };
  return g;
}

// ---------------------------------------------------------------- (21/12, turn 135) Mushroom Says (the Forest of Memories)
const SHROOM_ICON = { frog: '🐸', snail: '🐌', butterfly: '🦋', ladybird: '🐞' };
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
  g.draw = (c, w, h, t) => {
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#bfe6c0'); sky.addColorStop(0.55, '#7ab878'); sky.addColorStop(1, '#3e7a40'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { const x = 20 + i * 66, k = (i * 37) % 5; c.fillStyle = '#5c9a62'; c.beginPath(); c.moveTo(x, 250); c.lineTo(x + 30, 130 + k * 8); c.lineTo(x + 60, 250); c.closePath(); c.fill(); c.fillStyle = '#6a5038'; c.fillRect(x + 26, 250, 8, 16); }      // (22/12, turn 137) paler trees: the dark purple caps stand out
    c.fillStyle = '#5a9a4a'; c.fillRect(0, 262, w, h - 262); c.fillStyle = '#6aaa58'; for (let i = 0; i < 40; i++) c.fillRect((i * 73) % w, 270 + ((i * 29) % 260), 3, 7);
    // the order board
    rr(c, 20, 16, 520, 112, 14); c.fillStyle = '#fffbea'; c.fill(); c.strokeStyle = '#6a4a20'; c.lineWidth = 4; c.stroke();
    text(c, '🧝‍♀️ Clover says…', 40, 36, '800 15px sans-serif', '#6a4a20', 'left'); drawHear(c, '#6a4a20');
    if (g.q) { const font = `800 ${g.q.text.length > 70 ? 18 : 21}px sans-serif`, lines = wrap(c, g.q.text, font, 490); lines.forEach((ln, i) => text(c, ln, 280, 84 + i * 25 - (lines.length - 1) * 12.5, font, '#2a1a08')); }
    if (!g.q) return;
    // the row of mushrooms
    for (let i = 0; i < SHROOM_N; i++) {
      const m = g.q.row[i], { x, y } = cap(i), big = m.size === 'big', r = big ? 40 : 28, stem = big ? 120 : 84, sh = g.shown;
      const good = sh && g.q.says && i === g.q.a && !sh.ok, picked = sh && sh.pick === i, bob = picked && sh.ok ? -Math.abs(Math.sin(t * 9)) * 10 : 0;
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, y + 4, r * 0.9, 7, 0, 0, 7); c.fill();
      c.fillStyle = '#f4ecd8'; rr(c, x - r * 0.32, y - stem + bob, r * 0.64, stem, 8); c.fill(); c.strokeStyle = '#b8a888'; c.lineWidth = 2; c.stroke();
      drawCap(c, m.colour, x, y - stem + bob, r, r * 0.78);
      if (m.animal) text(c, SHROOM_ICON[m.animal], x, y - stem - r * 0.9 + bob, `${big ? 30 : 26}px sans-serif`);
      if (good || (picked && !sh.ok)) { c.strokeStyle = good ? '#d8ffd8' : '#c0301e'; c.lineWidth = 5; rr(c, x - 44, y - stem - r - 10, 88, stem + r + 36, 14); c.stroke(); }
      if (picked && sh.ok) text(c, '✔', x, y - stem - r - 22, '800 26px sans-serif', '#1e7a3a');
      rr(c, x - 13, y + 12, 26, 22, 6); c.fillStyle = '#fffbea'; c.fill(); text(c, String(i + 1), x, y + 23, '800 15px sans-serif', '#4a3010');
    }
    // the "stay still" button
    const sh = g.shown, stayGood = sh && !g.q.says, stayBad = sh && sh.pick === -1 && g.q.says;
    rr(c, stay.x, stay.y, stay.w, stay.h, 14); c.fillStyle = stayGood ? (sh.ok ? '#9ee0a8' : '#c8f0c8') : stayBad ? '#f6a090' : '#fff0c8'; c.fill(); c.strokeStyle = '#6a4a20'; c.lineWidth = 3; c.stroke();
    text(c, '🙅 Stay still  (0)', stay.x + stay.w / 2, stay.y + stay.h / 2, '800 19px sans-serif', '#3a2008');
    if (sh && !sh.ok) text(c, g.q.says ? `✔ ${g.q.np}` : '✔ No "Mushroom says": stay still!', 280, 528, '800 17px sans-serif', '#fff6c0');
    if (!sh) { c.fillStyle = '#ffe27a'; c.fillRect(30, 546, 500 * Math.max(0, g.left / g.limit), 6); }
    drawSkip(c, g, '#ffffff');
    if (g.over) { c.fillStyle = 'rgba(255,251,234,.96)'; c.fillRect(90, 200, 380, 120); text(c, `🍄 ${g.right} / ${ROUNDS}`, 280, 242, '800 38px sans-serif'); text(c, g.right >= PRIZES.shroom.score ? 'You listened so well!' : 'Listen and try again!', 280, 288, '700 20px sans-serif'); }
  };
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
  g.draw = (c, w, h, t) => {
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#ffd9f0'); sky.addColorStop(0.5, '#d8c8ff'); sky.addColorStop(1, '#a8e0b8'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) { const x = (i * 131 + t * 12) % w, y = 150 + ((i * 47) % 120), k = 0.5 + 0.5 * Math.sin(t * 3 + i); c.fillStyle = `rgba(255,255,220,${0.25 + 0.5 * k})`; c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); }
    c.fillStyle = '#8fd39a'; c.fillRect(0, 250, w, h - 250);
    if (g.pause > 0 && !g.over) { const [, title, sub] = PHASES[g.ph]; rr(c, 90, 200, 380, 130, 18); c.fillStyle = 'rgba(255,250,255,.96)'; c.fill(); c.strokeStyle = '#a05ac0'; c.lineWidth = 4; c.stroke(); text(c, title, 280, 245, '800 32px sans-serif', '#5a2a80'); text(c, sub, 280, 292, '700 18px sans-serif', '#5a2a80'); return; }
    if (g.over) { rr(c, 90, 190, 380, 140, 18); c.fillStyle = 'rgba(255,250,255,.96)'; c.fill(); text(c, `🏅 ${g.right} / ${FAIRY_TOTAL}`, 280, 240, '800 38px sans-serif', '#5a2a80'); text(c, g.right >= PRIZES.fairygames.score ? (guest ? 'You played like a champion!' : 'You won the fairy medal!') : 'Play again!', 280, 290, '700 20px sans-serif', '#5a2a80'); return; }
    if (!g.q) return;
    const p = phase(), sh = g.shown, board = (s) => { rr(c, 20, 16, 520, 108, 14); c.fillStyle = '#fffaff'; c.fill(); c.strokeStyle = '#a05ac0'; c.lineWidth = 4; c.stroke(); text(c, '🧚 Bluebell says…', 38, 34, '800 14px sans-serif', '#7a3aa0', 'left'); drawHear(c, '#a05ac0'); const font = `800 ${s.length > 80 ? 16 : 20}px sans-serif`, ls = wrap(c, s, font, 490); ls.forEach((ln, i) => text(c, ln, 280, 84 + i * 22 - (ls.length - 1) * 11, font, '#2a1040')); };
    // a dot for each move of the order: full when done, a red cross for the wrong one
    const dots = (n, y) => { for (let i = 0; i < n; i++) { const wrong = sh && !sh.ok && !sh.slow && i === g.got.length - 1; text(c, wrong ? '✖' : i < g.got.length ? '●' : '○', 280 + (i - (n - 1) / 2) * 24, y, '800 18px sans-serif', wrong ? '#c0301e' : '#5a2a80'); } };
    if (p === 'race') {
      board(g.q.text);
      c.fillStyle = '#e8d2a0'; c.beginPath(); c.moveTo(200, 430); c.lineTo(360, 430); c.lineTo(310, 150); c.lineTo(250, 150); c.closePath(); c.fill();
      const n = g.q.things.length; for (let i = n - 1; i >= 0; i--) pic(c, g.q.things[i][0], 280, 210 + (n - 1 - i) * 66, i ? 36 : 44);      // (22/12, turn 137) what the order names first stands nearest to the runner (it was the other way round)
      const a = g.anim, k = a ? Math.min(1, a.t * 2) : 0, dy = a && a.m === 'jump' ? -Math.sin(k * Math.PI) * 60 : a && a.m === 'crawl' ? 18 : 0, dx = a && a.m === 'left' ? -90 * k : a && a.m === 'right' ? 90 * k : 0;
      text(c, '🧚', 280 + dx, 380 + dy, `${a && a.m === 'crawl' ? 30 : 44}px sans-serif`);
      for (let i = 0; i < 4; i++) { const b = btnMove(i), m = ORDER[i], [icon, word] = FAIRY_MOVES[m], good = sh && !sh.ok && g.q.moves.includes(m), bad = sh && !sh.ok && !sh.slow && m === g.got[g.got.length - 1]; rr(c, b.x, b.y, b.w, b.h, 12); c.fillStyle = bad ? '#f6a090' : good ? '#9ee0a8' : '#fff0fa'; c.fill(); c.strokeStyle = '#7a3aa0'; c.lineWidth = 2; c.stroke(); text(c, icon, b.x + b.w / 2, b.y + 20, '800 20px sans-serif', '#5a2a80'); text(c, word, b.x + b.w / 2, b.y + 44, '700 13px sans-serif', '#5a2a80'); }
      if (g.q.moves.length > 1) dots(g.q.moves.length, 519);
      if (sh && !sh.ok) text(c, '✔ ' + g.q.moves.map((m) => FAIRY_MOVES[m][1]).join(' → '), 280, 540, '800 16px sans-serif', '#1e5a2a');
    } else if (p === 'toss') {
      board(g.q.text);
      for (let i = 0; i < 4; i++) { const pg = g.q.pegs[i], x = PEG_X + i * PEG_W + PEG_W / 2, top = 400 - pg.h * 45; c.fillStyle = '#7a5030'; c.fillRect(x - 30, 400, 60, 14); drawPeg(c, pg.colour, x, top, 22, 400);
        if (sh && g.landed === i) text(c, '💍', x, top + 8, '30px sans-serif'); if (sh && !sh.ok && i === g.q.a) { c.strokeStyle = '#1e9a3a'; c.lineWidth = 4; rr(c, x - 36, top - 24, 72, 400 - top + 44, 12); c.stroke(); } }
      const ax = PEG_X + g.aim * PEG_W * 4; c.fillStyle = 'rgba(120,40,160,.85)'; c.beginPath(); c.moveTo(ax - 10, 140); c.lineTo(ax + 10, 140); c.lineTo(ax, 160); c.closePath(); c.fill(); c.fillRect(ax - 1, 160, 2, 30);
      if (g.fly) { const tx = PEG_X + g.fly.to * PEG_W + PEG_W / 2, k = g.fly.t, x = 280 + (tx - 280) * k, y = 470 - Math.sin(k * Math.PI) * 260 - (470 - (400 - g.q.pegs[g.fly.to].h * 45)) * k; text(c, '💍', x, y, '30px sans-serif'); }
      else if (!sh) text(c, '💍', 280, 470, '30px sans-serif');
      text(c, `Space · ${g.rings} 💍`, 280, 530, '800 16px sans-serif', '#5a2a80');
    } else if (p === 'hop') {
      board(g.q.text);
      for (let i = 0; i < 4; i++) { const b = shroom(i), beat = 1 + 0.06 * Math.max(0, Math.sin(t * 6)), cx = b.x + b.w / 2, wrong = sh && !sh.ok && !sh.slow && g.at === i;
        c.fillStyle = '#f4ecd8'; c.fillRect(cx - 12, b.y + 45, 24, 50); drawCap(c, HOP_COLOURS[i], cx, b.y + 48, 44 * beat, 36 * beat);
        if (wrong) { c.strokeStyle = '#c0301e'; c.lineWidth = 4; rr(c, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 12); c.stroke(); }
        rr(c, cx - 13, b.y + 98, 26, 22, 6); c.fillStyle = '#fffaff'; c.fill(); text(c, String(i + 1), cx, b.y + 109, '800 15px sans-serif', '#4a2060'); }
      if (g.at >= 0) { const b = shroom(g.at); text(c, '🧚', b.x + b.w / 2, b.y + 4 - Math.abs(Math.sin(t * 8)) * 8, '34px sans-serif'); }
      dots(g.q.seq.length, 460);
      if (sh && !sh.ok) text(c, '✔ ' + g.q.seq.map((i) => HOP_COLOURS[i]).join(' → '), 280, 500, '800 17px sans-serif', '#1e5a2a');
    } else {
      rr(c, 20, 16, 520, 120, 14); c.fillStyle = '#fffaff'; c.fill(); c.strokeStyle = '#a05ac0'; c.lineWidth = 4; c.stroke(); drawHear(c, '#a05ac0');
      text(c, '📜 Tell the story', 280, 40, '800 16px sans-serif', '#7a3aa0'); const ls = wrap(c, g.q.ask, '800 20px sans-serif', 490); ls.forEach((ln, i) => text(c, ln, 280, 92 + i * 26 - (ls.length - 1) * 13, '800 20px sans-serif', '#2a1040'));
      for (let i = 0; i < 3; i++) { const b = opt(i), ok = sh && i === g.q.a, bad = sh && !sh.ok && g.pick === i; rr(c, b.x, b.y, b.w, b.h, 12); c.fillStyle = ok ? '#9ee0a8' : bad ? '#f6a090' : '#f6eaff'; c.fill(); c.strokeStyle = '#7a3aa0'; c.lineWidth = 2; c.stroke(); text(c, `${i + 1}. ${g.q.options[i]}`, b.x + 14, b.y + b.h / 2, '700 17px sans-serif', '#2a1040', 'left'); }
      if (sh && !sh.ok && sh.note) wrap(c, `💡 ${sh.note}`, '700 15px sans-serif', 510).forEach((ln, i) => text(c, ln, 280, 508 + i * 19, '700 15px sans-serif', '#3a1a5a'));
    }
    if ((p === 'race' || p === 'hop') && !sh) { c.fillStyle = '#c070e0'; c.fillRect(30, 546, 500 * Math.max(0, g.left / g.limit), 6); }
    if (sh && p !== 'retell') text(c, sh.ok ? '✔' : '✘', 500, 176, '800 40px sans-serif', sh.ok ? '#1e7a3a' : '#c0301e');
    if (sh && sh.slow) text(c, '⏱ Too slow!', 480, 216, '800 17px sans-serif', '#a02414');
    drawSkip(c, g, '#4a2060');
  };
  return g;
}
