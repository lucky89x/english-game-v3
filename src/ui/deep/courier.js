// (23/12, turn 147) Night Mail: the rules of play (docs/KE_HOACH_TRO_DEN_LONG.md, section 5). The windows, the letters and the drive are in core/deep/courier.js,
// the pictures in ui/deep/courier_art.js. Without LEVELS the old game of ui/lantern/courier.js runs.
// A visit: two streets of 4 windows. stage 'choose': a window and a letter, no clock; GO (Enter). 'drive': 7 seconds with the van, no English, nothing can be lost
// but a dry letter. 'read': the person reads it: a smile, or a puzzled face and one reason. A wrong letter comes back into the bag; at the end of the
// street comes the 'second post' (g.second): the missed windows once more, for the record only. After street 2 comes the express post (g.bonus): two new windows, stamps
// count double, nothing can be lost: the stars are settled before it, also for a child who leaves now. The surprise of street 2 is stage 'event': level 1 the wind takes a letter
// (stage 'write': the child writes it again from pieces), level 2 a window says something new, level 3 the lights go out.
import * as S from '../../core/deep/courier.js';
import { say, again, inBox, rest } from '../landgames.js';
import { HEAR_HIT } from '../levels.js';
import { readTime } from '../speech.js';
import { pickIndex } from '../../core/keys.js';
import { raceSfx, startEngine, engineSpeed, stopEngine, sfx } from '../../audio.js';
import { painter, AT, IDEAS, scene, POSTIE } from './courier_art.js';
import { laterPainter, LT, IDEAS2 } from './courier_art3.js';

