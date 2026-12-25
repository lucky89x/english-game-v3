// (22/12, turn 142) Robot Builder, the deeper game: the rules of play (docs/KE_HOACH_MINI_GAME_SAU.md, 2.17). The orders and the parts are in
// core/deep/robot.js, the pictures in ui/deep/robot_art.js. Without LEVELS the old game of ui/landgames.js runs.
// A visit: 6 orders. phase 'build': choose parts, no clock; TEST IT (Enter). phase 'track': the robot walks from station to station (a key: faster).
// phase 'fail': it broke down, the words of that need are lit; a spanner (two in a visit, one in level 3) buys a repair, or the child says no.
// phase 'tell': thanks, or the right robot and the words that decided. 'over': the parade and the stars. A need that went wrong comes back once in
// the order of another customer, for record points only. In level 3 the weather board changes once in a visit, just before a test.
// (23/12) Level 4 uses the same game: the robot is already built (g.q.from), exactly g.q.max parts must be different (S.swap), and the fifth customer is one
// of the first two again with her repaired robot (g.fixed). Level 5 is fairGame below: two robots for one text, twice; then the news; then two calls, for
// which the child sends one of her own four robots (phase 'send').
import * as S from '../../core/deep/robot.js';
import { HOST_FACES } from '../art/hosts.js';
import { Again, pickFresh } from '../../core/levels.js';
import { HEAR_HIT } from '../levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { painter, AT, IDEAS, WALK, ACT } from './robot_art.js';
import { shop, fairPainter, IDEAS2, AT5, mapScene } from './robot_art2.js';

