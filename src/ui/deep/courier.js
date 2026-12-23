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

const HELP = 'Chọn cửa sổ (← → ↑ ↓), chọn lá thư trả lời đúng (1–5), rồi Enter để đi. Lái xe: ← → đổi làn, Space phanh. R: nghe đọc. Bấm chuột hay chạm đều được.';
const TRY = [['Read the window. Which letter is the answer?', 'Đọc cửa sổ trước, rồi tìm lá thư trả lời được câu đó.'], ['One letter is right for both. Who needs it more?', 'Một lá hợp cả hai nhà. Nhà nào không có lá nào khác?'], ['A friend, or a head teacher? Choose the right words!', 'Bạn bè thì nói thoải mái, cô hiệu trưởng thì nói lịch sự.']];
const DONE = ['A smile at every window. Thank you!', 'You kept the right letter for every home!', 'You always found the right words!'];
export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false } = {}) {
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
export const MAP = { title: '✉ Night Mail', look: POSTIE, music: 'lofi', scene };
