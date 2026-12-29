// (22/12, turn 142) Style Studio, the deeper game: the rules of play (docs/KE_HOACH_MINI_GAME_SAU.md, 2.9). The customers and what they wish are in
// core/deep/style.js, the pictures in ui/deep/style_art.js. Without LEVELS the old game of ui/style.js runs.
// A visit: 4 customers. phase 'dress': choose a piece and a colour, no clock. SHOW ME (Enter): the customer answers every wish; is one missing, the
// child changes the outfit once and presses THAT'S IT. I'M SURE (Space twice): no answer first, no change, twice the points. phase 'trip': the customer goes
// where she wanted to go, and there it shows. 'over': the photos and the stars. A customer who went away unhappy sends somebody with the same kind of
// wish later: record points only. Levels 4 and 5 (several outfits, the seagull, who wrote the letter?) are bigGame below, with ui/deep/style_art2.js.
import * as S from '../../core/deep/style.js';
import { Again, pickFresh } from '../../core/levels.js';
import { HEAR_HIT } from '../levels.js';
import { inBox, skip, wane, rest, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { readTime } from '../speech.js';
import { smallBoard } from '../../core/fingers.js';
import { painter2, AT2, AT2_S, IDEAS2 } from './style_art2.js';
import { painter, AT, AT_S, SHOPPERS, IDEAS, colsOf, pieceAt, scene } from './style_art.js';

const keyOf = (w) => Object.keys(w).sort().map((k) => k + w[k]).join();
/** (25/12, turn 155) Space places or picks something in most other games, here it means "no second try, twice the points": the first press only asks,
 *  a second one within three seconds is sure. Any other key or a press in between takes the question back. The button with the mouse works at once. */
const ASK_SURE = 'Press Space again: no second try!';
const spaceSure = (g, tell, ready) => {
  if (g.phase !== 'dress' || g.calm > 0) return; const dressed = (g.ws || [g.worn]).every((w) => Object.keys(w).length);
  if (g.trial || g.notes || !dressed || (g.tip && g.tip.sure)) { ready(true); return; }
  tell(ASK_SURE, 3); g.tip.sure = true;
}, unsure = (g) => { if (g.tip && g.tip.sure) g.tip = null; };

/** (26/12, turn 164) On a phone (g.small) the clothes and the colours take turns in one place, so that each is big enough for a finger: g.open = the colours of g.sel lie open.
 *  Used by both games: a tap on the shelf. B: the boxes, wear and choose of the game. True when the tap was for the shelf. */
const phone = (g) => { Object.assign(g, { small: false, open: false }); g.sized = (scale) => { g.small = smallBoard(scale); if (!g.small) g.open = false; }; };
const tapShelf = (g, B, x, y, choose, wear) => {
  if (!g.open) { const t = g.items.findIndex((_, i) => inBox(x, y, B.tab(i, g.items.length))); if (t < 0) return false; choose(t); if (g.q.gone && g.q.gone.includes(g.sel)) wear(0); else g.open = true; return true; }      // the piece the seagull has got: wear() only says so
  if (inBox(x, y, B.back)) { g.open = false; return true; } const k = S.COLOURS.findIndex((_, i) => inBox(x, y, B.card(i))); if (k < 0) return false; if (g.calm <= 0) { wear(k); g.open = false; } return true;
};
/** Where the hand of the first try points on a phone: the piece, then its colour; back when another piece lies open. */
const guideShelf = (g, B, it, colour) => (!g.open ? B.tab(g.items.indexOf(it), g.items.length) : g.sel === it ? B.card(S.COLOURS.indexOf(colour)) : B.back);

export function deepGame(rnd = Math.random, o = {}) { return o.level > 3 ? bigGame(rnd, o) : firstGame(rnd, o); }
function firstGame(rnd, { grade = 6, level = 1, st = null, helper = false, first = false } = {}) {
  const row = S.LEVELS[level - 1], items = S.itemsOf(level), used = [], prices = level === 3 ? S.newPrices(rnd) : null;
  const ids = S.plan(level, grade).map((pool) => { const [f] = pickFresh(pool.filter((x) => !used.includes(x.id)), 1, st || {}, rnd); used.push(f.id); return f.id; });
  const steps = [...(first ? [{ kind: 'trial' }] : []), ...ids.map((id) => ({ kind: 'guest', id }))], pick = (l) => l[Math.floor(rnd() * l.length) % l.length];
  const g = { title: '👗 Style Studio', help: `Khách nói mình thích gì, đi đâu, có bao nhiêu xu (R: nghe lại). Chọn món đồ (← →), chọn màu (1–9, 0); bấm lại để cởi ra. "Show me!" (Enter): khách nhận xét, con được sửa 1 lần. "I'm sure!" (Space hai lần): chắc chắn, không sửa, điểm gấp đôi.`,
    music: 'synthwave', tap: true, look: 'tailor', hostName: 'Mia', levelRow: row, helper, money: level === 3, items, phase: 'start', step: null, at: 0, n: 0, right: 0, once: 0, sure: 0, pts: 0, score: 0, marks: [], q: null, sel: items[0], worn: {}, who: SHOPPERS[0], queue: [],
    trial: false, extra: false, notes: null, trip: null, tip: null, album: [], slips: 0, shown: null, calm: 0, endT: 0, over: false, press: '', pressT: 0 };
  phone(g); const line = SHOPPERS.map((l) => [rnd(), l]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), back = new Again(2, 1), seen = [], good = [], kinds = new Set();
  g.queue = line.slice(6);
  const tell = (s, t = 2.6) => { g.tip = { line: s, t }; };
  // ---- the steps of a visit
  const next = () => {
    const once = !g.extra && !g.trial ? back.due(g.at < steps.length ? g.n : 99) : null; g.step = once ? { kind: 'extra', id: S.kin(once.id, grade, used, rnd), mend: once.id } : steps[g.at]; Object.assign(g, { shown: null, notes: null, trip: null, tip: null, worn: {}, sel: items[0], open: false, calm: 0.5 });
    if (!g.step) { finish(); return; } if (!once) g.at += 1; g.trial = g.step.kind === 'trial'; g.extra = g.step.kind === 'extra';
    g.q = S.makeBrief(g.trial ? S.TRIALS[level - 1] : g.step.id, rnd, prices); if (g.step.kind === 'guest') seen.push(g.q.id); if (g.extra) used.push(g.q.id);
    const i = Math.max(0, line.findIndex((l) => !g.q.girl || l.girl)); g.who = line.splice(i, 1)[0]; line.push(g.who); g.phase = 'dress'; g.answer = g.trial ? S.mend(g.q, {}, rnd) : null; say(g, g.q.text);
  };
  const finish = () => {
    g.phase = 'over'; g.over = true; g.pts += kinds.size * S.PAY.kind; g.score = g.pts; const goal = g.right >= S.NEED;
    g.result = { goal, clean: g.once >= S.NEED_CLEAN, skill: g.sure >= S.SURE[level - 1] && !helper, helper }; say(g, goal ? 'What a show! Your customers look great!' : 'Nearly there! You can do it next time!', 0.9);
  };
  // ---- the outfit is ready
  const leave = (ok, res, sure) => {
    const points = !ok ? 0 : g.trial ? 0 : g.extra ? S.PAY.extra : sure ? S.PAY.sure : g.notes ? S.PAY.after : S.PAY.once, mended = ok ? null : S.mend(g.q, g.worn, rnd), said = ok ? pick(S.THANKS) : res.bad.why;
    if (g.step.kind === 'guest') { g.n += 1; g.marks.push(ok ? 'right' : 'wrong'); if (ok) { g.right += 1; if (!g.notes) g.once += 1; if (sure) g.sure += 1; } else back.missed(g.n, g.q.idea, g.q.id); g.album.push({ who: g.who, worn: { ...(ok ? g.worn : mended) }, place: g.q.place, ok }); } else if (g.extra && ok) back.mended(g.step.mend);
    if (ok && !g.trial) { good.push({ ...g.worn }); for (const it of Object.keys(g.worn)) kinds.add(it); } g.pts += points; g.score = g.pts;
    g.trip = { ok, sure, points, line: said, worn: { ...g.worn }, mended, bad: res.bad, place: g.q.place }; g.phase = 'trip'; g.tip = null; g.shown = { ok, line: said, min: ok ? 1.4 : 3.2, t: Math.min(9, Math.max(ok ? 2.4 : 6, readTime(said) + (ok ? 0 : 3))) }; say(g, said, 0.88);
  };
  const ready = (sure) => {
    if (g.phase !== 'dress' || g.calm > 0) return; press(g.notes ? 'ready' : sure ? 'sure' : 'show'); if (sure && (g.notes || g.trial)) { if (g.trial) tell('Press "Show me!" first.'); return; }
    if (!Object.keys(g.worn).length) { tell('Choose some clothes first!'); return; } if (g.notes && keyOf(g.worn) === g.notes.key) { tell2(); return; }
    const res = S.judge(g.q, g.worn); if (res.ok || sure || (g.notes && (!g.trial || (g.slips += 1) > 3))) { leave(res.ok, res, sure); return; }
    g.notes = { ok: false, lines: res.lines, key: keyOf(g.worn) }; g.calm = 0.5; say(g, res.lines[res.at].line, 0.88);
  };
  /** THAT'S IT without any change (also a double press of Enter): nothing is lost, the button says what to do. */
  const tell2 = () => { tell('Change something first!'); g.calm = 0.5; };
  const press = (s) => { g.press = s; g.pressT = 0.16; }, wear = (k) => { if (g.phase === 'dress' && g.calm <= 0 && S.COLOURS[k]) { g.worn = S.dress(g.worn, g.sel, S.COLOURS[k]); g.tip = null; } }, choose = (i) => { if (items[i]) g.sel = items[i]; };
  /** Where the hand of the first try points: the piece, its colour, a piece too many (a press takes it off), the button. */
  g.guide = () => { if (!g.trial || !g.answer) return null; const B = g.small ? AT_S : AT; if (S.right(g.q, g.worn)) return g.open ? B.back : g.notes ? B.ready : B.show; const it = Object.keys(g.answer).find((k) => g.worn[k] !== g.answer[k]), spare = Object.keys(g.worn).find((k) => !(k in g.answer)), at = it || spare; if (!at) return null; if (g.small) return guideShelf(g, B, at, it ? g.answer[it] : g.worn[spare]); return at !== g.sel ? AT.tab(items.indexOf(at), items.length) : AT.card(S.COLOURS.indexOf(it ? g.answer[it] : g.worn[spare])); };
  // ---- hands
  g.hear = () => { unsure(g); if (g.phase === 'dress' && g.q) g.line = g.q.text; again(g); };
  // "Chưa hiểu" (ui/arcade.js): the words of the customer, with what she says about the clothes
  g.whyLine = () => { const { q, notes, trip } = g; return !q ? '' : [trip ? trip.line : '', ...(notes && !trip ? notes.lines.filter((l) => !l.ok).map((l) => l.line) : []), q.text]; };
  g.info = () => `${Math.min(g.n + (g.over || g.phase === 'trip' ? 0 : 1), S.ROUNDS)}/${S.ROUNDS} · ✔ ${g.right} · ${g.pts}đ`;
  g.key = (code) => {
    if (g.over || !g.q || skip(g)) return; if (g.phase !== 'dress') return; if (code !== 'Space') unsure(g); const i = items.indexOf(g.sel), n = items.length, w = colsOf(n), c = pickIndex(code);
    if (code === 'Enter' || code === 'NumpadEnter') ready(false); else if (code === 'Space') spaceSure(g, tell, ready); else if (code === 'ArrowLeft' || code === 'KeyA') choose((i + n - 1) % n); else if (code === 'ArrowRight' || code === 'KeyD') choose((i + 1) % n); else if (code === 'ArrowUp' || code === 'ArrowDown' || code === 'KeyW' || code === 'KeyS') choose((i + w) % (2 * w));
    else if (code === 'Backspace' || code === 'Delete') { if (g.worn[g.sel]) wear(S.COLOURS.indexOf(g.worn[g.sel])); } else if (c >= 0) wear(c); else if (code === 'Digit0' || code === 'Numpad0') wear(9);
  };
  g.click = (x, y) => {
    if (g.over || !g.q) return; if (inBox(x, y, g.small ? AT_S.hear : HEAR_HIT)) { g.hear(); return; } if (skip(g)) return; if (g.phase !== 'dress') return; unsure(g);
    if (g.small) { if (tapShelf(g, AT_S, x, y, choose, wear)) return; if (inBox(x, y, g.notes ? AT_S.ready : AT_S.show)) { g.open = false; ready(false); } else if (!g.notes && inBox(x, y, AT_S.sure)) { g.open = false; ready(true); } else if (inBox(x, y, AT.body)) { const it = pieceAt(g.worn, x, y); if (it) { g.sel = it; g.open = true; } } return; }
    const t = items.findIndex((_, i) => inBox(x, y, AT.tab(i, items.length))); if (t >= 0) { choose(t); return; } const k = S.COLOURS.findIndex((_, i) => inBox(x, y, AT.card(i))); if (k >= 0) { wear(k); return; }
    if (g.notes ? inBox(x, y, AT.ready) : inBox(x, y, AT.show)) ready(false); else if (!g.notes && inBox(x, y, AT.sure)) ready(true); else if (inBox(x, y, AT.body)) { const it = pieceAt(g.worn, x, y); if (it) g.sel = it; }
  };
  g.update = (dt) => {
    rest(g, dt); if (g.pressT > 0) { g.pressT -= dt; if (g.pressT <= 0) g.press = ''; } if (g.tip) { g.tip.t -= dt; if (g.tip.t <= 0) g.tip = null; }
    if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; } if (g.shown && wane(g, dt)) next();
  };
  g.done = () => (g.over && g.endT > 3 ? { id: 'style', score: g.score, right: g.right, asked: S.ROUNDS, study: 'reading', ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, unlock: S.presents(good, rnd), text: `Style Studio: ${g.right} of ${S.ROUNDS} customers are happy!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEAS[level - 1](c, t);
  return g;
}
/** The level map: the street of the shops at the harbour. */
export const MAP = { title: 'Style Studio', look: 'tailor', music: 'synthwave', scene };

// ================================================================ levels 4 and 5 (23/12): the show for three models and the letter without a name
// Level 4: g.ws holds the three outfits, g.m is the model on whom the next colour goes (Q, E or a tap). Every piece exists once: a piece that another
// model wears comes over from her. Third show: the first press of a button brings the seagull ('turn'), nothing is judged, the task has changed.
// Level 5: one outfit for a doll; second letter: the first press brings the P.S.; after the 'trip' comes 'guess' (who wrote it?), then 'reveal'.
const SHOWN = ['What a team! The people love you!', 'Listen to the people! They want more!', 'What a show! You planned that well!', 'All three of you look wonderful!'];
const ONE = ['number one', 'number two', 'number three'];
function bigGame(rnd, { grade = 6, level = 4, st = null, helper = false, first = false } = {}) {
  const row = S.LEVELS[level - 1], items = S.itemsOf(level), show = level === 4, used = first && !show ? [{ trio: S.TRY5.writer }] : [], n = show ? 3 : 1, pick = (l) => l[Math.floor(rnd() * l.length) % l.length];
  const ids = S.plan2(level, grade).map((pool) => { const [f] = pickFresh(pool.filter((x) => !used.some((u) => u.trio === x.trio || u.theme === x.theme)), 1, st || {}, rnd); used.push(f); return f.id; }), done = [...ids];
  const steps = [...(first ? [{ kind: 'trial' }] : []), ...ids.map((id, i) => ({ kind: 'guest', id, turn: i === (show ? 2 : 1) }))];
  const g = { title: '👗 Style Studio', help: show ? 'Luật của cô Mia là cho CẢ BA người mẫu. Chọn người (Q, E), món (← →), màu (1–9, 0). "Show me!" (Enter): được sửa 1 lần. "I\'m sure!" (Space hai lần): không sửa, điểm gấp đôi. R: nghe lại.'
    : 'Thư không ghi tên: con đọc rồi mặc đồ cho hình nộm (← → chọn món, 1–9, 0 chọn màu). "Show me!" (Enter): được sửa 1 lần. "I\'m sure!" (Space hai lần): không sửa, điểm gấp đôi. Sau đó đoán ai viết thư (1–3). R: nghe lại.',
  music: 'synthwave', tap: true, look: 'tailor', hostName: 'Mia', levelRow: row, helper, level, show, rounds: show ? S.ROUNDS : S.LETTERS_A_DAY, need: show ? S.NEED : S.LETTERS_A_DAY - 1, items, phase: 'start', step: null, at: 0, n: 0, right: 0, once: 0, sure: 0, found: 0, pts: 0, score: 0, marks: [], q: null, sel: items[0], m: 0, ws: [], models: [],
  trial: false, extra: false, notes: null, trip: null, tip: null, ev: null, choice: null, face: 0, album: [], slips: 0, shown: null, calm: 0, endT: 0, over: false, press: '', pressT: 0 };
  phone(g); const line = SHOPPERS.map((l) => [rnd(), l]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), back = new Again(2, show || !first ? 1 : 0), seen = [], good = [], kinds = new Set();
  const tell = (s, t = 2.8) => { g.tip = { line: s, t }; }, keyAll = () => g.ws.map(keyOf).join('/'), words = () => (show ? [g.q.text, ...g.q.wishes].join(' ') : g.q.text), press = (s) => { g.press = s; g.pressT = 0.16; };
  // ---- the steps of a visit
  const next = () => {
    const once = !g.extra && !g.trial ? back.due(g.at < steps.length ? g.n : 99) : null; g.step = once ? { kind: 'extra', id: S.kin2(level, grade, done, rnd), mend: once.id } : steps[g.at]; Object.assign(g, { shown: null, notes: null, trip: null, tip: null, ev: null, choice: null, face: -1, m: 0, ws: Array.from({ length: n }, () => ({})), sel: items[0], open: false, calm: 0.5 });
    if (!g.step) { finish(); return; } if (!once) g.at += 1; g.trial = g.step.kind === 'trial'; g.extra = g.step.kind === 'extra'; if (g.extra) done.push(g.step.id); if (g.step.kind === 'guest') seen.push(g.step.id);
    g.q = S.makeTask(level, g.trial ? (show ? 't4' : 't5') : g.step.id, grade, rnd); if (!g.step.turn) g.q.turn = null;
    if (show) { g.models = g.q.girls.map((girl) => { const i = Math.max(0, line.findIndex((l) => !girl || l.girl)); return line.splice(i, 1)[0]; }); line.push(...g.models); }
    if (g.trial && show) { g.ws[0] = { hat: g.q.cols[0] }; g.m = 1; } g.answer = g.trial ? S.mend2(g.q, g.ws, rnd) : null; g.phase = 'dress'; say(g, words());
  };
  const finish = () => {
    g.phase = 'over'; g.over = true; g.pts += kinds.size * S.PAY.kind; g.score = g.pts; const goal = g.right >= g.need;
    g.result = { goal, clean: g.once >= S.NEED_CLEAN, skill: (show ? g.sure >= S.SURE[level - 1] : goal && g.found >= S.GUESS) && !helper, helper }; say(g, goal ? (show ? 'Thank you! That was the best show of the year!' : 'Every letter has an answer now. Thank you!') : 'Nearly there! You can do it next time!', 0.9);
  };
  // ---- the outfits are ready
  const leave = (res, sure) => {
    const ok = res.ok, points = !ok || g.trial ? 0 : g.extra ? S.PAY.extra : sure ? S.PAY.sure : g.notes ? S.PAY.after : S.PAY.once, mended = ok ? null : S.mend2(g.q, g.ws, rnd), last = show && g.step.kind === 'guest' && g.n === g.rounds - 1, said = ok ? pick(show ? SHOWN.filter((_, i) => i !== 1 || !last) : S.THANKS) : /^Look again/.test(res.bad.why) ? res.lines[res.at].line : res.bad.why, ws = g.ws.map((w) => ({ ...w }));
    if (g.step.kind === 'guest') { g.n += 1; g.marks.push(ok ? 'right' : 'wrong'); if (ok) { g.right += 1; if (!g.notes) g.once += 1; if (sure) g.sure += 1; } else back.missed(g.n, g.q.id, g.q.id); g.album.push({ looks: g.models, who: g.q.writer, theme: show ? g.q.id.split('.')[1] : '', ws: ok ? ws : mended, place: g.q.place, ok }); } else if (g.extra && ok) back.mended(g.step.mend);
    if (ok && !g.trial) for (const w of ws) { good.push(w); for (const it of Object.keys(w)) kinds.add(it); } g.pts += points; g.score = g.pts;
    g.trip = { ok, sure, points, line: said, ws, mended, bad: res.bad, at: res.bad ? res.bad.at : -1, place: g.q.place }; g.phase = 'trip'; g.tip = null; g.shown = { ok, line: said, min: ok ? (show ? 2.6 : 1.4) : 4.2, t: Math.min(11, Math.max(ok ? (show ? 4.4 : 2.6) : 7, readTime(said) + (ok ? 1 : 4))) }; say(g, said, 0.88);
  };
  const ready = (sure) => {
    if (g.phase !== 'dress' || g.calm > 0) return; press(g.notes ? 'ready' : sure ? 'sure' : 'show'); if (sure && (g.notes || g.trial)) { if (g.trial) tell('Press "Show me!" first.'); return; }
    const bare = g.ws.findIndex((w) => !Object.keys(w).length); if (bare >= 0) { tell(show ? `Wait! What does ${ONE[bare]} wear?` : 'Choose some clothes first!'); g.m = bare; return; } if (g.notes && keyAll() === g.notes.key) { tell('Change something first!'); g.calm = 0.5; return; }
    if (g.q.turn) { g.phase = 'turn'; g.ev = { t: 0, news: g.q.turn.text, gone: show ? g.q.turn.gone : '', at: show ? g.q.turn.at : 0, from: show ? g.ws.findIndex((w) => w[g.q.turn.gone]) : -1, came: false }; g.tip = null; g.ev.col = g.ev.from >= 0 ? g.ws[g.ev.from][g.ev.gone] : ''; return; }
    const res = S.judge2(g.q, g.ws); if (res.ok || sure || (g.notes && (!g.trial || (g.slips += 1) > 3))) { leave(res, sure); return; }
    g.notes = { ok: false, lines: res.lines, key: keyAll() }; g.calm = 0.5; if (res.lines[res.at].at >= 0) g.m = res.lines[res.at].at; say(g, res.lines[res.at].line, 0.88);
  };
  /** The seagull has the piece, or the P.S. has come: from now on the task is another one. Nothing was judged, nothing is lost. */
  const turn = () => { const { gone, from, news, at } = g.ev; g.ev.came = true; g.q = S.turned(g.q); if (from >= 0) { g.ws[from] = { ...g.ws[from] }; delete g.ws[from][gone]; } if (show) { g.m = at; g.stolen = [gone, g.ev.col || 'red']; } if (g.sel === gone) g.sel = items[0]; say(g, news); };
  const wear = (k) => {
    const c = S.COLOURS[k], it = g.sel; if (g.phase !== 'dress' || g.calm > 0 || !c) return; g.tip = null; if (g.q.gone.includes(it)) { tell('Too late! The seagull has got it.'); return; }
    const j = g.ws.findIndex((w, i) => i !== g.m && w[it]), had = Object.keys(g.ws[g.m]); if (j >= 0) { const w = { ...g.ws[j] }; delete w[it]; g.ws[j] = w; g.moved = { it, from: j, to: g.m, c, t: 0 }; tell(`There is only one! It was on ${ONE[j]}.`, 3.4); }
    g.ws[g.m] = S.dress(g.ws[g.m], it, c); if (j < 0 && had.some((x) => x !== it && !g.ws[g.m][x])) tell('These two don\'t go together.');
  };
  const choose = (i) => { if (items[i]) g.sel = items[i]; }, model = (i) => { if (show) g.m = (i + n) % n; };
  const guess = (i) => {
    if (g.phase !== 'guess' || g.calm > 0 || !g.q.faces[i]) return; const ok = g.q.faces[i] === g.q.writer, clue = g.q.clue; g.choice = { i, ok, t: 0 }; if (ok && g.step.kind === 'guest') { g.found += 1; g.pts += S.PAY.who; g.score = g.pts; }
    g.album.length && g.step.kind === 'guest' && (g.album[g.album.length - 1].found = ok); reveal(ok ? 'Yes, it was me! How did you know?' : `It was me! I wrote: "${clue}".`, ok);
  };
  const reveal = (said, ok) => { g.phase = 'reveal'; g.reveal = { ok, line: said, t: 0 }; g.shown = { ok, line: said, min: ok ? 1.4 : 2.4, t: Math.min(8, Math.max(ok ? 2.8 : 4.5, readTime(said) + 0.8)) }; say(g, said, 0.9); };
  const onward = () => { if (show || g.phase === 'reveal') next(); else if (g.extra) reveal('Thank you! I wrote that letter!', true); else { g.phase = 'guess'; g.shown = null; g.calm = Math.max(g.calm, 0.35); say(g, 'Who wrote this letter?'); } };
  /** Where the hand of the first try points. */
  g.guide = () => {
    if (!g.trial || !g.answer) return null; if (g.phase === 'guess') return AT2.who(g.q.faces.indexOf(g.q.writer)); if (g.phase !== 'dress') return null; const B = g.small ? AT2_S : AT2; if (S.right2(g.q, g.ws)) return g.open ? B.back : g.notes ? B.ready : B.show;
    const i = g.answer.findIndex((w, k) => keyOf(w) !== keyOf(g.ws[k])); if (i < 0) return null; if (show && i !== g.m) return AT2.body(i); const a = g.answer[i], w = g.ws[i], it = Object.keys(a).find((k) => w[k] !== a[k]), spare = Object.keys(w).find((k) => !(k in a)), at = it || spare; if (g.small) return guideShelf(g, B, at, it ? a[it] : w[spare]); return at !== g.sel ? AT2.tab(items.indexOf(at)) : AT2.card(S.COLOURS.indexOf(it ? a[it] : w[spare]));
  };
  // ---- hands
  g.hear = () => { unsure(g); if ((g.phase === 'dress' || g.phase === 'guess') && g.q) g.line = words(); again(g); };
  // "Chưa hiểu" (ui/arcade.js): the wish of the model whose turn it is, then the rule and the other wishes; or the letter. A letter comes back only in part after the show
  g.whyLine = () => {
    const { q, trip: o, phase } = g; if (!q) return ''; if (phase === 'reveal') return g.reveal.line; if (phase === 'trip') return [o.line, !show ? '' : o.at >= 0 ? q.wishes[o.at] : q.text]; const news = g.tip && !g.notes ? g.tip.line : '';
    return show ? [news, q.wishes[g.m], q.text, ...q.wishes.filter((_, i) => i !== g.m)] : [phase === 'dress' ? news : '', q.text];
  };
  g.info = () => `${Math.min(g.n + (g.over || g.phase !== 'dress' && g.phase !== 'turn' ? 0 : 1), g.rounds)}/${g.rounds} · ✔ ${g.right} · ${g.pts}đ`;
  /** The bird is flying: a press lets the child go on as soon as the news is on the board. */
  const busy = () => { if (g.phase !== 'turn') return false; if (g.ev.came && g.ev.t > 1.7) { g.phase = 'dress'; g.calm = 0.3; } return true; };
  g.key = (code) => {
    if (g.over || !g.q || busy() || skip(g)) return; const c = pickIndex(code), len = items.length, i = items.indexOf(g.sel);
    if (g.phase === 'guess') { const f = g.q.faces.length; if (c >= 0) guess(c); else if (code === 'ArrowLeft' || code === 'KeyA') g.face = (Math.max(g.face, 0) + f - 1) % f; else if (code === 'ArrowRight' || code === 'KeyD') g.face = (g.face + 1) % f; else if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') { if (g.face >= 0) guess(g.face); } return; }
    if (g.phase !== 'dress') return; if (code !== 'Space') unsure(g); if (code === 'Enter' || code === 'NumpadEnter') ready(false); else if (code === 'Space') spaceSure(g, tell, ready); else if (code === 'KeyQ') model(g.m - 1); else if (code === 'KeyE' || code === 'Tab') model(g.m + 1); else if (code === 'ArrowLeft' || code === 'KeyA') choose((i + len - 1) % len); else if (code === 'ArrowRight' || code === 'KeyD') choose((i + 1) % len); else if (code === 'ArrowUp' || code === 'ArrowDown' || code === 'KeyW' || code === 'KeyS') choose((i + 7) % 14);
    else if (code === 'Backspace' || code === 'Delete') { const w = g.ws[g.m][g.sel]; if (w) wear(S.COLOURS.indexOf(w)); } else if (c >= 0) wear(c); else if (code === 'Digit0' || code === 'Numpad0') wear(9);
  };
  g.click = (x, y) => {
    if (g.over || !g.q) return; if (inBox(x, y, g.small ? AT2_S.hear : HEAR_HIT)) { g.hear(); return; } if (busy() || skip(g)) return;
    if (g.phase === 'guess') { const i = g.q.faces.findIndex((_, k) => inBox(x, y, AT2.who(k))); if (i >= 0) { g.face = i; guess(i); } return; } if (g.phase !== 'dress') return; unsure(g);
    if (g.small) { if (tapShelf(g, AT2_S, x, y, choose, wear)) return; if (!g.open && inBox(x, y, g.notes ? AT2_S.ready : AT2_S.show)) { ready(false); return; } if (!g.open && !g.notes && inBox(x, y, AT2_S.sure)) { ready(true); return; } } else {
    const t = items.findIndex((_, i) => inBox(x, y, AT2.tab(i))); if (t >= 0) { choose(t); return; } const k = S.COLOURS.findIndex((_, i) => inBox(x, y, AT2.card(i))); if (k >= 0) { wear(k); return; }
    if (g.notes ? inBox(x, y, AT2.ready) : inBox(x, y, AT2.show)) { ready(false); return; } if (!g.notes && inBox(x, y, AT2.sure)) { ready(true); return; } }
    for (let i = 0; i < n; i++) if (show ? inBox(x, y, AT2.body(i)) || inBox(x, y, AT2.wish(i)) : inBox(x, y, AT2.doll)) { if (i !== g.m) model(i); else { const it = pieceAt(g.ws[i], x, y, AT2.feet(show, i)); if (it) { g.sel = it; g.open = g.small; } } return; }
  };
  g.update = (dt) => {
    rest(g, dt); if (g.pressT > 0) { g.pressT -= dt; if (g.pressT <= 0) g.press = ''; } if (g.tip) { g.tip.t -= dt; if (g.tip.t <= 0) g.tip = null; } if (g.moved) g.moved.t += dt; if (g.reveal) g.reveal.t += dt;
    if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; }
    if (g.phase === 'turn') { g.ev.t += dt; if (!g.ev.came && g.ev.t >= 1.2) turn(); if (g.ev.t >= 3) { g.phase = 'dress'; g.calm = Math.max(g.calm, 0.2); } return; } if (g.shown && wane(g, dt)) { if (g.shown) g.shown = null; onward(); }
  };
  g.done = () => (g.over && g.endT > 3 ? { id: 'style', score: g.score, right: g.right, asked: g.rounds, study: 'reading', ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, unlock: S.presents(good, rnd), text: show ? `Style Studio: ${g.right} of ${g.rounds} shows went well!` : `Style Studio: ${g.right} of ${g.rounds} letters answered!` } : null);
  const art = painter2(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEAS2[level - 4](c, t);
  return g;
}