const HELP = 'Chọn cửa sổ (← → ↑ ↓), chọn lá thư trả lời đúng (1–5), rồi Enter để đi. Lái xe: ← → đổi làn, Space phanh. R: nghe đọc. Bấm chuột hay chạm đều được.';
const TRY = [['Read the window. Which letter is the answer?', 'Đọc cửa sổ trước, rồi tìm lá thư trả lời được câu đó.'], ['One letter is right for both. Who needs it more?', 'Một lá hợp cả hai nhà. Nhà nào không có lá nào khác?'], ['A friend, or a head teacher? Choose the right words!', 'Bạn bè thì nói thoải mái, cô hiệu trưởng thì nói lịch sự.']];
const DONE = ['A smile at every window. Thank you!', 'You kept the right letter for every home!', 'You always found the right words!'];
export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false } = {}) {
  if (level > 3) return laterGame(rnd, { grade, level, st, helper, first });
  const row = S.LEVELS[level - 1], streets = S.makeStreets(level, grade, st, rnd, { helper }), express = S.expressStreet(level, grade, streets, st, rnd, { helper }), seen = [], miss = new Set();
  const g = { title: '✉ Night Mail', help: HELP, music: 'lofi', tap: true, look: POSTIE, hostName: 'Postie', levelRow: row, level, helper, streets, stage: 'start', t: 0, at: -1, street: null, wins: [], bag: [], sel: 0, note: -1, second: false, trial: false, bonus: false,
    n: 0, right: 0, pts: 0, dry: 0, dark: 0, darkWet: 0, kept: 0, bumps: 0, stamps: 0, marks: [], drive: null, last: null, ev: null, writeRow: 0, tip: null, line: '', shown: null, calm: 0, press: '', pressT: 0, over: false, endT: 0, turned: false };
  const open = (w) => (g.second ? w.state === 'again' : !w.state), tell = (en, vi = '', t = 3) => { g.tip = { en, vi, t }; }, go = (stage) => { g.stage = stage; g.t = 0; }, press = (s) => { g.press = s; g.pressT = 0.16; };
  // ---- the streets
  const enter = (s) => { g.street = s; g.wins = s.wins; g.bag = s.bag; g.second = false; g.trial = !!s.trial; g.turned = false; g.sel = 0; g.note = -1; };
  const begin = () => {
    if (first && g.at < 0) { g.at = 0; enter(S.trialStreet(level, rnd)); choose(); return; }
    g.at = g.trial || g.at < 1 ? 1 : g.at + 1; if (g.at > 2) { if (g.bonus) { finish(); return; } settle(); g.bonus = true; g.endT = 0.001; enter(express); g.second = true; for (const w of g.wins) w.state = 'again'; event('express', level === 3 ? 'The lights are back! Two express letters for you!' : 'One more bag! Two express letters for you!', 'Thêm hai lá thư hoả tốc! Tem trên đường tính gấp đôi, có sai cũng không mất sao nào.', { tip: 'Thư hoả tốc: tem tính gấp đôi!' }); return; } enter(streets[g.at - 1]);
    if (g.at === 2 && level === 1) event('wind', 'Oh no! The wind took a letter! Please write it again.', 'Gió cuốn mất một lá thư rồi! Con chọn lá thư trống để viết lại nhé.');
    else if (g.at === 2 && level === 3) event('dark', 'Oh no! The lights are out! The words will tell you.', 'Mất điện rồi, không thấy ai cả! Con đọc cách nói mà đoán: bạn bè hay người lớn?', { tip: 'Không thấy ai: đọc cách nói mà đoán bạn bè hay người lớn.' }); else choose();
  };
  const event = (kind, en, vi, more = {}) => { g.ev = { kind, en, vi, show: kind === 'wind' ? 2 : 0.4, ...more }; go('event'); g.tip = null; say(g, en); sfx(kind === 'wind' ? 'spell_wind' : kind === 'dark' ? 'swish' : 'pickup'); };
  const choose = () => {
    go('choose'); g.last = null; g.shown = null; g.calm = 0.35; g.note = -1; g.ear = 'window'; if (!open(g.wins[g.sel] || {})) g.sel = g.wins.findIndex(open); const left = g.wins.filter(open).length;
    if (g.trial && g.wins.every((w) => !w.state)) tell(...TRY[level - 1], 1e9); else if (g.bonus) tell('Express post! The stamps count double!', 'Thư hoả tốc: tem trên đường tính gấp đôi!', 9); else if (g.second) tell(left > 1 ? 'Second post! Who still needs a letter?' : `Second post! ${g.wins[g.sel].who[1]} still needs a letter.`, 'Chuyến thư bù: giao lại cho đúng nhé (cộng điểm kỷ lục).', 9);
  };
  const next = () => {
    if (g.wins.some(open)) { if (g.street.turn && !g.turned && !g.second) { g.turned = true; const i = S.turnWindow(g.street, rnd); if (i >= 0) { g.sel = i; event('turn', 'Wait, please! I have something new to say!', `${g.wins[i].who[1]} vừa đổi lời ở cửa sổ. Đọc lại nhé: lá thư nào hợp bây giờ?`, { i }); return; } } choose(); return; }
    if (g.trial) { begin(); return; }
    if (!g.second && g.wins.some((w) => w.state === 'miss')) {
      g.second = true; for (const w of g.wins) if (w.state === 'miss') w.state = 'again'; supply(); choose(); return;
    }
    begin();
  };
  const settle = () => {
    const goal = g.right >= S.NEED, skill = level === 1 ? g.dry >= 6 : level === 2 ? g.kept === 2 && g.bumps <= 2 : g.dark === 4 && g.darkWet <= 1;
    g.result = { goal, clean: g.right === S.LETTERS, skill: skill && goal && !helper, helper };
  };
  const finish = () => {
    const goal = g.result.goal; g.over = true; g.endT = 0; go('over'); say(g, goal ? DONE[level - 1] : 'A long night! We can try again.'); sfx(goal ? 'fanfare' : 'tick');
  };
  /** In the second post every window that waits has a letter: a copy, if the right one is gone. */
  const supply = () => { for (const w of g.wins) if (w.state === 'again' && !S.answerable(w, g.bag)) g.bag.push({ ...g.street.all.find((n) => n.key === w.fits[0]), copy: true }); };
  // ---- a letter on its way
  const start = () => {
    if (g.stage !== 'choose' || g.calm > 0) return; press('go'); const w = g.wins[g.sel], n = g.bag[g.note]; if (!w || !open(w)) { tell('Choose a window first!', 'Chọn một cửa sổ còn chờ thư đã nhé.'); return; } if (!n) { tell('Choose a letter first!', 'Chọn một lá thư (1–5) đã nhé.'); return; }
    if (S.textOf(n) === null) { write(); return; } g.street.all = g.street.all || g.bag.map((q) => ({ ...q })); g.tip = null; g.last = { w, n }; if (g.second && !g.bonus) { arrive(null); return; }
    g.drive = new S.Drive(S.makeRoad(w.road, rnd)); g.crash = 0; go('drive'); startEngine();
  };
  const arrive = (d) => {
    const { w, n } = g.last, ok = S.fits(w, n), wet = !!d && d.bumps > 0, r = { w, n, ok, wet, text: S.textOf(n), stamps: d ? d.stamps : 0, points: 0, stuck: null, fix: '' }; stopEngine(); g.last = r; g.drive = null;
    if (d && !g.trial) { if (!g.bonus) g.bumps += d.bumps; g.stamps += d.stamps; r.points += d.stamps * S.PAY.stamp * (g.bonus ? 2 : 1); }
    if (ok) {
      g.bag.splice(g.bag.indexOf(n), 1); w.got = r.text; w.state = 'right'; r.line = n.two && w.joy ? w.joy : w.glad;
      if (g.trial) { const b = g.wins.find((q) => !q.state && !S.answerable(q, g.bag)); if (b) { w.state = ''; g.bag.push(n); r.stuck = b; r.back = true; } }
      else if (g.second) { w.state = 'late'; r.points += g.bonus ? S.PAY.right + (wet ? 0 : S.PAY.dry) : S.PAY.second; miss.delete(w.id); supply(); }
      else {
        g.right += 1; g.n += 1; g.marks.push('right'); r.points += S.PAY.right + (wet ? 0 : S.PAY.dry); if (!wet) g.dry += 1; if (g.street.dark) { g.dark += 1; if (wet) g.darkWet += 1; } if (n.two && w.duo && w.fits.length === 1) g.kept += 1;
        const b = g.wins.find((q) => !q.state && !S.answerable(q, g.bag)); if (b) { b.state = 'miss'; r.stuck = b; g.n += 1; g.marks.push('wrong'); miss.add(b.id); if (b.id) seen.push(b.id); }
      }
    } else {
      const p = S.puzzled(w, n, grade); Object.assign(r, { line: p.en, vi: p.vi, mark: p.mark, noteMark: p.noteMark, fix: p.fix || '' }); if (!g.trial) { miss.add(w.id); if (g.second) { w.state = 'gone'; const q = g.bag.find((x) => w.fits.includes(x.key)); r.fix = q.lost ? q.right.join(' ') : q.text; w.got = r.fix; g.bag.splice(g.bag.indexOf(q), 1); supply(); } else { w.state = 'miss'; g.n += 1; g.marks.push('wrong'); } }
      if (n.lost && !g.trial) { n.mended = true; const q = g.street.all.find((x) => x.key === n.key); if (q) q.mended = true; } else if (n.lost) n.chosen = [];
    }
    if (r.stuck) { const fitsOnly = g.bag.find((x) => w.fits.includes(x.key) && x !== n); r.vi = `“${n.text}” hợp cả hai nhà, nhưng ${r.stuck.who[1]} không còn lá nào khác. ${fitsOnly ? `Lá “${fitsOnly.say}…” chỉ hợp ${w.who[1]}: giao lá đó cho ${w.who[1]} mới đúng.` : ''}`; if (r.back) r.vi += ' Thử lại nhé!'; }
    if (w.id && (!g.second || g.bonus)) seen.push(w.id); g.pts += r.points; go('read'); const stay = !ok || !!r.stuck; g.shown = { ok, stay, min: stay ? 1.1 : 0.9, t: stay ? 1e9 : Math.max(3, Math.min(7, readTime(r.line) + 1.2)) }; sfx(ok ? 'correct' : 'wrong'); say(g, r.line, 0.88);
  };
  const close = () => { if (g.stage !== 'read' || !g.shown || g.shown.min > 0) return false; g.shown = null; next(); g.calm = Math.max(g.calm, 0.35); return true; };
  // ---- the letter the wind took: three rows, two pieces in each
  const write = () => { go('write'); g.calm = 0.35; g.tip = null; const n = g.bag[g.note]; g.writeRow = n.chosen.length === n.pieces.length ? 0 : n.chosen.length; };
  const piece = (r, k) => { const n = g.bag[g.note]; if (!n || !n.pieces[r] || !n.pieces[r][k] || r > n.chosen.length) return; n.chosen[r] = n.pieces[r][k]; g.tip = null; g.writeRow = Math.min(2, r + 1); sfx('tick'); };
  const wrote = () => { const n = g.bag[g.note]; press('done'); if (n.chosen.length < n.pieces.length) { tell('Choose three pieces first!', 'Chọn đủ ba mảnh đã nhé.'); return; } if (!S.written(n) && !n.checked) { n.checked = true; say(g, 'Please read it once more!'); tell('Please read it once more!', 'Có chỗ chưa ổn. Con đọc lại cả lá thư nhé!', 1e9); return; } const k = g.note; go('choose'); g.calm = 0.35; g.note = k; tell('Good! Now, who needs this letter?', 'Viết xong rồi. Lá thư này trả lời cho cửa sổ nào? (Bấm hai lần để viết lại.)', 6); };
  // ---- hands
  const window_ = (i) => { const w = g.wins[i]; if (!w || !open(w)) return; if (i !== g.sel || !w.heard) { w.heard = true; say(g, w.text); } g.sel = i; g.ear = 'window'; }, letter = (k) => { const n = g.bag[k]; if (!n) return; if (n.lost && !n.mended && (k === g.note || S.textOf(n) === null)) { g.note = k; write(); return; } if (g.note !== k || g.ear !== 'letter') { g.ear = 'letter'; say(g, S.textOf(n)); } g.note = k; if (g.tip && g.tip.t < 8) g.tip = null; sfx('tick'); };
  const move = (code) => { const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }[code]; if (!step) return false; const at = (i) => [i % 2, Math.floor(i / 2)], [x, y] = at(g.sel), l = g.wins.map((w, i) => [i, at(i)]).filter(([i, [a, b]]) => i !== g.sel && open(g.wins[i]) && (step[0] ? (a - x) * step[0] > 0 : (b - y) * step[1] > 0)).sort((p, q) => (Math.abs(p[1][0] - x) + Math.abs(p[1][1] - y)) - (Math.abs(q[1][0] - x) + Math.abs(q[1][1] - y))); if (l.length) window_(l[0][0]); return true; };
  /** Where the hand of the first try points. */
  g.guide = () => { if (!g.trial || g.stage !== 'choose') return null; const w = g.wins[g.sel], n = g.bag[g.note]; if (!w || !open(w)) return null; const good = g.bag.findIndex((q) => S.fits(w, q) && !(q.two && w.fits.length > 1 && g.wins.some((v) => v !== w && open(v)))); return n && g.note === good ? AT.go : g.t > 5 && good >= 0 ? AT.letter(good) : null; };
  g.hear = () => { if (g.stage === 'choose' || g.stage === 'write') { const w = g.wins[g.sel]; const n = g.bag[g.note], q = n && S.textOf(n); if (g.ear === 'letter' && q) g.line = q; else if (w) g.line = w.text; } if (g.stage === 'read' && g.shown) g.shown.t = 1e9; if (g.stage === 'event' && g.ev) g.ev.held = true; if (g.stage !== 'drive') again(g); };
  // "Chưa hiểu" (ui/arcade.js): the window and the letter she has in her hand
  g.whyLine = () => {
    if (g.stage === 'event') return g.line; const r = g.last; if (g.stage === 'read' && r) return [r.line, r.w.text, r.text]; if (g.stage !== 'choose' && g.stage !== 'write') return '';
    const w = g.wins[g.sel], n = g.bag[g.note], own = w ? w.text : '', letter = (n && S.textOf(n)) || ''; return g.ear === 'letter' ? [letter, own] : [own, letter];
  };
  g.info = () => (g.trial || g.stage === 'start') && !g.over ? 'thử trước' : `${Math.min(g.n + (g.over || g.stage === 'read' ? 0 : 1), S.LETTERS)}/${S.LETTERS} · ✔ ${g.right} · ${g.pts}đ`;
  g.key = (code) => {
    const enter_ = code === 'Enter' || code === 'NumpadEnter' || code === 'Space', k = pickIndex(code); if (g.over) return;
    if (g.stage === 'drive') { const d = g.drive; if (code === 'ArrowLeft' || code === 'KeyA') d.steer(-1); else if (code === 'ArrowRight' || code === 'KeyD') d.steer(1); else if (code === 'Space' || code === 'ArrowDown' || code === 'KeyS') { d.stop(); press('brake'); } return; }
    if (g.stage === 'event') { if (enter_ && g.t > g.ev.show + 1.2) endEvent(); return; }
    if (g.stage === 'read') { if (enter_) close(); else if (k >= 0 && close() && g.stage === 'choose') letter(k); return; }
    if (g.stage === 'write') { if (code === 'Backspace') { const n = g.bag[g.note]; if (n.chosen.length) { n.chosen.pop(); g.writeRow = n.chosen.length; } else { go('choose'); g.calm = 0.3; } } else if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') { if (g.calm <= 0) wrote(); } else if (code === 'ArrowUp' || code === 'ArrowDown') g.writeRow = Math.max(0, Math.min(2, g.bag[g.note].chosen.length, g.writeRow + (code === 'ArrowUp' ? -1 : 1))); else if (k >= 0 && k < 2) piece(g.writeRow, k); else if (code === 'ArrowLeft' || code === 'ArrowRight') piece(g.writeRow, code === 'ArrowRight' ? 1 : 0); return; }
    if (g.stage !== 'choose') return; if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') start(); else if (k >= 0) letter(k); else move(code);
  };
  g.click = (x, y) => {
    if (g.over) return; if (g.stage === 'drive') { if (inBox(x, y, AT.brake)) { g.drive.stop(); press('brake'); } else g.drive.to(x < 215 ? 0 : x < 345 ? 1 : 2); return; }
    if (g.stage === 'event') { if (g.t > g.ev.show + 1.2) endEvent(); return; } if (g.stage === 'read') { if (inBox(x, y, HEAR_HIT)) g.hear(); else close(); return; } if (g.stage === 'start') return; if (inBox(x, y, AT.hear)) { g.hear(); return; }
    const w = g.wins.findIndex((_, i) => inBox(x, y, AT.window(i))); if (w >= 0) { window_(w); return; } if (g.calm > 0) return;
    if (g.stage === 'write') { for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) if (inBox(x, y, AT.piece(r, k))) { piece(r, k); return; } if (inBox(x, y, AT.done)) wrote(); else if (inBox(x, y, AT.back)) { go('choose'); g.calm = 0.3; } return; }
    const l = g.bag.findIndex((_, i) => inBox(x, y, AT.letter(i))); if (l >= 0) { letter(l); return; } if (inBox(x, y, AT.go)) start();
  };
  const endEvent = () => { const e = g.ev; g.ev = null; choose(); if (e.kind === 'turn') g.sel = e.i; tell(e.en, e.tip || e.vi, 9); };
  g.update = (dt) => {
    rest(g, dt); g.t += dt; if (g.pressT > 0) { g.pressT -= dt; if (g.pressT <= 0) g.press = ''; } if (g.tip) { g.tip.t -= dt; if (g.tip.t <= 0) g.tip = null; } if (g.over) { g.endT += dt; return; }
    if (g.stage === 'start') begin(); else if (g.stage === 'event') { if (!g.ev.held && g.t > g.ev.show + Math.max(4.2, readTime(g.ev.en) + 1.5)) endEvent(); }
    else if (g.stage === 'drive') { const d = g.drive; if (g.t > 0.35) { let left = dt; while (left > 1e-6 && !d.over) { const s = Math.min(left, 1 / 40), ev = d.step(s); left -= s; if (ev && ev !== 'there') { g.hit = ev; g.hitT = 0; if (ev === 'stamp') sfx('coin'); else raceSfx(ev === 'splash' ? 'skid' : 'bump'); } } } g.hitT = (g.hitT || 0) + dt; engineSpeed(d.speed / S.SPEED * 0.55); if (d.over && (g.arriveT = (g.arriveT || 0) + dt) > 0.45) { g.arriveT = 0; arrive(d); } }
    else if (g.stage === 'read' && g.shown) { g.shown.min -= dt; g.shown.t -= dt; if (g.shown.t <= 0) { g.shown.min = 0; close(); } }
  };
  g.dispose = () => stopEngine();
  g.done = () => (g.result && g.endT > 4 ? { id: 'lantern_courier', score: 20 * g.right, right: g.right, asked: S.LETTERS, study: 'reading', ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: [...miss].filter(Boolean), text: `Night Mail: ${g.right} of ${S.LETTERS} letters were right the first time!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEAS[level - 1](c, t); return g;
}
/** The level map: the village at night. */
export const MAP = { title: '✉ Night Mail', look: POSTIE, faceOf: () => ({ name: 'Postie', look: POSTIE }), music: 'lofi', scene };

// ================================================================ levels 4 and 5 (24/12, turn 153). The tasks are in core/deep/courier.js (makeChats, makeMix), the pictures in courier_art3.js.
// Level 4, 'half a chat': stage 'choose': notes go on a line between two houses (1-6 hangs a note up or takes it down); 'drive'; 'talk': the two houses read the notes one after the other, and stop where the
// chat breaks. Level 5, 'the big mix-up': 'choose': which letter did each home get yesterday (pins)? 'drive'; 'answer'; 'swap': two homes change their letters until each has its own; 'drive'; 'answer'.
// A task gives two postmarks at the first go, one at the second (what is right stays); after that the answer is shown. The fifth chat and the third street are the express post: for the record only.
const HELP4 = 'Bấm số 1–6 để treo thư lên dây, bấm lại để gỡ xuống. ← → ↑ ↓ chọn chỗ treo, Enter để đi. Lái xe: ← → đổi làn, Space phanh. R: nghe đọc. Bấm chuột hay chạm đều được.';
const HELP5 = 'Chọn nhà (← → ↑ ↓), bấm số của lá thư nhà đó đã nhận, rồi Enter. Lúc đổi thư: bấm số của hai nhà. Lái xe: ← → đổi làn, Space phanh. R: nghe đọc. Chuột hay chạm đều được.';
function laterGame(rnd, { grade, level, st, helper, first }) {
  const chat = level === 4, row = S.LEVELS[level - 1], tasks = chat ? S.makeChats(grade, st, rnd, { helper }) : S.makeMix(grade, st, rnd, { helper }), seen = [], miss = new Set();
  const g = { title: '✉ Night Mail', help: chat ? HELP4 : HELP5, music: 'lofi', tap: true, look: POSTIE, hostName: 'Postie', levelRow: row, level, helper, chat, tasks, stage: 'start', t: 0, at: first ? -2 : -1, task: null, street: null, sel: 0, second: false, trial: false, bonus: false, swapping: false,
    n: 0, right: 0, pts: 0, undo: 0, swaps: 0, moved: 0, spare: 0, bumps: 0, stamps: 0, marks: [], drive: null, last: null, ev: null, tip: null, line: '', shown: null, calm: 0, press: '', pressT: 0, over: false, endT: 0, picked: -1, fly: null, talk: null, guests: [], ear: 'home' };
  const tell = (en, vi = '', t = 6) => { g.tip = { en, vi, t }; }, go = (stage) => { g.stage = stage; g.t = 0; }, press = (s) => { g.press = s; g.pressT = 0.16; }, ENTER = ['Enter', 'NumpadEnter'];
  const event = (kind, en, vi, tip, short) => { g.ev = { kind, en, vi, tip, short, show: 0.5 }; go('event'); g.tip = null; say(g, en); sfx(kind === 'snow' ? 'spell_wind' : 'pickup'); };
  // ---- the tasks
  const begin = () => {
    g.at += 1; const last = chat ? 4 : 2; if (g.at > last) { finish(); return; } const t = g.at < 0 ? (chat ? S.trialChat(rnd) : S.trialMix(rnd)) : tasks[g.at]; Object.assign(g, { task: t, street: t, trial: !!t.trial, second: false, swapping: false, swaps: 0, sel: 0, picked: -1, fly: null, talk: null, last: null });
    if (g.at === last) { settle(); g.bonus = true; g.endT = 0.001; event('express', chat ? 'One more chat! This is express post.' : 'Express post! Three more homes are waiting.', 'Thư hoả tốc: tem trên đường tính gấp đôi, có sai cũng không mất sao nào.', chat ? 'Chơi thêm cho vui, tem gấp đôi!' : 'Ba nhà này nhận lá nào? Tem gấp đôi!', 'Express post!'); return; }
    if (chat && t.kind === 'twin') event('twin', 'Oh dear! Two chats fell into one bag!', 'Hai cuộc nói chuyện rơi chung một túi rồi! Mỗi cuộc có ba lá, treo cuộc nào bên nào cũng được.', 'Mỗi cuộc ba lá, bên nào cũng được.', 'Two chats in one bag!');
    else if (!chat && t.wet >= 0) event('snow', "It's snowing! One letter got wet. We can't read all the words!", 'Tuyết rơi! Một lá thư bị nhoè mất chữ. Con tìm nó nhờ những lá còn lại nhé.', 'Tìm mấy lá còn đọc được trước nhé.', 'One letter is wet!'); else choose();
  };
  const choose = () => { go('choose'); g.shown = null; g.read = false; g.calm = 0.35; g.tip = null; if (chat) g.sel = free(0); else if (!open(g.sel)) g.sel = Math.max(0, g.task.pins.findIndex((p, i) => p < 0)); g.ear = 'home'; if (g.second) tell(chat ? 'Try again! The right ones stay.' : 'Try again! Read them once more.', chat ? 'Lá đúng giữ nguyên, treo lại lá kia nhé.' : `Nhà ${g.task.homes[g.sel].who[1]} sai, vậy còn nhà nữa cũng sai.`, 9); };
  const swap = () => { const t = g.task; go('swap'); g.swapping = true; g.second = false; g.swaps = 0; g.shown = null; g.calm = 0.35; g.picked = -1; g.sel = 0; g.lock = t.homes.map(() => false); g.tip = null; };
  const settle = () => { const goal = g.right >= S.SEAL_NEED; g.result = { goal, clean: g.right === S.SEALS, skill: goal && !helper && (chat ? g.undo <= 2 : g.spare === 0), helper }; };
  const finish = () => { const { goal } = g.result; g.over = true; g.endT = 0; go('over'); g.endLine = goal ? (g.right === S.SEALS ? 'All 8 postmarks! What a night!' : `${g.right} of ${S.SEALS} postmarks. Well done!`) : `${g.right} of ${S.SEALS} postmarks. You need ${S.SEAL_NEED}!`; say(g, goal ? (chat ? 'Everybody can talk again. Thank you!' : 'Every letter is home. Thank you!') : 'A long night! We can try again.'); sfx(goal ? 'fanfare' : 'tick'); };
  // ---- level 4: the notes on the line
  const free = (from) => { const t = g.task, n = t.slots.length; for (let k = 0; k < n; k++) if (!t.placed[(from + k) % n]) return (from + k) % n; return Math.min(from, n - 1); }, full = () => g.task.placed.every(Boolean), counts = () => !g.second && !g.trial && !g.bonus;
  const down = (i) => { const t = g.task; if (!t.placed[i] || t.fixed[i]) return; t.placed[i] = ''; g.sel = i; if (counts()) g.undo += 1; sfx('tick'); };
  const hang = (k) => { const t = g.task, n = t.bag[k]; if (!n) return; const at = t.placed.indexOf(n.key); if (at >= 0) { if (t.fixed[at]) tell('This note is right. It stays!', 'Lá này đúng chỗ rồi.', 3); else down(at); return; } if (full()) { tell('Take a note down first!', 'Dây đầy! Bấm lá đang treo để gỡ.', 5); return; } const i = t.placed[g.sel] ? free(g.sel) : g.sel; t.placed[i] = n.key; g.hung = { i, k: 0 }; g.sel = free(i); if (g.tip && g.tip.t < 9) g.tip = null; sfx('tick'); g.read = true; say(g, n.text); };
  const slot = (i) => { const t = g.task; if (t.placed[i] && !t.fixed[i]) down(i); else if (!t.placed[i]) { g.sel = i; sfx('tick'); } else { g.read = true; say(g, t.all.find((q) => q.key === t.placed[i]).text); } };
  // ---- level 5: a letter for every home, then the swaps
  const open = (i) => !!g.task.homes[i] && !(g.stage === 'swap' || g.swapping ? g.lock[i] : g.task.locked[i]);
  const home = (i) => { const h = g.task.homes[i]; if (!h) return; if (g.sel !== i || !h.heard) { h.heard = true; say(g, g.swapping ? h.x.wait : h.line); } g.sel = i; g.ear = 'home'; };
  const pin = (k) => { const t = g.task, i = g.sel; if (k >= t.shown.length || !open(i)) return; const was = t.pins.indexOf(k); if (was >= 0 && t.locked[was]) { tell('We know this letter already.', 'Lá này biết chắc của ai rồi.', 3); return; } if (was === i) { t.pins[i] = -1; sfx('tick'); return; } if (was >= 0) t.pins[was] = -1; t.pins[i] = k; const next = t.homes.findIndex((h, q) => t.pins[q] < 0); if (next >= 0) g.sel = next; if (g.tip && g.tip.t < 9) g.tip = null; sfx('tick'); g.ear = 'letter'; g.spoken = S.letterText(t, t.shown[k]); say(g, g.spoken); };
  const take = (i) => { const t = g.task; if (!t.homes[i]) return; if (!open(i)) { tell('This home is happy already.', 'Nhà này đúng thư rồi.', 3); return; } home(i); if (g.picked < 0) { g.picked = i; sfx('tick'); return; } if (g.picked === i) { g.picked = -1; sfx('tick'); return; } const j = g.picked; [t.got[i], t.got[j]] = [t.got[j], t.got[i]]; g.fly = { a: i, b: j, k: 0 }; g.picked = -1; g.moved += 1; if (!g.second) g.swaps += 1; if (g.tip && g.tip.t < 9) g.tip = null; sfx('swish'); };
  // ---- on the way
  const start = () => {
    if (g.calm > 0) return; press('go'); const t = g.task; if (chat ? !full() : !g.swapping && t.pins.some((p) => p < 0)) { tell(chat ? 'Fill every place first!' : 'Find a letter for every home first!', chat ? 'Treo đủ các chỗ trống đã nhé.' : 'Nhà nào cũng cần một số thư nhé.', 5); return; }
    if (g.swapping && !(g.second ? g.moved : g.swaps) && t.got.some((q, i) => q !== i)) { tell('Swap some letters first!', 'Bấm hai nhà để đổi thư đã nhé.', 5); return; } g.tip = null; const kind = chat ? t.road : t.roads[g.swapping ? 1 : 0]; if (g.second || (g.trial && g.swapping)) { arrive(null); return; } g.drive = new S.Drive(S.makeRoad(kind, rnd)); go('drive'); startEngine();
  };
  const arrive = (d) => {
    stopEngine(); g.drive = null; const t = g.task, wet = !!d && d.bumps > 0, r = chat ? S.checkChat(t) : g.swapping ? S.checkHomes(t) : S.checkPins(t); Object.assign(r, { wet, points: 0, seals: 0, swapping: g.swapping, last: g.second });
    if (d && !g.trial) { g.stamps += d.stamps; if (!g.bonus) g.bumps += d.bumps; r.points += d.stamps * S.PAY.stamp * (g.bonus ? 2 : 1) + (wet ? 0 : S.PAY.dry); }
    const ids = chat ? t.ids : r.marks.map((q, i) => (q ? '' : t.items[g.swapping ? i : t.truth[i]].id)).filter(Boolean);
    if (r.ok) { r.seals = g.second ? S.MARKS.second : S.MARKS.first; if (g.second) t.ids.forEach((x) => miss.delete(x)); } else { Object.assign(r, { why: chat ? S.whyChat(t, r.bad, grade) : g.swapping ? S.whyHome(t, r.bad, grade) : S.whyPin(t, r.bad, grade) }); if (!g.trial) ids.forEach((x) => miss.add(x)); }
    if (!g.trial && (r.ok || g.second)) { r.points += r.seals * 10; if (!g.bonus) { g.right += r.seals; g.n += 1; g.marks.push(r.seals ? 'right' : 'wrong', r.seals === 2 ? 'right' : 'wrong'); } }
    if (!chat && g.swapping && !g.trial && !g.bonus && !g.second && (g.swaps > t.least || !r.ok)) g.spare += 1; if (!g.trial) seen.push(...t.ids); g.pts += r.points; g.last = r;
    if (chat) { t.chats.forEach((c, i) => { c.line = r.order.indexOf(i); }); g.talk = { i: 0, t: 0, end: r.ok ? t.slots.length - 1 : r.bad, over: false }; go('talk'); beat(); } else { go('answer'); answer(); }
  };
  /** The next note of the chat is read out. */
  const beat = () => { const k = g.talk, n = g.task.all.find((q) => q.key === g.task.placed[k.i]); k.t = 0; k.hold = Math.max(1.25, readTime(n.text) + 0.25); say(g, n.text, 0.92); };
  const answer = () => {
    const r = g.last, t = g.task; let line = ''; if (chat) { g.talk.over = true; const c = t.chats[r.order[0]]; line = r.ok ? c.end || 'Thank you, Postie!' : r.why.en; } else line = r.ok ? (r.swapping ? 'Every letter is home!' : 'Yes! Now we know who got what.') : r.why.en; r.line = line; g.shown = { ok: r.ok, min: r.ok ? 0.9 : 1.1, t: 1e9 }; r.shownAt = g.t; sfx(r.ok ? 'correct' : 'wrong'); say(g, line, 0.88);
    if (r.ok && !g.trial && !g.bonus) for (const w of chat ? t.chats.flatMap((c) => c.who) : t.homes.map((h) => h.who)) if (g.guests.length < 7 && !g.guests.some((q) => q.who[0] === w[0])) g.guests.push({ who: w });
    if (!r.ok && g.second) { if (chat) { r.solved = true; t.slots.forEach((s, i) => { t.placed[i] = t.chats[r.order[s.line]].notes[s.pos].key; }); } else if (r.swapping) t.got = t.got.map((q, i) => i); else t.pins = t.truth.map((q) => t.shown.indexOf(q)); r.solved = true; }
  };
  const close = () => {
    if (!g.shown || g.shown.min > 0) return false; const r = g.last, t = g.task; g.shown = null;
    if (!r.ok && !g.second) { g.second = !g.trial; if (chat) { t.fixed = r.marks.map((q) => q); t.placed = t.placed.map((k, i) => (r.marks[i] ? k : '')); choose(); if (g.trial) tell('Try again!', 'Chưa đúng, thử lại nhé!', 9); } else if (r.swapping) { go('swap'); g.moved = 0; g.calm = 0.35; g.picked = -1; g.sel = r.bad; tell('Try again! Who has their letter?', `Thư của ${t.homes[r.bad].who[1]} còn ở nhà khác đấy.`, 9); } else { t.pins[r.bad] = -1; g.sel = r.bad; choose(); } return true; }
    if (!chat && !r.swapping && !t.small) swap(); else begin(); g.calm = Math.max(g.calm, 0.35); return true;
  };
  const skip = () => { if (g.stage === 'talk' && !g.talk.over && g.t > 0.5) { g.talk.i = g.talk.end; answer(); return true; } return false; }, endEvent = () => { const e = g.ev; g.ev = null; choose(); tell(e.short, e.tip, 1e9); };
  // ---- hands
  const boxes = () => (chat ? g.task.slots.map((s, i) => LT.slot(g.task, i)) : g.task.homes.map((h, i) => (g.stage === 'swap' ? LT.home(g.task, i) : LT.window(g.task, i))));
  const move = (code) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }[code]; if (!d) return; const all = boxes(), at = (b) => [b.x + b.w / 2, b.y + b.h / 2];
    if (chat && g.task.chats.length < 2) { const n = all.length; let i = g.sel; for (let k = 0; k < n; k++) { i = (i + (d[0] + d[1] > 0 ? 1 : n - 1)) % n; if (!g.task.fixed[i]) break; } g.sel = i; sfx('tick'); return; }
    const [x, y] = at(all[g.sel] || all[0]), ok = (i) => (chat ? !g.task.fixed[i] : open(i)), l = all.map((b, i) => [i, at(b)]).filter(([i, [a, b]]) => i !== g.sel && ok(i) && (d[0] ? (a - x) * d[0] > 20 : (b - y) * d[1] > 20)).sort((p, q) => (Math.abs(p[1][0] - x) + Math.abs(p[1][1] - y)) - (Math.abs(q[1][0] - x) + Math.abs(q[1][1] - y))); if (l.length) { if (chat) { g.sel = l[0][0]; sfx('tick'); } else home(l[0][0]); } };
  g.guide = () => { const t = g.task; if (!g.trial || g.t < 0.6) return null; if (g.stage === 'swap') { if (t.got.every((q, i) => q === i)) return LT.go; return g.t > 5 ? LT.home(t, g.picked === 0 ? 1 : 0) : null; } if (g.stage !== 'choose') return null; if (chat) { if (full()) return S.checkChat(t).ok ? LT.go : null; const s = t.slots[g.sel], k = t.bag.findIndex((q) => q.n === s.pos); return g.t > 6 && k >= 0 && !t.placed.includes(t.bag[k].key) ? AT.letter(k) : null; } if (t.pins.every((p) => p >= 0)) return S.checkPins(t).ok ? LT.go : null; return g.t > 6 && t.pins[g.sel] < 0 ? LT.tall(t.shown.indexOf(t.truth[g.sel])) : null; };
  g.hear = () => { if (g.stage === 'drive') return; const t = g.task; if (g.stage === 'choose' && chat && !g.read) g.line = t.placed[0] ? t.all.find((q) => q.key === t.placed[0]).text : 'Which note comes first?'; if (g.stage === 'swap' || (g.stage === 'choose' && !chat)) { const h = t.homes[g.sel]; g.line = g.ear === 'letter' && g.spoken ? g.spoken : g.swapping ? h.x.wait : h.line; } if (g.stage === 'event' && g.ev) g.ev.held = true; if (g.stage === 'talk' && !g.talk.over) g.talk.t = -1; again(g); };
  // "Chưa hiểu" (ui/arcade.js): the note or the home she touched last, then the others
  g.whyLine = () => {
    const t = g.task; if (!t || g.stage === 'drive' || g.stage === 'start') return ''; if (g.stage === 'event' || g.stage === 'talk' || g.shown) return g.line;
    if (chat) { const all = [...t.placed.map((k) => t.all.find((q) => q.key === k)), ...t.bag].filter(Boolean).map((q) => q.text); return [all.find((x) => x === g.line), ...all]; }
    const h = t.homes[g.sel], own = g.swapping ? h.x.wait : h.line; return g.ear === 'letter' && g.spoken ? [g.spoken, own] : own;
  };
  g.info = () => (g.trial || g.stage === 'start') && !g.over ? 'thử trước' : `${Math.min(g.n + (g.over || g.n >= 4 || ((g.stage === 'answer' || g.stage === 'talk') && g.last && (g.last.ok || g.second)) ? 0 : 1), 4) || 1}/4 · ✔ ${g.right} · ${g.pts}đ`;
  g.key = (code) => {
    const enter_ = ENTER.includes(code) || code === 'Space', k = pickIndex(code); if (g.over) return;
    if (g.stage === 'drive') { const d = g.drive; if (code === 'ArrowLeft' || code === 'KeyA') d.steer(-1); else if (code === 'ArrowRight' || code === 'KeyD') d.steer(1); else if (code === 'Space' || code === 'ArrowDown' || code === 'KeyS') { d.stop(); press('brake'); } return; }
    if (g.stage === 'event') { if (enter_ && g.t > g.ev.show + 1.2) endEvent(); return; } if (g.stage === 'talk' || g.stage === 'answer') { if (enter_ && !skip()) close(); return; }
    if (g.stage === 'swap') { if (ENTER.includes(code)) start(); else if (code === 'Space') take(g.sel); else if (k >= 0) take(k); else if (code === 'Backspace') g.picked = -1; else move(code); return; } if (g.stage !== 'choose') return;
    if (enter_) start(); else if (code === 'Backspace') { if (chat) { const l = g.task.placed.map((p, i) => i).filter((i) => g.task.placed[i] && !g.task.fixed[i]); if (g.task.placed[g.sel] && !g.task.fixed[g.sel]) down(g.sel); else if (l.length) down(l[l.length - 1]); } else g.task.pins[g.sel] = open(g.sel) ? -1 : g.task.pins[g.sel]; } else if (k >= 0) { if (chat) hang(k); else pin(k); } else move(code);
  };
  g.click = (x, y) => {
    if (g.over) return; if (g.stage === 'drive') { if (inBox(x, y, AT.brake)) { g.drive.stop(); press('brake'); } else g.drive.to(x < 215 ? 0 : x < 345 ? 1 : 2); return; } if (g.stage === 'start') return;
    if (g.stage === 'event') { if (g.t > g.ev.show + 1.2) endEvent(); return; } if (inBox(x, y, g.stage === 'swap' || (g.stage === 'answer' && g.last.swapping) ? LT.hear2 : AT.hear)) { g.hear(); return; } if (g.stage === 'talk' || g.stage === 'answer') { if (!skip()) close(); return; }
    if (inBox(x, y, LT.go)) { start(); return; } const i = boxes().findIndex((b) => inBox(x, y, b)); if (g.stage === 'swap') { if (i >= 0) take(i); return; } if (i >= 0) { if (chat) slot(i); else if (open(i)) home(i); return; } if (g.calm > 0) return;
    if (chat) { const l = g.task.bag.findIndex((_, q) => inBox(x, y, AT.letter(q))); if (l >= 0) hang(l); } else { const l = g.task.shown.findIndex((_, q) => inBox(x, y, LT.tall(q))); if (l >= 0) pin(l); }
  };
  g.update = (dt) => {
    rest(g, dt); g.t += dt; if (g.pressT > 0) { g.pressT -= dt; if (g.pressT <= 0) g.press = ''; } if (g.tip) { g.tip.t -= dt; if (g.tip.t <= 0) g.tip = null; } if (g.fly) { g.fly.k += dt / 0.42; if (g.fly.k >= 1) g.fly = null; } if (g.hung) { g.hung.k += dt / 0.25; if (g.hung.k >= 1) g.hung = null; } if (g.over) { g.endT += dt; return; }
    if (g.stage === 'start') begin(); else if (g.stage === 'event') { if (!g.ev.held && g.t > g.ev.show + Math.max(6, readTime(g.ev.en) + 3)) endEvent(); }
    else if (g.stage === 'drive') { const d = g.drive; if (g.t > 0.35) { let left = dt; while (left > 1e-6 && !d.over) { const s = Math.min(left, 1 / 40), ev = d.step(s); left -= s; if (ev && ev !== 'there') { g.hit = ev; g.hitT = 0; if (ev === 'stamp') sfx('coin'); else raceSfx(ev === 'splash' ? 'skid' : 'bump'); } } } g.hitT = (g.hitT || 0) + dt; engineSpeed(d.speed / S.SPEED * 0.55); if (d.over && (g.arriveT = (g.arriveT || 0) + dt) > 0.45) { g.arriveT = 0; arrive(d); } }
    else if (g.stage === 'talk' && !g.talk.over) { const k = g.talk; k.t += dt; if (k.t > k.hold) { if (k.i >= k.end) answer(); else { k.i += 1; beat(); } } } if (g.shown) g.shown.min -= dt;
  };
  g.dispose = () => stopEngine();
  g.done = () => (g.result && g.endT > 4 ? { id: 'lantern_courier', score: 20 * g.right, right: g.right, asked: S.SEALS, study: 'reading', ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: [...miss], text: `Night Mail: ${g.right} of ${S.SEALS} postmarks!` } : null);
  const art = laterPainter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEAS2[level - 4](c, t); return g;
}