const same = (a, b) => ['head', 'base', 'colour'].every((k) => a[k] === b[k]) && [...a.hands].sort().join() === [...b.hands].sort().join();
const NEEDS_ONE = { head: 'Your robot still needs a head!', hands: 'Your robot still needs a hand!', base: 'And how will your robot move?', colour: 'Which colour will your robot have?' }, CHANGED = 'Wait! The board has just changed. Look again!', SAME = 'Change something on your robot first!';
/** What is said when a part cannot go on a robot that is already built, or when too few parts are different. */
const NO = { hands: 'Its hands are full. Take one part off first!', max: (n) => (n > 1 ? `Only ${n === 2 ? 'two' : 'three'} changes! Put one part back first.` : 'Only one change! Put the new part back first.'), few: (n) => (n > 1 ? `You must change ${n === 2 ? 'two' : 'three'} parts. Read the text again!` : 'You must change one part. Read the text again!') };
const copy = (r) => ({ ...r, hands: [...r.hands] });
/** The keys of the shelf, the same in every level. do: { choose(row, i), test(), clear(row) }. */
function shelfKey(g, code, { choose, test, clear }) {
  const list = S.ROWS[g.row].list, n = list.length, i = pickIndex(code, n);
  if (i >= 0) choose(g.row, i); else if (code === 'Enter' || code === 'NumpadEnter') test(); else if (code === 'Space') choose(g.row, g.col);
  else if (code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowDown' || code === 'KeyS') { g.row = (g.row + (code === 'ArrowUp' || code === 'KeyW' ? 3 : 1)) % 4; g.col = Math.min(g.col, S.ROWS[g.row].list.length - 1); g.book = S.ROWS[g.row].list[g.col]; g.tip = null; } else if (code === 'ArrowLeft' || code === 'KeyA') { g.col = (g.col + n - 1) % n; g.book = list[g.col]; g.tip = null; } else if (code === 'ArrowRight' || code === 'KeyD') { g.col = (g.col + 1) % n; g.book = list[g.col]; g.tip = null; }
  else if (code === 'Backspace' || code === 'Delete') clear(S.ROWS[g.row].id);
}
/** The part of the shelf under the finger: [row, i] or null. */
const tileAt = (x, y) => { for (let r = 0; r < 4; r++) for (let k = 0; k < S.ROWS[r].list.length; k++) if (inBox(x, y, AT.tile(r, k))) return [r, k]; return null; };
/** The next thing to press on the way to a robot (the hand of the first try). null: it is ready. */
function stepTo(g, want) {
  const tile = (p) => { const r = S.ROWS.findIndex((x) => x.list.includes(p)); return AT.tile(r, S.ROWS[r].list.indexOf(p)); }, from = g.q.from, own = g.robot, off = own.hands.find((h) => !want.hands.includes(h)), add = want.hands.find((h) => !own.hands.includes(h));
  if (from) for (const k of ['head', 'base', 'colour']) if (own[k] !== want[k] && own[k] !== from[k]) return tile(own[k]);
  if (off && (from || own.hands.length >= g.q.hands)) return tile(off); if (add) return tile(add); for (const k of ['head', 'base', 'colour']) if (own[k] !== want[k]) return tile(want[k]); return null;
}

export function deepGame(rnd = Math.random, o = {}) { return (o.level === 5 ? fairGame : orderGame)(rnd, o); }
function orderGame(rnd, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
  const row = S.LEVELS[level - 1], used = [], ids = S.plan(level, grade).map((pool) => { const [f] = pickFresh(pool.filter((x) => !used.includes(x.id) && (x.part !== 'back' || used.includes(x.id.slice(0, 2)))), 1, st || {}, rnd); used.push(f.id); return f.id; });
  const can = ids.map((id, i) => (level === 3 && i >= 2 && S.changeable(S.makeOrder(id, rnd)) ? i : -1)).filter((i) => i >= 0), turnAt = can.length ? can[Math.floor(rnd() * can.length) % can.length] : -1;
  const steps = [...(first ? [{ kind: 'trial' }] : []), ...ids.map((id, i) => ({ kind: 'order', id, turn: i === turnAt }))], back = new Again(2, 1), seen = [];
  const g = { title: '🤖 Robot Builder', help: level === 4 ? `Khách mang robot cũ tới. Đọc (R: nghe lại): việc làm tốt thì GIỮ bộ phận đó, việc hỏng thì THAY. Đúng 2 thay đổi; bấm bộ phận mới lần nữa là trả lại cái cũ; tay thì gỡ ra trước. ↑ ↓ chọn hàng, phím số chọn hình, Enter: chạy thử. Cờ lê: ${S.SPARES[3]} cái. ${prizeNote('robot', guest)}` : `Đọc xem robot phải LÀM gì (R: nghe lại). Chọn đầu, tay, chân, màu: bấm vào hình, hoặc ↑ ↓ chọn hàng rồi bấm phím số (← → và Space cũng được). "Test it!" (Enter) cho robot chạy thử. Hỏng thì dùng 1 cờ lê để sửa, cả lượt có ${S.SPARES[level - 1]} cái. ${prizeNote('robot', guest)}`, music: 'synthwave', learn: 'reading', tap: true, look: HOST_FACES.Tess, hostName: 'Tess',
    levelRow: row, level, helper, phase: 'start', step: null, at: 0, n: 0, right: 0, once: 0, pts: 0, gain: 0, marks: [], q: null, robot: S.bare(), row: 0, col: 0, book: '', spares: S.SPARES[level - 1], fixing: null, repaired: 0, tries: 0, turned: 0, trk: null, tip: null, model: null, album: [], fixed: {}, full: 0, shown: null, calm: 0, wait: 0, endT: 0, over: false, press: '', pressT: 0, trial: false, extra: false, mx: -1, my: -1 };
  // ---- the steps of a visit
  const next = () => {
    const once = !g.extra && !g.trial ? back.due(g.at < steps.length ? g.n : 99) : null, id = once ? S.kin(once.idea, level, grade, used, rnd) : ''; g.step = id ? { kind: 'extra', id, mend: once.id } : steps[g.at];
    Object.assign(g, { shown: null, tip: null, model: null, trk: null, robot: S.bare(), row: 0, col: 0, book: '', fixing: null, repaired: 0, tries: 0, turned: 0, calm: 0.5, gain: 0 }); if (!g.step) { finish(); return; } if (!id) g.at += 1;
    g.trial = g.step.kind === 'trial'; g.extra = g.step.kind === 'extra'; g.q = S.makeOrder(g.trial ? S.TRIALS[level - 1] : g.step.id, rnd, null, g.step.id ? g.fixed[g.step.id.slice(0, 2)] : null); if (g.q.from) g.robot = copy(g.q.from); if (g.extra) used.push(g.q.id); else if (!g.trial) seen.push(g.q.id); g.phase = 'build'; say(g, g.q.text);
  };
  const finish = () => {
    g.phase = 'over'; g.over = true; g.pts += g.spares * S.PAY.spare; const goal = g.right >= S.NEED;
    g.result = { goal, clean: g.right === S.ROUNDS, skill: goal && g.once >= S.NEED && g.spares === S.SPARES[level - 1] && !helper, helper }; say(g, goal ? 'What a team of robots! Well done!' : 'Good work! The next robots will be even better!', 0.9);
  };
  const tell = (s, t = 3.4) => { g.tip = { line: s, t }; };
  // ---- building
  const full = () => S.missing(g.robot, g.q.hands) === '', filled = (r) => (r === 1 ? g.robot.hands.length >= g.q.hands : !!g.robot[S.ROWS[r].id]);
  const choose = (r, k) => {
    const part = S.ROWS[r].list[k]; if (g.phase !== 'build' || !part) return;
    if (g.q.from) { const x = S.swap(g.q.from, g.robot, part, g.q.max); g.row = r; g.col = k; g.book = part; if (x.no) { g.full = 0.6; tell(x.no === 'hands' ? NO.hands : NO.max(g.q.max)); } else { g.robot = x.robot; g.tip = null; } return; } const was = filled(r); g.robot = S.put(g.robot, part, g.q.hands); g.tip = null; g.row = r; g.col = k; g.book = part;
    if (!was && filled(r) && !full()) { for (let i = 1; i < 4; i++) { const q = (r + i) % 4; if (!filled(q)) { g.row = q; g.col = 0; break; } } }
  };
  const test = () => {
    if (g.phase !== 'build' || g.calm > 0) return; g.press = 'test'; g.pressT = 0.16; const m = S.missing(g.robot, g.q.hands); if (m) { g.row = S.ROWS.findIndex((x) => x.id === m); g.col = 0; tell(m === 'hands' && g.robot.hands.length ? 'It has only one hand! Choose the other one.' : NEEDS_ONE[m]); return; }
    if (g.q.from && S.changes(g.q.from, g.robot).length !== g.q.max) { g.full = 0.6; tell(NO.few(g.q.max)); return; }
    if (g.fixing && same(g.fixing, g.robot)) { tell(SAME); return; }
    if (g.step.turn && !g.turned) { const { facts, flip } = S.turned(g.q); g.turned = 1; g.turnT = 0; g.q = S.withFacts(g.q, facts); g.flip = flip; g.calm = 0.9; tell(CHANGED, 6); say(g, CHANGED, 0.9); return; }
    const res = S.judge(g.q, g.robot), walk = g.q.needs.filter((n) => n.part); g.phase = 'track'; g.tip = null; g.fast = 1; g.trk = { list: walk, i: 0, u: 0, ok: res.ok, bad: res.bad < 0 || res.bad >= walk.length ? (res.bad < 0 ? -1 : walk.length) : res.bad, need: res.ok ? null : g.q.needs[res.bad] };
  };
  // ---- the end of the track
  const close = (ok) => {
    const n = ok ? null : g.trk.need, line = ok ? S.THANKS[Math.floor(rnd() * S.THANKS.length) % S.THANKS.length] : S.why(n), pay = !ok || g.trial ? 0 : g.extra ? S.PAY.extra : g.repaired ? S.PAY.repaired : S.PAY.once;
    if (g.step.kind === 'order') { g.n += 1; g.marks.push(ok ? 'right' : 'wrong'); if (ok) { g.right += 1; if (!g.repaired) g.once += 1; g.album.push({ ...g.robot, who: g.q.who }); } else back.missed(g.n, S.ideaOf(n), g.q.id); } else if (g.extra && ok) back.mended(g.step.mend);
    g.pts += pay; g.gain = pay; g.model = ok ? null : S.mend(g.q, g.robot, rnd); if (g.step.kind === 'order') g.fixed[g.q.id] = copy(g.model || g.robot); g.phase = 'tell'; g.shown = { ok, line, need: n, ...hold(ok ? 1.5 : 3.4, line) }; say(g, line, 0.88);
  };
  const broken = () => { const line = S.oops(g.trk.need); g.tries += 1; if (g.extra || (g.trial ? g.tries > 3 : !g.spares)) { close(false); return; } g.phase = 'fail'; g.calm = 0.7; g.line2 = line; say(g, line, 0.9); };
  /** Backspace: a row is empty again, or as it was when the robot came in. */
  const clear = (id) => { const f = g.q.from; g.tip = null; if (f) g.robot = { ...g.robot, [id]: id === 'hands' ? [...f.hands] : f[id] }; else if (id === 'hands') g.robot = { ...g.robot, hands: g.robot.hands.slice(0, -1) }; else g.robot = { ...g.robot, [id]: '' }; };
  const repair = () => { if (!g.trial) { g.spares -= 1; g.repaired += 1; } g.fixing = copy(g.robot); g.phase = 'build'; g.calm = 0.5; g.row = 0; g.col = 0; g.book = ''; g.line = g.q.text; };
  /** Where the hand of the first try points. */
  g.guide = () => {
    if (!g.trial || g.phase !== 'build') return null; if (g.q.from) return stepTo(g, S.solved(g.q)) || AT.test; const wrong = g.q.needs.find((n) => !S.meets(n, g.robot)); if (wrong) { const r = S.ROWS.findIndex((x) => x.list.includes(wrong.part)); return AT.tile(r, S.ROWS[r].list.indexOf(wrong.part)); }
    const m = S.missing(g.robot, g.q.hands), r = S.ROWS.findIndex((x) => x.id === m); return m ? AT.tile(r, S.ROWS[r].list.findIndex((p, k) => k && !g.robot.hands.includes(p))) : AT.test;
  };
  // ---- hands
  g.hear = () => { if (g.phase === 'build' && g.q) g.line = g.q.text; again(g); };
  // "Chưa hiểu" (ui/arcade.js): the order, with what she has just heard about it
  g.whyLine = () => [g.phase === 'tell' && g.shown ? g.shown.line : g.phase === 'fail' ? g.line2 : '', g.q ? g.q.text : ''];
  g.info = () => `${Math.min(Math.max(1, g.n + (g.over || g.extra || g.phase === 'tell' ? 0 : 1)), S.ROUNDS)}/${S.ROUNDS} · ✔ ${g.right} · ${g.pts}đ`;
  g.key = (code) => {
    if (g.over || !g.q) return; if (g.phase === 'track') { g.fast = 2.6; return; } if (g.shown) { skip(g); return; }
    if (g.phase === 'fail') { if (g.calm > 0) return; const i = pickIndex(code, 2); if (g.trial ? code === 'Enter' || code === 'NumpadEnter' || i === 0 : i === 0) repair(); else if (i === 1 && !g.trial) close(false); return; }
    if (g.phase === 'build') shelfKey(g, code, { choose, test, clear });
  };
  g.drag = (x, y) => { g.mx = x; g.my = y; };
  g.click = (x, y) => {
    if (g.over || !g.q) return; if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (g.phase === 'track') { g.fast = 2.6; return; } if (g.shown) { skip(g); return; }
    if (g.phase === 'fail') { if (g.calm > 0) return; if (inBox(x, y, g.trial ? AT.retry : AT.repair)) repair(); else if (!g.trial && inBox(x, y, AT.no)) close(false); return; }
    if (g.phase !== 'build') return; if (inBox(x, y, AT.test)) { test(); return; } const at = tileAt(x, y); if (at) choose(...at);
  };
  g.update = (dt) => {
    rest(g, dt); if (g.pressT > 0) { g.pressT -= dt; if (g.pressT <= 0) g.press = ''; } if (g.tip) { g.tip.t -= dt; if (g.tip.t <= 0) g.tip = null; } if (g.turned) g.turnT += dt; g.full = Math.max(0, g.full - dt);
    if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; }
    if (g.phase === 'track') { const k = g.trk; k.u += dt * g.fast; const last = k.i >= k.list.length, stop = WALK + ACT * (k.i === k.bad ? 1.25 : last ? 0.7 : 1); if (k.u < stop) return; if (k.i === k.bad) broken(); else if (last) close(true); else { k.i += 1; k.u = 0; } return; }
    if (g.shown && wane(g, dt)) next();
  };
  g.done = () => (g.over && g.endT > 3 ? { id: 'robot', score: g.right, right: g.right, asked: S.ROUNDS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, text: `Robot Builder: ${g.right} of ${S.ROUNDS} robots did their job!` } : null);
  const art = painter(g, level === 4 ? shop : null); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => (IDEAS[level - 1] || IDEAS2[level - 4])(c, t);
  return g;
}

