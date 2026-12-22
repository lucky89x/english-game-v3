// (22/12, turn 142) Rescue Run, the deeper game: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.6). The rules of the map, the danger and the sentences
// are in core/deep/rescue.js, the pictures of the map in ui/deep/rescue_art.js. deepGame(rnd, o) keeps the rules of a visit (what the keys do, the
// points), painter(g) draws them and keeps only the motion. Nothing here runs by a clock: only a move is time.
// A visit: (one try without points) then three missions: 'scene' (a look at the danger) → 'flag' (the warning: where is the shelter?) → 'radio' (put a
// pin where each group is) → 'drive' → 'report'. A message that was misread comes back later as 'check' (record points only).
import * as K from '../art/kit.js';
import * as P from './rescue_art.js';
import { rescueArt } from '../art/rescue.js';
import { PLACES as OLD_PLACES } from '../../core/landgames.js';
import * as R from '../../core/deep/rescue.js';
import { Again, pickFresh } from '../../core/levels.js';
import { sayCard, richText, hearAt, levelEnd, levelMask, HEAR_HIT } from '../levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { readTime } from '../speech.js';
import { pickIndex } from '../../core/keys.js';

const TAB = (i) => ({ x: 14 + i * 84, y: 408, w: 78, h: 54 }), HORN = { x: 356, y: 406, w: 190, h: 58 }, NOTE = { x: 14, y: 474, w: 532, h: 76 }, PICK = (i) => ({ x: 14 + i * 180, y: 436, w: 172, h: 54 }), NEXT = { x: 180, y: 352, w: 200, h: 56 }, LOW = 32;
const MIRA = { ...K.LOOKS.woman, hat: 'hard', top: '#ee7a2c', kind: 'vest' }, RADIO = 'builder', ARROWS = { ArrowUp: 'north', ArrowDown: 'south', ArrowLeft: 'west', ArrowRight: 'east', KeyW: 'north', KeyS: 'south', KeyA: 'west', KeyD: 'east' }, OK = ['Enter', 'NumpadEnter', 'Space'];
const PTS = { flag: 10, group: 10, short: 10, near: 5, pet: 10, check: 5 };

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
  const row = R.LEVELS[level - 1], fresh = (list, k) => pickFresh(list.map((id) => ({ id })), k, st || {}, rnd).map((x) => x.id), pick = (a) => a[Math.floor(rnd() * a.length) % a.length];
  const frames = R.plan(level, grade, fresh, rnd), warns = fresh(R.WARNINGS.map((w) => 'w ' + w.id), R.MISSIONS).map((x) => x.slice(2)), roads = level >= 3 ? fresh(R.roadsOf(grade).map((x) => x.id), R.MISSIONS) : [], folk = pickFresh(R.FOLK.map((_, i) => ({ id: String(i) })), R.FOLK.length, {}, rnd).map((x) => +x.id);
  const g = { title: '🚨 Rescue Run', help: `Đọc cảnh báo để cắm cờ chỗ trú ẩn, đọc lời nhắn để cắm ghim chỗ người dân, rồi lái xe đi đón: phím mũi tên hoặc bấm vào chỗ kế bên, bấm còi bằng Space (phím R: nghe lại, 1–4: xem lại lời nhắn). Xe có 2 chỗ. ${prizeNote('rescue', guest)}`, music: 'race', learn: 'reading', tap: true, look: MIRA, hostName: 'Mira',
    levelRow: row, helper, phase: 'start', mi: first ? -2 : -1, M: null, D: null, msgs: [], sel: 0, pins: {}, bars: [], cur: 0, spare: helper ? 2 : 1, n: 0, right: 0, pts: 0, marks: [], slips: 0, extra: 0, shown: null, note: null, calm: 0, wait: 0, moves: [], pop: null, fly: null, late: 0, flagOk: false, check: null, endT: 0, over: false };
  const back = new Again(2), seen = [], lost = [], trial = () => g.mi < 0;
  const kind = () => g.M.warn, W = () => R.warning(g.M.warn), idAt = (i) => g.M.town.at[i], earn = (p) => { if (!trial()) g.pts += p; };
  // ---- the steps of a visit
  /** The next thing: an idea that comes back, the next mission, or the end. */
  const next = () => {
    g.shown = g.note = g.pop = g.fly = null; g.calm = 0.4;
    if (g.mi >= 1 && !g.checked) { const once = back.due(g.n); if (once) { startCheck(once); return; } }
    g.checked = false; g.mi += 1; if (g.mi >= R.MISSIONS) { g.mi = R.MISSIONS; g.phase = 'over'; g.over = true; g.result = outcome(); return; } startMission();
  };
  const startMission = () => {
    const k = Math.max(0, g.mi), own = frames.slice(k * (k + 1) / 2, k * (k + 1) / 2 + k + 1), easy = { 1: ['a6'], 2: [grade >= 8 ? 'h4' : 'p1'], 3: ['a1'] }[level];
    const M = R.mission({ level, grade, k, frames: trial() ? easy : own, warn: trial() ? 'lava' : warns[k], folk: folk.slice(k * (k + 1) / 2 + (trial() ? 7 : 0)), road: level >= 3 ? (trial() ? (grade >= 8 ? 's5' : 'r5') : roads[k]) : null, rnd });
    g.M = M; g.D = null; g.moves = []; g.pins = {}; g.bars = []; g.late = 0; g.wait = 0; g.msgs = [...M.who.map((q, i) => ({ who: i, text: q.text, name: q.name, look: q.looks[0], q })), ...(M.road ? [{ who: -1, text: M.road.text, name: 'Mira, on the radio', look: MIRA }] : [])];
    if (!trial()) seen.push(...own, 'w ' + M.warn, ...(M.road ? [M.road.id] : [])); if (trial()) { startRadio(); return; } g.phase = 'scene'; g.wait = 3.2; say(g, M.text);
  };
  const startRadio = () => { g.phase = 'radio'; g.sel = 0; g.cur = g.M.start; g.calm = 0.4; g.shown = null; say(g, g.msgs[0].text); };
  const startDrive = () => { g.phase = 'drive'; g.D = new R.Drive(g.M, { spare: trial() ? 9 : g.spare, late: g.late }); g.sel = 0; g.calm = 0.3; g.wait = 0; g.line = g.msgs[0].text; };
  /** The idea of a message that was misread, once more, on a new map: tap the place where they are. */
  const startCheck = (once) => {
    g.phase = 'check'; g.checked = back.given >= back.max; g.check = once; const M = g.M = R.mission({ level, grade, k: 0, frames: [once.idea], warn: pick(R.WARNINGS).id, folk: [folk[9]], rnd }); g.D = null; g.moves = []; g.pins = {}; g.bars = []; g.cur = M.start; g.sel = 0; g.msgs = [{ who: 0, text: M.who[0].text, name: M.who[0].name, look: M.who[0].looks[0], q: M.who[0] }]; say(g, g.msgs[0].text);
  };
  const outcome = () => ({ goal: g.right >= R.NEED, clean: g.right >= R.NEED && !g.slips, skill: g.right === R.GROUPS && g.extra <= R.SKILL_EXTRA && !helper, helper });
  const show = (ok, line, min, more = {}) => { g.shown = { ok, line, ...more, ...hold(min, line) }; say(g, line, 0.85); }, tell = (line, tone = 'paper') => { g.note = { line, tone, t: Math.max(2.6, readTime(line) + 1) }; };
  // ---- the answers
  const flag = (i) => {
    if (g.phase !== 'flag' || g.shown || i < 0) return; const at = g.M.flags[i], ok = at === g.M.town.shelter; g.flagOk = ok; if (ok) { earn(PTS.flag); show(true, `Yes! Everybody will be safe ${R.at(W().to)}.`, 1.2, { i }); return; }
    const why = R.warnWhy(W(), grade, idAt(at)); g.slips += 1; g.late = 1; lost.push('w ' + g.M.warn); show(false, `${why.line} The shelter is ${R.the(W().to)}.`, 3, { i, mark: why.mark });
  };
  const msg = () => g.msgs[g.sel], full = (m, i) => (m.who < 0 ? g.bars.length >= g.M.road.shut.length : i in g.pins), ready = () => g.msgs.every(full);
  const read = (i) => { if (i < 0 || i >= g.msgs.length) return; g.sel = i; g.edgeAt = -1; say(g, msg().text); };
  /** Radio: a pin for this message on place i, or a bar over road e; then the next message that has none. */
  const mark = (i, e = '') => { if (msg().who < 0) { if (!e) return; if (g.bars.includes(e)) { g.bars = g.bars.filter((x) => x !== e); return; } g.bars = [...g.bars, e].slice(-g.M.road.shut.length); } else { if (i < 0) return; g.pins = { ...g.pins, [g.sel]: i }; } g.cur = i >= 0 ? i : g.cur; if (full(msg(), g.sel)) g.wait = 0.55; };
  const tryCheck = (i) => { if (g.phase !== 'check' || g.shown || i < 0) return; const q = g.M.who[0], ok = i === q.at; g.pins = { 0: i }; if (ok) { back.mended(g.check.id); earn(PTS.check); show(true, 'Yes, there they are! You have got it now.', 1.4, { at: i }); } else show(false, `Not there! ${R.reason(q, idAt(i)).line}`, 3, { at: i, mark: R.reason(q, idAt(i)).mark }); };
  // ---- driving
  const drive = (i) => {
    const D = g.D, r = D.go(i); if (['far', 'none', 'danger'].includes(r.kind)) { tell(r.kind === 'danger' ? R.says.danger(W(), r.now) : R.says[r.kind](), 'bad'); return; } if (r.kind === 'here') return;
    g.note = null; g.moves.push({ to: i, bump: r.kind === 'shut' }); for (const c of r.took) tell(R.says.took(W(), idAt(c)), 'bad'); if (r.lost.length) { g.fly = { at: r.lost[0].at, looks: r.lost[0].looks }; tell(R.says.lost(r.lost[0]), 'bad'); r.lost.forEach(() => mark6(false)); }
    if (r.kind === 'shut') { if (!trial()) { g.slips += 1; lost.push(g.M.road.id); } g.sel = g.msgs.length - 1; show(false, R.says.shut(), 2, { mark: R.roadMark(g.M.road), road: true }); return; }
    if (r.pet) { earn(PTS.pet); tell(R.says.pet(r.pet), 'good'); } if (r.saved.length) { r.saved.forEach(() => { mark6(true); earn(PTS.group); }); g.pop = { out: true, looks: r.saved.flatMap((q) => q.looks), at: i }; tell(R.says.saved(W().to), 'good'); } after();
  };
  const mark6 = (ok) => { if (trial()) return; g.marks.push(ok ? 'right' : 'wrong'); g.n += 1; if (ok) g.right += 1; };
  const honk = () => {
    const D = g.D, r = D.horn(); if (r.kind === 'home' || r.kind === 'aboard') { tell(R.says[r.kind](W().to)); return; } if (r.kind === 'full') { tell(R.says.full(W().to), 'bad'); return; } if (r.kind === 'none') { tell(R.says.out(), 'bad'); return; } g.honks = (g.honks || 0) + 1;
    if (r.kind === 'right') { const i = D.who.indexOf(r.g); g.pop = { out: false, looks: r.g.looks, at: D.pos }; const to = D.who.findIndex((q) => q.state === 'wait'); g.sel = to >= 0 ? to : i; delete g.pins[i]; show(true, pick(R.THANKS), 1, { who: r.g }); return; }
    // nobody here: which message did she misread? The one with its pin here, or the one that names this place
    const wait = D.who.map((q, i) => [q, i]).filter(([q]) => q.state === 'wait'), here = idAt(r.at), [q, i] = wait.find((x) => g.pins[x[1]] === r.at) || wait.find(([x]) => [x.m.q, x.m.r, x.m.ref, x.m.a, x.m.b].includes(here)) || wait.find((x) => x[1] === g.sel) || wait[0];
    if (!trial()) { g.slips += 1; back.missed(g.n, q.id, q.id); } g.sel = i; if (g.pins[i] === r.at) delete g.pins[i]; const why = R.reason(q, here), beast = pick(R.SURPRISE); show(false, `${R.says.empty(beast)} ${why.line}`, 3, { mark: why.mark, beast }); 
  };
  /** Is the mission over? Then the report. */
  const after = () => { const D = g.D; if (!D.over || g.done1 === D) return; g.done1 = D; if (D.waiting.length) { g.fly = { at: D.waiting[0].at, looks: D.waiting[0].looks }; tell(D.left <= 0 ? R.says.out() : R.says.late(), 'bad'); for (const q of D.waiting) { q.state = 'lost'; mark6(false); } g.wait = 3.4; } else g.wait = 2; };
  const report = () => {
    const D = g.D, saved = D.who.filter((q) => q.state === 'saved').length, over = D.t - g.M.best; if (!trial()) { g.spare = D.spare; g.extra += Math.max(0, over); } const all = saved === D.who.length, bonus = !all ? 0 : over <= 1 ? PTS.short : over <= 3 ? PTS.near : 0; earn(bonus);
    g.phase = 'report'; g.calm = 0.5; g.note = null; g.report = { saved, of: D.who.length, moves: D.t, best: g.M.best, bonus, all, line: trial() ? 'You are ready. Now the real alarm rings!' : all ? 'Everybody is safe. Great driving!' : 'The helicopter helped you this time.' }; say(g, g.report.line, 0.85);
  };
  // ---- hands
  g.hear = () => again(g);
  g.info = () => (trial() ? 'Lái thử · chưa tính điểm' : `Nhóm ${Math.min(g.n + (g.over ? 0 : 1), R.GROUPS)}/${R.GROUPS} · ✔ ${g.right} · ${g.pts} điểm`);
  const near = (x, y, low = 0) => { for (let i = 0; i < R.N; i++) { const p = P.cell(i); if (Math.abs(x - p.x) <= 56 && y - low - p.y >= -46 && y - low - p.y <= 50) return i; } return -1; }, edges = () => P.ALL_EDGES.filter((e) => g.M.town.roads.has(e)), middle = (e) => P.roadMiddle(...e.split('-').map(Number));
  const roadNear = (x, y) => edges().map((e) => { const p = middle(e); return [Math.hypot(x - p.x, y - p.y), e]; }).filter((q) => q[0] < 40).sort((a, b) => a[0] - b[0]).map((q) => q[1])[0] || '';
  /** The arrow keys on the roads: a finger drives along the old map, the last piece of road is chosen. */
  const stepRoad = (dir) => { const to = R.stepTo(g.cur, dir), k = to < 0 ? -1 : edges().indexOf(R.edge(g.cur, to)); if (k >= 0) { g.cur = to; g.edgeAt = k; } };
  g.key = (code) => {
    if (g.over || g.phase === 'start') return; const dir = ARROWS[code], num = pickIndex(code, 4), ok = OK.includes(code);
    if (g.phase === 'scene') { g.wait = 0; return; } if (skip(g)) return;
    if (g.phase === 'flag') { if (num >= 0 && num < 3) flag(num); return; } if (g.phase === 'report') { if (ok) next(); return; }
    if (g.phase === 'radio') { if (num >= 0) read(num); else if (dir) { if (msg().who < 0) stepRoad(dir); else { const to = R.stepTo(g.cur, dir); if (to >= 0) g.cur = to; } } else if (ok) { if (g.asked && ready()) startDrive(); else if (msg().who < 0) mark(-1, edges()[g.edgeAt] || ''); else mark(g.cur); } return; }
    if (g.phase === 'check') { if (dir) { const to = R.stepTo(g.cur, dir); if (to >= 0) g.cur = to; } else if (ok) tryCheck(g.cur); return; }
    if (g.phase === 'drive' && !g.wait) { if (num >= 0) read(num); else if (dir) { const to = R.stepTo(g.D.pos, dir); if (to >= 0) drive(to); else tell(R.says.none(), 'bad'); } else if (code === 'Space') honk(); }
  };
  g.click = (x, y) => {
    if (g.over || g.phase === 'start') return; if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (g.phase === 'scene') { g.wait = 0; return; } if (skip(g)) return;
    if (g.phase === 'flag') { const i = [0, 1, 2].findIndex((k) => inBox(x, y, PICK(k))), c = near(x, y, LOW); flag(i >= 0 ? i : g.M.flags.indexOf(c)); return; } if (g.phase === 'report') { if (inBox(x, y, NEXT)) next(); return; } if (g.phase === 'check') { tryCheck(near(x, y)); return; }
    const tab = g.msgs.findIndex((_, i) => inBox(x, y, TAB(i))); if (tab >= 0) { read(tab); return; }
    if (g.phase === 'radio') { if (inBox(x, y, HORN)) { if (ready()) startDrive(); return; } if (msg().who < 0) mark(-1, roadNear(x, y)); else mark(near(x, y)); return; }
    if (g.phase === 'drive' && !g.wait) { if (inBox(x, y, HORN)) { honk(); return; } const i = near(x, y); if (i === g.D.pos) honk(); else if (i >= 0) drive(i); }
  };
  g.update = (dt) => {
    rest(g, dt); if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; } if (g.note) { g.note.t -= dt; if (g.note.t <= 0) g.note = null; }
    if (g.phase === 'scene') { g.wait -= dt; if (g.wait <= 0) { g.phase = 'flag'; g.wait = 0; g.calm = 0.3; } return; }
    if (g.shown) { if (!wane(g, dt)) return; const sh = g.shown; g.shown = null; if (g.phase === 'flag') startRadio(); else if (g.phase === 'check') { g.check = null; next(); } else { g.line = msg().text; g.hot = !sh.ok && sh.mark ? { sel: g.sel, mark: sh.mark } : null; if (!g.calm || g.calm <= 0) g.calm = 0.7; after(); } return; }
    if (g.wait > 0) { g.wait -= dt; if (g.wait > 0) return; g.wait = 0; if (g.phase === 'radio') { const to = g.msgs.findIndex((m, i) => !full(m, i)); if (to >= 0) read(to); } else if (g.phase === 'drive') report(); }
    g.asked = g.phase === 'radio' && ready();
  };
  g.canGo = ready; g.isTrial = trial; g.danger = kind; g.full = full; g.roadList = edges;
  g.done = () => (g.over && g.endT > 2.4 ? { id: 'rescue', score: g.right, right: g.right, asked: R.GROUPS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: [...new Set([...back.miss, ...lost])], text: `Rescue Run: ${g.right} of ${R.GROUPS} groups are safe!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEA[level - 1](c, t); return g;
}

// ---------------------------------------------------------------- the pictures of the idea cards
const ground = (c, col = '#a4cf7c') => { c.fillStyle = col; c.fillRect(0, 0, 420, 168); for (let i = 0; i < 5; i++) K.oval(c, 40 + i * 90, 30 + (i % 2) * 90, 60, 22, K.lighter(col, 0.14), null); }, lane = (c, x0, y0, x1, y1) => { for (const [w, col] of [[18, '#a8763c'], [13, '#f2d9a0']]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } };
const two = (c, a, b, x, y, h, t, o = {}) => { K.stampPerson(c, a, x - h * 0.24, y, h, { mood: 'glad', arm: 'wave', ...o }); K.stampPerson(c, b, x + h * 0.26, y + 2, h, { mood: 'glad', ...o, hop: Math.max(0, Math.sin(t * 4)) * 0.12 }); };
const IDEA = [
  (c, t) => { ground(c); lane(c, 210, 30, 210, 150); lane(c, 60, 118, 210, 118); lane(c, 210, 118, 360, 118); P.place(c, 'mill', 210, 112, 76); P.place(c, 'farm', 84, 112, 62); P.place(c, 'lake', 338, 114, 62); K.arrow(c, 210, 62 + Math.sin(t * 4) * 3, 17, 'up'); two(c, 'farmer', 'woman', 210, 46, 38, t); K.label(c, 'just north of the mill', 316, 34, 17, K.TEXT, { halo: '#f6ffe8' }); P.compass(c, 40, 42); },
  (c, t) => { ground(c); lane(c, 90, 108, 330, 108); P.place(c, 'school', 90, 96, 80); P.place(c, 'park', 330, 96, 80); const k = K.ease(K.clamp((t % 4 - 0.7) / 1.8)), x = 90 + k * 240; two(c, 'ben', 'lily', x, 124, 44, t, k > 0 && k < 1 ? { arm: 'down' } : {}); K.label(c, 'were', 90, 154, 19, '#8a5a24', { halo: '#f6ffe8' }); K.label(c, 'are now', 330, 154, 19, '#145a28', { halo: '#f6ffe8' }); K.arrow(c, 210, 56, 17, 'right'); },
  (c, t) => { ground(c); lane(c, 80, 60, 340, 60); lane(c, 80, 60, 80, 136); lane(c, 80, 136, 340, 136); lane(c, 340, 136, 340, 60); K.at(c, 210, 58, {}, () => { K.oval(c, 0, 0, 26, 13, '#4a2e18'); K.oval(c, 0, -3, 18, 7, '#2a1810', null); K.box(c, -52, -18, 26, 9, 2, '#ffffff'); K.line(c, [[-49, -10], [-42, -17]], K.C.red, 4); K.line(c, [[-38, -10], [-31, -17]], K.C.red, 4); }); P.place(c, 'mill', 80, 54, 60); P.place(c, 'camp', 340, 54, 60); const k = (t * 0.22) % 1; P.truck(c, 100 + k * 220, 146, t, { roll: k * 40 }); K.label(c, 'closed', 210, 26, 18, '#b81c08', { halo: '#f6ffe8' }); K.label(c, 'open', 210, 93, 18, '#145a28', { halo: '#f6ffe8' }); },
];

// ---------------------------------------------------------------- the drawing of the board
/** The village in peace: the old board without a warning (level map, end of the visit). */
function peace() { const art = rescueArt(), calm = { q: null, shown: null, n: 0, left: 1, limit: 1 }; return (c, t) => art.draw(c, calm, t, {}); }
const WARN_AT = { x: 100, y: 47, w: 432, h: 82 };
function painter(g) {
  const rest0 = peace(), old = rescueArt(), film = K.layer(560, 560, (c) => danger(c)), fx = new K.Fx(), A = { last: 0, M: null, x: 0, y: 0, path: [], flip: false, roll: 0, D: null, shT: 0, sh: null, pop: null, popT: 0, fly: null, flyT: 0, honks: 0, honkT: 9, key: '', phase: '', pT: 0, msg: '', mT: 0, done: false };
  let gone = []; const map = K.layer(560, 560, (c) => P.paintMap(c, g.M, g.danger(), gone));
  const stepOf = (t) => { const dt = K.clamp(t - A.last, 0, 0.1); A.last = t; return dt; }, spot = (i) => { const p = P.cell(i); return { x: p.x + 33, y: p.y + 21 }; };
  function follow(dt) {
    if (g.M !== A.M) { A.M = g.M; const p = spot(g.M.start); A.x = p.x; A.y = p.y; A.path = []; A.used = 0; A.key = ''; A.flip = false; } if (g.phase !== A.phase) { A.phase = g.phase; A.pT = 0; } A.pT += dt; if (g.shown !== A.sh) { A.sh = g.shown; A.shT = 0; } A.shT += dt; if (g.pop !== A.pop) { A.pop = g.pop; A.popT = 0; } A.popT += dt; if (g.fly !== A.fly) { A.fly = g.fly; A.flyT = 0; } A.flyT += dt; A.honkT += dt; if (g.honks !== A.honks) { if (g.honks) A.honkT = 0; A.honks = g.honks; } fx.update(dt);
    // before the flag is chosen the danger is not on the map: only the warning tells where it goes
    const now = g.phase === 'scene' || g.phase === 'flag' ? [] : [g.M.town.origin, ...(g.D ? g.M.town.front.filter((i) => g.D.covered(i)) : [])], key = now.join() + '|' + g.danger(); if (key !== A.key) { if (A.key && now.length > gone.length) { const p = P.cell(now[now.length - 1]); fx.puff(p.x, p.y + 10, 16, '#fff2d8', 60); } A.key = key; gone = now; map.redraw(); }
    // the truck follows the moves one after the other; a closed road: half way and back
    while (A.used < g.moves.length) { const m = g.moves[A.used++], p = spot(m.to), from = A.path.length ? A.path[A.path.length - 1] : { x: A.x, y: A.y }; if (m.bump) A.path.push({ x: from.x + (p.x - from.x) * 0.42, y: from.y + (p.y - from.y) * 0.42, bump: true }, { ...from, back: true }); else A.path.push(p); }
    let go = dt * (300 + Math.max(0, A.path.length - 1) * 260); A.driving = A.path.length > 0; while (go > 0 && A.path.length) { const p = A.path[0], dx = p.x - A.x, dy = p.y - A.y, d = Math.hypot(dx, dy), s = Math.min(d, go); if (Math.abs(dx) > 1 && !p.back) A.flip = dx < 0; if (d > 0) { A.x += dx / d * s; A.y += dy / d * s; } A.roll += s * 0.16 * (p.back ? -1 : 1); go -= s; if (s >= d - 0.01) { if (p.bump) fx.puff(A.x, A.y - 6, 10, '#d8c09a', 40); A.path.shift(); } else break; }
  }
  const line = (c, s, tone, face, o = {}) => { K.card(c, NOTE.x, NOTE.y, NOTE.w, NOTE.h, { tone }); if (face) K.stampPortrait(c, face, 48, NOTE.y + 38, 25, { mood: o.mood || 'happy', t: A.last }); const x = face ? 84 : 28, col = tone === 'good' ? '#14501f' : tone === 'bad' ? '#6e2210' : K.TEXT; if (o.vi) { K.label(c, s, x, NOTE.y + 25, 18, col, { align: 'left', max: 534 - x }); K.label(c, o.vi, x, NOTE.y + 52, 15, K.SOFT, { align: 'left', weight: 700, max: 534 - x }); } else richText(c, s, x, NOTE.y + 6, 534 - x - 8, NOTE.h - 14, { max: 20, min: 15, col }); };
  function warning(c, t) {
    const sh = g.shown, w = g.phase === 'flag' && sh && !sh.ok ? [sh.mark] : g.helper ? [R.warnWhy(R.warning(g.M.warn), 0, R.warning(g.M.warn).no[0]).mark] : []; K.card(c, 14, 8, 532, 124, { tone: ['#fffaf0', '#c4381f'], r: 16, lw: 4 });
    K.shape(c, () => { c.moveTo(27, 33); c.lineTo(27, 27); c.bezierCurveTo(27, 14, 43, 14, 43, 27); c.lineTo(43, 33); }, '#ee4a2e', K.INK, 2); K.box(c, 23, 32, 24, 5, 2, K.C.stone, K.INK, 2); const f = 13 + 3 * Math.sin(t * 5); for (const k of [-1, 1]) K.poly(c, [[35 + k * 11, 25], [35 + k * f, 19], [35 + k * f, 31]], 'rgba(255,150,50,.7)', null);
    K.label(c, 'WARNING', 60, 27, 18, '#b52c14', { align: 'left' }); K.label(c, `Mission ${g.mi + 1} of ${R.MISSIONS}`, 330, 27, 16, K.SOFT); K.stampPortrait(c, MIRA, 54, 86, 30, { mood: sh ? (sh.ok ? 'glad' : 'calm') : A.pT < 4 ? 'talk' : 'calm', t, back: '#ffe2b8' });
    richText(c, g.M.text, WARN_AT.x, WARN_AT.y, WARN_AT.w, WARN_AT.h, { max: 20, min: 15, marks: w, style: sh ? 'glow' : 'line' });
  }
  function radio(c, t) {
    const m = g.msgs[g.sel], sh = g.shown, key = g.M.warn + g.sel + g.phase, marks = sh && sh.mark ? [sh.mark] : g.hot && g.hot.sel === g.sel && g.phase === 'drive' ? [g.hot.mark] : g.helper ? (m.who < 0 ? [R.roadMark(g.M.road)] : R.helpMarks(m.q)) : []; if (key !== A.msg) { A.msg = key; A.mT = 0; }
    const name = g.isTrial() && g.phase === 'radio' ? `Just a try! ${m.name}…` : g.phase === 'check' ? `Once more! ${m.name}…` : `${m.name}${m.who < 0 ? '' : ' say'}…`;
    sayCard(c, 14, 8, 532, 92, m.text, { look: m.look, name, t, talk: !sh && A.mT < readTime(m.text) && g.phase !== 'drive', mood: m.who >= 0 && g.D && g.D.who[m.who].state !== 'wait' ? 'glad' : 'calm', right: 58, max: 22, min: 15, tone: m.who < 0 ? 'sun' : 'sky', marks, style: (sh && sh.mark) || g.phase === 'drive' ? 'glow' : 'line' });
    if (!g.isTrial() && g.phase !== 'check') K.steps(c, 356, 25, Array.from({ length: R.GROUPS }, (_, i) => g.marks[i] || (i === g.marks.length ? 'now' : '')), 21, 6);
  }
  function tabs(c, t) {
    g.msgs.forEach((m, i) => {
      const b = TAB(i), q = m.who >= 0 && g.D ? g.D.who[m.who].state : '', on = i === g.sel; K.box(c, b.x, b.y + 4, b.w, b.h - 4, 12, 'rgba(60,30,10,.3)', null); K.box(c, b.x, b.y, b.w, b.h - 5, 12, on ? '#fff0b0' : q === 'saved' ? '#e0f4d6' : q === 'lost' ? '#ece4d4' : '#fffbea', on ? K.C.orange : '#6a4420', on ? 4 : 2.6);
      K.keycap(c, String(i + 1), b.x + 16, b.y + 14, 9.5); K.stampPortrait(c, m.look, b.x + 48, b.y + 25, 19, { mood: q === 'saved' || q === 'on' ? 'glad' : 'calm', t: t + i, back: m.who < 0 ? '#ffe2b8' : '#cfe9f2' });
      const done = g.phase === 'radio' && g.full(m, i); if (q === 'saved' || done) K.tick(c, b.x + 68, b.y + 41, 9); else if (q === 'on') K.at(c, b.x + 64, b.y + 43, { s: 0.42 }, () => P.truck(c, 0, 8, 0, {})); else if (q === 'lost') K.at(c, b.x + 63, b.y + 40, { s: 0.42 }, () => P.helicopter(c, 0, 0, t)); else if (m.who < 0) K.at(c, b.x + 66, b.y + 41, { s: 0.5 }, () => { K.box(c, -20, -8, 40, 14, 2, '#ffffff'); for (let k = 0; k < 3; k++) K.line(c, [[-14 + k * 12, 5], [-8 + k * 12, -7]], K.C.red, 5); });
    });
  }
  function bottom(c, t) {
    const sh = g.shown, D = g.D, w = R.warning(g.M.warn); if (g.phase !== 'check') tabs(c, t);
    if (g.phase === 'radio') { const go = g.canGo(); K.button(c, HORN, 'Go!', { key: go ? 'Enter' : '', tone: 'green', px: 24, state: go ? 'normal' : 'off' }); const road = g.msgs[g.sel].who < 0, vi = go ? 'Con xem lại các ghim rồi bấm Go! Muốn đổi: chọn lời nhắn, bấm chỗ khác.' : road ? 'Bấm vào con đường bị hỏng (phím mũi tên rồi Enter).' : 'Bấm vào chỗ họ đang ở để cắm ghim (phím mũi tên rồi Enter).'; line(c, go ? 'Ready? Then let\'s go!' : road ? (g.M.road.shut.length > 1 ? 'Which two roads are closed?' : 'Which road is closed?') : 'Where are they now? Put a pin on the map.', 'paper', MIRA, { vi }); return; }
    if (g.phase === 'check') { line(c, sh ? sh.line : 'Where are they? Show me on the map.', sh ? (sh.ok ? 'good' : 'bad') : 'paper', MIRA, sh ? {} : { vi: 'Câu kiểu này lúc nãy con đọc nhầm: thử lại nhé (thêm điểm kỷ lục).' }); return; }
    const here = A.honkT < 0.5, off = D.left <= 0 || D.pos === g.M.town.shelter; K.button(c, HORN, 'Honk!', { key: 'Space', tone: off ? 'stone' : 'orange', px: 23, state: here ? 'pressed' : off ? 'off' : 'normal' }); P.hornSign(c, HORN.x + 32, HORN.y + 26 + (here ? 4 : 0), 0.95, here); const n = D.horns, s = D.spare; for (let i = 0; i < Math.min(5, g.isTrial() ? 1 : n + s); i++) K.badge(c, i < n || g.isTrial() ? '' : '+', HORN.x + HORN.w - 15 - i * 17, HORN.y - 1, 7.5, i < n || g.isTrial() ? K.C.red : K.C.gold, K.INK);
    if (sh) { line(c, sh.line, sh.ok ? 'good' : 'bad', sh.ok && sh.who ? sh.who.looks[0] : MIRA, { mood: sh.ok ? 'glad' : 'calm' }); return; } if (g.note) { line(c, g.note.line, g.note.tone, MIRA, { mood: g.note.tone === 'good' ? 'glad' : 'calm' }); return; }
    const soon = D.next(1)[0], home = D.on.length && (D.on.length === R.SEATS || !D.waiting.length || D.left <= 0), pinned = D.on.length < R.SEATS && Object.entries(g.pins).some(([k, at]) => at === D.pos && D.who[k] && D.who[k].state === 'wait');
    const say2 = pinned ? ['Are they here? Honk the horn!', 'Tới chỗ con cắm ghim rồi: bấm Honk! (phím Space).'] : home ? [`Take them to the shelter: ${R.the(w.to)}.`, 'Chở họ về chỗ có cờ xanh.'] : D.on.length ? ['You still have one seat. Who is next?', 'Còn chỗ cho một nhóm nữa: đón tiếp hay về trú ẩn trước?'] : g.isTrial() || !soon ? ['Drive to the people, then honk!', 'Bấm vào chỗ kế bên chiếc xe để lái tới đó (phím mũi tên).'] : [R.says.soon(w, g.M.town.at[soon.at], soon.in), `Số trong biển vàng: còn mấy lượt nữa ${VI[w.id]} tới.`];
    line(c, say2[0], 'paper', MIRA, { vi: say2[1] });
  }
  function onMap(c, t) {
    const T = g.M.town, D = g.D, sh = g.shown, mode = g.phase; P.stirAll(c, g.danger(), gone, t);
    if (D && !D.over) for (const q of D.next(3)) P.warnRing(c, q.at, q.in, t); for (const i of new Set([...gone, ...(D && !D.over ? D.next(3).map((q) => q.at) : [])])) P.nameAt(c, T.at[i], i, gone.includes(i));
    if (mode === 'radio' || mode === 'drive') { const s = g.isTrial() || mode === 'drive' ? 1 : K.pop(K.clamp(A.pT / 0.4)), p = P.cell(T.shelter); P.flag(c, p.x + 26, p.y + 2, { s, t }); }
    for (const e of g.bars) if (!(D && D.found.has(e))) P.bar(c, ...e.split('-').map(Number));
    if (D && D.pet && D.pet.state === 'wait') { const p = P.cell(D.pet.at); K.animal(c, D.pet.kind, p.x - 34, p.y + 26, 34, { t, hop: Math.max(0, Math.sin(t * 5)) * 0.2 }); K.badge(c, '?', p.x - 34, p.y - 8, 8, K.C.pink); }
    if (mode === 'radio' || mode === 'check') { const m = g.msgs[g.sel], sel = m.who < 0 ? g.roadList()[g.edgeAt] : ''; if (sel) P.bar(c, ...sel.split('-').map(Number), { sel: true }); else if (m.who >= 0 && !sh) { const p = P.cell(g.cur), k = 1 + Math.sin(t * 5) * 0.03; K.box(c, p.x - 52 * k, p.y - 40 * k, 104 * k, 92 * k, 16, null, '#ffffff', 6); K.box(c, p.x - 52 * k, p.y - 40 * k, 104 * k, 92 * k, 16, null, K.C.orange, 3); } }
    compass(c);
    const truckAt = () => P.truck(c, A.x, A.y + (A.driving ? Math.sin(t * 34) * 0.8 : 0), t, { flip: A.flip, seats: D ? D.on.map((q) => q.looks[0]) : [], honk: A.honkT / 0.6, pet: D && D.pet && D.pet.state === 'on' ? D.pet.kind : '', roll: A.roll }); if (mode !== 'check' && mode !== 'report') truckAt(); if (D) for (const e of D.found) P.bar(c, ...e.split('-').map(Number), { found: true });
    const pile = {}; for (const [k, at] of Object.entries(g.pins)) { if (D && D.who[k].state !== 'wait') continue; const n = pile[at] = (pile[at] || 0) + 1, p = P.cell(at); P.pin(c, g.msgs[k].look, p.x - 30 + (n - 1) * 27, p.y - 6, { s: 1 }); }
    if (A.pop && A.popT < 1.7) { const p = P.cell(A.pop.at), k = K.clamp(A.popT / 0.3), a = K.clamp((1.7 - A.popT) * 3); K.at(c, 0, 0, { a }, () => A.pop.looks.forEach((l, i) => K.stampPerson(c, l, p.x - 34 + i * 21, p.y + 40, 44, { mood: 'glad', arm: 'up', s: Math.max(0.05, K.pop(k)), hop: Math.max(0, Math.sin(A.popT * 9 + i)) * 0.4 }))); if (!A.pop.lit) { A.pop.lit = true; if (A.pop.out) { fx.confetti(p.x, p.y - 20, 20, 0.8); fx.love(p.x, p.y - 30, 3); } else fx.sparkle(p.x, p.y, 10, 46); } }
    if (A.fly && A.flyT < 3.4) { const p = P.cell(A.fly.at), k = A.flyT / 3.4, x = p.x + (k < 0.4 ? (1 - K.ease(k / 0.4)) * 300 : -K.ease((k - 0.4) / 0.6) * 520), y = p.y - 26 - Math.abs(k - 0.4) * 60; P.helicopter(c, x, y, t, k > 0.35 ? A.fly.looks : []); }
    if (sh && sh.beast && A.shT > 0.25) { const p = P.cell(D.pos), k = K.pop(K.clamp((A.shT - 0.25) / 0.35)); K.at(c, p.x - 32, p.y + 34, { s: Math.max(0.05, k) }, () => K.animal(c, sh.beast, 0, 0, 46, { t, hop: Math.max(0, Math.sin(t * 8)) * 0.16 })); K.at(c, p.x - 32, p.y - 24, { s: Math.max(0.05, k) }, () => { K.badge(c, '?', 0, 0, 13, K.C.orange); }); }
    if (mode === 'check' && sh) { const p = P.cell(g.M.who[0].at); two(c, ...g.M.who[0].looks, p.x, p.y + 40, 44, t); K.tick(c, p.x + 40, p.y - 26, 13, true, K.clamp(A.shT / 0.4)); if (!sh.ok) { const q = P.cell(sh.at); K.cross(c, q.x + 40, q.y - 26, 13, true, K.clamp(A.shT / 0.4)); } }
  }
  /** The compass stands between two columns, always at the same place in one mission and never over a flag. */
  function compass(c) { const [gap, x] = [[0, 2], [0, 1], [0, 0], [1, 2]].find(([r, q]) => !g.M.flags.includes((r + 1) * R.COLS + q)), p = P.cell(gap * R.COLS + x); P.compass(c, p.x + 68, p.y + 56); }
  function choosing(c, t) {
    const sh = g.shown; K.at(c, 0, LOW, {}, () => { g.M.flags.forEach((i, k) => { const p = P.cell(i), ok = i === g.M.town.shelter, mine = sh && sh.i === k, blown = mine && !sh.ok ? K.clamp(A.shT / 0.9) : 0, s = K.pop(K.clamp((A.pT - k * 0.12) / 0.35)); if (!sh) K.oval(c, p.x, p.y + 8, 55 + Math.sin(t * 4 + k) * 2, 42, 'rgba(255,250,190,.18)', '#ffffff', 4.4); K.at(c, p.x + 26 + blown * 150, p.y + 2 - Math.sin(blown * 2.4) * 90, { r: blown * 9, a: 1 - blown * blown }, () => P.flag(c, 0, 0, { s, num: sh && ok ? '' : String(k + 1), t, col: sh ? (ok ? K.C.good : '#b0a48c') : K.C.orange })); P.nameAt(c, g.M.town.at[i], i); if (sh && ok) { K.tick(c, p.x - 34, p.y - 20, 14, true, K.clamp(A.shT / 0.4)); } if (mine && !sh.ok) K.cross(c, p.x - 34, p.y - 20, 14, true, K.clamp(A.shT / 0.4)); }); compass(c); });
    g.M.flags.forEach((i, k) => { const ok = i === g.M.town.shelter; K.button(c, PICK(k), R.the(g.M.town.at[i]).replace('the', 'The'), { key: String(k + 1), px: 19, state: sh ? (ok ? 'right' : sh.i === k ? 'wrong' : 'off') : 'normal', k: sh ? K.clamp(A.shT / 0.5) : 1 }); });
    const b = { y: 498, h: 54 }, tone = sh ? (sh.ok ? 'good' : 'bad') : 'paper'; K.card(c, 14, b.y, 532, b.h, { tone }); if (sh) K.para(c, sh.line, 26, b.y + 3, 508, b.h - 7, { max: 19, min: 15, col: sh.ok ? '#14501f' : '#6e2210' }); else { K.label(c, 'Where is it safe?', 280, b.y + 18, 18); K.label(c, 'Đọc hết lời cảnh báo rồi chọn chỗ trú ẩn (chọn nhầm mất một lượt đi).', 280, b.y + 39, 15, K.SOFT, { weight: 700, max: 506 }); }
  }
  /** The picture of the old board has hundreds of moving parts: it is drawn 20 times a second and kept in between. */
  function danger(c) { old.draw(c, { q: A.q, shown: null, n: 0, left: 1, limit: 1, over: false }, A.filmT, { btn: (i) => ({ x: 30 + i * 172, y: 380, w: 156, h: 132 }), PLACES: OLD_PLACES, HEAR: { x: 484, y: 22, w: 48, h: 28 }, rounds: 6, good: 5, off: false }); }
  /** A window on the danger, before the map: the picture of the old board, only its middle. */
  function scene(c, t) {
    const w = R.warning(g.M.warn); if (!A.q || A.q.id !== w.scene) { A.q = { id: w.scene, text: '', places: ['hill', 'cave', 'lake'], a: 0 }; A.filmT = -1; } if (A.filmT < 0 || Math.abs(t - A.filmT) > 0.048) { A.filmT = t; film.redraw(); } const k = K.pop(K.clamp(A.pT / 0.3)); K.veil(c, 560, 560, 0.35);
    K.at(c, 280, 300, { s: Math.max(0.05, k) }, () => K.at(c, -280, -300, {}, () => { K.box(c, 10, 143, 540, 292, 18, '#6a4420'); K.inside(c, () => c.rect(17, 150, 526, 222), () => film.draw(c)); K.ribbon(c, `Mission ${g.mi + 1}: ${NAME[w.id]}`, 280, 402, { px: 24, col: K.C.red }); }));
  }
  function report(c, t) {
    const r = g.report, k = K.clamp(A.pT / 0.35), list = g.D.who; K.veil(c, 560, 560, 0.4 * k); K.at(c, 280, 270, { s: Math.max(0.05, K.pop(k)) }, () => K.at(c, -280, -270, {}, () => {
      K.card(c, 70, 112, 420, 312, { r: 20, lw: 4 }); K.ribbon(c, g.isTrial() ? 'Good driving!' : `${r.saved} of ${r.of} ${r.of > 1 ? 'groups' : 'group'} saved`, 280, 114, { px: 24, col: r.all ? K.C.good : K.C.orange });
      list.forEach((q, i) => { const x = 280 + (i - (list.length - 1) / 2) * 116, ok = q.state === 'saved'; q.looks.forEach((l, j) => K.stampPerson(c, l, x - 17 + j * 34, 224, 66, { mood: ok ? 'glad' : 'happy', arm: ok ? 'up' : 'wave', hop: ok ? Math.max(0, Math.sin(t * 6 + i + j)) * 0.14 : 0 })); if (ok) K.tick(c, x + 38, 158, 12); else P.helicopter(c, x + 66, 172, t); });
      K.para(c, r.line, 92, 236, 376, 34, { max: 20, min: 16 }); K.box(c, 96, 276, 368, 62, 10, '#fff0c4', '#e0b45c', 1.8); K.label(c, `Con đi ${r.moves} lượt · đường ngắn nhất ${r.best} lượt`, 280, 296, 17, K.TEXT, { max: 352 }); K.label(c, g.isTrial() ? 'Lượt lái thử này chưa tính điểm.' : r.bonus ? `Đường đi khéo: thêm ${r.bonus} điểm kỷ lục` : r.all ? 'Lần sau thử tìm đường ngắn hơn nhé!' : g.D.left <= 0 ? 'Hết còi rồi: đọc kỹ lời nhắn rồi hãy bấm còi nhé.' : 'Chỗ nào có số nhỏ thì đón trước nhé.', 280, 320, 15, K.SOFT, { weight: 700, max: 352 });
      K.button(c, NEXT, g.mi >= R.MISSIONS - 1 ? 'Finish' : g.isTrial() ? 'Start' : 'Next', { key: 'Enter', tone: 'green', px: 22 });
    }));
  }
  function ending(c, t) {
    const r = g.result, win = r.goal; rest0(c, t); if (!A.done) { A.done = true; if (win) fx.confetti(280, 120, 44); } levelEnd(c, g.levelRow, { title: `${g.right} / ${R.GROUPS}`, line: win ? (g.right === R.GROUPS ? 'You saved everybody in the valley!' : 'You saved the valley. Great work!') : 'Good try! Read each message to its end.', mask: levelMask(r), pts: g.pts, k: g.endT / 0.35, t, y: 44, h: 256 });
    const hop = (i) => (win ? Math.max(0, Math.sin(t * 5 + i * 1.3)) * 0.12 : 0); ['farmer', 'grandma', 'ben', 'lily'].forEach((l, i) => K.stampPerson(c, l, 70 + i * 56, 490 + (i % 2) * 8, i > 1 ? 84 : 98, { mood: 'glad', arm: win ? 'up' : 'wave', hop: hop(i) })); P.truck(c, 372, 494, t, { s: 1.7, roll: 0 }); K.stampPerson(c, MIRA, 488, 496, 104, { mood: 'glad', arm: win ? 'up' : 'wave', hop: hop(5) }); fx.draw(c);
  }
  return (c, t) => {
    const dt = stepOf(t); if (g.over) { ending(c, t); fx.update(dt); return; } if (!g.M) { rest0(c, t); return; } follow(dt); const low = g.phase === 'scene' || g.phase === 'flag' ? LOW : 0; if (low) { c.fillStyle = P.landOf(g.danger()); c.fillRect(0, 0, 560, low + 2); } map.draw(c, 0, low);
    if (g.phase === 'scene') { scene(c, t); warning(c, t); hearAt(c, 18); line(c, 'Read the warning. Where will it be safe?', 'paper', MIRA, { vi: 'Đọc hết lời cảnh báo nhé: có chỗ an toàn, có chỗ phải tránh xa.' }); K.arrow(c, 522, 492, 8 + Math.sin(t * 6), 'right'); return; } if (g.phase === 'flag') { choosing(c, t); warning(c, t); hearAt(c, 18); fx.draw(c); cont(c); return; }
    onMap(c, t); fx.draw(c); radio(c, t); hearAt(c, 16); bottom(c, t); if (g.phase === 'report') report(c, t); cont(c);
  };
  /** "Press to go on", when an answer may be skipped. */
  function cont(c) { if (g.shown && g.shown.min <= 0 && g.shown.t > 0.3) K.arrow(c, 530, 538, 8 + Math.sin(A.last * 6), 'right'); }
}
const NAME = { lava: 'the volcano', storm: 'the storm', flood: 'the flood', quake: 'the earthquake', fire: 'the forest fire', rocks: 'the landslide', wave: 'the giant wave', snow: 'the snowstorm' };
const VI = { lava: 'dung nham', storm: 'bão', flood: 'nước lũ', quake: 'vết nứt', fire: 'lửa', rocks: 'đá lở', wave: 'nước biển', snow: 'tuyết' };

/** The level map: the valley on a quiet day. */
const CALM = { art: null };
export const MAP = { title: '🚨 Rescue Run', look: MIRA, music: 'race', scene(c, t) { if (!CALM.art) CALM.art = peace(); CALM.art(c, t); } };
