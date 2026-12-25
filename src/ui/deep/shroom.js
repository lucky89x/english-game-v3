// (22/12, turn 141) Mushroom Says, the deeper game: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.1). The rules and the sentences are in
// core/deep/shroom.js. THE PILOT: the other games of ui/deep copy this shape: deepGame(rnd, o) keeps the rules of play (what the keys do, the clock,
// the points), painter(g) draws them and keeps only the motion; MAP is the ground of the level map. Without LEVELS the old game of ui/landgames.js runs.
import * as K from '../art/kit.js';
import { topOf, spring, goOn, glow, stepOf } from '../art/shroom.js';
import { N, HOME, HOST, ROW, LOW, STAY, CHOICE, STRIP, BACK, SAY, STRIP2, BACK2, SAY2, sizeOf, spot, draw1, pip, ground, choosing, IDEA } from './shroom_art.js';
import { bigPainter, cloudOf } from './shroom_art2.js';
import * as S from '../../core/deep/shroom.js';
import { Again, pickFresh } from '../../core/levels.js';
import { sayCard, hearAt, levelEnd, levelMask, flowTiles, stepTile, drawTiles, HEAR_HIT } from '../levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { readTime } from '../speech.js';
import { pickIndex } from '../../core/keys.js';

const CALL_TIME = 90;
/** The seconds a sentence needs, also when nobody reads it aloud. */
const readIn = (s) => Math.max(readTime(s), s.split(' ').length * 0.45);

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
  if (level >= S.HARD_FROM) return bigGame(rnd, { grade, level, st, helper, first, guest });
  const row = S.LEVELS[level - 1], TIME = (grade >= 8 ? 9 : 10) + (helper ? 2 : 0), ids = (lev, long) => S.framesOf(lev, grade, long).map((f) => f.id), pool = (list, k) => pickFresh(list.map((id) => ({ id })), k, st || {}, rnd).map((x) => x.id);
  const plan = S.heardPlan(rnd), lone = ids(1, false), short = ids(level, false), long = ids(level, true), some = pool(short, level === 1 ? 6 : 3), warm = level === 1 ? some.slice(3) : pool(lone, 3), ideas = some.slice(0, 3), longs = pool(long, 3), trick = level >= 3 ? Math.floor(rnd() * 2) : -1;
  const easy = level === 1 ? (grade >= 8 ? 'a6' : 'a2') : level === 2 ? 'p1' : ideas[0]; /* the very first try shows the idea, it is no test */
  const steps = [...(first ? [{ kind: 'hear', trial: true, says: true, ids: [easy, ...short] }] : []), ...warm.map((id, k) => ({ kind: 'hear', says: plan[k], ids: [id, ...lone] })), ...ideas.map((id, k) => ({ kind: 'pick', says: plan[S.WARM + k], ids: [id, ...short], longIds: [longs[k % longs.length], ...long] })), { kind: 'call', trick: trick === 0 }, { kind: 'call', trick: trick === 1 }];
  const g = { title: '🍄 Mushroom Says', help: `Nghe lệnh (phím R: nghe lại) cho tới HẾT câu. Có "Mushroom says": bấm đúng cây nấm (phím 1–6). KHÔNG có: đứng yên (phím 0, Space). Hai lượt cuối con ghép chữ để ra lệnh. ${prizeNote('shroom', guest)}`, music: 'acoustic', learn: 'listening', tap: true, look: 'elf', hostName: 'Clover',
    levelRow: row, phase: 'start', step: null, at: 0, n: 0, right: 0, pts: 0, gain: 0, marks: [], q: null, call: null, built: [], sel: 0, tries: 0, res: null, row: level >= 3 ? S.newRow(level, rnd) : null, shown: null, left: 0, limit: TIME, quiet: 0, wait: 0, longRight: 0, slips: 0, endT: 0, over: false, helper, calm: 0 };
  const back = new Again(2), seen = [];
  // ---- the steps of a visit
  const next = () => {
    g.shown = null; g.res = null; g.calm = 0.5; g.gain = 0;
    const once = g.at < steps.length && !(g.step && g.step.extra) ? back.due(g.n) : null; g.step = once ? { kind: 'hear', extra: true, says: true, ids: [once.idea, ...short], id: once.id } : steps[g.at];
    if (!g.step) { g.phase = 'over'; g.over = true; g.result = outcome(); return; } if (!once) g.at += 1;
    if (g.step.kind === 'pick') { g.phase = 'pick'; g.wait = 14; say(g, 'Would you like a short order or a long one?'); } else if (g.step.kind === 'call') startCall(); else order(g.step.ids);
  };
  const order = (list) => {
    g.phase = 'hear'; g.q = S.makeOrder({ level, ids: list, says: g.step.says, row: level >= 3 && !g.step.trial ? g.row : null, rnd }); g.row = g.q.row; if (!g.step.trial) seen.push(g.q.id);
    g.limit = g.left = TIME; g.quiet = readIn(g.q.text) + 2; say(g, g.q.text);
  };
  const startCall = () => { g.phase = 'call'; g.call = S.makeCall({ level, trick: g.step.trick, rnd }); g.boxes = flowTiles(g.call.tiles); g.built = []; g.sel = 0; g.tries = 0; g.left = CALL_TIME; say(g, g.call.ask); };
  const mark = (ok) => { g.n += 1; g.marks.push(ok ? 'right' : 'wrong'); if (ok) g.right += 1; }, earn = (p) => { g.pts += p; g.gain = p; };
  // ---- the answers
  const answer = (pick) => {
    if (g.phase !== 'hear' || g.shown) return; const q = g.q, ok = S.orderRight(q, pick), why = ok ? null : S.reason(q, pick), line = ok ? (q.says ? 'Well done!' : 'Good! Mushroom did not say it.') : why.line;
    if (g.step.extra) { if (ok) { back.mended(g.step.id); earn(5); } } else if (!g.step.trial) { mark(ok); if (ok) { earn(q.long ? 20 : 10); if (q.long) g.longRight += 1; } else back.missed(g.n, q.id, q.id); }
    g.shown = { pick, ok, why, line, counts: !g.step.extra && !g.step.trial, ...hold(ok ? 1.2 : 3, line) }; say(g, line, 0.85);
  };
  const tell = () => {
    if (g.phase !== 'call' || g.shown || !g.built.length) return; g.tries += 1; const res = S.judge(g.call, g.built.map((i) => g.call.tiles[i])), last = res.ok || g.tries > 1; g.res = res; g.model = !res.ok && last;
    if (!res.ok) g.slips += 1; if (last) { mark(res.ok); if (res.ok) earn(g.tries === 1 ? 20 : 10); }
    g.shown = { ok: res.ok, last, counts: last, line: res.line, ...hold(res.ok ? 1.9 : g.model ? 4.6 : 2.6, res.line) }; say(g, g.model ? `${res.line} Say: ${g.call.model}` : res.line, 0.85);
  };
  const put = (i) => { if (i < 0 || g.built.includes(i) || g.built.length >= 9) return; g.built.push(i); g.sel = i; }, undo = () => { g.built.pop(); };
  const outcome = () => ({ goal: g.right >= S.NEED, clean: g.right === S.ROUNDS && !g.slips, skill: g.longRight >= S.LONG_NEED && !helper, helper });
  // ---- hands
  g.hear = () => again(g);
  // "Chưa hiểu" (ui/arcade.js): the order, or the call with what was said about it
  g.whyLine = () => (g.phase === 'pick' ? g.line : g.phase === 'hear' && g.q ? [g.shown ? g.shown.line : '', g.q.text] : g.phase === 'call' && g.call ? [g.shown ? g.shown.line : '', g.shown && g.model ? g.call.model : '', g.call.ask] : '');
  g.info = () => `${Math.min(g.n + (g.over || (g.shown && g.shown.counts) ? 0 : 1), S.ROUNDS)}/${S.ROUNDS} · ✔ ${g.right} · ${g.pts}đ`;
  g.key = (code) => {
    if (g.over || !g.step || skip(g)) return;
    if (g.phase === 'pick') { const i = pickIndex(code, 2); if (i >= 0) order(i ? g.step.longIds : g.step.ids); return; }
    if (g.phase === 'hear') { if (code === 'Space' || code === 'Digit0' || code === 'Numpad0') answer(-1); else { const i = pickIndex(code, N); if (i >= 0) answer(i); } return; }
    if (code === 'Backspace' || code === 'Delete') undo(); else if (code === 'Space') tell(); else if (code === 'Enter' || code === 'NumpadEnter') put(g.sel); else g.sel = stepTile(g.boxes, g.sel, code);
  };
  g.click = (x, y) => {
    if (g.over || !g.step) return; if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (skip(g)) return;
    if (g.phase === 'pick') { const i = CHOICE.findIndex((b) => inBox(x, y, b)); if (i >= 0) order(i ? g.step.longIds : g.step.ids); return; }
    if (g.phase === 'hear') { if (inBox(x, y, STAY)) { answer(-1); return; } if (y > ROW - 172 && y < ROW + 40) { const i = Math.floor((x - 7) / 91); if (i >= 0 && i < N) answer(i); } return; }
    if (inBox(x, y, SAY)) tell(); else if (inBox(x, y, BACK) || inBox(x, y, STRIP)) undo(); else put(g.boxes.findIndex((b) => inBox(x, y, b)));
  };
  // ---- the clock: nothing is counted before the sentence can have been read to its end
  g.update = (dt) => {
    rest(g, dt); if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; }
    if (g.shown) {
      if (!wane(g, dt)) return; if (g.phase === 'hear') { if (level >= 3 && !g.step.trial) g.row = S.after(g.q); else if (level >= 3) g.row = S.newRow(level, rnd); next(); return; }
      if (g.shown.last) next(); else { g.shown = null; g.calm = 0.5; g.left = Math.max(g.left, 45); g.line = g.call.ask; } return;      // one chance to mend the order: her words are still there
    }
    if (g.phase === 'pick') { g.wait -= dt; if (g.wait <= 0) order(g.step.ids); return; }
    if (g.phase === 'hear' && g.quiet > 0) { g.quiet -= dt; return; } g.left -= dt; if (g.left > 0) return;
    if (g.phase === 'hear') answer(-1); else { g.res = { ok: false, err: 'late', line: 'Time is up! You can say it like this.', hits: [] }; g.model = true; g.slips += 1; mark(false); g.shown = { ok: false, last: true, counts: true, line: g.res.line, ...hold(4.6, g.res.line) }; say(g, `${g.res.line} ${g.call.model}`, 0.85); }
  };
  g.done = () => (g.over && g.endT > 2.4 ? { id: 'shroom', score: g.right, right: g.right, asked: S.ROUNDS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, text: `Mushroom Says: ${g.right} of ${S.ROUNDS} orders done right!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEA[level - 1](c, t);
  return g;
}

// ---------------------------------------------------------------- levels 4-6 (23/12, turn 144): answers with more than one mushroom
// Level 4: two jobs, one press for each. Levels 5 and 6: she chooses the mushrooms (press again: not this one) and then "Go!"; with none chosen the
// same button says "Stay still". g.hops: where the hero jumps, [{ i, t }], t on g.clock; the verdict comes when he has arrived.
// g.echo: a trap she did not fall into comes back at once, and now Mushroom says it: the same order, for 5 points more. Only real orders count for the
// skill star (standing still must not win it).
// g.turned: what happens in the middle of a visit has happened. After it she answers again; what she had answered before is not counted.
const HOP = 0.52, HOPAWAY = 1.15;
export function bigGame(rnd = Math.random, { grade = 6, level = 4, st = null, helper = false, first = false, guest = false } = {}) {
  const row = S.LEVELS[level - 1], fresh = (l) => pickFresh(l.map((id) => ({ id })), l.length, st || {}, rnd).map((x) => x.id), many = level > 4, TIME = [15, 19, 21][level - 4] - (grade >= 8 ? 1 : 0) + (helper ? 3 : 0);
  const steps = [...(first ? [{ kind: 'hear', trial: true, says: true, ids: S.FIRST[level], easy: true }] : []), ...S.bigPlan(level, grade, fresh, rnd)], spare = S.bigFrames(level, grade).short;
  const g = { title: '🍄 Mushroom Says', music: level === 6 ? 'fairy' : 'acoustic', learn: 'listening', tap: true, look: 'elf', hostName: 'Clover', help: `Có "Mushroom says": bấm nấm (phím 1–6)${many ? ', chọn đủ thì bấm Go! (Space)' : ' theo đúng thứ tự các việc'}. KHÔNG có: đứng yên (phím 0). R: nghe lại. Hai lượt cuối con ghép chữ để ra lệnh. ${prizeNote('shroom', guest)}`,
    levelRow: row, level, many, phase: 'start', step: null, at: 0, n: 0, right: 0, pts: 0, gain: 0, marks: [], q: null, call: null, list: [], hops: [], clock: 0, busy: 0, going: false, turned: false, turn: null, lock: 0, notice: '', buffer: [], built: [], sel: 0, tries: 0, res: null, model: false, shown: null, left: 0, limit: TIME, quiet: 0, wait: 0, longRight: 0, echo: null, kingRight: false, slips: 0, stays: 0, endT: 0, over: false, helper, calm: 0, card2: false };
  const back = new Again(2), seen = [];
  const next = () => {
    Object.assign(g, { shown: null, res: null, calm: 0.5, gain: 0, list: [], hops: [], busy: 0, going: false, turned: false, turn: null, notice: '', buffer: [], q: null });
    if (g.echo) { const q = g.echo; g.echo = null; g.step = { kind: 'hear', extra: true, echo: true, says: true }; ask({ ...q, says: true, who: '', text: S.saidNow(q) }); return; }
    const once = g.at < steps.length && !(g.step && g.step.extra) ? back.due(g.n) : null; g.step = once ? { kind: 'hear', extra: true, says: true, ids: [once.idea, ...spare], id: once.id } : steps[g.at]; if (!g.step) { g.phase = 'over'; g.over = true; g.result = outcome(); say(g, endLine()); return; } if (!once) g.at += 1;
    if (g.step.kind === 'pick') { g.phase = 'pick'; g.wait = 14; say(g, 'Would you like a short order or a long one?'); } else if (g.step.kind === 'call') startCall(); else order(g.step.ids);
  };
  const order = (ids) => {
    const twist = g.step.twist === 'hop' ? '' : g.step.twist || ''; g.q = S.makeBig({ level, grade, ids, says: g.step.says, easy: !!g.step.easy, twist, want: twist || g.step.says && !g.step.extra && !g.stays && rnd() < 0.35 ? '' : 'go', rnd }); if (g.q.says && g.q.good && !g.q.good[0].length) g.stays += 1;
    if (!g.step.trial) seen.push(g.q.id); ask(g.q);
  };
  const ask = (q) => {
    g.phase = 'hear'; g.q = q; g.limit = g.left = TIME + (g.q.king ? 6 : 0); g.asked = g.clock; g.quiet = readIn(g.q.text) + 2; say(g, g.q.text);
  };
  const startCall = () => { g.phase = 'call'; for (let k = 0; k < 400; k++) { g.call = S.makeBigCall({ level, grade, trick: g.step.trick, nth: g.step.nth, rnd }); g.boxes = flowTiles(g.call.tiles); if (g.boxes[g.boxes.length - 1].row < 4) break; } g.built = []; g.sel = 0; g.tries = 0; g.left = CALL_TIME; say(g, g.call.ask); };
  const mark = (ok) => { g.n += 1; g.marks.push(ok ? 'right' : 'wrong'); if (ok) g.right += 1; }, earn = (p) => { g.pts += p; g.gain = p; };
  // ---- the hero sets off; hopTo gives the moment he lands
  const hopTo = (i) => { const l = g.hops[g.hops.length - 1], t = Math.max(g.clock, l ? l.t + HOP : 0); g.hops.push({ i, t }); g.busy = t + HOP - g.clock; };
  const commit = () => { g.going = true; };
  const verdict = () => {
    const q = g.q, ok = S.bigRight(q, g.list), why = ok ? null : S.bigReason(q, g.list), line = ok ? (!q.says ? 'Good! Mushroom did not say it.' : q.king ? 'Three jobs in the right order! Wonderful!' : g.list.length ? 'Well done!' : 'Good! There was nothing to do.') : why.line; g.going = false;
    if (g.step.echo) { if (ok) { earn(5); if (q.long) g.longRight += 1; } } else if (g.step.bonus) { if (ok) earn(10); } else if (g.step.extra) { if (ok) { back.mended(g.step.id); earn(5); } } else if (!g.step.trial) { mark(ok); if (ok) { earn(q.king ? 30 : q.long ? 20 : 10); if (q.long && q.says) g.longRight += 1; if (!q.says) g.echo = q; if (q.king) g.kingRight = true; } else back.missed(g.n, q.id, q.id); }
    g.shown = { list: [...g.list], bad: ok ? -1 : S.firstWrong(q, g.list), ok, why, line, counts: !g.step.extra && !g.step.trial, at: g.clock, ...hold(ok ? 1.4 : 3.2, line) }; say(g, line, 0.85);
  };
  /** The middle of the visit: somebody comes, goes or sneezes. The sentence stays, the row is another one now. */
  const turn = () => {
    const u = g.q.turn; g.turned = true; g.turn = { ...u, t: g.clock, was: g.q.row }; g.q = { ...u.next, turn: null }; g.list = []; g.hops = []; g.lock = 1.3; g.asked = g.clock + 1.3; g.notice = S.TURNS[u.type](u.animal); g.left = g.limit; g.quiet = readIn(g.q.text) + 2.5; say(g, g.notice); g.line = g.q.text;
  };
  const press = (i) => {      // level 4: at once
    if (g.going) return; const q = g.q; g.list.push(i); hopTo(i); if (!q.says || S.firstWrong(q, g.list) >= 0 || g.list.length >= q.path.length) { commit(); return; }
    g.left = g.limit; g.quiet = Math.max(g.quiet, 2); if (q.hop && !g.turned) { g.turned = true; g.turn = { type: 'hop', animal: q.hop.animal, from: q.hop.from, to: q.hop.to, t: g.clock + g.busy }; g.lock = g.busy + HOPAWAY; }
  };
  const toggle = (i) => { if (g.going) return; g.notice = ''; const k = g.list.indexOf(i); if (k >= 0) g.list.splice(k, 1); else g.list.push(i); };
  const go = () => {
    if (g.going) return; if (!many) { commit(); return; } g.notice = ''; if (g.q.turn) { turn(); return; } if (g.q.says && g.q.kind === 'set') g.list.sort((a, b) => a - b); const bad = S.firstWrong(g.q, g.list), way = bad >= 0 ? g.list.slice(0, bad + 1) : g.list; for (const i of way) hopTo(i); commit();
  };
  const tell = () => {
    if (g.phase !== 'call' || g.shown || !g.built.length) return; g.tries += 1; const res = S.judgeBig(g.call, g.built.map((i) => g.call.tiles[i])), last = res.ok || g.tries > 1, walk = g.call.kind === 'ring' || res.err === 'many' ? 0.6 : (res.hits || []).length * HOP; g.res = res; g.model = !res.ok && last;
    if (!res.ok) g.slips += 1; if (last) { mark(res.ok); if (res.ok) earn(g.tries === 1 ? 20 : 10); } const h = hold(res.ok ? 1.9 : g.model ? 4.8 : 2.8, res.line); g.shown = { ok: res.ok, last, counts: last, line: res.line, walk, at: g.clock, min: h.min + walk, t: h.t + walk }; say(g, g.model ? `${res.line} Say: ${g.call.model}` : res.line, 0.85);
  };
  const put = (i) => { if (i < 0 || g.built.includes(i) || g.built.length >= 11) return; g.built.push(i); g.sel = i; }, undo = () => { g.built.pop(); };
  const outcome = () => ({ goal: g.right >= S.NEED, clean: g.right === S.ROUNDS && !g.slips, skill: (level === 6 ? g.kingRight : g.longRight >= S.LONG_NEED) && !helper, helper });
  const endLine = () => { const k = S.NEED - g.right; return level === 6 ? (k <= 0 ? 'The crown is yours! Everyone dances for you!' : k === 1 ? 'One more jewel, and the crown is yours!' : 'Some jewels are still lost. Come and help the king again!') : k <= 0 ? (level === 4 ? 'You always know what comes first!' : 'You always know how many!') : level === 4 ? 'Good try! Which job comes first? Listen for "before".' : 'Good try! None, one or more? Every small word counts.'; };
  // ---- hands. Space, Enter or the button right after a new order (1.2 s) is the end of a double press, not "stay still"; the key 0 always counts
  g.hear = () => again(g);
  // "Chưa hiểu" (ui/arcade.js): the order, or the call with what was said about it
  g.whyLine = () => (g.phase === 'pick' ? g.line : g.phase === 'hear' && g.q ? [g.shown ? g.shown.line : g.notice, g.q.text] : g.phase === 'call' && g.call ? [g.shown ? g.shown.line : '', g.shown && g.model ? g.call.model : '', g.call.ask] : '');
  g.info = () => `${Math.min(g.n + (g.over || (g.shown && g.shown.counts) ? 0 : 1), S.ROUNDS)}/${S.ROUNDS} · ✔ ${g.right} · ${g.pts}đ`;
  const listen = (code) => {
    if (g.lock > 0) { if (!many && g.buffer.length < 2) g.buffer.push(code); return; } const i = pickIndex(code, N); if (i >= 0) { if (many) toggle(i); else press(i); return; }
    if (code === 'Digit0' || code === 'Numpad0') { if (many && g.list.length) g.list = []; else go(); } else if (!g.list.length && /^(Space|Enter|NumpadEnter)$/.test(code) && g.clock - g.asked < 1.2) return; else if (code === 'Space' || (many && (code === 'Enter' || code === 'NumpadEnter'))) go(); else if (code === 'Backspace' && many) g.list.pop();
  };
  g.key = (code) => {
    if (g.over) { if (g.endT > 0.8) g.card2 = true; return; } if (!g.step || skip(g)) return;
    if (g.phase === 'pick') { const i = pickIndex(code, 2); if (i >= 0) order(i ? g.step.longIds : g.step.ids); return; } if (g.phase === 'hear') { listen(code); return; }
    if (code === 'Backspace' || code === 'Delete') undo(); else if (code === 'Space') tell(); else if (code === 'Enter' || code === 'NumpadEnter') put(g.sel); else g.sel = stepTile(g.boxes, g.sel, code);
  };
  g.click = (x, y) => {
    if (g.over) { if (g.endT > 0.8) g.card2 = true; return; } if (!g.step) return; if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (skip(g)) return;
    if (g.phase === 'pick') { const i = CHOICE.findIndex((b) => inBox(x, y, b)); if (i >= 0) order(i ? g.step.longIds : g.step.ids); return; }
    if (g.phase === 'hear') { if (inBox(x, y, STAY)) { listen('Space'); return; } if (y > ROW - 172 && y < ROW + 40) { const i = Math.floor((x - 7) / 91); if (i >= 0 && i < N) listen('Digit' + (i + 1)); } return; }
    if (inBox(x, y, SAY2)) tell(); else if (inBox(x, y, BACK2) || inBox(x, y, STRIP2)) undo(); else put(g.boxes.findIndex((b) => inBox(x, y, b)));
  };
  // ---- the clock
  g.update = (dt) => {
    g.clock += dt; rest(g, dt); g.busy = Math.max(0, g.busy - dt); if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; if (level === 6 && g.endT > CROWNING) g.card2 = true; if (g.card2) g.cardT = (g.cardT || 0) + dt; return; }
    if (g.shown) { if (!wane(g, dt)) return; if (g.phase === 'hear' || g.shown.last) next(); else { g.shown = null; g.calm = 0.5; g.left = Math.max(g.left, 50); g.line = g.call.ask; } return; }
    if (g.phase === 'pick') { g.wait -= dt; if (g.wait <= 0) order(g.step.ids); return; }
    if (g.phase === 'hear') {
      if (g.lock > 0) { g.lock -= dt; if (g.lock <= 0) while (g.buffer.length && !g.going) listen(g.buffer.shift()); return; } if (g.going) { if (g.busy <= 0) verdict(); return; }
      if (g.quiet > 0) { g.quiet -= dt; return; } g.left -= dt; if (g.left <= 0) { g.left = 0; go(); } return;
    }
    g.left -= dt; if (g.left > 0) return; g.res = { ok: false, err: 'late', line: 'Time is up! You can say it like this.', hits: [] }; g.model = true; g.slips += 1; mark(false); g.shown = { ok: false, last: true, counts: true, line: g.res.line, walk: 0, at: g.clock, ...hold(4.8, g.res.line) }; say(g, `${g.res.line} ${g.call.model}`, 0.85);
  };
  if (level < 6) g.card2 = true;
  g.done = () => (g.over && (g.endT >= 99 || (g.cardT || 0) > 2.6) ? { id: 'shroom', score: g.right, right: g.right, asked: S.ROUNDS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, text: `Mushroom Says: ${g.right} of ${S.ROUNDS} orders done right!` } : null);
  g.endLine = endLine; const art = bigPainter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEA[level - 1](c, t); return g;
}
/** How long the crowning at the end of level 6 lasts before the card comes (a key or a tap brings it at once). */
const CROWNING = 5.5;

// ---------------------------------------------------------------- the pictures of levels 1-3 (the mushrooms and the cards: shroom_art.js)
function painter(g) {
  const base = ground(), fx = new K.Fx(), digits = K.layer(560, 28, (c) => { for (let i = 0; i < N; i++) K.keycap(c, String(i + 1), spot(i, 0).x, 13, 11.5); });
  const score = K.layer(170, 34, (c) => { K.card(c, 3, 3, 164, 26, { r: 13, lw: 2.2, lift: 2 }); K.steps(c, 17, 16, Array.from({ length: S.ROUNDS }, (_, i) => g.marks[i] || (i === g.marks.length ? 'now' : '')), 19, 6); });
  const tiles = K.layer(560, 208, (c) => K.at(c, 0, -345, {}, () => drawTiles(c, g.call.tiles, g.boxes, { used: g.built, sel: g.sel, tones: (s) => (s === 'Mushroom says:' ? 'pink' : S.VERBS.includes(s) ? 'sun' : /^(from|next|with|that)/.test(s) ? 'blue' : 'cream') })));
  const A = { last: 0, tiles: '', sh: null, shT: 0, qT: 0, key: null, marks: -1, x: new Map(), row: null, from: null, hero: { ...HOME, a: 0 }, landed: false, puffed: false, said: '' };
  const theRow = () => (g.phase === 'call' ? g.call.row : g.phase === 'hear' && g.q ? g.q.row : g.row);
  const party = (x, y) => { fx.sparkle(x, y, 12, 52); fx.confetti(x, y, 14, 0.85); };
  /** Where every mushroom is just now: they slide to their places, the one that was jumped on in a high arc. */
  function walk(row, y, dt) {
    const known = A.row && row.some((m) => A.x.has(m)); if (!known) { A.x = new Map(row.map((m, i) => [m, { x: spot(i, y).x, y, k: m.closed ? 1 : 0, arc: 0, d: 0, born: 0 }])); }
    A.row = row; row.forEach((m, i) => { let p = A.x.get(m); if (!p) { p = { x: spot(i, y).x, y, k: m.closed ? 1 : 0, arc: 0, d: 0, born: 0 }; A.x.set(m, p); } const to = spot(i, y).x; p.born += dt; if (Math.abs(to - p.x) > 200 && !p.d) p.d = to - p.x; const far = Math.abs(p.d); if (Math.abs(to - p.x) < 1.5) { p.x = to; p.d = 0; } else p.x += Math.sign(to - p.x) * Math.min(Math.abs(to - p.x), dt * (far ? 620 : 210)); p.arc = far ? Math.sin(Math.PI * K.clamp(1 - Math.abs(to - p.x) / far)) * 96 : 0; p.y += (y - p.y) * Math.min(1, dt * 9); p.k = K.clamp(p.k + (m.closed ? dt : -dt) * 2.4); });
  }
  function follow(dt) {
    const key = g.phase === 'call' ? g.call : g.phase === 'hear' ? g.q : g.step; if (key !== A.key) { A.key = key; A.qT = 0; A.from = { ...A.hero, a: 0 }; }
    if (g.shown !== A.sh) { A.sh = g.shown; A.shT = 0; A.landed = A.puffed = false; A.from = { ...A.hero, a: 0 }; if (A.sh && A.sh.ok && A.sh.pick === -1) party(HOME.x, HOME.y - 60); }
    A.qT += dt; A.shT += dt; fx.update(dt); const sh = A.sh, h = A.hero, f = A.from || HOME, go = (to, k, high) => { const e = K.ease(K.clamp(k)); h.x = f.x + (to.x - f.x) * e; h.y = f.y + (to.y - f.y) * e - (Math.hypot(to.x - f.x, to.y - f.y) > 4 ? Math.sin(Math.PI * K.clamp(k)) * high : 0); };
    h.air = false; h.a = 0; if (!sh || g.phase !== 'hear' || sh.pick < 0) { go(HOME, A.qT / 0.42, 60); h.air = A.qT < 0.42 && Math.abs(f.x - HOME.x) > 6; return; }
    const p = spot(sh.pick, ROW), m = g.q.row[sh.pick], z = sizeOf(m), jump = g.q.verb === 'jump on', to = jump ? { x: p.x - (m.animal ? 13 : 0), y: p.y - topOf(z) * (1 - spring(A.shT - 0.42)) + 5 } : { x: p.x - 30, y: p.y + 24 };
    if (A.shT < 0.72 || sh.ok) { go(to, A.shT / 0.42, jump ? 74 : 30); h.air = A.shT < 0.42; if (A.shT >= 0.42 && !A.landed) { A.landed = true; if (sh.ok) party(p.x, p.y - topOf(z) - 34); else fx.puff(p.x, p.y - topOf(z), 6, '#ffffff', 24); } return; }
    // the wrong mushroom sneezes: up he goes, round and round, and home
    if (!A.puffed) { A.puffed = true; A.from = { ...h }; fx.puff(p.x, p.y - topOf(z), 14, '#fff2b0', 46); } const k = K.clamp((A.shT - 0.72) / 0.95), b = A.from; h.x = b.x + (HOME.x - b.x) * k; h.y = b.y + (HOME.y - b.y) * k - Math.sin(Math.PI * k) * 150; h.a = k < 1 ? k * Math.PI * 4 : 0; h.air = k < 1; if (k >= 1 && A.landed) { A.landed = false; fx.puff(HOME.x, HOME.y, 8, '#e8dcc0', 30); }
  }
  function drawRow(c, t) {
    const sh = g.shown, hear = g.phase === 'hear', q = hear ? g.q : null; theRow().forEach((m, i) => {
      const p = A.x.get(m), mine = hear && sh && sh.pick === i, right = hear && sh && q.says && i === q.a, u = A.shT - 0.42, on = mine && u >= 0, giggle = hear && sh && !sh.ok && !q.says && u > 0, star = g.phase === 'call' && i === g.call.a, z = sizeOf(m);
      if (right && !sh.ok && u > 0.4) glow(c, p.x - 44, p.y - topOf(z) - 8, 88, topOf(z) + 20, t); if (star) { const s = 1 + Math.sin(t * 4) * 0.04; K.box(c, p.x - 45 * s, p.y - 132, 90 * s, 142, 16, 'rgba(255,240,150,.5)', '#ffffff', 4); K.box(c, p.x - 45 * s, p.y - 132, 90 * s, 142, 16, null, '#e08a1c', 2.4); }
      const hot = g.phase === 'call' && sh && g.res && g.res.hits.includes(i);
      draw1(c, m, p.x, p.y - p.arc, { t, i, shut: p.k, mood: giggle ? 'glad' : right && sh.ok ? 'glad' : on && !sh.ok ? 'oh' : '', sq: on && g.q.verb === 'jump on' ? spring(u) : hot && A.shT > 0.5 ? spring(A.shT - 0.5, 0.1) : giggle ? Math.abs(Math.sin(A.shT * 11 + i)) * 0.05 : 0, dx: on && !sh.ok && u < 0.6 ? K.shake(u / 0.6, 5) : 0, side: mine && q.verb === 'jump on' ? K.ease(K.clamp((A.shT - 0.25) / 0.2)) : 0, sad: on && !sh.ok });
      if (star) K.star(c, p.x, p.y + 15, 14 + Math.sin(t * 4) * 1.2, K.C.yellow, K.INK, 2.6);
    });
  }
  const says = (c, x, y, w, h, tip, line, good, o = {}) => K.at(c, tip[0], tip[1], { s: Math.max(0.05, K.pop(A.shT / 0.25)) }, () => K.at(c, -tip[0], -tip[1], {}, () => { cloudOf(c, x, y, w, h, tip, good); K.para(c, line, x + 10, y + 3, w - 20, h - 6, { max: 20, min: 15, col: good ? '#145a28' : K.TEXT, ...o }); }));
  function hearing(c, t) {
    const q = g.q, sh = g.shown, h = A.hero, note = g.step.trial ? 'Just a try, no points. Listen…' : g.step.extra ? 'Once more! Listen…' : 'Listen…', talk = !sh && A.qT < Math.max(1.6, readTime(q.text));
    K.person(c, 'elf', HOST.x, HOST.y, 84, { t, flip: true, mood: !sh ? (talk ? 'talk' : 'happy') : sh.ok ? 'glad' : 'calm', arm: !sh ? 'hold' : sh.ok ? 'up' : 'hips' }); if (!h.air) K.shadow(c, h.x, h.y, 18, 4, 0.2); const home = Math.abs(h.x - HOME.x) < 4;
    K.at(c, h.x, h.y - 38, { r: h.a }, () => K.person(c, 'nam', 0, 38, 78, { t, shade: false, mood: !sh ? 'happy' : sh.ok ? 'glad' : A.shT > 0.4 ? 'sorry' : 'happy', arm: h.air ? 'up' : !sh ? 'down' : sh.pick < 0 && !q.says ? 'stop' : sh.ok ? (q.verb === 'touch' ? 'point' : 'up') : home ? 'cover' : 'up', hop: sh && sh.ok && q.verb !== 'touch' && A.shT > 0.42 ? Math.abs(Math.sin((A.shT - 0.42) * 8)) * 0.2 : 0 }));
    if (sh && A.shT > 0.4) { const k = K.clamp((A.shT - 0.4) / 0.3); if (sh.pick >= 0) { const p = spot(sh.pick, ROW); (sh.ok ? K.tick : K.cross)(c, p.x + 32, p.y - 18, 14, true, k); } if (!sh.ok && q.says) K.tick(c, spot(q.a, ROW).x + 32, ROW - 18, 14, true, k); }
    fx.draw(c); if (sh) says(c, 148, 374, 270, 70, [442, 410], sh.line, sh.ok);
    digits.draw(c, 0, ROW + 10); sayCard(c, 14, 10, 532, 110, q.text, { look: 'elf', name: note, t, talk, mood: sh ? (sh.ok ? 'glad' : 'calm') : 'happy', right: 58, max: 23, min: 17, marks: sh && !sh.ok ? [sh.why.mark] : g.helper && !sh ? S.helpMarks(q) : [], style: sh ? 'glow' : 'line' });
    const good = sh && !q.says, bad = sh && sh.pick < 0 && q.says; K.button(c, STAY, 'Stay still', { key: '0', px: 21, state: good ? 'right' : bad ? 'wrong' : 'normal', k: sh ? K.clamp(A.shT / 0.5) : 1, iconW: 34, icon: (d, x, y) => K.stampPerson(d, 'nam', x + 2, y + 19, 38, { arm: 'stop', mood: 'calm' }) });
    if (!sh && g.quiet <= 0) K.timeBar(c, 24, 540, 512, g.left / g.limit, { t, h: 12 });
  }
  function calling(c, t) {
    const q = g.call, sh = g.shown, res = g.res, name = !sh && g.tries ? `${q.who}: ${res.line}` : 'Your turn!'; let spoken = null;
    if (sh) {      // what Clover (or Pip) does with the order
      const hits = res.hits, on = hits.length === 1, k = K.clamp((A.shT - 0.15) / 0.5), m = on ? q.row[hits[0]] : null, home = { x: 92, y: 476 }, mid = hits.reduce((a, i) => a + spot(i, 0).x, 0) / (hits.length || 1), to = on ? { x: spot(hits[0], 0).x - (m.animal ? 12 : 0), y: LOW - topOf(sizeOf(m)) + 6 } : hits.length ? { x: mid, y: LOW + 26 } : home;
      const e = K.ease(k), x = home.x + (to.x - home.x) * e, y = home.y + (to.y - home.y) * e - (to === home ? 0 : Math.sin(Math.PI * k) * 60), mood = res.ok ? (q.trick ? 'oh' : 'glad') : 'talk', tall = to === home ? 88 : on ? 58 : 74;
      if (on && k >= 1 && !A.landed) { A.landed = true; if (res.ok) party(to.x, to.y - 20); else fx.puff(to.x, to.y, 7, '#ffffff', 26); }
      if (hits.length > 1) for (const i of hits) K.at(c, spot(i, 0).x, LOW - topOf(sizeOf(q.row[i])) - (q.row[i].animal ? 40 : 14), { s: K.pop(K.clamp((A.shT - 0.5) / 0.3)) + 0.01 }, () => K.badge(c, '?', 0, 0, 14, K.C.orange));
      if (q.trick) pip(c, x, y, tall * 0.9, { t, mood, up: on }); else K.person(c, 'elf', x, y, tall, { t, mood, shade: !on, arm: res.ok ? 'up' : hits.length > 1 ? 'think' : on ? 'cover' : 'hips', hop: res.ok && k >= 1 ? Math.abs(Math.sin(A.shT * 8)) * 0.2 : 0 });
      fx.draw(c); spoken = to === home ? [124, 412] : [K.clamp(x, 190, 520), 350];
    }
    sayCard(c, 14, 8, 532, 78, q.ask, { look: 'elf', name, t, talk: !sh && A.qT < 2.4, right: 58, max: 20, min: 15, marks: [q.verb, ...(q.trick ? ['must not'] : [])], style: 'line' });
    const words = g.built.map((i) => q.tiles[i]).join(' '); K.box(c, STRIP.x, STRIP.y, sh ? 532 : STRIP.w, STRIP.h, 10, '#fffdf2', sh ? (sh.ok ? K.C.good : K.C.bad) : '#6a4420', 2.8); if (words) K.para(c, words, STRIP.x + 11, STRIP.y + 3, sh ? 508 : STRIP.w - 20, STRIP.h - 6, { max: 21, min: 14, align: 'left' }); else K.label(c, 'Chạm vào chữ bên dưới để ghép lệnh', STRIP.x + 14, STRIP.y + STRIP.h / 2, 16, K.SOFT, { align: 'left', weight: 700, max: STRIP.w - 26 });
    if (!sh) { K.button(c, BACK, '', { tone: 'cream', state: g.built.length ? 'normal' : 'off', icon: (d) => K.arrow(d, 0, -2, 14, 'left', g.built.length ? K.C.orange : '#cfc4a4', g.built.length ? K.INK : '#a89c80') }); K.button(c, SAY, 'Say it!', { key: 'Space', tone: 'green', px: 21, state: g.built.length > 2 ? 'normal' : 'off' }); const is = `${g.at}|${g.sel}|${g.built}`; if (is !== A.tiles) { A.tiles = is; tiles.redraw(); } tiles.draw(c, 0, 345); if (g.left < 25) K.timeBar(c, 24, 551, 512, g.left / 25, { t, h: 9 }); return; }
    says(c, 170, 356, 372, 66, spoken, res.line, res.ok, { max: 22 });
    if (g.model) { K.card(c, 150, 440, 392, 82, { tone: 'good' }); K.label(c, 'You can say:', 166, 456, 15, '#2a6a34', { align: 'left' }); K.para(c, g.call.model, 166, 464, 364, 54, { max: 20, min: 15, align: 'left' }); } else if (!res.ok) K.label(c, 'Con sửa lại lệnh nhé: các chữ vẫn còn đó.', 346, 446, 16, '#24401a', { halo: '#eaffd8', max: 380 });
  }
  return (c, t) => {
    const dt = stepOf(A, t); base(c, t); if (g.phase === 'start') return; const row = theRow(), y = g.phase === 'call' ? LOW : ROW; if (row && g.phase !== 'over') walk(row, y, dt); follow(dt);
    if (g.over) { const win = g.result.goal; levelEnd(c, g.levelRow, { title: `${g.right} / ${S.ROUNDS}`, line: win ? 'You listened to the very end!' : 'Good try! Listen to the last words next time.', mask: levelMask(g.result), pts: g.pts, k: g.endT / 0.35, t }); K.person(c, 'nam', 190, 456, 94, { t, mood: win ? 'glad' : 'happy', arm: win ? 'up' : 'wave' }); K.person(c, 'elf', 370, 456, 100, { t, flip: true, mood: win ? 'glad' : 'happy', arm: win ? 'up' : 'wave' }); return; }
    if (row && g.phase !== 'pick') drawRow(c, t); if (g.phase === 'hear') hearing(c, t); else if (g.phase === 'pick') choosing(c, t, g, A.qT < 2.2); else calling(c, t);
    if (g.phase === 'pick') fx.draw(c); if (g.shown && g.gain) { const b = g.phase === 'hear' ? [152, 374] : [176, 358]; K.at(c, b[0], b[1], { s: Math.max(0.05, K.pop(K.clamp((A.shT - 0.3) / 0.3))) }, () => K.badge(c, `+${g.gain}`, 0, 0, 19, K.C.good)); }
    if (g.phase !== 'call') { if (A.marks !== g.marks.length) { A.marks = g.marks.length; score.redraw(); } score.draw(c, 392, 470); } hearAt(c); goOn(c, g);
  };
}

/** The level map: the same clearing, with a few mushrooms at its edge. */
const MAPGROUND = { art: null };
export const MAP = { title: '🍄 Mushroom Says', look: 'elf', music: 'acoustic', scene(c, t) { if (!MAPGROUND.art) MAPGROUND.art = ground(); MAPGROUND.art(c, t); } };