// ---------------------------------------------------------------- level 5: the City Fair
/** Two robots for one text (g.team, g.bots, g.cur: the one she works on), twice: four robots, g.crew. Then the news, then two calls: she sends one of the
 *  four (phase 'send') after g.q.max changes; it is away for the second call. Every robot and every call is one point of the six. */
function fairGame(rnd, { grade = 6, level = 5, st = null, helper = false, first = false, guest = false } = {}) {
  const row = S.LEVELS[level - 1], acts = [1, 2].map((a) => pickFresh(S.teamsOf(a, grade), 1, st || {}, rnd)[0]), kind = S.newsFor(grade, st, rnd), seen = [], lost = new Set(), used = [];
  const steps = [...(first ? [{ kind: 'trial', t: S.TEAM_TRIAL }] : []), { kind: 'team', act: 1, t: acts[0] }, { kind: 'team', act: 2, t: acts[1] }, { kind: 'news' }, { kind: 'call' }, { kind: 'call' }];
  const g = { title: '🤖 Robot Builder', help: `Lắp HAI robot theo một lời dặn: he là robot trai, she là robot gái, both là cả hai. Đổi robot: phím Q hoặc bấm vào robot. ↑ ↓ chọn hàng, phím số chọn hình, Enter: chạy thử. Buổi tối con gửi một robot của mình đi giúp, thay đúng số bộ phận ghi trên bảng. Cờ lê: ${S.SPARES[4]} cái. ${prizeNote('robot', guest)}`, music: 'synthwave', learn: 'reading', tap: true, look: HOST_FACES.Tess, hostName: 'Tess',
    levelRow: row, level, helper, fair: true, news: kind, act: 1, phase: 'start', step: null, at: 0, n: 0, right: 0, once: 0, pts: 0, gain: 0, marks: [], q: null, robot: S.bare(), team: [], bots: [], cur: 0, only: -1, queue: [], crew: [], away: [], pick: 0, call: null, row: 0, col: 0, book: '', spares: S.SPARES[4], fixing: null, repaired: 0, tries: 0, trk: null, tip: null, model: null, modelName: '', full: 0, newsT: 0, shown: null, calm: 0, wait: 0, endT: 0, over: false, press: '', pressT: 0, trial: false, extra: false, mx: -1, my: -1 };
  const tell = (line, t = 3.6) => { g.tip = { line, t }; }, crewRobots = () => g.crew.map((x) => x.robot), fresh = () => Object.assign(g, { shown: null, tip: null, model: null, trk: null, row: 0, col: 0, book: '', fixing: null, repaired: 0, tries: 0, calm: 0.5, gain: 0, only: -1 });
  const turnTo = (i) => { g.bots[g.cur] = g.robot; g.cur = i; g.q = g.team[i]; g.robot = g.bots[i]; g.tip = null; const r = S.ROWS.findIndex((x) => (x.id === 'hands' ? g.robot.hands.length < g.q.hands : !g.robot[x.id])); g.row = Math.max(0, r); g.col = 0; g.book = ''; };
  const next = () => {
    fresh(); g.step = steps[g.at++]; if (!g.step) { finish(); return; } const s = g.step; g.trial = s.kind === 'trial';
    if (s.kind === 'news') { g.phase = 'news'; g.newsT = 0; g.act = 3; g.q = null; g.line = S.NEWS[kind].before; return; }
    if (s.kind === 'call') { g.call = S.pickCall(crewRobots(), g.away, kind, grade, st, used, rnd); used.push(g.call.id); seen.push(g.call.id); g.q = g.call; g.phase = 'send'; g.pick = g.crew.findIndex((_, i) => !g.away.includes(i)); say(g, g.q.text); return; }
    if (s.act) { g.act = s.act; seen.push(s.t.id); } g.team = S.makeTeam(s.t); g.bots = [S.bare(), S.bare()]; g.cur = 0; g.q = g.team[0]; g.robot = g.bots[0]; g.phase = 'build'; say(g, g.q.text);
  };
  const finish = () => { g.phase = 'over'; g.over = true; g.q = null; g.pts += g.spares * S.PAY.spare; const goal = g.right >= S.NEED; g.result = { goal, clean: g.right === S.ROUNDS, skill: goal && g.once >= S.NEED && g.spares === S.SPARES[4] && !helper, helper }; g.endLine = goal ? S.NEWS[kind].end : 'The fair goes on! Your robots will do even better next time!'; say(g, g.endLine, 0.9); };
  // ---- building
  const full = () => S.missing(g.robot, g.q.hands) === '';
  const choose = (r, k) => {
    const part = S.ROWS[r].list[k]; if (g.phase !== 'build' || !part) return; g.row = r; g.col = k; g.book = part;
    if (g.q.call) { const x = S.swap(g.q.from, g.robot, part, g.q.max); if (x.no) { g.full = 0.6; tell(x.no === 'hands' ? NO.hands : NO.max(g.q.max)); } else { g.robot = x.robot; g.tip = null; } return; }
    const filled = (i) => (i === 1 ? g.robot.hands.length >= 2 : !!g.robot[S.ROWS[i].id]), was = filled(r); g.robot = S.put(g.robot, part, 2); g.bots[g.cur] = g.robot; g.tip = null; if (!was && filled(r) && !full()) for (let i = 1; i < 4; i++) if (!filled((r + i) % 4)) { g.row = (r + i) % 4; g.col = 0; break; }
  };
  const clear = (id) => { const f = g.q.call ? g.q.from : null; g.tip = null; g.robot = { ...g.robot, [id]: f ? (id === 'hands' ? [...f.hands] : f[id]) : id === 'hands' ? g.robot.hands.slice(0, -1) : '' }; if (!f) g.bots[g.cur] = g.robot; };
  /** Q: the other robot of the pair; with a call: back to the four robots. */
  const other = () => { if (g.phase !== 'build') return; if (g.q.call) { g.phase = 'send'; g.pick = g.q.bot; g.calm = 0.3; g.tip = null; } else if (g.only < 0) turnTo(1 - g.cur); };
  /** After a repair of a robot that needs more changes than the ticket allows: it stays here, and she chooses again. */
  const tooMany = (i) => tell(`${g.crew[i].name} needs too many changes. Send another robot!`, 6), hopeless = (i) => !!g.fixing && g.fixing.bot === i && !g.call.best.includes(i);
  const sendOff = (i) => { if (g.phase !== 'send' || g.calm > 0 || !g.crew[i]) return; if (g.away.includes(i)) { tell(`${g.crew[i].name} is still busy. Choose another robot!`); return; } if (hopeless(i)) { g.pick = i; tooMany(i); return; } g.pick = i; g.q = S.send(g.call, crewRobots(), i); g.robot = g.fixing && g.fixing.bot === i ? copy(g.fixing.robot) : copy(g.crew[i].robot); g.phase = 'build'; g.row = 0; g.col = 0; g.book = ''; g.calm = 0.25; g.tip = null; };
  const LACK = { head: 'a head', hands: 'two hands', base: 'a base', colour: 'a colour' };
  const test = () => {
    if (g.phase !== 'build' || g.calm > 0) return; g.press = 'test'; g.pressT = 0.16; const lack = (r) => S.missing(r, 2);
    if (g.q.call) { const m = lack(g.robot); if (m) { tell('It has only one hand! Choose the other one.'); g.row = 1; return; } if (S.changes(g.q.from, g.robot).length !== g.q.max) { g.full = 0.6; tell(NO.few(g.q.max)); return; } if (g.fixing && g.fixing.bot === g.q.bot && same(g.fixing.robot, g.robot)) { tell(SAME); return; } walk(-1); return; }
    for (const i of g.only >= 0 ? [g.only] : [g.cur, 1 - g.cur]) { const m = lack(g.bots[i]); if (m) { if (i !== g.cur) turnTo(i); g.row = S.ROWS.findIndex((x) => x.id === m); g.col = 0; tell(`${g.team[i].name} still needs ${LACK[m]}!`); return; } }
    if (g.only >= 0) { if (same(g.fixing.robot, g.robot)) { tell(SAME); return; } walk(g.only); return; } g.queue = [0, 1]; walk(g.queue.shift());
  };
  /** The robot goes over the track. i: the robot of the pair, -1: the one she has sent. */
  const walk = (i) => {
    if (i >= 0) { g.cur = i; g.q = g.team[i]; g.robot = g.bots[i]; } const res = S.judge(g.q, g.robot), list = g.q.needs.filter((n) => n.part);
    g.phase = 'track'; g.tip = null; g.shown = null; g.fast = 1; g.trk = { list, i: 0, u: 0, ok: res.ok, bad: res.bad, need: res.ok ? null : g.q.needs[res.bad] };
  };
  const after = () => { if (g.queue.length) { g.tries = 0; g.repaired = 0; g.fixing = null; g.only = -1; g.gain = 0; walk(g.queue.shift()); } else next(); };
  /** The end of a robot. A call for the wrong robot: another one goes instead (it is the busy one then), and the line tells what had to be changed on that one. */
  const close = (ok) => {
    const call = g.q.call, name = call ? g.crew[g.q.bot].name : g.q.name, away = !ok && call && !g.call.best.includes(g.q.bot); let n = ok ? null : g.trk.need, line = ok ? S.PRAISE(name, Math.floor(rnd() * 5)) : `${name}: ${S.why(n)}`; g.gain = !ok || g.trial ? 0 : g.repaired ? S.PAY.repaired : S.PAY.once; g.pts += g.gain; let bot = call ? g.q.bot : -1;
    if (ok) g.model = null; else if (call) { if (away) { bot = g.call.best[0]; n = g.q.needs.find((x) => !S.meets(x, g.crew[bot].robot)) || n; line = `${g.crew[bot].name} goes instead! ${S.why(n)}`; } g.model = S.solved(S.send(g.call, crewRobots(), bot)); g.modelName = g.crew[bot].name; } else { g.model = S.mend(g.q, g.robot, rnd); g.modelName = name; }
    if (!g.trial) { g.n += 1; g.marks.push(ok ? 'right' : 'wrong'); if (ok) { g.right += 1; if (!g.repaired) g.once += 1; } else lost.add(g.q.id); if (call) { g.crew[bot].robot = copy(g.model || g.robot); g.away.push(bot); } else g.crew.push({ name, he: g.q.he, robot: copy(g.model || g.robot) }); }
    g.phase = 'tell'; g.shown = { ok, line, need: n, ...hold(ok ? 1.5 : 3.4, line) }; say(g, line, 0.88);
  };
  const broken = () => { g.tries += 1; if (g.trial ? g.tries > 3 : !g.spares) { close(false); return; } g.phase = 'fail'; g.calm = 0.7; g.line2 = S.oops(g.trk.need); say(g, g.line2, 0.9); };
  const repair = () => { if (!g.trial) { g.spares -= 1; g.repaired += 1; } g.fixing = { bot: g.q.call ? g.q.bot : g.cur, robot: copy(g.robot) }; g.only = g.q.call ? -1 : g.cur; g.phase = 'build'; g.calm = 0.5; g.row = 0; g.col = 0; g.book = ''; g.line = g.q.text; if (g.q.call && hopeless(g.q.bot)) { g.phase = 'send'; g.pick = g.q.bot; tooMany(g.q.bot); } };
  g.guide = () => { if (!g.trial || g.phase !== 'build') return null; const at = stepTo(g, S.mend(g.q, g.robot, () => 0.3)); if (at) return at; return g.only < 0 && S.missing(g.bots[1 - g.cur], 2) ? AT5.bot(1 - g.cur) : AT.test; };
  // ---- hands
  g.hear = () => { if ((g.phase === 'build' || g.phase === 'send') && g.q) g.line = g.q.text; again(g); };
  // "Chưa hiểu" (ui/arcade.js): the news, or the order with what she has just heard about it
  g.whyLine = () => (g.phase === 'news' ? S.NEWS[kind][g.newsT >= S.NEWS_AT ? 'line' : 'before'] : [g.phase === 'tell' && g.shown ? g.shown.line : g.phase === 'fail' ? g.line2 : '', g.q ? g.q.text : '']);
  g.info = () => `${Math.min(Math.max(1, g.n + (g.over || g.phase === 'tell' || g.phase === 'news' ? 0 : 1)), S.ROUNDS)}/${S.ROUNDS} · ✔ ${g.right} · ${g.pts}đ`;
  const goOn = () => { if (g.newsT > S.NEWS_AT + 1) next(); }, enter = (code) => code === 'Enter' || code === 'NumpadEnter' || code === 'Space';
  g.key = (code) => {
    if (g.over) return; if (g.phase === 'news') { if (enter(code)) goOn(); return; } if (!g.q) return; if (g.phase === 'track') { g.fast = 2.6; return; } if (g.shown) { skip(g); return; }
    if (g.phase === 'fail') { if (g.calm > 0) return; const i = pickIndex(code, 2); if (g.trial ? enter(code) || i === 0 : i === 0) repair(); else if (i === 1 && !g.trial) close(false); return; }
    if (g.phase === 'send') { const i = pickIndex(code, g.crew.length), step = code === 'ArrowRight' || code === 'KeyD' ? 1 : code === 'ArrowLeft' || code === 'KeyA' ? g.crew.length - 1 : 0; if (i >= 0) { g.pick = i; sendOff(i); } else if (step) { do g.pick = (g.pick + step) % g.crew.length; while (g.away.includes(g.pick)); g.tip = null; } else if (enter(code)) sendOff(g.pick); return; }
    if (code === 'KeyQ') other(); else shelfKey(g, code, { choose, test, clear });
  };
  g.drag = (x, y) => { g.mx = x; g.my = y; };
  g.click = (x, y) => {
    if (g.over) return; if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (g.phase === 'news') { if (inBox(x, y, AT5.go)) goOn(); return; } if (!g.q) return; if (g.phase === 'track') { g.fast = 2.6; return; } if (g.shown) { skip(g); return; }
    if (g.phase === 'fail') { if (g.calm > 0) return; if (inBox(x, y, g.trial ? AT.retry : AT.repair)) repair(); else if (!g.trial && inBox(x, y, AT.no)) close(false); return; }
    if (g.phase === 'send') { for (let i = 0; i < g.crew.length; i++) if (inBox(x, y, AT5.crew(i))) { sendOff(i); return; } return; }
    if (g.calm > 0) return; if (inBox(x, y, AT.test)) { test(); return; } const at = tileAt(x, y); if (at) { choose(...at); return; } if (g.q.call) { if (inBox(x, y, AT5.other)) other(); return; } for (const i of [0, 1]) if (i !== g.cur && inBox(x, y, AT5.bot(i))) other();
  };
  g.update = (dt) => {
    rest(g, dt); if (g.pressT > 0) { g.pressT -= dt; if (g.pressT <= 0) g.press = ''; } if (g.tip) { g.tip.t -= dt; if (g.tip.t <= 0) g.tip = null; } g.full = Math.max(0, g.full - dt);
    if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; } if (g.phase === 'news') { const was = g.newsT; g.newsT += dt; if (was < S.NEWS_AT && g.newsT >= S.NEWS_AT) say(g, S.NEWS[kind].line, 0.9); return; }
    if (g.phase === 'track') { const k = g.trk; k.u += dt * g.fast; const last = k.i >= k.list.length, stop = WALK + ACT * (k.i === k.bad ? 1.25 : last ? 0.7 : 1); if (k.u < stop) return; if (k.i === k.bad) broken(); else if (last) close(true); else { k.i += 1; k.u = 0; } return; }
    if (g.shown && wane(g, dt)) after();
  };
  g.done = () => (g.over && g.endT > 8 ? { id: 'robot', score: g.right, right: g.right, asked: S.ROUNDS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: [...lost], text: `Robot Builder: your robots did ${g.right} of ${S.ROUNDS} jobs at the City Fair!` } : null);
  const art = fairPainter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEAS2[1](c, t); return g;
}
/** The level map: the city with the test track. */
export const MAP = { title: '🤖 Robot Builder', look: HOST_FACES.Tess, music: 'synthwave', scene: mapScene };
