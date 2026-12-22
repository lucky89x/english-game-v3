// (22/12, turn 142) Robot Builder, the deeper game: the rules of play (docs/KE_HOACH_MINI_GAME_SAU.md, 2.17). The orders and the parts are in
// core/deep/robot.js, the pictures in ui/deep/robot_art.js. Without LEVELS the old game of ui/landgames.js runs.
// A visit: 6 orders. phase 'build': choose parts, no clock; TEST IT (Enter). phase 'track': the robot walks from station to station (a key: faster).
// phase 'fail': it broke down, the words of that need are lit; a spanner (two in a visit, one in level 3) buys a repair, or the child says no.
// phase 'tell': thanks, or the right robot and the words that decided. 'over': the parade and the stars. A need that went wrong comes back once in
// the order of another customer, for record points only. In level 3 the weather board changes once in a visit, just before a test.
import * as S from '../../core/deep/robot.js';
import { Again, pickFresh } from '../../core/levels.js';
import { HEAR_HIT } from '../levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { painter, AT, IDEAS, scene, WALK, ACT } from './robot_art.js';

const same = (a, b) => ['head', 'base', 'colour'].every((k) => a[k] === b[k]) && [...a.hands].sort().join() === [...b.hands].sort().join();
const NEEDS_ONE = { head: 'Your robot still needs a head!', hands: 'Your robot still needs a hand!', base: 'And how will your robot move?', colour: 'Which colour will your robot have?' }, CHANGED = 'Wait! The board has just changed. Look again!', SAME = 'Change something on your robot first!';

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
  const row = S.LEVELS[level - 1], used = [], ids = S.plan(level, grade).map((pool) => { const [f] = pickFresh(pool.filter((x) => !used.includes(x.id)), 1, st || {}, rnd); used.push(f.id); return f.id; });
  const can = ids.map((id, i) => (level === 3 && i >= 2 && S.changeable(S.makeOrder(id, rnd)) ? i : -1)).filter((i) => i >= 0), turnAt = can.length ? can[Math.floor(rnd() * can.length) % can.length] : -1;
  const steps = [...(first ? [{ kind: 'trial' }] : []), ...ids.map((id, i) => ({ kind: 'order', id, turn: i === turnAt }))], back = new Again(2, 1), seen = [];
  const g = { title: '🤖 Robot Builder', help: `Đọc xem robot phải LÀM gì (R: nghe lại). Chọn đầu, tay, chân, màu: bấm vào hình, hoặc ↑ ↓ chọn hàng rồi bấm phím số (← → và Space cũng được). "Test it!" (Enter) cho robot chạy thử. Hỏng thì dùng 1 cờ lê để sửa, cả lượt có ${S.SPARES[level - 1]} cái. ${prizeNote('robot', guest)}`, music: 'synthwave', learn: 'reading', tap: true, look: 'builder', hostName: 'Nova',
    levelRow: row, level, helper, phase: 'start', step: null, at: 0, n: 0, right: 0, once: 0, pts: 0, gain: 0, marks: [], q: null, robot: S.bare(), row: 0, col: 0, book: '', spares: S.SPARES[level - 1], fixing: null, repaired: 0, tries: 0, turned: 0, trk: null, tip: null, model: null, album: [], shown: null, calm: 0, wait: 0, endT: 0, over: false, press: '', pressT: 0, trial: false, extra: false, mx: -1, my: -1 };
  // ---- the steps of a visit
  const next = () => {
    const once = !g.extra && !g.trial ? back.due(g.at < steps.length ? g.n : 99) : null, id = once ? S.kin(once.idea, level, grade, used, rnd) : ''; g.step = id ? { kind: 'extra', id, mend: once.id } : steps[g.at];
    Object.assign(g, { shown: null, tip: null, model: null, trk: null, robot: S.bare(), row: 0, col: 0, book: '', fixing: null, repaired: 0, tries: 0, turned: 0, calm: 0.5, gain: 0 }); if (!g.step) { finish(); return; } if (!id) g.at += 1;
    g.trial = g.step.kind === 'trial'; g.extra = g.step.kind === 'extra'; g.q = S.makeOrder(g.trial ? S.TRIALS[level - 1] : g.step.id, rnd); if (g.extra) used.push(g.q.id); else if (!g.trial) seen.push(g.q.id); g.phase = 'build'; say(g, g.q.text);
  };
  const finish = () => {
    g.phase = 'over'; g.over = true; g.pts += g.spares * S.PAY.spare; const goal = g.right >= S.NEED;
    g.result = { goal, clean: g.right === S.ROUNDS, skill: goal && g.once >= S.NEED && g.spares === S.SPARES[level - 1] && !helper, helper }; say(g, goal ? 'What a team of robots! Well done!' : 'Good work! The next robots will be even better!', 0.9);
  };
  const tell = (s, t = 3.4) => { g.tip = { line: s, t }; };
  // ---- building
  const full = () => S.missing(g.robot, g.q.hands) === '', filled = (r) => (r === 1 ? g.robot.hands.length >= g.q.hands : !!g.robot[S.ROWS[r].id]);
  const choose = (r, k) => {
    const part = S.ROWS[r].list[k]; if (g.phase !== 'build' || !part) return; const was = filled(r); g.robot = S.put(g.robot, part, g.q.hands); g.tip = null; g.row = r; g.col = k; g.book = part;
    if (!was && filled(r) && !full()) { for (let i = 1; i < 4; i++) { const q = (r + i) % 4; if (!filled(q)) { g.row = q; g.col = 0; break; } } }
  };
  const test = () => {
    if (g.phase !== 'build' || g.calm > 0) return; g.press = 'test'; g.pressT = 0.16; const m = S.missing(g.robot, g.q.hands); if (m) { g.row = S.ROWS.findIndex((x) => x.id === m); g.col = 0; tell(m === 'hands' && g.robot.hands.length ? 'It has only one hand! Choose the other one.' : NEEDS_ONE[m]); return; }
    if (g.fixing && same(g.fixing, g.robot)) { tell(SAME); return; }
    if (g.step.turn && !g.turned) { const f = S.changeable(g.q); g.turned = 1; g.turnT = 0; g.q = S.withFacts(g.q, { ...g.q.facts, [f]: !g.q.facts[f] }); g.flip = f; g.calm = 0.9; tell(CHANGED, 6); say(g, CHANGED, 0.9); return; }
    const res = S.judge(g.q, g.robot), walk = g.q.needs.filter((n) => n.part); g.phase = 'track'; g.tip = null; g.fast = 1; g.trk = { list: walk, i: 0, u: 0, ok: res.ok, bad: res.bad < 0 || res.bad >= walk.length ? (res.bad < 0 ? -1 : walk.length) : res.bad, need: res.ok ? null : g.q.needs[res.bad] };
  };
  // ---- the end of the track
  const close = (ok) => {
    const n = ok ? null : g.trk.need, line = ok ? S.THANKS[Math.floor(rnd() * S.THANKS.length) % S.THANKS.length] : S.why(n), pay = !ok || g.trial ? 0 : g.extra ? S.PAY.extra : g.repaired ? S.PAY.repaired : S.PAY.once;
    if (g.step.kind === 'order') { g.n += 1; g.marks.push(ok ? 'right' : 'wrong'); if (ok) { g.right += 1; if (!g.repaired) g.once += 1; g.album.push({ ...g.robot }); } else back.missed(g.n, S.ideaOf(n), g.q.id); } else if (g.extra && ok) back.mended(g.step.mend);
    g.pts += pay; g.gain = pay; g.model = ok ? null : S.mend(g.q, g.robot, rnd); g.phase = 'tell'; g.shown = { ok, line, need: n, ...hold(ok ? 1.5 : 3.4, line) }; say(g, line, 0.88);
  };
  const broken = () => { const line = S.oops(g.trk.need); g.tries += 1; if (g.extra || (g.trial ? g.tries > 3 : !g.spares)) { close(false); return; } g.phase = 'fail'; g.calm = 0.7; g.line2 = line; say(g, line, 0.9); };
  const repair = () => { if (!g.trial) { g.spares -= 1; g.repaired += 1; } g.fixing = { ...g.robot, hands: [...g.robot.hands] }; g.phase = 'build'; g.calm = 0.5; g.row = 0; g.col = 0; g.book = ''; g.line = g.q.text; };
  /** Where the hand of the first try points. */
  g.guide = () => {
    if (!g.trial || g.phase !== 'build') return null; const wrong = g.q.needs.find((n) => !S.meets(n, g.robot)); if (wrong) { const r = S.ROWS.findIndex((x) => x.list.includes(wrong.part)); return AT.tile(r, S.ROWS[r].list.indexOf(wrong.part)); }
    const m = S.missing(g.robot, g.q.hands), r = S.ROWS.findIndex((x) => x.id === m); return m ? AT.tile(r, S.ROWS[r].list.findIndex((p, k) => k && !g.robot.hands.includes(p))) : AT.test;
  };
  // ---- hands
  g.hear = () => { if (g.phase === 'build' && g.q) g.line = g.q.text; again(g); };
  g.info = () => `${Math.min(g.n + (g.over || g.phase === 'tell' ? 0 : 1), S.ROUNDS)}/${S.ROUNDS} · ✔ ${g.right} · ${g.pts}đ`;
  g.key = (code) => {
    if (g.over || !g.q) return; if (g.phase === 'track') { g.fast = 2.6; return; } if (g.shown) { skip(g); return; }
    if (g.phase === 'fail') { if (g.calm > 0) return; const i = pickIndex(code, 2); if (g.trial ? code === 'Enter' || code === 'NumpadEnter' || i === 0 : i === 0) repair(); else if (i === 1 && !g.trial) close(false); return; }
    if (g.phase !== 'build') return; const list = S.ROWS[g.row].list, n = list.length, i = pickIndex(code, n);
    if (i >= 0) choose(g.row, i); else if (code === 'Enter' || code === 'NumpadEnter') test(); else if (code === 'Space') choose(g.row, g.col);
    else if (code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowDown' || code === 'KeyS') { g.row = (g.row + (code === 'ArrowUp' || code === 'KeyW' ? 3 : 1)) % 4; g.col = Math.min(g.col, S.ROWS[g.row].list.length - 1); g.book = S.ROWS[g.row].list[g.col]; g.tip = null; } else if (code === 'ArrowLeft' || code === 'KeyA') { g.col = (g.col + n - 1) % n; g.book = list[g.col]; g.tip = null; } else if (code === 'ArrowRight' || code === 'KeyD') { g.col = (g.col + 1) % n; g.book = list[g.col]; g.tip = null; }
    else if (code === 'Backspace' || code === 'Delete') { const id = S.ROWS[g.row].id; if (id === 'hands') g.robot = { ...g.robot, hands: g.robot.hands.slice(0, -1) }; else g.robot = { ...g.robot, [id]: '' }; }
  };
  g.drag = (x, y) => { g.mx = x; g.my = y; };
  g.click = (x, y) => {
    if (g.over || !g.q) return; if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (g.phase === 'track') { g.fast = 2.6; return; } if (g.shown) { skip(g); return; }
    if (g.phase === 'fail') { if (g.calm > 0) return; if (inBox(x, y, g.trial ? AT.retry : AT.repair)) repair(); else if (!g.trial && inBox(x, y, AT.no)) close(false); return; }
    if (g.phase !== 'build') return; if (inBox(x, y, AT.test)) { test(); return; } for (let r = 0; r < 4; r++) for (let k = 0; k < S.ROWS[r].list.length; k++) if (inBox(x, y, AT.tile(r, k))) { choose(r, k); return; }
  };
  g.update = (dt) => {
    rest(g, dt); if (g.pressT > 0) { g.pressT -= dt; if (g.pressT <= 0) g.press = ''; } if (g.tip) { g.tip.t -= dt; if (g.tip.t <= 0) g.tip = null; } if (g.turned) g.turnT += dt;
    if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; }
    if (g.phase === 'track') { const k = g.trk; k.u += dt * g.fast; const last = k.i >= k.list.length, stop = WALK + ACT * (k.i === k.bad ? 1.25 : last ? 0.7 : 1); if (k.u < stop) return; if (k.i === k.bad) broken(); else if (last) close(true); else { k.i += 1; k.u = 0; } return; }
    if (g.shown && wane(g, dt)) next();
  };
  g.done = () => (g.over && g.endT > 3 ? { id: 'robot', score: g.right, right: g.right, asked: S.ROUNDS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, text: `Robot Builder: ${g.right} of ${S.ROUNDS} robots did their job!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEAS[level - 1](c, t);
  return g;
}
/** The level map: the city with the test track. */
export const MAP = { title: '🤖 Robot Builder', look: 'builder', music: 'synthwave', scene };
