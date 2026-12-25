// (22/12, turn 142) Balloon Ride, the deeper game: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.15). The rules and the sentences are in
// core/deep/balloon.js, the pictures in ui/deep/balloon_art.js. Here: what the hands do, how the rows come down, the fuel, the wind, what counts.
import * as B from '../../core/deep/balloon.js';
import { HOST_FACES } from '../art/hosts.js';
import { DICT } from '../../core/explain.js';
import { Again, pickFresh } from '../../core/levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { HEAR_HIT } from '../levels.js';
import { readTime } from '../speech.js';
import { pickIndex } from '../../core/keys.js';
import { painter, mapScene, ideaPic, PEEK_BOX, BURN_BOX, READY_BOX, X0, GAP } from './balloon_art.js';
import { farPainter, farIdea, slotAt } from './balloon_art2.js';

/** Seconds a row needs from the top to the balloon, by itself and with the burner; where the wind blows (0-1 of the way). */
export const FALL = [3, 3, 4.4], FALL_CANS = 4.6, BURN = 0.3, GUST = 0.72;
const FRESH = 0.3, readIn = (s) => Math.max(readTime(s), s.split(' ').length * 0.45);

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, cards = [], guest = false } = {}) {
  if (level > 3) return farGame(rnd, { grade, level, st, helper, first, cards, guest });
  const row = B.LEVELS[level - 1], fresh = (list, k) => pickFresh(list, k, st || {}, rnd), flight = B.makeFlight({ cards, st, level, meaning: (w) => DICT.get(w) || '', fresh, rnd });
  const g = { title: '🎈 Balloon Ride', help: `← → (phím 1–5, bấm vào cột): lái. ↑ hoặc bấm lại vào cột: đốt lửa, chữ tới ngay. Hứng chữ KẾ TIẾP của từ. Hứng nhầm tốn thêm nhiên liệu. P: xem lại từ (tốn 2). R: nghe lại. ${['', 'Bình khí viết đúng: thêm 3 cho từ sau, viết sai: mất 2. ', 'Trái là west, phải là east; gió light đẩy 1 cột, strong đẩy 2 cột. '][level - 1]}${prizeNote('balloon', guest)}`, music: 'lofi', tap: true, look: HOST_FACES.Felix, hostName: 'Felix',
    level, levelRow: row, helper, first, flight, need: B.NEED, total: B.FLIGHT, tray: Array(B.FLIGHT).fill(''), phase: 'start', step: null, at: 0, n: 0, right: 0, pts: 0, gain: 0, col: 2, from: 2, word: null, i: 0, fuel: 0, tank: 0, row: null, burn: false, queue: [], hover: 0, showT: 0, peekT: 0, noFuel: 0, slips: 0, wordSlips: 0, cans: 0, peeks: 0, blown: 0, spare: 0, report: null, secret: null, found: false, shown: null, calm: 0, over: false, endT: 0, t: 0, hits: 0 };
  const back = new Again(2), seen = [], list = B.mixed([0, 1, 2, 3, 4], rnd), winds = B.windPlan(rnd), known = new Set((st && st.seen) || []), book = ((st && Array.isArray(st.book) && st.book) || []).filter((w) => B.SECRETS.some((s) => s.w === w)); g.book = book.length;
  // level 1 and 3: short words first; level 2: the order of the list on the plan is not the order of the flight
  const order = level === 2 ? list : [0, 1, 2, 3, 4], reports = level === 3 ? winds.map((n, k) => { const L = flight.words[k].word.length, used = seen.filter((x) => x.startsWith('w:')), pool = B.reportsFor(grade, k ? n : 1).map((r) => ({ id: 'w:' + r.id })), hit = fresh(pool.filter((x) => !used.includes(x.id)), 1)[0]; seen.push(hit.id); return B.makeReport(hit.id.slice(2), L, rnd, !k); }) : [];
  const canWord = (k) => { const last = order[k]; return B.mixed([0, 1, 2, 3, 4].filter((x) => x !== last && !g.canned.includes(x)), rnd)[0]; }; g.canned = [];
  const words = order.map((w, k) => ({ kind: 'word', w, k })), steps = [...(level === 2 ? [{ kind: 'plan' }, ...(first ? [{ kind: 'cans', trial: true }] : [])] : first ? [{ kind: 'word', trial: true }] : []), ...(level === 2 ? words.flatMap((s, k) => (k < 4 ? [s, { kind: 'cans', k }] : [s])) : words), ...(flight.secret ? [{ kind: 'secret' }] : [])];

  // ---- the steps of a visit
  const next = () => {
    g.shown = null; g.row = null; g.burn = false; g.queue = []; g.gain = 0; g.report = null; g.peekT = 0; if (g.step) g.calm = Math.max(g.calm, 0.3);
    const once = steps[g.at] && steps[g.at].kind !== 'cans' && !(g.step && g.step.extra) && g.n >= 3 ? back.due(g.n) : null; g.step = once ? { kind: 'word', w: once.idea, extra: true, id: once.id } : steps[g.at];
    if (!g.step) { g.phase = 'over'; g.over = true; g.result = outcome(); return; } if (!once) g.at += 1;
    if (g.step.kind === 'plan') { g.phase = 'plan'; g.left = 120; say(g, 'Learn these five words. Then we fly!'); } else if (g.step.kind === 'cans') startCans(); else if (g.step.kind === 'secret') startSecret(); else startWord();
  };
  const startWord = () => {
    const s = g.step, w = s.trial ? { ...B.TRIALS[level - 1], id: '' } : flight.words[s.w]; g.word = w; g.riddle = B.riddleOf(w.id); g.clue = g.riddle || w.gap; g.voice = g.riddle || (w.full || w.gap.replace('___', w.word)); g.i = 0; g.wordSlips = 0; g.gold = s.trial ? null : flight.gold[s.w]; g.tries = 0;
    g.tank = g.fuel = w.word.length + B.SPARE[level - 1] + (helper ? B.HELP_FUEL : 0) + g.spare; g.spare = 0; if (level === 3 && !s.extra) g.report = s.trial ? { id: '', text: 'A light wind will blow from the west after the first letter.', gusts: B.REPORTS[0].make({ how: 'light', dir: 'west', at: 1 })[1] } : reports[s.k];
    const isNew = !s.trial && level !== 2 && !known.has(w.id) || s.extra; if (!s.trial && !seen.includes(w.id)) seen.push(w.id); g.phase = isNew ? 'show' : 'fly'; g.showT = isNew ? 3.6 : 0; say(g, isNew ? w.word : g.voice); if (!isNew) fly();
  };
  const fly = () => { g.phase = 'fly'; g.row = newRow(); g.hover = readIn(g.clue) + (g.report ? readIn(g.report.text) : 0) + 2; g.age = 0; };
  const gustNow = () => (g.report && g.report.gusts.find((x) => x.at === g.i)) || null;
  const newRow = () => { const u = gustNow(), r = B.letterRow(g.word.word, g.i, u ? u.push : 0, rnd); return ready(r, u); };
  const ready = (r, u = null) => { g.age = 0; g.burn = false; g.hover = 0.35; return Object.assign(r, { kind: 'letters', y: 0, gust: u, blew: false, stood: -1 }); };
  const startCans = () => {
    const w = g.step.trial ? order[4] : canWord(g.step.k); if (!g.step.trial) g.canned.push(w); g.phase = 'cans'; g.word = flight.words[w]; g.clue = 'Take the can with the right spelling!'; g.voice = g.clue; g.row = { kind: 'cans', items: B.makeCans(g.word.word, rnd), grey: [], push: 0, y: 0, gust: null }; g.age = 0; g.burn = false; g.hover = readIn(g.clue) + 2; say(g, g.clue);
  };
  const startSecret = () => {
    const s = flight.secret; g.phase = 'secret'; g.word = { id: 's:' + s.w, word: s.w, vi: s.vi }; g.clue = s.say; g.voice = s.say; g.i = 0; g.gold = null; g.wordSlips = 0; g.tank = g.fuel = s.w.length + 4 + (helper ? B.HELP_FUEL : 0); g.secret = { got: 0 };
    const cols = B.mixed([0, 1, 2, 3, 4], rnd); g.row = ready({ items: flight.gold.map((q, k) => ({ ch: s.w[q.n], hid: !g.tray[k], col: cols[k], k })), grey: [], push: 0 }); g.row.kind = 'secret'; mark(); g.hover = readIn(s.say) + 3; seen.push(g.word.id); say(g, s.say);
  };
  const mark = () => { for (const x of g.row.items) x.ok = x.ch === g.word.word[g.i]; };
  const tell = (o, min, line, voice = line) => { g.shown = { line, ...o, ...hold(min, line) }; g.burn = false; say(g, voice, 0.85); };

  // ---- a row has arrived: what is above the balloon?
  const blownBy = (r, hit) => r.blew && !(hit && hit.ok) && (!hit || B.windFault(r.gust, r.stood, r.a));
  const land = () => {
    const r = g.row, hit = r.items.find((x) => x.col === g.col) || null, q = g.queue; g.queue = []; g.burned = g.burn; g.burn = false; if (r.kind === 'cans') return landCan(hit); if (g.step.trial) g.tries += 1; const lost = blownBy(r, hit); if (!g.step.trial) g.fuel -= lost ? 1 + B.BLOW : 1;
    if (hit && hit.ok) caught(hit); else if (hit) wrong(hit); else if (!dry()) { if (r.kind === 'secret') again1(r); else g.row = ready(B.sameRow(r, null, rnd), r.gust); if (r.blew && !g.shown) blownOff(r, null); }
    if (!g.shown) for (const code of q) move(code);
  };
  const again1 = (r) => { const cols = B.mixed([0, 1, 2, 3, 4], rnd); g.row = Object.assign(ready({ items: r.items.map((x, k) => ({ ...x, col: cols[k] })), grey: [], push: 0 }), { kind: 'secret' }); };
  const caught = (hit) => {
    const r = g.row; g.i += 1; g.hits += 1; const p = g.step.trial ? 0 : 1 + (g.burned ? 1 : 0) + (r.gust && r.blew ? 3 : 0); g.pts += p; g.last = { ch: hit.ch, col: g.col, i: g.i - 1, gold: g.gold && g.gold.at === g.i - 1, p, t: g.t };
    if (g.gold && g.gold.at === g.i - 1) { const k = g.step.w; g.newGold = k; }
    if (r.kind === 'secret') { const left = r.items.filter((x) => x !== hit); if (!left.length) { g.found = true; const add = Math.max(5, 20 - 5 * g.wordSlips); g.pts += add; tell({ ok: true, end: true, gain: add }, 2.4, 'You found the secret word!', `You found the secret word: ${g.word.word}!`); return; } g.row = { ...r, items: left }; ready(g.row); g.row.kind = 'secret'; mark(); return; }
    if (g.i < g.word.word.length) { g.row = newRow(); return; }
    if (g.step.trial) { g.shown = { ok: true, end: true, line: 'Great! Now we fly for real.', ...hold(1.6, 'Great! Now we fly for real.') }; say(g, g.shown.line); return; }
    let add = 10 + (g.wordSlips ? 0 : 5) + Math.max(0, g.fuel); if (g.gold) g.tray[g.step.w] = g.word.word[g.gold.at];
    if (g.step.extra) { back.mended(g.step.id); add = 10; } else { g.right += 1; g.n += 1; } g.pts += add; tell({ ok: true, end: true, gain: add }, 1.7, g.wordSlips ? 'You did it!' : 'Perfect spelling!', `${g.word.word}!`);
  };
  /** Not enough fuel for the letters that are missing: a soft landing, the score stays. */
  const dry = () => {
    if (g.step.trial) { if (g.tries < 14) return false; g.shown = { ok: true, end: true, line: 'Now we fly for real!', ...hold(1.6, 'Now we fly for real!') }; return true; } const need = g.phase === 'secret' ? g.row.items.length : g.word.word.length - g.i; if (g.fuel >= need) return false;
    if (g.phase !== 'secret' && !g.step.extra) { g.n += 1; back.missed(g.n, g.step.w, g.word.id); } g.fuel = Math.max(0, g.fuel); const line = g.phase === 'secret' ? 'No more fuel! Here is the secret word.' : 'No more fuel! Look at the word once more.'; tell({ ok: false, end: true, dry: true }, 3, line, `${line} ${g.word.word}.`); return true;
  };
  const wrong = (hit) => {
    const r = g.row, trial = g.step.trial, blew = blownBy(r, hit); if (!trial) { if (!blew) { g.fuel -= B.WRONG[level - 1]; g.slips += 1; g.wordSlips += 1; } } g.wrongAt = { ch: hit.ch, col: g.col, t: g.t };
    const was = g.i, bad = hit; if (dry()) { g.shown.bad = bad; return; } const why = blew ? null : r.kind === 'secret' ? 'Not this one. Read the riddle again!' : B.whyWrong(g.word.word, was, hit.ch); if (blew) blownOff(r, bad); else tell({ ok: false, bad, again: () => { if (r.kind === 'secret') again1(r); else g.row = ready(B.sameRow(r, bad, rnd), r.gust); } }, 1.8, why, r.kind === 'secret' ? why : `${why} ${g.word.word}.`);
  };
  const blownOff = (r, bad) => { if (!g.step.trial) g.blown += 1; const y = B.whyBlown(r.gust, r.stood, r.a), after = bad ? () => { g.row = ready(B.sameRow(r, bad, rnd), r.gust); } : null; if (!bad) g.row = r; tell({ ok: false, bad, wind: true, mark: y.mark, again: after || (() => { g.row = ready(B.sameRow(r, null, rnd), r.gust); }) }, 2.4, y.line); };
  const landCan = (hit) => {
    const trial = g.step.trial; if (!hit) { next(); return; } if (hit.ok) { if (!trial) { g.spare += B.CAN; g.cans += 1; g.pts += 5; } tell({ ok: true, end: true, gain: trial ? 0 : 5, can: hit }, 1.8, trial ? 'Right! This can is full of fuel.' : 'Full of fuel! It is for the next word.'); }
    else { if (!trial) g.spare -= B.WATER; tell({ ok: false, end: true, can: hit }, 2.4, 'This can is full of water! The spelling is wrong.'); }
  };
  const outcome = () => { const goal = g.right >= B.NEED, clean = g.right === B.FLIGHT && g.slips <= B.SLIPS, skill = [g.found, g.cans >= B.CANS_NEED && !g.peeks, g.blown <= B.BLOWN][level - 1] && !helper; return { goal, clean, skill, helper }; };

  // ---- hands
  const locked = () => g.burn || (g.row && g.row.blew), steer = (k) => { g.col = Math.max(0, Math.min(B.COLS - 1, k)); };
  const move = (code) => { const k = pickIndex(code, B.COLS); if (k >= 0) steer(k); else if (code === 'ArrowLeft' || code === 'KeyA') steer(g.col - 1); else if (code === 'ArrowRight' || code === 'KeyD') steer(g.col + 1); };
  const press = (code) => { if (locked()) g.queue.push(code); else { move(code); g.hover = Math.min(g.hover, 0.35); } }, fire = () => { if (!g.row || g.burn || g.age < FRESH || g.peekT > 0) return; g.hover = 0; g.burn = true; };
  const peek = () => { if (g.phase !== 'fly' || g.peekT > 0 || g.burn || (g.row && g.row.blew)) return; const need = g.word.word.length - g.i; if (!g.step.trial) { if (g.fuel - B.PEEK < need) { g.noFuel = 1.6; return; } g.fuel -= B.PEEK; g.peeks += 1; } g.peekT = 1.8; say(g, g.word.word, 0.8); };
  g.hear = () => { g.line = g.shown ? g.line : g.phase === 'show' ? g.word.word : g.phase === 'plan' ? g.line : g.voice; again(g); };
  // "Chưa hiểu" (ui/arcade.js): the hidden word is never among the lines
  g.whyLine = () => (g.phase === 'plan' ? g.line : ['fly', 'cans', 'secret'].includes(g.phase) ? [g.clue, g.report && g.phase === 'fly' ? g.report.text : ''] : '');
  g.info = () => `${g.phase === 'secret' ? 'Từ bí mật' : `${Math.min(g.n + (g.over || (g.shown && g.shown.end) ? 0 : 1), B.FLIGHT)}/${B.FLIGHT}`} · ✔ ${g.right} · ${g.pts}đ`;
  const go = () => { if (g.phase === 'plan') next(); else if (g.phase === 'show' && g.showT < 3) { g.calm = 0.3; say(g, g.voice); fly(); } };
  g.key = (code) => {
    if (g.over) { if (g.endT > 1.8 && /Enter|Space/.test(code)) g.endT = 99; return; } if (!g.step || skip(g)) return; const yes = ['Enter', 'NumpadEnter', 'Space', 'ArrowUp', 'KeyW'].includes(code);
    if (g.phase === 'plan' || g.phase === 'show') { if (yes) go(); return; } if (code === 'KeyP') peek(); else if (yes) fire(); else if (pickIndex(code, B.COLS) >= 0 || ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(code)) press(code);
  };
  g.click = (x, y) => {
    if (g.over) { if (g.endT > 1.8) g.endT = 99; return; } if (!g.step) return; if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (skip(g)) return; if (g.phase === 'plan') { if (inBox(x, y, READY_BOX)) next(); return; } if (g.phase === 'show') { go(); return; }
    if (inBox(x, y, PEEK_BOX)) { peek(); return; } if (inBox(x, y, BURN_BOX)) { fire(); return; } if (y < 150) return; const k = Math.max(0, Math.min(B.COLS - 1, Math.round((x - X0) / GAP))); if (k === g.col && !locked()) fire(); else press('Digit' + (k + 1));
  };
  // ---- the clock
  g.update = (dt) => {
    g.t += dt; rest(g, dt); if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; } g.noFuel = Math.max(0, g.noFuel - dt);
    if (g.shown) { if (!wane(g, dt)) return; const s = g.shown; g.shown = null; if (s.end) next(); else { s.again(); g.line = g.voice; } return; }
    if (g.phase === 'plan') { g.left -= dt; if (g.left <= 0) next(); return; } if (g.phase === 'show') { g.showT -= dt; if (g.showT <= 0) { say(g, g.voice); fly(); } return; }
    if (g.peekT > 0) { g.peekT -= dt; return; } g.age += dt; if (g.hover > 0) { g.hover -= dt; return; }
    const r = g.row; r.y += dt / (r.blew ? 1.1 : g.burn ? BURN : r.kind === 'cans' ? FALL_CANS : r.kind === 'secret' ? 4.4 : FALL[level - 1]);
    if (r.gust && !r.blew && r.y >= GUST) { r.y = Math.min(r.y, GUST); r.blew = true; r.stood = g.col; g.burn = false; g.gustAt = g.t; steer(B.blow(g.col, r.gust.push)); r.wait = 0.45; return; }
    if (r.wait > 0) { r.wait -= dt; return; } if (r.y >= 1) { r.y = 1; land(); }
  };
  g.done = () => (g.over && g.endT > 6 ? { id: 'balloon', score: g.right, right: g.right, asked: B.FLIGHT, study: 'spelling', ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, keep: { book: [...new Set([...book, ...(g.found ? [flight.secret.w] : [])])] }, words: cards.filter((k) => k && flight.words.some((w) => w.id === k.id)), text: `Balloon Ride: ${g.right} of ${B.FLIGHT} words spelled!${g.found ? ` The secret word was "${flight.secret.w}".` : ''}` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => ideaPic(c, level, t);
  return g;
}
// ================================================================ levels 4 and 5: the long flight and the Storm King (23/12)
/** Where a row waits for the pilot (0 = top, 1 = the balloon): in these levels nothing is caught before she burns. */
export const REST = 0.42, FAR_GUST = 0.74;
const BLOWING = 1.5, SHOW = 3.6;

function farGame(rnd, { grade, level, st, helper, first, cards, guest }) {
  const five = level === 5, row = B.LEVELS[level - 1], fresh = (list, k) => pickFresh(list, k, st || {}, rnd), o = { cards, st, meaning: (w) => DICT.get(w) || '', fresh, rnd }, plan = five ? B.makeStorm(o) : { rounds: B.makeJourney(o), secret: null, gold: [] };
  const g = { title: '🎈 Balloon Ride', help: `← → (phím 1–5, bấm vào cột): lái. ↑ hoặc bấm lại vào cột: bay lên lấy. Chưa bấm thì chưa lấy, con cứ nghĩ kỹ. P: xem lại từ (tốn 2). R: nghe lại. ${five ? 'Chữ bay mất: lấy lại cho ô viền cam. Chữ bị tráo: bay tới dưới chữ SAI rồi đốt nó đi. ' : 'Lấy mảnh viết ĐÚNG cho ô viền cam. Các từ của một chặng dùng chung một bình nhiên liệu. '}${prizeNote('balloon', guest)}`, music: five ? 'chiptune' : 'lofi', tap: true, look: HOST_FACES.Felix, hostName: 'Felix',
    level, levelRow: row, helper, first, five, plan, need: B.NEED, total: B.ROUNDS, tray: Array(B.ROUNDS).fill(''), stage: Array(B.ROUNDS).fill(''), phase: 'start', step: null, at: 0, n: 0, right: 0, pts: 0, col: 2, w: 0, word: null, spec: {}, parts: [], filled: [], bads: [], i: 0, pick: 0, sure: [], fuel: 0, tank: 0, row: null, burn: false, queue: [], hover: 0, showT: 0, peekT: 0, noFuel: 0, tired: 0, idle: 0, slips: 0, wordSlips: 0, peeks: 0, blown: 0, locks: 0, neat: true, shout: null, found: false, finds: 0, shown: null, calm: 0, over: false, endT: 0, t: 0, place: 0, want: null, aimed: false };
  const back = new Again(2), seen = [], hard = new Set(), known = new Set((st && st.seen) || []), book = ((st && Array.isArray(st.book) && st.book) || []).filter((w) => B.SECRETS.some((s) => s.w === w)); g.book = book.length; g.had = !!plan.secret && book.includes(plan.secret.w);
  const specOf = (n, k) => (five ? B.STORMS[n][k] : { mix: plan.rounds[n][k].mix }), trial = five ? [{ word: B.TRIAL5, spec: { blow: 2 } }] : [{ word: B.TRIAL4, spec: {} }];
  const rows = B.ROUNDS, steps = [...(first ? [{ trial: true, jobs: trial }] : []), ...plan.rounds.map((words, n) => ({ n, jobs: words.map((word, k) => ({ word, spec: specOf(n, k), k })) })), ...(plan.secret ? [{ secret: true, jobs: [] }] : []), ...(five ? [] : [{ gate: true, n: rows, jobs: [] }])];
  /** Rows a word needs when nothing goes wrong. */
  const rowsOf = ({ word, spec }) => (five ? (spec.blow || spec.swap * 2) : word.parts.length);

  // ---- lines on the board. talk: somebody says something; tell: right or wrong
  const tell = (o, min, line, voice = line) => { const h = hold(min, line); g.shown = { line, ...o, min: h.min, t: Math.max(h.t, 1 + line.length * 0.05) }; g.burn = false; g.want = null; say(g, voice, 0.85); };
  const talk = (who, line, then) => tell({ talk: true, who, ok: true, then }, 0.5, line);

  // ---- the steps of a visit
  const next = () => {
    g.row = null; g.burn = false; g.queue = []; g.want = null; g.peekT = 0; g.shout = null; g.gone = false; if (g.step) g.calm = Math.max(g.calm, 0.3);
    const once = steps[g.at] && !steps[g.at].trial && !(g.step && g.step.extra) && g.n >= 3 ? back.due(g.n) : null; g.step = once ? { extra: true, id: once.id, jobs: [once.idea], n: Math.min(g.n, rows - 1) } : steps[g.at];
    const won = g.right >= B.NEED; if (g.step && !won && (g.step.secret || g.step.gate)) g.step = undefined; if (!g.step) { if (five && !won && !g.bye) { g.bye = true; g.phase = 'king'; g.step = {}; talk('king', B.KING.lost, next); return; } g.phase = 'over'; g.over = true; if (won) g.place = rows; g.result = outcome(); return; } if (!once) g.at += 1; const s = g.step; if (s.secret) { g.phase = 'king'; talk('king', B.KING.riddle, startSecret); return; } if (s.gate) s.jobs = B.gateWords(plan.rounds.flat().map((w) => ({ ...w, bad: hard.has(w.word) })), rnd).map((word) => ({ word, spec: { mix: true } }));
    g.w = -1; g.tank = g.fuel = s.jobs.reduce((a, j) => a + rowsOf(j), 0) + B.FAR_SPARE[level - 4] + (helper ? B.HELP_FUEL : 0); g.phase = 'hello'; g.word = null; if (s.n !== undefined) g.place = s.n;
    if (s.trial || s.extra) nextWord(); else talk(five ? 'king' : 'felix', s.gate ? B.GATE.hello : five ? B.KING.hello[s.n] : B.LANDS[s.n].hello, nextWord);
  };
  const nextWord = () => {
    g.w += 1; const s = g.step, job = s.jobs[g.w], { word, spec } = job; g.job = job; g.word = word; g.spec = spec; g.parts = word.parts || [...word.word].map((t) => ({ t })); g.filled = g.parts.map(() => !!five); g.bads = []; g.sure = []; g.wordSlips = 0; g.shout = null; g.row = null; g.find = false; g.burn = false; g.queue = []; g.want = null;
    g.clue = B.riddleOf(word.id) || word.gap; g.voice = B.riddleOf(word.id) || word.full || word.gap.replace('___', word.word); g.gold = five && !s.trial && !s.extra && g.w === 0 ? plan.gold[s.n] : null; g.phase = 'hello'; if (s.gate) { g.clue = g.voice = B.GATE.ask(g.w + 1); say(g, g.voice); act(); return; }
    if (spec.mix && !s.extra) talk('felix', B.MIX_LINE[Math.max(0, s.n - 2)], open); else if (spec.swap && !s.extra) talk('king', B.KING.swap[s.n - 1], open); else open();
  };
  const open = () => { const isNew = !g.step.trial && !known.has(g.word.id) || g.step.extra; if (g.word.id && !seen.includes(g.word.id)) seen.push(g.word.id); known.add(g.word.id); if (isNew) { g.phase = 'show'; g.showT = SHOW; say(g, g.word.word); } else { say(g, g.voice); act(); } };
  /** The King breaks the finished word; in level 4 the pilot begins at once. */
  const act = () => {
    if (!five) { work(); return; } const { word, spec } = g; g.phase = 'blow'; g.blowT = BLOWING; g.gone = false;
    if (spec.swap) g.bads = B.swapsIn(word.word, spec.swap, rnd); else { g.holes = word.holes || B.holesIn(word.word, spec.blow, g.gold ? g.gold.at : -1, rnd); if (spec.gust && !g.step.extra) g.shout = B.makeShout(grade, g.holes.length, rnd); }
  };
  const work = () => { g.phase = 'work'; g.idle = 0; g.age = 0; if (five && g.spec.swap) { startFind(); return; } if (five) for (const h of g.holes) g.filled[h] = false; g.i = nextHole(); g.took = 0; g.row = ready(five ? B.blownRow(g.word.word, g.holes, rnd) : firstRow()); };
  const nextHole = () => g.filled.indexOf(false), firstRow = () => (g.spec.mix ? B.mixedRow(g.word.word, g.parts, rnd) : B.pieceRow(g.word.word, g.parts, g.i, rnd));
  const ready = (items, grey = []) => { g.age = 0; g.burn = false; g.aimed = false; g.hover = 0.35; const u = (g.shout && g.shout.gusts.find((x) => x.at === g.took)) || null; return { items: u ? B.forWind(items, g.parts[g.i].t, u.push, rnd) : items, grey, y: 0, gust: u, push: u ? u.push : 0, blew: false, stood: -1 }; };
  const shuffled = (r, bad) => { const cols = B.mixed([0, 1, 2, 3, 4], rnd), items = r.items.filter((x) => x !== bad), grey = [...r.grey, ...(bad ? [bad] : [])]; [...items, ...grey].forEach((x, k) => { x.col = cols[k]; }); return ready(items, grey); };
  const startFind = () => { g.find = true; g.row = null; g.age = 0; g.pick = Math.min(g.pick, g.parts.length - 1); g.burn = false; g.i = -1; };
  const startSecret = () => {
    const s = plan.secret; g.phase = 'secret'; g.word = { id: 's:' + s.w, word: s.w, vi: s.vi }; g.spec = {}; g.clue = g.voice = s.say; g.parts = [...s.w].map((t) => ({ t })); g.filled = g.parts.map(() => false); g.i = 0; g.took = 0; g.gold = null; g.wordSlips = 0; g.idle = 0; g.tank = g.fuel = s.w.length + 4 + (helper ? B.HELP_FUEL : 0);
    g.row = ready(shuffle(plan.gold.map((q, k) => ({ t: s.w[q.n], hid: !g.tray[k] })))); seen.push(g.word.id); say(g, s.say);
  };
  const shuffle = (items) => { const cols = B.mixed([0, 1, 2, 3, 4], rnd); return items.map((x, k) => ({ ...x, col: cols[k] })); };

  // ---- she burns: what does she get?
  const isRight = (x) => !x.fake && x.t === g.parts[g.i].t, left = () => (g.phase === 'secret' ? g.filled.filter((x) => !x).length : g.filled.filter((x) => !x).length + (g.spec.swap ? g.bads.length * 2 : 0)) + (g.step.jobs || []).slice(g.w + 1).reduce((a, j) => a + rowsOf(j), 0);
  g.needs = () => (g.phase === 'work' || g.phase === 'secret' ? left() : g.step && g.step.jobs ? g.step.jobs.slice(Math.max(0, g.w)).reduce((a, j) => a + rowsOf(j), 0) : 0);
  const pay = (n) => { if (!g.step.trial) g.fuel -= n; };
  const land = () => {
    const r = g.row, hit = r.items.find((x) => x.col === g.col) || null, q = g.queue; g.queue = []; g.burn = false; const lost = r.blew && !(hit && isRight(hit)) && (!hit || B.windFault(r.gust, r.stood, r.items.find(isRight).col)); pay(lost ? 1 + B.FAR_WRONG : 1);
    if (lost) blownOff(r, hit); else if (hit && isRight(hit)) caught(hit); else if (hit) wrong(hit); else { if (!dry()) { g.row = shuffled(r, null); g.missed = 1.2; } } if (!g.shown) replay(hit && g.row && !g.row.gust ? q : q.slice(0, (q.indexOf('Burn') + 1 || q.length + 1) - 1));
  };
  const caught = (hit) => {
    const r = g.row, at = g.i, p = g.step.trial ? 0 : five ? 2 + (r.blew ? 3 : 0) : 2; g.filled[at] = true; g.took += 1; g.pts += p; g.last = { t: hit.t, col: g.col, i: at, n: g.parts.length, p, gold: g.gold && g.gold.at === at }; g.i = nextHole();
    if (g.i < 0) { if (g.bads.length) { startFind(); return; } done(); return; }
    if (!five && !g.spec.mix) { g.row = ready(firstRow()); return; } g.row = ready(r.items.filter((x) => x !== hit), r.grey);
  };
  /** A word is whole again. */
  const done = () => {
    if (g.phase === 'secret') { g.found = true; const add = Math.max(5, 20 - 5 * g.wordSlips); g.pts += add; tell({ ok: true, gain: add, then: () => talk('king', B.KING.solved, next) }, 1.6, 'You found the secret word!', `You found the secret word: ${g.word.word}!`); return; }
    const s = g.step, last = g.w === s.jobs.length - 1, clean = !g.wordSlips; if (s.trial) { tell({ ok: true, then: next }, 1.4, five ? 'Great! Now the real storm begins.' : 'Great! Now we fly for real.'); return; }
    if (s.gate) { g.locks += 1; g.pts += clean ? 8 : 4; tell({ ok: true, big: last, gain: clean ? 8 : 4, then: last ? next : nextWord }, last ? 1.6 : 1, last ? B.GATE.last : B.GATE.open, last ? B.GATE.last : `${g.word.word}!`); return; }
    let add = (clean ? 10 : 6) + (last && !s.extra ? 5 + Math.max(0, g.fuel) : 0); if (s.extra) { back.mended(s.id); add = 8; } g.pts += add; if (last && !s.extra) { g.right += 1; g.n += 1; g.stage[s.n] = 'right'; if (five && plan.gold[s.n]) g.tray[s.n] = s.jobs[0].word.word[plan.gold[s.n].at]; g.won = g.t; }
    const line = s.extra ? 'You remember it now!' : last ? (five ? 'The storm is over. You saved all the words!' : clean ? 'Perfect! This stage is done.' : 'You did it! This stage is done.') : clean ? 'Perfect spelling!' : 'You did it!'; tell({ ok: true, big: last, gain: add, then: last ? next : nextWord }, last ? 1.5 : 1.1, line, `${g.word.word}!`);
  };
  const dry = () => {
    if (g.step.trial || g.fuel >= left()) return false; const s = g.step; g.fuel = Math.max(0, g.fuel); if (!s.secret && !s.extra && !s.gate) { g.n += 1; g.stage[s.n] = 'wrong'; back.missed(g.n, { word: g.word, spec: { ...g.spec, gust: false } }, g.word.id); }
    if (s.gate) g.neat = false; const line = s.gate ? B.GATE.shut : s.secret ? 'Not enough fuel! Here is the secret word.' : 'Not enough fuel! Look at the word once more.'; g.find = false; g.fell = true; tell({ ok: false, dry: true, then: () => { g.fell = false; if (s.secret) talk('king', B.KING.won, next); else next(); } }, 3, line, `${line} ${g.word.word}.`); return true;
  };
  const slip = () => { if (g.step.trial) return; g.wordSlips += 1; if (g.step.gate) { g.neat = false; return; } g.slips += 1; hard.add(g.word.word); };
  const wrong = (hit) => {
    const r = g.row, later = !hit.fake; pay(B.FAR_WRONG); if (g.phase !== 'secret') slip(); else g.wordSlips += 1; if (dry()) { g.shown.bad = hit; return; } const why = g.phase === 'secret' ? 'Not this one. Read the riddle once more!' : five ? B.whyLetter(hit.t, later) : B.whyPiece(g.parts[g.i].t, hit.t, later);
    tell({ ok: false, bad: hit, then: () => { g.row = shuffled(r, later ? null : hit); say(g, g.voice); g.line = g.voice; } }, 1.6, why, g.phase === 'secret' ? why : `${why} ${g.word.word}.`);
  };
  const blownOff = (r, bad) => { if (!g.step.trial) g.blown += 1; if (dry()) return; const y = B.whyShout(r.gust, r.stood, r.items.find(isRight).col); tell({ ok: false, bad, wind: true, mark: y.mark, then: () => { g.row = shuffled(r, null); } }, 2, y.line); };
  /** The flame reached the letter above the balloon: was it the wrong one? */
  const burnt = () => {
    g.burn = false; const k = g.bads.findIndex((x) => x.i === g.pick); g.queue = []; g.finds += 1;
    if (k >= 0) { pay(1); const x = g.bads.splice(k, 1)[0]; g.ash = { i: x.i, ch: x.ch, t: g.t }; g.filled[x.i] = false; g.i = x.i; g.took = 0; g.find = false; g.pts += g.step.trial ? 0 : 2; g.row = ready(B.mendRow(g.word.word, x.i, x.ch, rnd)); return; }
    g.sure.push(g.pick); const free = g.finds === 1; if (!free) { pay(1 + B.FAR_WRONG); slip(); } if (dry()) return; tell({ ok: false, right: g.pick, then: () => startFind() }, 1.6, free ? B.WHY_FIRST : B.WHY_RIGHT);
  };
  const outcome = () => { const goal = g.right >= B.NEED, clean = g.right === rows && g.slips <= B.FAR_SLIPS, skill = (five ? g.found && !g.peeks : g.locks >= B.LOCKS && g.neat) && !helper; return { goal, clean, skill, helper }; };

  // ---- hands
  const locked = () => g.burn || (g.row && g.row.blew), steer = (k) => { g.col = Math.max(0, Math.min(B.COLS - 1, k)); };
  const move = (code) => {
    const d = code === 'ArrowLeft' || code === 'KeyA' ? -1 : code === 'ArrowRight' || code === 'KeyD' ? 1 : 0; if (g.find) { const n = g.parts.length, k = pickIndex(code, n); if (k >= 0) g.pick = k; else if (d) { let p = g.pick + d; while (p >= 0 && p < n && g.sure.includes(p)) p += d; if (p >= 0 && p < n) g.pick = p; } return; }
    const k = pickIndex(code, B.COLS); if (k >= 0) steer(k); else if (d) steer(g.col + d);
  };
  const able = () => (g.phase === 'work' || g.phase === 'secret') && (g.row || g.find), press = (code) => { g.idle = 0; if (g.want) g.want.push(code); else if (locked()) g.queue.push(code); else { move(code); g.aimed = true; } };
  /** Where the letters keep their columns after a catch, a pilot can plan ahead: steer and burn, steer and burn. What she pressed while the balloon was still
   *  busy waits in g.queue, and g.want holds what comes after a burn that is due. A burn without a new place never waits. */
  const stays = () => !g.find && (five || g.spec.mix || g.phase === 'secret'), replay = (q) => { while (q.length) { const code = q.shift(); if (code === 'Burn') { g.want = q; return; } move(code); } };
  const wait = (q) => { if (stays() && q.length && q[q.length - 1] !== 'Burn') q.push('Burn'); }, aim = () => { const q = g.want || g.queue; for (let i = q.length - 1; i >= 0; i--) { const k = pickIndex(q[i], B.COLS); if (k >= 0) return k; } return g.col; };
  const fire = () => { if (!able() || g.peekT > 0) return; if (g.want) { wait(g.want); return; } if (locked()) { wait(g.queue); return; } if (g.age < FRESH) { if (g.aimed && stays()) g.want = []; return; } g.idle = 0; if (g.find && g.sure.includes(g.pick)) return; g.burn = true; g.fire = 0; };
  const peek = () => { if (g.phase !== 'work' || g.peekT > 0 || locked()) return; g.idle = 0; if (!g.step.trial) { if (g.fuel - B.PEEK < left()) { g.noFuel = 1.6; return; } g.fuel -= B.PEEK; g.peeks += 1; if (g.step.gate) g.neat = false; else hard.add(g.word.word); } g.peekT = 1.8; say(g, g.word.word, 0.8); };
  g.hear = () => { if (!g.shown) g.line = g.phase === 'show' ? g.word.word : g.voice; again(g); };
  // "Chưa hiểu" (ui/arcade.js): the hidden word is never among the lines
  g.whyLine = () => (g.phase === 'hello' || g.phase === 'king' ? g.shown && g.shown.line : ['blow', 'work', 'secret'].includes(g.phase) ? [g.clue, g.phase === 'work' && g.shout && !(g.shown && g.shown.ok) ? g.shout.text : ''] : '');
  g.info = () => `${(g.phase === 'secret' || g.phase === 'king') && !g.bye ? 'Từ bí mật' : g.step && g.step.gate && !g.over ? 'Cổng lâu đài' : `${g.over || g.bye ? rows : Math.min((g.step && g.step.n || 0) + 1, rows)}/${rows}`} · ✔ ${g.right} · ${g.pts}đ`;
  const go = () => { if (g.phase === 'show' && g.showT < SHOW - 0.6) { g.calm = 0.3; say(g, g.voice); act(); } };
  g.key = (code) => {
    if (g.over) { if (g.endT > 1.8 && /Enter|Space/.test(code)) g.endT = 99; return; } if (!g.step || skip(g)) return; const yes = ['Enter', 'NumpadEnter', 'Space', 'ArrowUp', 'KeyW'].includes(code);
    if (g.phase === 'show') { if (yes) go(); return; } if (!able()) return; if (code === 'KeyP') peek(); else if (yes) fire(); else if (pickIndex(code, 9) >= 0 || ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(code)) press(code);
  };
  g.click = (x, y) => {
    if (g.over) { if (g.endT > 1.8) g.endT = 99; return; } if (!g.step) return; if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (skip(g)) return; if (g.phase === 'show') { go(); return; } if (!able()) return;
    if (g.phase === 'work' && inBox(x, y, PEEK_BOX)) { peek(); return; } if (inBox(x, y, BURN_BOX)) { fire(); return; } if (y < 84) return;
    if (g.find) { let k = 0; g.parts.forEach((_, i) => { if (Math.abs(slotAt(g.parts, i, level).x - x) < Math.abs(slotAt(g.parts, k, level).x - x)) k = i; }); if (k === g.pick && !locked()) fire(); else press('Digit' + (k + 1)); return; }
    if (y < 150) return; const k = Math.max(0, Math.min(B.COLS - 1, Math.round((x - X0) / GAP))); if (k === aim()) fire(); else press('Digit' + (k + 1));
  };
  // ---- the clock
  g.update = (dt) => {
    g.t += dt; rest(g, dt); if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; } g.noFuel = Math.max(0, g.noFuel - dt); g.tired = Math.max(0, g.tired - dt); g.missed = Math.max(0, (g.missed || 0) - dt);
    if (g.shown) { if (!wane(g, dt)) return; const s = g.shown; g.shown = null; s.then(); return; }
    if (g.phase === 'show') { g.showT -= dt; if (g.showT <= 0) { say(g, g.voice); act(); } return; } if (g.phase === 'blow') { g.blowT -= dt; if (g.blowT < BLOWING * 0.5) g.gone = true; if (g.blowT <= 0) work(); return; }
    if (g.peekT > 0) { g.peekT -= dt; return; } g.age += dt; if (!able()) return; if (g.want && !locked() && g.age >= FRESH) { const q = g.want; g.want = null; g.idle = 0; g.burn = true; g.fire = 0; g.queue = q; }
    if (!g.burn && !(g.row && g.row.blew) && !g.step.trial) { g.idle += dt; if (g.idle > B.IDLE) { g.idle = B.IDLE - B.IDLE_MORE; g.fuel -= 1; g.tired = 2.4; if (dry()) return; } }
    if (g.find) { if (g.burn && (g.fire += dt / BURN) >= 1) burnt(); return; } const r = g.row; if (g.hover > 0 && !g.burn) { g.hover -= dt; return; }
    if (r.wait > 0) { r.wait -= dt; return; } r.y = r.blew || g.burn ? r.y + dt / (r.blew ? 1.1 : BURN) : Math.min(REST, r.y + dt / 3.4);
    if (r.gust && !r.blew && r.y >= FAR_GUST) { r.y = FAR_GUST; r.blew = true; r.stood = g.col; g.burn = false; steer(B.blow(g.col, r.gust.push)); r.wait = 0.45; return; } if (r.y >= 1) { r.y = 1; land(); }
  };
  g.done = () => (g.over && g.endT > 7 ? { id: 'balloon', score: g.right, right: g.right, asked: rows, study: 'spelling', ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, keep: { book: [...new Set([...book, ...(g.found ? [plan.secret.w] : [])])] }, words: cards.filter((k) => k && plan.rounds.flat().some((w) => w.id === k.id)), text: five ? `Balloon Ride: you stopped ${g.right} of ${rows} storms!${g.found ? ` The secret word was "${plan.secret.w}".` : ''}` : `Balloon Ride: ${g.right} of ${rows} stages of the long flight!` } : null);
  const art = farPainter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => farIdea(c, level, t);
  return g;
}
export const MAP = { title: '🎈 Balloon Ride', look: HOST_FACES.Felix, music: 'lofi', scene: mapScene };
