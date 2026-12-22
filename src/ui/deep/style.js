// (22/12, turn 142) Style Studio, the deeper game: the rules of play (docs/KE_HOACH_MINI_GAME_SAU.md, 2.9). The customers and what they wish are in
// core/deep/style.js, the pictures in ui/deep/style_art.js. Without LEVELS the old game of ui/style.js runs.
// A visit: 4 customers. phase 'dress': choose a piece and a colour, no clock. SHOW ME (Enter): the customer answers every wish; is one missing, the
// child changes the outfit once and presses THAT'S IT. I'M SURE (Space): no answer first, no change, twice the points. phase 'trip': the customer goes
// where she wanted to go, and there it shows. 'over': the photos and the stars. A customer who went away unhappy sends somebody with the same kind of
// wish later: record points only.
import * as S from '../../core/deep/style.js';
import { Again, pickFresh } from '../../core/levels.js';
import { HEAR_HIT } from '../levels.js';
import { inBox, skip, wane, rest, say, again } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { readTime } from '../speech.js';
import { painter, AT, SHOPPERS, IDEAS, colsOf, pieceAt, scene } from './style_art.js';

const keyOf = (w) => Object.keys(w).sort().map((k) => k + w[k]).join();

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false } = {}) {
  const row = S.LEVELS[level - 1], items = S.itemsOf(level), used = [], prices = level === 3 ? S.newPrices(rnd) : null;
  const ids = S.plan(level, grade).map((pool) => { const [f] = pickFresh(pool.filter((x) => !used.includes(x.id)), 1, st || {}, rnd); used.push(f.id); return f.id; });
  const steps = [...(first ? [{ kind: 'trial' }] : []), ...ids.map((id) => ({ kind: 'guest', id }))], pick = (l) => l[Math.floor(rnd() * l.length) % l.length];
  const g = { title: '👗 Style Studio', help: `Khách nói mình thích gì, đi đâu, có bao nhiêu xu (R: nghe lại). Chọn món đồ (← →), chọn màu (1–9, 0); bấm lại để cởi ra. "Show me!" (Enter): khách nhận xét, con được sửa 1 lần. "I'm sure!" (Space): chắc chắn, không sửa, điểm gấp đôi.`,
    music: 'synthwave', tap: true, look: 'tailor', hostName: 'Mia', levelRow: row, helper, money: level === 3, items, phase: 'start', step: null, at: 0, n: 0, right: 0, once: 0, sure: 0, pts: 0, score: 0, marks: [], q: null, sel: items[0], worn: {}, who: SHOPPERS[0], queue: [],
    trial: false, extra: false, notes: null, trip: null, tip: null, album: [], slips: 0, shown: null, calm: 0, endT: 0, over: false, press: '', pressT: 0 };
  const line = SHOPPERS.map((l) => [rnd(), l]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), back = new Again(2, 1), seen = [], good = [], kinds = new Set();
  g.queue = line.slice(6);
  const tell = (s, t = 2.6) => { g.tip = { line: s, t }; };
  // ---- the steps of a visit
  const next = () => {
    const once = !g.extra && !g.trial ? back.due(g.at < steps.length ? g.n : 99) : null; g.step = once ? { kind: 'extra', id: S.kin(once.id, grade, used, rnd), mend: once.id } : steps[g.at]; Object.assign(g, { shown: null, notes: null, trip: null, tip: null, worn: {}, sel: items[0], calm: 0.5 });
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
  g.guide = () => { if (!g.trial || !g.answer) return null; if (S.right(g.q, g.worn)) return g.notes ? AT.ready : AT.show; const it = Object.keys(g.answer).find((k) => g.worn[k] !== g.answer[k]), spare = Object.keys(g.worn).find((k) => !(k in g.answer)), at = it || spare; if (!at) return null; return at !== g.sel ? AT.tab(items.indexOf(at), items.length) : AT.card(S.COLOURS.indexOf(it ? g.answer[it] : g.worn[spare])); };
  // ---- hands
  g.hear = () => { if (g.phase === 'dress' && g.q) g.line = g.q.text; again(g); };
  g.info = () => `${Math.min(g.n + (g.over || g.phase === 'trip' ? 0 : 1), S.ROUNDS)}/${S.ROUNDS} · ✔ ${g.right} · ${g.pts}đ`;
  g.key = (code) => {
    if (g.over || !g.q || skip(g)) return; if (g.phase !== 'dress') return; const i = items.indexOf(g.sel), n = items.length, w = colsOf(n), c = pickIndex(code);
    if (code === 'Enter' || code === 'NumpadEnter') ready(false); else if (code === 'Space') ready(true); else if (code === 'ArrowLeft' || code === 'KeyA') choose((i + n - 1) % n); else if (code === 'ArrowRight' || code === 'KeyD') choose((i + 1) % n); else if (code === 'ArrowUp' || code === 'ArrowDown' || code === 'KeyW' || code === 'KeyS') choose((i + w) % (2 * w));
    else if (code === 'Backspace' || code === 'Delete') { if (g.worn[g.sel]) wear(S.COLOURS.indexOf(g.worn[g.sel])); } else if (c >= 0) wear(c); else if (code === 'Digit0' || code === 'Numpad0') wear(9);
  };
  g.click = (x, y) => {
    if (g.over || !g.q) return; if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (skip(g)) return; if (g.phase !== 'dress') return;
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
