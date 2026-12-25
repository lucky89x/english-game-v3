// (22/12, turn 142) Rescue Run, the deeper game: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.6). The rules of the map, the danger and the sentences
// are in core/deep/rescue.js, the pictures of the map in ui/deep/rescue_art.js. deepGame(rnd, o) keeps the rules of a visit (what the keys do, the
// points), painter(g) draws them and keeps only the motion. Nothing here runs by a clock: only a move is time.
// A visit: (one try without points) then three missions: 'scene' (a look at the danger) → 'flag' (the warning: where is the shelter?) → 'radio' (put a
// pin where each group is) → 'drive' → 'report'. A message that was misread comes back later as 'check' (record points only).
// (23/12, turn 148) Level 4: no flag; the pins stand on animals, and the truck brings each animal to its own family. Level 5: the pins stand on the
// helper somebody needs; the helper sits beside the driver. Level 6: one night in three parts on one map; the wind changes in part 2 (g.change).
import * as K from '../art/kit.js';
import * as P from './rescue_art.js';
import * as Q from './rescue_art2.js';
import { rescueArt } from '../art/rescue.js';
import { PLACES as OLD_PLACES } from '../../core/landgames.js';
import * as R from '../../core/deep/rescue.js';
import { Again, pickFresh } from '../../core/levels.js';
import { sayCard, richText, hearAt, levelEnd, levelMask, HEAR_HIT } from '../levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { readTime } from '../speech.js';
import { pickIndex } from '../../core/keys.js';

const TAB = (i) => ({ x: 14 + i * 84, y: 408, w: 78, h: 54 }), HORN = { x: 356, y: 406, w: 190, h: 58 }, NOTE = { x: 14, y: 474, w: 532, h: 76 }, PICK = (i) => ({ x: 14 + i * 180, y: 436, w: 172, h: 54 }), NEXT = { x: 180, y: 352, w: 200, h: 56 }, LOW = 32, HALF = (i) => ({ x: 356 + i * 97, y: 406, w: 93, h: 58 });
const MIRA = { ...K.LOOKS.woman, hat: 'hard', top: '#ee7a2c', kind: 'vest' }, PILOT = { ...K.LOOKS.racer, hatCol: '#ffd84a', top: '#3a7ac0' }, ARROWS = { ArrowUp: 'north', ArrowDown: 'south', ArrowLeft: 'west', ArrowRight: 'east', KeyW: 'north', KeyS: 'south', KeyA: 'west', KeyD: 'east' }, OK = ['Enter', 'NumpadEnter', 'Space'];
/** The sentences of the first try and the messages of the new kinds that a message comes back as. */
const EASY = { 4: ['k1', 'm2'], 5: ['n1', 'o2'], 6: ['a6', 'a6'] }, TWIN = { left: ['k5', 'm4'], fam: ['k1', 'm2'] };
const HELP = {
  1: 'Đọc cảnh báo để cắm cờ chỗ trú ẩn, đọc lời nhắn để cắm ghim chỗ người dân, rồi lái xe đi đón: phím mũi tên hoặc bấm vào chỗ kế bên, bấm còi bằng Space (phím R: nghe lại, 1–4: xem lại lời nhắn). Xe có 2 chỗ.',
  4: 'Đọc lời nhắn, cắm ghim vào con vật của nhà đó, rồi lái xe tới đón (phím mũi tên hoặc bấm chỗ kế bên) và chở về đúng nhà. Space: gọi lên xe, trao con vật; Z, X: chọn con nào; 1–3: xem lại lời nhắn. Xe chở được 2 con.',
  5: 'Đọc lời nhắn xem phải đón AI TRƯỚC, cắm ghim vào người giúp đó. Lái xe tới người giúp, bấm Space mời lên xe, rồi mới tới chỗ nhóm bị kẹt và bấm Honk! Ghế trước chỉ có một chỗ (phím 1–4: xem lại lời nhắn).',
  6: 'Một đêm dài, một bản đồ. Dung nham ở lại, tro bay theo gió: gió đổi thì chỗ trú ẩn cũng đổi, nên nghe tin mới nhé. Phím mũi tên: lái, Space: còi hoặc mời lên xe, 1–4: xem lại lời nhắn.',
};
const PTS = { flag: 10, group: 10, short: 10, near: 5, pet: 10, check: 5 };

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
  const row = R.LEVELS[level - 1], fresh = (list, k) => pickFresh(list.map((id) => ({ id })), k, st || {}, rnd).map((x) => x.id), pick = (a) => a[Math.floor(rnd() * a.length) % a.length];
  const lv4 = level === 4, lv5 = level === 5, lv6 = level === 6, B = grade >= 8 ? 1 : 0, frames = level > 3 ? R.plan2(level, grade, fresh, rnd) : R.plan(level, grade, fresh, rnd), warns = fresh(R.WARNINGS.map((w) => 'w ' + w.id), R.MISSIONS).map((x) => x.slice(2)), roads = level >= 3 ? fresh(R.roadsOf(grade).map((x) => x.id), R.MISSIONS) : [], folk = pickFresh(R.FOLK.map((_, i) => ({ id: String(i) })), R.FOLK.length, {}, rnd).map((x) => +x.id);
  const scripts = lv6 ? fresh(R.of6(R.ERUPTIONS, grade).map((x) => x.id), 2) : [], changes = lv6 ? fresh(R.of6(R.CHANGES, grade).map((x) => x.id), 2) : [];
  const g = { grade8: B, title: '🚨 Rescue Run', help: `${HELP[level] || HELP[1]} ${prizeNote('rescue', guest)}`, music: 'race', learn: 'reading', tap: true, look: MIRA, hostName: 'Mira',
    levelRow: row, helper, phase: 'start', mi: first ? -2 : -1, M: null, D: null, msgs: [], sel: 0, pins: {}, bars: [], cur: 0, spare: (helper ? 2 : 1) - (level === 4 ? 1 : 0), n: 0, right: 0, pts: 0, marks: [], slips: 0, extra: 0, shown: null, note: null, calm: 0, wait: 0, moves: [], pop: null, fly: null, late: 0, flagOk: false, check: null, endT: 0, over: false, change: null, news: false, bus: null, ring: 0, safe: [], home: '', rows: [], miraSafe: false };
  const back = new Again(2), seen = [], lost = [], trial = () => g.mi < 0;
  const kind = () => g.M.warn, W = () => R.warning(g.M.warn), idAt = (i) => g.M.town.at[i], homeId = () => idAt(g.M.town.shelter), force = (i) => (g.M.kinds ? R.FORCES[g.M.kinds[i] || 'lava'] : W()), isRoad = (m) => m.who === -1, flagsNow = () => (g.change ? g.change.flags : g.M.flags), shelterNow = () => (g.change ? g.change.to : g.M.town.shelter), earn = (p) => { if (!trial()) g.pts += p; };
  // ---- the steps of a visit
  /** The next thing: an idea that comes back, the next mission, or the end. */
  const next = () => {
    g.shown = g.note = g.pop = g.fly = null; g.calm = 0.4;
    if (g.mi >= 1 && !g.checked) { const once = back.due(g.n); if (once) { startCheck(once); return; } }
    g.checked = false; g.mi += 1; if (g.mi >= R.MISSIONS) { g.mi = R.MISSIONS; g.phase = 'over'; g.over = true; g.result = outcome(); return; } startMission();
  };
  /** The missions of the levels 4-6. */
  const startNew = () => {
    const k = Math.max(0, g.mi), [a, b] = R.partOf(level, k), easy = [EASY[level][B]], o = { grade, k, frames: trial() ? easy : frames.slice(a, b), warn: trial() ? 'lava' : warns[k], folk: folk.slice(trial() ? 7 : a), rnd };
    const M = lv4 ? R.pets(o) : lv5 ? R.crew(o) : R.night({ ...o, script: scripts[trial() ? 1 : 0], from: trial() || !k ? null : g.from, groups: trial() ? 1 : 2 }); for (const q of M.who) q.looks = q.looks.map((l) => (l === 'mira' ? MIRA : l));
    Object.assign(g, { M, D: null, moves: [], pins: {}, bars: [], late: 0, wait: 0, news: false, change: null, chained: false, bus: null, msgs: M.who.map((q, i) => ({ who: i, text: q.text, name: q.name, look: q.looks[0], q })) });
    if (!trial()) seen.push(...o.frames, ...(!lv6 ? ['w ' + M.warn] : k ? [] : [M.script])); if (trial() || !M.text) { startRadio(); return; } g.phase = 'scene'; g.wait = 3.2; say(g, M.text);
  };
  const startMission = () => {
    if (level > 3) { startNew(); return; } const k = Math.max(0, g.mi), own = frames.slice(k * (k + 1) / 2, k * (k + 1) / 2 + k + 1), easy = { 1: ['a6'], 2: [grade >= 8 ? 'h4' : 'p1'], 3: ['a1'] }[level];
    const M = R.mission({ level, grade, k, frames: trial() ? easy : own, warn: trial() ? 'lava' : warns[k], folk: folk.slice(k * (k + 1) / 2 + (trial() ? 7 : 0)), road: level >= 3 ? (trial() ? (grade >= 8 ? 's5' : 'r5') : roads[k]) : null, rnd });
    g.M = M; g.D = null; g.moves = []; g.pins = {}; g.bars = []; g.late = 0; g.wait = 0; g.msgs = [...M.who.map((q, i) => ({ who: i, text: q.text, name: q.name, look: q.looks[0], q })), ...(M.road ? [{ who: -1, text: M.road.text, name: 'Mira, on the radio', look: MIRA }] : [])];
    if (!trial()) seen.push(...own, 'w ' + M.warn, ...(M.road ? [M.road.id] : [])); if (trial()) { startRadio(); return; } g.phase = 'scene'; g.wait = 3.2; say(g, M.text);
  };
  const startRadio = () => { g.phase = 'radio'; g.sel = 0; g.cur = g.M.start; g.calm = level > 3 ? 0.8 : 0.4; g.shown = null; say(g, g.msgs[0].text); };
  const startDrive = () => { g.phase = 'drive'; g.D = new (lv4 ? R.PetDrive : level > 4 ? R.CrewDrive : R.Drive)(g.M, { spare: trial() ? 9 : g.spare, late: g.late }); g.sel = 0; g.calm = 0.3; g.wait = 0; g.line = g.msgs[0].text; };
  /** The idea of a message that was misread, once more, on a new map: tap the place where they are. */
  const startCheck = (once) => {
    g.phase = 'check'; g.checked = back.given >= back.max; g.check = once; const f4 = lv4 ? R.whose(once.idea) : null, o = { grade, k: f4 && f4.need === 'fam' ? 1 : 0, frames: f4 && f4.need === 'left' ? [TWIN.left[B]] : f4 && f4.need === 'fam' ? [once.idea, TWIN.fam[B]] : [once.idea], warn: pick(R.WARNINGS).id, folk: [folk[9], folk[8]], rnd }, M = g.M = lv4 ? R.pets(o) : lv5 ? R.crew(o) : R.mission({ level: Math.min(level, 3), grade, k: 0, frames: [once.idea], warn: o.warn, folk: [folk[9]], rnd }); g.D = null; g.moves = []; g.pins = {}; g.bars = []; g.cur = M.start; g.sel = 0; g.msgs = [{ who: 0, text: M.who[0].text, name: M.who[0].name, look: M.who[0].looks[0], q: M.who[0] }]; say(g, g.msgs[0].text);
  };
  const outcome = () => ({ goal: g.right >= R.NEED, clean: g.right >= R.NEED && !g.slips, skill: g.right === R.GROUPS && g.extra <= R.extraOf(level) && !helper, helper });
  const show = (ok, line, min, more = {}) => { g.shown = { ok, line, ...more, ...hold(min, line) }; say(g, line, 0.85); }, tell = (line, tone = 'paper') => { g.note = { line, tone, t: Math.max(2.6, readTime(line) + 1) }; };
  // ---- the answers
  const flag = (i) => {
    if (g.phase !== 'flag' || g.shown || i < 0) return; const at = flagsNow()[i], ok = at === shelterNow(), to = idAt(shelterNow()); g.flagOk = ok; if (ok) { earn(PTS.flag); show(true, `Yes! Everybody will be safe ${R.at(to)}.`, 1.2, { i }); return; }
    const why = lv6 ? (g.change || g.M).why[idAt(at)] : R.warnWhy(W(), grade, idAt(at)); if (!trial()) g.slips += 1; g.late = 1; if (!trial()) lost.push(g.change ? g.change.id : lv6 ? g.M.script : 'w ' + g.M.warn); show(false, `${why.line} The shelter is ${R.the(to)}.`, 3, { i, mark: why.mark });
  };
  /** Level 6: the wind changes. The new message, the new flag, then the bus takes everybody who is safe already to the new shelter. */
  const startNews = () => { const c = R.windChange(g.M, g.D, { grade, id: trial() ? changes[1] : changes[0], rnd }); g.news = true; if (!c) return; if (!trial()) seen.push(c.id); g.change = c; g.note = g.pop = null; g.phase = 'scene'; g.wait = 3.2; g.calm = 1; say(g, c.text); };
  const newWind = (ok) => {
    const c = g.change, D = g.D, from = g.M.town.shelter, s = D.best(), waste = s ? Math.max(0, D.t + s.moves - g.M.best) : 0; c.apply(); g.M.best = D.t - waste + c.best; g.change = null; g.phase = 'drive'; g.calm = 2; g.bus = { from, to: c.to, looks: trial() ? [] : g.safe.slice(-3) }; tell(g.bus.looks.length ? R.says.bus(c.m.s) : `The new shelter is ${R.the(c.m.s)}.`, 'good'); if (!ok) lostNow(D.tick());
  };
  /** What a move of the danger has taken. */
  const lostNow = (r) => {
    for (const c of r.took) tell(R.says.took(force(c), idAt(c)), 'bad'); if (lv4) for (const i of r.ran) tell(R.says.walks(g.D.animals[i]), 'paper'); if (!r.lost.length) return; const q = r.lost[0], a = lv4 ? g.D.animals[q.animal] : null;
    g.fly = { at: a ? a.at : q.at, looks: a ? [] : q.looks }; tell(a ? R.says.flown(q, a) : q.one ? R.says.lostMira() : R.says.lost(q), 'bad'); r.lost.forEach((x) => mark6(false, x));
  };
  const msg = () => g.msgs[g.sel], full = (m, i) => (isRoad(m) ? g.bars.length >= g.M.road.shut.length : i in g.pins), ready = () => g.msgs.every(full);
  const read = (i) => { if (i < 0 || i >= g.msgs.length) return; g.sel = i; g.edgeAt = -1; say(g, msg().text); };
  /** Radio: a pin for this message on place i, or a bar over road e; then the next message that has none. */
  const mark = (i, e = '') => { if (level > 3 && level < 6 && i >= 0 && !aim(i, msg())) return; if (isRoad(msg())) { if (!e) return; if (g.bars.includes(e)) { g.bars = g.bars.filter((x) => x !== e); return; } g.bars = [...g.bars, e].slice(-g.M.road.shut.length); } else { if (i < 0) return; g.pins = { ...g.pins, [g.sel]: i }; } g.cur = i >= 0 ? i : g.cur; if (full(msg(), g.sel)) g.wait = 0.55; };
  /** May a pin stand on place i? Level 4: only on an animal, level 5: on a helper or on the people themselves. */
  const petAt = (i) => (g.D ? g.D.animals : g.M.animals).findIndex((a) => a.at === i && (!a.state || a.state === 'free')), aim = (i, m) => { const ok = lv4 ? petAt(i) >= 0 : g.M.helpers.some((h) => h.at === i && !(m.chain && h.id === g.M.chain.who)) || (m.q && m.q.at === i); if (!ok) tell(lv4 ? R.says.noPet() : R.says.noHelp(), 'bad'); return ok; };
  /** The place where the answer to a message is: the group, its animal, or the helper it needs. */
  const target = (q) => (lv4 ? q.from : lv5 && q.need ? g.M.helpers.find((h) => h.id === q.need).at : q.at);
  /** Why place i is wrong for the group q. */
  const whyNot = (q, i) => (lv4 ? R.whoseWhy(q, petAt(i)) : lv5 ? R.needWhy(q) : q.one ? { mark: R.mira(q.id).why[1](q.m), line: `Mira said "${R.mira(q.id).why[1](q.m)}".` } : R.reason(q, idAt(i)));
  const tryCheck = (i) => { if (g.phase !== 'check' || g.shown || i < 0) return; if ((lv4 || lv5) && !aim(i, g.msgs[0])) return; g.note = null; const q = g.M.who[0], ok = i === target(q); g.pins = { 0: i }; if (ok) { back.mended(g.check.id); earn(PTS.check); show(true, lv4 || lv5 ? 'Yes, that is right! You have got it now.' : 'Yes, there they are! You have got it now.', 1.4, { at: i }); } else show(false, `${lv4 ? 'Not that one!' : lv5 ? 'Not this time!' : 'Not there!'} ${whyNot(q, i).line}`, 3, { at: i, mark: whyNot(q, i).mark }); };
  // ---- driving
  const drive = (i) => {
    const D = g.D, r = D.go(i); if (['far', 'none', 'danger'].includes(r.kind)) { tell(r.kind === 'danger' ? R.says.danger(force(i), r.now) : R.says[r.kind](), 'bad'); return; } if (r.kind === 'here') return; g.justOn = 0;
    g.note = null; g.moves.push({ to: i, bump: r.kind === 'shut' }); lostNow(r);
    if (r.kind === 'shut') { if (!trial()) { g.slips += 1; lost.push(g.M.road.id); } g.sel = g.msgs.length - 1; show(false, R.says.shut(), 2, { mark: R.roadMark(g.M.road), road: true }); return; }
    if (r.pet) { earn(PTS.pet); tell(R.says.pet(r.pet), 'good'); } if (r.saved.length) { r.saved.forEach((q) => { mark6(true, q); earn(PTS.group); }); g.pop = { out: true, looks: r.saved.flatMap((q) => q.looks), at: i }; tell(R.says.saved(homeId()), 'good'); } after();
  };
  const mark6 = (ok, q = null) => { if (trial()) return; g.marks.push(ok ? 'right' : 'wrong'); g.n += 1; if (ok) g.right += 1; if (q && level > 3) { g.rows.push({ looks: q.looks, animal: lv4 ? g.M.animals[q.animal] : null, ok }); g.safe.push(...q.looks); if (q.one) g.miraSafe = true; } };
  // ---- level 4: what can be done where the truck stands
  /** [{ kind: 'load' | 'give' | 'out', i: the animal }]: 'out' (she lets it out at an empty place) has a button, but never the space bar. */
  const acts = () => { const D = g.D, h = D.home(), k = D.here(); return h >= 0 ? (D.who[h].state === 'wait' ? D.aboard.map((i) => ({ kind: 'give', i })) : []) : k >= 0 ? [{ kind: 'load', i: k }] : D.aboard.map((i) => ({ kind: 'out', i })); };
  const act = (a) => {
    const D = g.D; if (!a) return; if (a.kind === 'load') { const r = D.load(); if (r.kind === 'full') { tell(R.says.packed(), 'bad'); return; } if (r.kind === 'load') { g.honks = (g.honks || 0) + 1; g.justOn = 0.7; g.pop = { out: false, looks: [], animal: D.animals[r.i], at: D.pos }; tell(R.says.onto(D.animals[r.i]), 'good'); } return; }
    const r = D.give(a.i), p = D.animals[a.i]; if (r.kind === 'out') { tell(R.says.letOut(p)); return; } if (r.kind === 'busy') { tell(R.says.busy(), 'bad'); return; } if (r.kind !== 'right' && r.kind !== 'wrong') return; const i = D.who.indexOf(r.g);
    if (r.kind === 'right') { mark6(true, r.g); earn(PTS.group); g.pop = { out: true, looks: r.g.looks, animal: p, at: D.pos }; const to = D.who.findIndex((q) => q.state === 'wait'); g.sel = to >= 0 ? to : i; show(true, R.says.yours(p, r.g.id === 'k6'), 1.2, { who: r.g }); return; }
    const why = R.whoseWhy(r.g, a.i); if (!trial()) { g.slips += 1; back.missed(g.n, r.g.id, r.g.id); } g.sel = i; show(false, `${R.says.notOurs(p)} ${why.line}`, 3, { mark: why.mark, runs: r.home ? p : null, no: p });
  };
  const petPress = () => { const D = g.D, h = D.home(), list = acts().filter((a) => a.kind !== 'out'); if (list.length === 1) act(list[0]); else if (list.length > 1) tell(R.says.which()); else tell(h >= 0 ? (D.who[h].state === 'wait' ? R.says.nothing() : R.says.mineBack()) : R.says.noAnimal()); };
  /** Levels 5 and 6: a helper stands here: he gets in. */
  const board = () => {
    const D = g.D, r = D.board(); if (r.kind === 'none') return false; g.honks = (g.honks || 0) + 1; if (r.kind === 'stuck') { const i = g.msgs.findIndex((m) => m.chain); if (i >= 0) g.sel = i; tell(R.says.stuck(r.h.id), 'bad'); return true; }
    g.pop = { out: false, looks: [Q.CREW[r.h.id]], at: D.pos }; tell(r.freed ? R.says.freed(r.h.id) : R.says.inTruck(r.h.id, r.last), 'good'); if (g.msgs[g.sel].chain) g.sel = Math.max(0, D.who.findIndex((q) => q.state === 'wait')); return true;
  };
  const honk = () => {
    const D = g.D; if (lv4) { petPress(); return; } if (level > 4 && board()) return; if (lv5 && D.pos !== g.M.town.shelter && D.waiting.length && !D.waiting.some((q) => q.at === D.pos)) { tell(R.says.nobody()); return; }
    const r = D.horn(); if (r.kind === 'home' || r.kind === 'aboard') { tell(R.says[r.kind](homeId())); return; } if (r.kind === 'full') { tell(R.says.full(homeId()), 'bad'); return; } if (r.kind === 'none') { tell(R.says.out(), 'bad'); return; } g.honks = (g.honks || 0) + 1;
    if (r.kind === 'right') { const i = D.who.indexOf(r.g); g.pop = { out: false, looks: r.g.looks, at: D.pos }; const to = D.who.findIndex((q) => q.state === 'wait'); g.sel = to >= 0 ? to : i; delete g.pins[i]; show(true, r.g.one ? R.says.miraIn() : pick(R.THANKS), 1, { who: r.g }); return; }
    if (r.kind === 'need') { const why = r.g.one ? R.miraWhy(r.g) : R.needWhy(r.g); if (!trial()) { g.slips += 1; if (lv5) back.missed(g.n, r.g.id, r.g.id); else lost.push(r.g.id); } g.sel = D.who.indexOf(r.g); show(false, `${R.says.sad(r.with)} ${why.line}`, 3, { mark: why.mark }); return; }
    // nobody here: which message did she misread? The one with its pin here, or the one that names this place
    const wait = D.who.map((q, i) => [q, i]).filter(([q]) => q.state === 'wait'), here = idAt(r.at), [q, i] = wait.find((x) => g.pins[x[1]] === r.at) || wait.find(([x]) => [x.m.q, x.m.r, x.m.ref, x.m.a, x.m.b].includes(here)) || wait.find((x) => x[1] === g.sel) || wait[0];
    if (!trial()) { g.slips += 1; if (q.one) lost.push(q.id); else back.missed(g.n, q.id, q.id); } g.sel = i; if (g.pins[i] === r.at) delete g.pins[i]; const why = whyNot(q, r.at), beast = pick(R.SURPRISE); show(false, `${R.says.empty(beast)} ${why.line}`, 3, { mark: why.mark, beast }); 
  };
  /** Is the mission over? Then the report. */
  const after = () => { const D = g.D; if (!D.over || g.done1 === D) return; g.done1 = D; if (D.waiting.length) { const q0 = D.waiting[0]; g.fly = { at: lv4 ? D.animals[q0.animal].at : q0.at, looks: lv4 ? [] : q0.looks }; tell(lv4 ? (D.left <= 0 ? R.says.out4() : R.says.late4()) : D.left <= 0 ? R.says.out() : R.says.late(), 'bad'); for (const q of D.waiting) { q.state = 'lost'; mark6(false, q); } g.wait = 3.4; } else g.wait = 2; };
  const report = () => {
    const D = g.D, saved = D.who.filter((q) => q.state === 'saved').length, over = D.t - g.M.best; if (!trial()) { g.spare = D.spare; g.extra += Math.max(0, over); } const all = saved === D.who.length, bonus = !all ? 0 : over <= 1 ? PTS.short : over <= 3 ? PTS.near : 0; earn(bonus);
    if (lv6 && !trial()) g.from = R.stateOf(g.M, D); g.home = homeId(); g.phase = 'report'; g.calm = 0.5; g.note = null; g.report = { saved, of: D.who.length, moves: D.t, best: g.M.best, bonus, all, line: trial() ? 'You are ready. Now the real alarm rings!' : lv4 ? [all ? 'A puppy is running after your truck. Whose is it?' : 'Look, a little puppy! Whose is it?', 'Nobody here has lost the puppy. Whose is it?', 'The puppy has no home, so it is yours now!'][g.mi] : all ? 'Everybody is safe. Great driving!' : 'The helicopter helped you this time.' }; say(g, g.report.line, 0.85);
  };
  // ---- hands
  g.hear = () => again(g);
  // "Chưa hiểu" (ui/arcade.js): the warning, or the message that is open, with what has just been said about it
  g.whyLine = () => {
    const sh = g.shown ? g.shown.line : '', warn = g.change ? g.change.text : g.M ? g.M.text : ''; if (g.phase === 'scene' || g.phase === 'flag') return [sh, warn]; if (g.phase === 'report') return g.report && g.report.line;
    return ['radio', 'drive', 'check'].includes(g.phase) && g.msgs && msg() ? [sh, msg().text, g.note && !sh ? g.note.line : ''] : '';
  };
  g.info = () => (trial() ? 'Lái thử · chưa tính điểm' : `${lv4 ? 'Con vật' : 'Nhóm'} ${Math.min(g.n + (g.over ? 0 : 1), R.GROUPS)}/${R.GROUPS} · ✔ ${g.right} · ${g.pts} điểm`);
  const near = (x, y, low = 0) => { for (let i = 0; i < R.N; i++) { const p = P.cell(i); if (Math.abs(x - p.x) <= 56 && y - low - p.y >= -46 && y - low - p.y <= 50) return i; } return -1; }, edges = () => P.ALL_EDGES.filter((e) => g.M.town.roads.has(e)), middle = (e) => P.roadMiddle(...e.split('-').map(Number));
  const roadNear = (x, y) => edges().map((e) => { const p = middle(e); return [Math.hypot(x - p.x, y - p.y), e]; }).filter((q) => q[0] < 40).sort((a, b) => a[0] - b[0]).map((q) => q[1])[0] || '';
  /** The arrow keys on the roads: a finger drives along the old map, the last piece of road is chosen. */
  const stepRoad = (dir) => { const to = R.stepTo(g.cur, dir), k = to < 0 ? -1 : edges().indexOf(R.edge(g.cur, to)); if (k >= 0) { g.cur = to; g.edgeAt = k; } };
  g.key = (code) => {
    if (g.over || g.phase === 'start') return; const dir = ARROWS[code], num = pickIndex(code, 4), ok = OK.includes(code);
    if (g.phase === 'scene') { if (!(g.change && g.calm > 0)) g.wait = 0; return; } if (skip(g)) return;
    if (g.phase === 'flag') { if (num >= 0 && num < 3) flag(num); return; } if (g.phase === 'report') { if (ok) next(); return; }
    if (g.phase === 'radio') { if (num >= 0) read(num); else if (dir) { if (isRoad(msg())) stepRoad(dir); else { const to = R.stepTo(g.cur, dir); if (to >= 0) g.cur = to; } } else if (ok) { if (g.asked && ready()) startDrive(); else if (isRoad(msg())) mark(-1, edges()[g.edgeAt] || ''); else mark(g.cur); } return; }
    if (g.phase === 'check') { if (dir) { const to = R.stepTo(g.cur, dir); if (to >= 0) g.cur = to; } else if (ok) tryCheck(g.cur); return; }
    if (g.phase === 'drive' && !g.wait) { if (num >= 0) read(num); else if (dir) { const to = R.stepTo(g.D.pos, dir); if (to >= 0) drive(to); else tell(R.says.none(), 'bad'); } else if (code === 'Space') honk(); else if (lv4 && (code === 'KeyZ' || code === 'KeyX')) act(acts().filter((a) => a.kind !== 'load')[code === 'KeyX' ? 1 : 0]); }
  };
  // justOn: the button has just changed from Come here! to Let it out, so the second tap of a double tap must not count (keys and driving away are free)
  g.click = (x, y) => {
    if (g.over || g.phase === 'start') return; if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (g.phase === 'scene') { if (!(g.change && g.calm > 0)) g.wait = 0; return; } if (skip(g)) return;
    if (g.phase === 'flag') { const i = [0, 1, 2].findIndex((k) => inBox(x, y, PICK(k))), c = near(x, y, LOW); flag(i >= 0 ? i : flagsNow().indexOf(c)); return; } if (g.phase === 'report') { if (inBox(x, y, NEXT)) next(); return; } if (g.phase === 'check') { tryCheck(near(x, y)); return; }
    const tab = g.msgs.findIndex((_, i) => inBox(x, y, TAB(i))); if (tab >= 0) { read(tab); return; }
    if (g.phase === 'radio') { if (inBox(x, y, HORN)) { if (ready()) startDrive(); return; } if (isRoad(msg())) mark(-1, roadNear(x, y)); else mark(near(x, y)); return; }
    if (g.phase === 'drive' && !g.wait) { if (inBox(x, y, HORN)) { const two = lv4 ? acts() : []; if (two.length && two[0].kind === 'out' && g.justOn > 0) return; if (two.length && (two.length > 1 || two[0].kind === 'out')) act(two[x < HALF(1).x - 2 || two.length < 2 ? 0 : 1]); else honk(); return; } const i = near(x, y); if (i === g.D.pos) honk(); else if (i >= 0) drive(i); }
  };
  g.update = (dt) => {
    rest(g, dt); if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; } if (g.note) { g.note.t -= dt; if (g.note.t <= 0) g.note = null; }
    if (g.phase === 'scene') { g.wait -= dt; if (g.wait <= 0) { g.wait = 0; if (flagsNow().length) { g.phase = 'flag'; g.calm = g.change ? 0.6 : 0.3; } else startRadio(); } return; } if (g.ring > 0) g.ring -= dt; if (g.justOn > 0) g.justOn -= dt;
    if (g.shown) { if (!wane(g, dt)) return; const sh = g.shown; g.shown = null; if (g.phase === 'flag') { if (g.change) newWind(sh.ok); else startRadio(); } else if (g.phase === 'check') { g.check = null; next(); } else { g.line = msg().text; g.hot = !sh.ok && sh.mark ? { sel: g.sel, mark: sh.mark } : null; if (!g.calm || g.calm <= 0) g.calm = 0.7; after(); } return; }
    if (g.wait > 0) { g.wait -= dt; if (g.wait > 0) return; g.wait = 0; if (g.phase === 'radio') { const to = g.msgs.findIndex((m, i) => !full(m, i)); if (to >= 0) read(to); } else if (g.phase === 'drive') report(); }
    // level 5, the last mission: one more message comes in, from a helper who needs help himself
    if (lv5 && g.phase === 'radio' && g.M.chain && !g.chained && ready()) { const c = g.M.chain; g.chained = true; g.ring = 2.4; g.msgs.push({ who: -2, chain: true, text: c.text, name: R.HELPERS[c.who].name.replace('the', 'The'), look: Q.CREW[c.who] }); read(g.msgs.length - 1); g.calm = 0.5; }
    if (lv6 && g.phase === 'drive' && !g.news && !(g.calm > 0) && (trial() || g.mi === 1) && !g.D.over && (g.D.on.length || g.D.t >= 6)) startNews();
    g.asked = g.phase === 'radio' && ready();
  };
  g.canGo = ready; g.isTrial = trial; g.danger = kind; g.full = full; g.roadList = edges; g.acts = acts; g.isRoad = isRoad; g.flagsNow = flagsNow; g.shelterNow = shelterNow; g.homeId = homeId; g.force = force; g.target = target; g.level = level; g.host = () => (lv6 && g.mi >= 2 && !g.miraSafe && !(g.D && g.D.who.some((q) => q.one && q.state !== 'wait')) ? PILOT : MIRA);
  g.done = () => (g.over && g.endT > (lv6 ? 6.4 : 2.4) ? { id: 'rescue', score: g.right, right: g.right, asked: R.GROUPS, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: [...new Set([...back.miss, ...lost])], text: lv4 ? `Rescue Run: ${g.right} of ${R.GROUPS} animals are home!` : `Rescue Run: ${g.right} of ${R.GROUPS} groups are safe!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEA[level - 1](c, t); return g;
}

// ---------------------------------------------------------------- the pictures of the idea cards
const ground = Q.lawn, lane = Q.lane;
const two = (c, a, b, x, y, h, t, o = {}) => { K.stampPerson(c, a, x - h * 0.24, y, h, { mood: 'glad', arm: 'wave', ...o }); K.stampPerson(c, b, x + h * 0.26, y + 2, h, { mood: 'glad', ...o, hop: Math.max(0, Math.sin(t * 4)) * 0.12 }); };
const IDEA = [
  (c, t) => { ground(c); lane(c, 210, 30, 210, 150); lane(c, 60, 118, 210, 118); lane(c, 210, 118, 360, 118); P.place(c, 'mill', 210, 112, 76); P.place(c, 'farm', 84, 112, 62); P.place(c, 'lake', 338, 114, 62); K.arrow(c, 210, 62 + Math.sin(t * 4) * 3, 17, 'up'); two(c, 'farmer', 'woman', 210, 46, 38, t); K.label(c, 'just north of the mill', 316, 34, 17, K.TEXT, { halo: '#f6ffe8' }); P.compass(c, 40, 42); },
  (c, t) => { ground(c); lane(c, 90, 108, 330, 108); P.place(c, 'school', 90, 96, 80); P.place(c, 'park', 330, 96, 80); const k = K.ease(K.clamp((t % 4 - 0.7) / 1.8)), x = 90 + k * 240; two(c, 'ben', 'lily', x, 124, 44, t, k > 0 && k < 1 ? { arm: 'down' } : {}); K.label(c, 'were', 90, 154, 19, '#8a5a24', { halo: '#f6ffe8' }); K.label(c, 'are now', 330, 154, 19, '#145a28', { halo: '#f6ffe8' }); K.arrow(c, 210, 56, 17, 'right'); },
  (c, t) => { ground(c); lane(c, 80, 60, 340, 60); lane(c, 80, 60, 80, 136); lane(c, 80, 136, 340, 136); lane(c, 340, 136, 340, 60); K.at(c, 210, 58, {}, () => { K.oval(c, 0, 0, 26, 13, '#4a2e18'); K.oval(c, 0, -3, 18, 7, '#2a1810', null); K.box(c, -52, -18, 26, 9, 2, '#ffffff'); K.line(c, [[-49, -10], [-42, -17]], K.C.red, 4); K.line(c, [[-38, -10], [-31, -17]], K.C.red, 4); }); P.place(c, 'mill', 80, 54, 60); P.place(c, 'camp', 340, 54, 60); const k = (t * 0.22) % 1; P.truck(c, 100 + k * 220, 146, t, { roll: k * 40 }); K.label(c, 'closed', 210, 26, 18, '#b81c08', { halo: '#f6ffe8' }); K.label(c, 'open', 210, 93, 18, '#145a28', { halo: '#f6ffe8' }); },
  ...Q.IDEAS,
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
    if (g.M !== A.M) { A.M = g.M; const p = spot(g.M.start); A.x = p.x; A.y = p.y; A.path = []; A.used = 0; A.key = ''; A.flip = false; } if (g.phase !== A.phase) { A.phase = g.phase; A.pT = 0; } A.pT += dt; if (g.shown !== A.sh) { A.sh = g.shown; A.shT = 0; } A.shT += dt; if (g.pop !== A.pop) { A.pop = g.pop; A.popT = 0; } A.popT += dt; if (g.fly !== A.fly) { A.fly = g.fly; A.flyT = 0; } A.flyT += dt; if (g.bus !== A.bus) { A.bus = g.bus; A.busT = 0; } A.busT += dt; A.honkT += dt; if (g.honks !== A.honks) { if (g.honks) A.honkT = 0; A.honks = g.honks; } fx.update(dt);
    // before the flag is chosen the danger is not on the map: only the warning tells where it goes
    const now = g.level === 6 && (g.change || g.M.part > 0 || g.phase !== 'scene' && g.phase !== 'flag') && g.phase !== 'check' ? g.M.town.at.map((_, i) => i).filter((i) => (g.D ? g.D.covered(i) : R.dueAt(g.M.town, i) <= 0)) : g.phase === 'scene' || g.phase === 'flag' ? [] : [g.M.town.origin, ...(g.D ? g.M.town.front.filter((i) => g.D.covered(i)) : [])], key = now.join() + '|' + g.danger() + (g.M.kinds ? now.map((i) => g.M.kinds[i]).join() : ''); if (key !== A.key) { if (A.key && now.length > gone.length) { const p = P.cell(now.find((i) => !gone.includes(i)) ?? now[now.length - 1]); fx.puff(p.x, p.y + 10, 16, '#fff2d8', 60); } A.key = key; gone = now; map.redraw(); }
    // the truck follows the moves one after the other; a closed road: half way and back
    while (A.used < g.moves.length) { const m = g.moves[A.used++], p = spot(m.to), from = A.path.length ? A.path[A.path.length - 1] : { x: A.x, y: A.y }; if (m.bump) A.path.push({ x: from.x + (p.x - from.x) * 0.42, y: from.y + (p.y - from.y) * 0.42, bump: true }, { ...from, back: true }); else A.path.push(p); }
    let go = dt * (300 + Math.max(0, A.path.length - 1) * 260); A.driving = A.path.length > 0; while (go > 0 && A.path.length) { const p = A.path[0], dx = p.x - A.x, dy = p.y - A.y, d = Math.hypot(dx, dy), s = Math.min(d, go); if (Math.abs(dx) > 1 && !p.back) A.flip = dx < 0; if (d > 0) { A.x += dx / d * s; A.y += dy / d * s; } A.roll += s * 0.16 * (p.back ? -1 : 1); go -= s; if (s >= d - 0.01) { if (p.bump) fx.puff(A.x, A.y - 6, 10, '#d8c09a', 40); A.path.shift(); } else break; }
  }
  const line = (c, s, tone, face, o = {}) => { K.card(c, NOTE.x, NOTE.y, NOTE.w, NOTE.h, { tone }); if (face) K.stampPortrait(c, face, 48, NOTE.y + 38, 25, { mood: o.mood || 'happy', t: A.last }); const x = face ? 84 : 28, col = tone === 'good' ? '#14501f' : tone === 'bad' ? '#6e2210' : K.TEXT; if (o.vi) { K.label(c, s, x, NOTE.y + 25, 18, col, { align: 'left', max: 534 - x }); K.label(c, o.vi, x, NOTE.y + 52, 15, K.SOFT, { align: 'left', weight: 700, max: 534 - x }); } else richText(c, s, x, NOTE.y + 6, 534 - x - 8, NOTE.h - 14, { max: 20, min: 15, col }); };
  function warning(c, t) {
    const sh = g.shown, text = g.change ? g.change.text : g.M.text, w = g.phase === 'flag' && sh && !sh.ok ? [sh.mark] : g.level === 6 ? (g.helper && g.flagsNow().length ? [Object.values((g.change || g.M).why)[0].mark] : []) : g.level === 4 ? [] : g.helper ? [R.warnWhy(R.warning(g.M.warn), 0, R.warning(g.M.warn).no[0]).mark] : []; K.card(c, 14, 8, 532, 124, { tone: ['#fffaf0', '#c4381f'], r: 16, lw: 4 });
    K.shape(c, () => { c.moveTo(27, 33); c.lineTo(27, 27); c.bezierCurveTo(27, 14, 43, 14, 43, 27); c.lineTo(43, 33); }, '#ee4a2e', K.INK, 2); K.box(c, 23, 32, 24, 5, 2, K.C.stone, K.INK, 2); const f = 13 + 3 * Math.sin(t * 5); for (const k of [-1, 1]) K.poly(c, [[35 + k * 11, 25], [35 + k * f, 19], [35 + k * f, 31]], 'rgba(255,150,50,.7)', null);
    K.label(c, g.change ? 'NEWS' : g.level === 6 && g.mi === 2 ? 'RADIO' : 'WARNING', 60, 27, 18, '#b52c14', { align: 'left' }); K.label(c, g.isTrial() ? 'Just a try!' : `${g.level === 6 ? 'Part' : 'Mission'} ${g.mi + 1} of ${R.MISSIONS}`, 330, 27, 16, K.SOFT); K.stampPortrait(c, g.host(), 54, 86, 30, { mood: sh ? (sh.ok ? 'glad' : 'calm') : A.pT < 4 ? 'talk' : 'calm', t, back: '#ffe2b8' });
    richText(c, text, WARN_AT.x, WARN_AT.y, WARN_AT.w, WARN_AT.h, { max: 20, min: 15, marks: w, style: sh ? 'glow' : 'line' });
  }
  /** The words that decide a message (the helper of a child who has lost the level three times). */
  const marksOf = (m) => (m.chain ? [R.chainMark(g.M.chain.needs, B2)] : g.level === 4 ? R.whose(m.q.id).why.map((w) => w[0](m.q.m)) : g.level === 5 ? [R.needWhy(m.q).mark] : m.q.one ? R.mira(m.q.id).why.map((w) => w(m.q.m)) : R.helpMarks(m.q));
  function radio(c, t) {
    const m = g.msgs[g.sel], sh = g.shown, key = g.M.warn + g.sel + g.phase, marks = sh && sh.mark ? [sh.mark] : g.hot && g.hot.sel === g.sel && g.phase === 'drive' ? [g.hot.mark] : g.helper ? (g.isRoad(m) ? [R.roadMark(g.M.road)] : marksOf(m)) : []; if (key !== A.msg) { A.msg = key; A.mT = 0; }
    const name = g.isTrial() && g.phase === 'radio' ? `Just a try! ${m.name}…` : g.phase === 'check' ? `Once more! ${m.name}…` : `${m.name}${g.isRoad(m) ? '' : m.chain || m.q.one ? ' says' : ' say'}…`;
    sayCard(c, 14, 8, 532, 92, m.text, { look: m.look, name, t, talk: !sh && A.mT < readTime(m.text) && g.phase !== 'drive', mood: m.who >= 0 && g.D && g.D.who[m.who].state !== 'wait' ? 'glad' : 'calm', right: 58, max: 22, min: 15, tone: m.who < 0 || (m.q && m.q.one) ? 'sun' : 'sky', marks, style: (sh && sh.mark) || g.phase === 'drive' ? 'glow' : 'line' });
    if (!g.isTrial() && g.phase !== 'check') K.steps(c, 356, 25, Array.from({ length: R.GROUPS }, (_, i) => g.marks[i] || (i === g.marks.length ? 'now' : '')), 21, 6);
  }
  function tabs(c, t) {
    g.msgs.forEach((m, i) => {
      const b = TAB(i), q = m.who >= 0 && g.D ? g.D.who[m.who].state : m.chain && g.D && g.D.freed ? 'saved' : '', on = i === g.sel; K.box(c, b.x, b.y + 4, b.w, b.h - 4, 12, 'rgba(60,30,10,.3)', null); K.box(c, b.x, b.y, b.w, b.h - 5, 12, on ? '#fff0b0' : q === 'saved' ? '#e0f4d6' : q === 'lost' ? '#ece4d4' : '#fffbea', on ? K.C.orange : '#6a4420', on ? 4 : 2.6);
      K.keycap(c, String(i + 1), b.x + 16, b.y + 14, 9.5); K.stampPortrait(c, m.look, b.x + 48, b.y + 25, 19, { mood: q === 'saved' || q === 'on' ? 'glad' : 'calm', t: t + i, back: m.who < 0 ? '#ffe2b8' : '#cfe9f2' });
      const done = g.phase === 'radio' && g.full(m, i); if (q === 'saved' || done) K.tick(c, b.x + 68, b.y + 41, 9); else if (q === 'on') K.at(c, b.x + 64, b.y + 43, { s: 0.42 }, () => P.truck(c, 0, 8, 0, {})); else if (q === 'lost') K.at(c, b.x + 63, b.y + 40, { s: 0.42 }, () => P.helicopter(c, 0, 0, t)); else if (g.isRoad(m)) K.at(c, b.x + 66, b.y + 41, { s: 0.5 }, () => { K.box(c, -20, -8, 40, 14, 2, '#ffffff'); for (let k = 0; k < 3; k++) K.line(c, [[-14 + k * 12, 5], [-8 + k * 12, -7]], K.C.red, 5); });
    });
  }
  /** The number of tries: a red dot for each one, a golden one for a spare. */
  const dots = (c) => { const D = g.D, n = D.horns, s = D.spare, one = g.isTrial(); for (let i = 0; i < Math.min(5, one ? 1 : n + s); i++) K.badge(c, i < n || one ? '' : '+', HORN.x + HORN.w - 15 - i * 17, HORN.y - 1, 7.5, i < n || one ? K.C.red : K.C.gold, K.INK); };
  /** The button of level 4: what the truck can do here, with the picture of the animal. */
  function petButtons(c, t) {
    const D = g.D, list = g.acts(), low = A.honkT < 0.4; if (!list.length) { K.button(c, HORN, D.home() >= 0 ? 'Hello!' : 'Come here!', { tone: 'stone', px: 20, state: 'off' }); dots(c); return; }
    if (list.length === 1 && list[0].kind !== 'out') { const a = D.animals[list[0].i]; K.button(c, HORN, list[0].kind === 'load' ? 'Come here!' : 'Here you are!', { key: 'Space', tone: list[0].kind === 'load' ? 'green' : 'orange', px: 18, state: low ? 'pressed' : 'normal', iconW: 34, icon: () => {} }); Q.pet(c, a, HORN.x + 27, HORN.y + 47, 38); dots(c); return; }
    if (list.length === 1) { K.button(c, HORN, 'Let it out', { key: 'Z', tone: 'stone', px: 18, iconW: 34, icon: () => {} }); Q.pet(c, D.animals[list[0].i], HORN.x + 57, HORN.y + 46, 38); dots(c); return; }
    list.forEach((q, i) => { const a = D.animals[q.i], b = HALF(i); K.button(c, b, '', { tone: q.kind === 'give' ? 'orange' : 'stone', px: 15 }); Q.pet(c, a, b.x + 60, b.y + 48, 42); K.keycap(c, i ? 'X' : 'Z', b.x + 17, b.y + 17, 9.5); K.arrow(c, b.x + 19, b.y + 41, 8, q.kind === 'give' ? 'up' : 'down', '#ffffff'); }); dots(c);
  }
  /** One line under the map in the levels 4-6: [English, Vietnamese]. */
  function advice(soon, w) {
    const D = g.D; if (g.level === 4) {
      const list = g.acts(), h = D.home(), kind = list[0] && list[0].kind; if (kind === 'load') return [`${D.on.length < R.SEATS ? 'Is this the right animal?' : R.says.packed()}`, D.on.length < R.SEATS ? 'Đúng con đó thì bấm Come here! (không mất lượt).' : 'Xe đủ hai con rồi: chở một con về đã nhé.'];
      if (h >= 0 && D.who[h].state === 'wait') return D.on.length ? [`${D.who[h].name}: "Have you got our animal?"`, 'Trao đúng con vật của họ (trao nhầm là mất một lượt).'] : ['They are waiting for their animal.', 'Đọc lại lời nhắn rồi đi đón con vật của họ nhé.'];
      if (D.on.length) return ['Take the animals to their families.', D.on.length > 1 ? 'Chở về nhà có tên xanh. Đón nhầm thì bấm mũi tên xuống.' : 'Chở về nhà có tên xanh. Đón nhầm thì bấm Let it out.'];
    } else {
      const h = D.helperAt(), here = D.waiting.find((q) => (g.level === 5 ? q.at === D.pos : q.one && g.pins[D.who.indexOf(q)] === D.pos)); if (h) return [`Do you need ${R.HELPERS[h.id].name}?`, 'Mời người này lên xe: bấm Get in! (không mất lượt còi).'];
      if (here) return D.on.length >= R.SEATS ? [`The truck is full. Go to ${R.the(g.homeId())}.`, 'Xe hết chỗ: về chỗ trú ẩn đã nhé.'] : ['Have you got the right helper?', 'Đúng người giúp trên xe thì bấm Honk!, sai mất một lượt còi.'];
    }
    if (g.isTrial() || !soon) return g.level === 4 ? ['Drive to their animal first!', 'Bấm vào chỗ kế bên chiếc xe để lái tới đó (phím mũi tên).'] : g.level === 5 ? ['Who comes first? Drive there!', 'Bấm vào chỗ kế bên chiếc xe để lái tới đó (phím mũi tên).'] : null; const f = g.force(soon.at); return [R.says.soon(f, g.M.town.at[soon.at], soon.in), `Số trong biển vàng: còn mấy lượt nữa ${VI[f.id] || VI[w.id]} tới.`];
  }
  const B2 = g.grade8 ? 8 : 6;
  function bottom(c, t) {
    const sh = g.shown, D = g.D, w = R.warning(g.M.warn) || { id: 'lava', to: g.homeId() }, lv = g.level; if (g.phase !== 'check') tabs(c, t); const host = g.host();
    if (g.phase === 'radio') { const go = g.canGo(); K.button(c, HORN, 'Go!', { key: go ? 'Enter' : '', tone: 'green', px: 24, state: go ? 'normal' : 'off' }); const m = g.msgs[g.sel], road = g.isRoad(m), vi = go && lv > 3 ? 'Xem lại các ghim rồi bấm Go! Muốn đổi thì bấm lại.' : go ? 'Con xem lại các ghim rồi bấm Go! Muốn đổi: chọn lời nhắn, bấm chỗ khác.' : lv === 4 ? 'Bấm vào con vật của nhà này (phím mũi tên rồi Enter).' : lv === 5 ? (m.chain ? 'Người giúp này cũng đang kẹt! Bấm vào người phải đón trước.' : 'Bấm vào người phải đón trước. Không cần ai: bấm chính họ.') : road ? 'Bấm vào con đường bị hỏng (phím mũi tên rồi Enter).' : 'Bấm vào chỗ họ đang ở để cắm ghim (phím mũi tên rồi Enter).'; if (g.note) { line(c, g.note.line, g.note.tone, host, { mood: 'calm' }); return; } line(c, go ? 'Ready? Then let\'s go!' : lv === 4 ? 'Which animal is theirs? Put a pin on it.' : lv === 5 ? (m.chain ? 'Whom does this helper need first?' : 'Whom do they need first?') : m.q && m.q.one ? 'Where is Mira? Put a pin on the map.' : road ? (g.M.road.shut.length > 1 ? 'Which two roads are closed?' : 'Which road is closed?') : 'Where are they now? Put a pin on the map.', 'paper', host, { vi }); return; }
    if (g.phase === 'check') { if (g.note && !sh) { line(c, g.note.line, g.note.tone, MIRA, { mood: 'calm' }); return; } line(c, sh ? sh.line : lv === 4 ? 'Which animal is theirs? Show me.' : lv === 5 ? 'Whom do they need first? Show me.' : 'Where are they? Show me on the map.', sh ? (sh.ok ? 'good' : 'bad') : 'paper', MIRA, sh ? {} : { vi: 'Câu kiểu này lúc nãy con đọc nhầm: thử lại nhé (thêm điểm kỷ lục).' }); return; }
    const here = A.honkT < 0.5, off = D.left <= 0 || D.pos === g.M.town.shelter, man = lv > 4 ? D.helperAt() : null; if (lv === 4) petButtons(c, t); else if (man) { K.button(c, HORN, 'Get in!', { key: 'Space', tone: 'green', px: 21 }); Q.thing(c, man.id, HORN.x + 32, HORN.y + 26, 40); } else {
    K.button(c, HORN, 'Honk!', { key: 'Space', tone: off ? 'stone' : 'orange', px: 23, state: here ? 'pressed' : off ? 'off' : 'normal' }); P.hornSign(c, HORN.x + 32, HORN.y + 26 + (here ? 4 : 0), 0.95, here); const n = D.horns, s = D.spare; for (let i = 0; i < Math.min(5, g.isTrial() ? 1 : n + s); i++) K.badge(c, i < n || g.isTrial() ? '' : '+', HORN.x + HORN.w - 15 - i * 17, HORN.y - 1, 7.5, i < n || g.isTrial() ? K.C.red : K.C.gold, K.INK); }
    if (sh) { line(c, sh.line, sh.ok ? 'good' : 'bad', sh.ok && sh.who ? sh.who.looks[0] : host, { mood: sh.ok ? 'glad' : 'calm' }); return; } if (g.note) { line(c, g.note.line, g.note.tone, host, { mood: g.note.tone === 'good' ? 'glad' : 'calm' }); return; }
    const soon = D.next(1)[0], home = lv !== 4 && D.on.length && (D.on.length === R.SEATS || !D.waiting.length || D.left <= 0), pinned = D.on.length < R.SEATS && Object.entries(g.pins).some(([k, at]) => at === D.pos && D.who[k] && D.who[k].state === 'wait');
    const more = lv > 3 && !home ? advice(soon, w) : null, say2 = more ? more : pinned ? ['Are they here? Honk the horn!', 'Tới chỗ con cắm ghim rồi: bấm Honk! (phím Space).'] : home ? [`Take them to the shelter: ${R.the(g.homeId())}.`, 'Chở họ về chỗ có cờ xanh.'] : D.on.length ? ['You still have one seat. Who is next?', 'Còn chỗ cho một nhóm nữa: đón tiếp hay về trú ẩn trước?'] : g.isTrial() || !soon ? ['Drive to the people, then honk!', 'Bấm vào chỗ kế bên chiếc xe để lái tới đó (phím mũi tên).'] : [R.says.soon(g.force(soon.at), g.M.town.at[soon.at], soon.in), `Số trong biển vàng: còn mấy lượt nữa ${VI[g.force(soon.at).id] || VI[w.id]} tới.`];
    line(c, say2[0], 'paper', host, { vi: say2[1] });
  }
  /** The people, helpers and animals that stand on the map in the levels 4-6, and the names of houses and helpers. */
  function folkOnMap(c, t, D) {
    const M = g.M, lv = g.level, sel = g.msgs[g.sel], sel2 = !g.shown && sel && sel.who >= 0 && (g.phase === 'radio' || g.phase === 'drive' || g.phase === 'check') ? sel.who : -1, list = g.phase === 'check' ? M.who.slice(0, 1) : D ? D.who : M.who;
    if (lv === 4) {
      M.who.forEach((q, i) => { const p = P.cell(q.at), st = D ? D.who[i].state : 'wait'; q.looks.forEach((l, j) => K.stampPerson(c, l, p.x + (j ? 37 : -38), p.y + 27, 38, { mood: st === 'saved' ? 'glad' : 'calm', arm: st === 'saved' ? 'up' : i === sel2 ? 'wave' : 'down' })); if (st === 'saved') Q.pet(c, M.animals[q.animal], p.x - 8, p.y + 31, 34, { hop: Math.max(0, Math.sin(t * 5 + i)) * 0.3 }); });
      (D ? D.animals : M.animals).forEach((a, i) => { if (a.state && a.state !== 'free') return; const p = P.cell(a.at); Q.pet(c, a, p.x - 22, p.y + 28, 58, { hop: Math.max(0, Math.sin(t * 3 + i * 2.1) - 0.72) * 0.7 }); P.nameAt(c, M.town.at[a.at], a.at, gone.includes(a.at)); });
    }
    if (lv === 5) list.forEach((q, i) => { if (q.state && q.state !== 'wait') return; const p = P.cell(q.at); q.looks.forEach((l, j) => K.stampPerson(c, l, p.x - 38 + j * 23, p.y + 31, 42, { mood: 'calm', arm: i === sel2 && j ? 'wave' : 'down' })); if (i === sel2) K.arrow(c, p.x - 27, p.y - 31 + Math.sin(t * 5) * 3, 10, 'down'); });
    for (const h of M.helpers || []) { const p = P.cell(h.at), away = D && D.help === h.id; if (!away) Q.crewMan(c, h.id, p.x - 32, p.y + 31, 48, { mood: M.chain && M.chain.who === h.id && !(D && D.freed) && g.chained ? 'calm' : 'happy', hop: M.chain && g.chained && !(D && D.freed) && M.chain.who === h.id ? Math.max(0, Math.sin(t * 7)) * 0.1 : 0 }); if (M.chain && g.chained && !(D && D.freed) && M.chain.who === h.id) K.badge(c, '!', p.x - 50, p.y - 22, 9, K.C.red); }
  }
  /** The names of the houses and of the helpers: over everything else on the map, so that they can always be read. */
  function namesOnMap(c) { if (g.phase === 'flag') return; const M = g.M, up = (at, s, tone) => { const p = P.cell(at); Q.pill(c, s, p.x, p.y - 42, { tone }); }; if (g.level === 4) for (const q of M.who) up(q.at, q.name, 'green'); for (const h of M.helpers || []) up(h.at, R.HELPERS[h.id].name.replace('the', 'The'), 'blue'); }
  /** Who sits in the truck in the levels 4-6: the animals, or the helper beside the driver. */
  function inTruck(c, t, D) { const d = A.flip ? -1 : 1; if (g.level === 4) D.on.forEach((a, i) => Q.pet(c, a, A.x + (-22 + i * 21) * d, A.y - 17, 30, { flip: A.flip })); else if (D.help) { K.stampPortrait(c, Q.CREW[D.help], A.x + 24 * d, A.y - 41, 10.5, { t, back: '#dcefff', edge: '#2f6ab0' }); const e = Math.abs(A.x + 41 * d - 280) > 266 ? -17 : 17; Q.thing(c, D.help, A.x + (24 + e) * d, A.y - 44, 22); } if (g.level === 4 && (g.mi > 0 && !g.isTrial())) Q.puppy(c, A.x - 44 * d, A.y + 3, 24, A.driving ? t : 0, { flip: A.flip }); }
  function onMap(c, t) {
    const T = g.M.town, D = g.D, sh = g.shown, mode = g.phase; P.stirAll(c, g.danger(), gone, t, g.M.kinds || null);
    if (D && !D.over) for (const q of D.next(3)) P.warnRing(c, q.at, q.in, t); for (const i of new Set([...gone, ...(D && !D.over ? D.next(3).map((q) => q.at) : [])])) P.nameAt(c, T.at[i], i, gone.includes(i));
    if (g.level !== 4 && (mode === 'radio' || mode === 'drive')) { const s = g.isTrial() || mode === 'drive' ? 1 : K.pop(K.clamp(A.pT / 0.4)), p = P.cell(T.shelter); P.flag(c, p.x + 26, p.y + 2, { s, t }); }
    for (const e of g.bars) if (!(D && D.found.has(e))) P.bar(c, ...e.split('-').map(Number));
    if (g.level > 3) folkOnMap(c, t, D); if (g.level === 6 && g.M.part === 2) Q.rain(c, t);
    if (D && D.pet && D.pet.state === 'wait') { const p = P.cell(D.pet.at); K.animal(c, D.pet.kind, p.x - 34, p.y + 26, 34, { t, hop: Math.max(0, Math.sin(t * 5)) * 0.2 }); K.badge(c, '?', p.x - 34, p.y - 8, 8, K.C.pink); }
    if (mode === 'radio' || mode === 'check') { const m = g.msgs[g.sel], sel = g.isRoad(m) ? g.roadList()[g.edgeAt] : ''; if (sel) P.bar(c, ...sel.split('-').map(Number), { sel: true }); else if (!g.isRoad(m) && !sh) { const p = P.cell(g.cur), k = 1 + Math.sin(t * 5) * 0.03; K.box(c, p.x - 52 * k, p.y - 40 * k, 104 * k, 92 * k, 16, null, '#ffffff', 6); K.box(c, p.x - 52 * k, p.y - 40 * k, 104 * k, 92 * k, 16, null, K.C.orange, 3); } }
    compass(c);
    const truckAt = () => P.truck(c, A.x, A.y + (A.driving ? Math.sin(t * 34) * 0.8 : 0), t, { flip: A.flip, seats: D && g.level !== 4 ? D.on.map((q) => q.looks[0]) : [], honk: A.honkT / 0.6, pet: D && D.pet && D.pet.state === 'on' ? D.pet.kind : '', roll: A.roll }); if (mode !== 'check' && mode !== 'report') { truckAt(); if (D && g.level > 3) inTruck(c, t, D); } if (D) for (const e of D.found) P.bar(c, ...e.split('-').map(Number), { found: true });
    const pile = {}; for (const [k, at] of Object.entries(g.pins)) { if (D && (D.who[k] ? D.who[k].state !== 'wait' : D.freed) || D && g.level === 4 && !D.animals.some((a) => a.state === 'free' && a.at === at) || D && g.level > 4 && D.helpers.some((h) => h.at === at && h.id === D.help)) continue; const n = pile[at] = (pile[at] || 0) + 1, p = P.cell(at); const by = g.level > 3 && (g.M.helpers || []).some((h) => h.at === at); P.pin(c, g.msgs[k].look, by ? p.x + 12 + (n - 1) * 26 : p.x - 30 + (n - 1) * 27, by ? p.y + 20 : p.y - 6, { s: 1 }); }
    if (A.pop && A.popT < 1.7) { const p = P.cell(A.pop.at), k = K.clamp(A.popT / 0.3), a = K.clamp((1.7 - A.popT) * 3); K.at(c, 0, 0, { a }, () => { if (g.level === 4) { if (A.pop.animal && A.pop.out) Q.pet(c, A.pop.animal, p.x, p.y + 24, 50, { s: Math.max(0.05, K.pop(k)), hop: Math.max(0, Math.sin(A.popT * 9)) * 0.5 }); return; } A.pop.looks.forEach((l, i) => K.stampPerson(c, l, p.x - 34 + i * 21, p.y + 40, 44, { mood: 'glad', arm: 'up', s: Math.max(0.05, K.pop(k)), hop: Math.max(0, Math.sin(A.popT * 9 + i)) * 0.4 })); }); if (!A.pop.lit) { A.pop.lit = true; if (A.pop.out) { fx.confetti(p.x, p.y - 20, 20, 0.8); fx.love(p.x, p.y - 30, 3); } else fx.sparkle(p.x, p.y, 10, 46); } }
    if (A.fly && A.flyT < 3.4) { const p = P.cell(A.fly.at), k = A.flyT / 3.4, x = p.x + (k < 0.4 ? (1 - K.ease(k / 0.4)) * 300 : -K.ease((k - 0.4) / 0.6) * 520), y = p.y - 26 - Math.abs(k - 0.4) * 60; P.helicopter(c, x, y, t, k > 0.35 ? A.fly.looks : []); }
    if (sh && sh.beast && A.shT > 0.25) { const p = P.cell(D.pos), k = K.pop(K.clamp((A.shT - 0.25) / 0.35)); K.at(c, p.x - 32, p.y + 34, { s: Math.max(0.05, k) }, () => K.animal(c, sh.beast, 0, 0, 46, { t, hop: Math.max(0, Math.sin(t * 8)) * 0.16 })); K.at(c, p.x - 32, p.y - 24, { s: Math.max(0.05, k) }, () => { K.badge(c, '?', 0, 0, 13, K.C.orange); }); }
    if (g.level > 3) namesOnMap(c);
    // level 4: the wrong animal shakes its head; one that has another home runs away
    if (sh && sh.no && A.shT > 0.1) { const p = P.cell(D.pos), k = K.clamp((A.shT - 1.1) / 1.4), out = sh.runs ? k : 0; K.at(c, 0, 0, { a: 1 - out }, () => { Q.pet(c, sh.no, p.x + 6 + out * 90, p.y + 22, 46, { hop: out ? Math.abs(Math.sin(A.shT * 12)) * 0.4 : 0 }); K.cross(c, p.x + 32 + out * 90, p.y - 24, 11); }); }
    if (A.bus) { const a = P.cell(A.bus.from), b = P.cell(A.bus.to), k = K.ease(K.clamp(A.busT / 2)), fade = K.clamp((2.7 - A.busT) * 2.4); if (fade > 0 && A.bus.looks.length) K.at(c, 0, 0, { a: fade }, () => Q.bus(c, a.x + (b.x - a.x) * k, a.y + 24 + (b.y - a.y) * k, t, A.bus.looks, { flip: b.x < a.x, roll: A.busT * 9, s: 0.9 })); }
    if (g.ring > 0) for (let i = 0; i < 3; i++) { const k = (g.ring * 1.4 + i / 3) % 1, p = P.cell(g.M.helpers.find((h) => h.id === g.M.chain.who).at); K.arc(c, p.x - 32, p.y, 22 + (1 - k) * 34, 0, K.TAU, `rgba(214,50,26,${k * 0.8})`, 4); }
    if (mode === 'check' && sh && g.level > 3 && g.level < 6) { const p = P.cell(g.target(g.M.who[0])); K.tick(c, p.x + 34, p.y - 20, 13, true, K.clamp(A.shT / 0.4)); if (!sh.ok) { const q = P.cell(sh.at); K.cross(c, q.x + 34, q.y - 20, 13, true, K.clamp(A.shT / 0.4)); } }
    else if (mode === 'check' && sh) { const p = P.cell(g.M.who[0].at); two(c, ...g.M.who[0].looks, p.x, p.y + 40, 44, t); K.tick(c, p.x + 40, p.y - 26, 13, true, K.clamp(A.shT / 0.4)); if (!sh.ok) { const q = P.cell(sh.at); K.cross(c, q.x + 40, q.y - 26, 13, true, K.clamp(A.shT / 0.4)); } }
  }
  /** The compass stands between two columns, always at the same place in one mission and never over a flag. */
  function compass(c) { if (g.level === 4 || g.level === 5) return; const f = g.level === 6 ? [...g.flagsNow(), g.shelterNow()] : g.flagsNow(), names = (g.M.helpers || []).map((h) => h.at), [gap, x] = [[0, 2], [0, 1], [0, 0], [1, 2], [1, 1]].find(([r, q]) => !f.includes((r + 1) * R.COLS + q) && !names.includes((r + 1) * R.COLS + q) && !names.includes((r + 1) * R.COLS + q + 1)) || [0, 2], p = P.cell(gap * R.COLS + x); P.compass(c, p.x + 68, p.y + 56); }
  function choosing(c, t) {
    const sh = g.shown; K.at(c, 0, LOW, {}, () => { if (g.change) P.nameAt(c, g.M.town.at[g.M.town.shelter], g.M.town.shelter); g.flagsNow().forEach((i, k) => { const p = P.cell(i), ok = i === g.shelterNow(), mine = sh && sh.i === k, blown = mine && !sh.ok ? K.clamp(A.shT / 0.9) : 0, s = K.pop(K.clamp((A.pT - k * 0.12) / 0.35)); if (!sh) K.oval(c, p.x, p.y + 8, 55 + Math.sin(t * 4 + k) * 2, 42, 'rgba(255,250,190,.18)', '#ffffff', 4.4); K.at(c, p.x + 26 + blown * 150, p.y + 2 - Math.sin(blown * 2.4) * 90, { r: blown * 9, a: 1 - blown * blown }, () => P.flag(c, 0, 0, { s, num: sh && ok ? '' : String(k + 1), t, col: sh ? (ok ? K.C.good : '#b0a48c') : K.C.orange })); P.nameAt(c, g.M.town.at[i], i); if (sh && ok) { K.tick(c, p.x - 34, p.y - 20, 14, true, K.clamp(A.shT / 0.4)); } if (mine && !sh.ok) K.cross(c, p.x - 34, p.y - 20, 14, true, K.clamp(A.shT / 0.4)); }); compass(c); });
    g.flagsNow().forEach((i, k) => { const ok = i === g.shelterNow(); K.button(c, PICK(k), R.the(g.M.town.at[i]).replace('the', 'The'), { key: String(k + 1), px: 19, state: sh ? (ok ? 'right' : sh.i === k ? 'wrong' : 'off') : 'normal', k: sh ? K.clamp(A.shT / 0.5) : 1 }); });
    const b = { y: 498, h: 54 }, tone = sh ? (sh.ok ? 'good' : 'bad') : 'paper'; K.card(c, 14, b.y, 532, b.h, { tone }); if (sh) K.para(c, sh.line, 26, b.y + 3, 508, b.h - 7, { max: 19, min: 15, col: sh.ok ? '#14501f' : '#6e2210' }); else { K.label(c, g.change ? 'Where is it safe now?' : 'Where is it safe?', 280, b.y + 18, 18); K.label(c, g.change ? 'Chỗ trú ẩn đổi rồi! Đọc hết tin rồi chọn (nhầm mất một lượt đi).' : 'Đọc hết lời cảnh báo rồi chọn chỗ trú ẩn (chọn nhầm mất một lượt đi).', 280, b.y + 39, 15, K.SOFT, { weight: 700, max: 506 }); }
  }
  /** The picture of the old board has hundreds of moving parts: it is drawn 20 times a second and kept in between. */
  function danger(c) { old.draw(c, { q: A.q, shown: null, n: 0, left: 1, limit: 1, over: false }, A.filmT, { btn: (i) => ({ x: 30 + i * 172, y: 380, w: 156, h: 132 }), PLACES: OLD_PLACES, HEAR: { x: 484, y: 22, w: 48, h: 28 }, rounds: 6, good: 5, off: false }); }
  /** A window on the danger, before the map: the picture of the old board, only its middle. */
  function scene(c, t) {
    if (g.level === 6) { const part = g.change ? 'wind' : g.mi === 2 ? 'rain' : 'erupt', k = K.pop(K.clamp(A.pT / 0.3)); K.veil(c, 560, 560, 0.45); K.at(c, 280, 300, { s: Math.max(0.05, k) }, () => K.at(c, -280, -300, {}, () => { K.box(c, 10, 143, 540, 292, 18, '#3a2c4a'); K.inside(c, () => c.rect(17, 150, 526, 222), () => Q.film(c, part, t)); K.ribbon(c, part === 'wind' ? 'Listen! The wind has changed!' : part === 'rain' ? 'Part 3: Rain at last' : 'Part 1: The great eruption', 280, 402, { px: 24, col: part === 'rain' ? K.C.blue : K.C.red }); })); return; }
    const w = R.warning(g.M.warn); if (!A.q || A.q.id !== w.scene) { A.q = { id: w.scene, text: '', places: ['hill', 'cave', 'lake'], a: 0 }; A.filmT = -1; } if (A.filmT < 0 || Math.abs(t - A.filmT) > 0.048) { A.filmT = t; film.redraw(); } const k = K.pop(K.clamp(A.pT / 0.3)); K.veil(c, 560, 560, 0.35);
    K.at(c, 280, 300, { s: Math.max(0.05, k) }, () => K.at(c, -280, -300, {}, () => { K.box(c, 10, 143, 540, 292, 18, '#6a4420'); K.inside(c, () => c.rect(17, 150, 526, 222), () => film.draw(c)); K.ribbon(c, `Mission ${g.mi + 1}: ${NAME[w.id]}`, 280, 402, { px: 24, col: K.C.red }); }));
  }
  function report(c, t) {
    const r = g.report, k = K.clamp(A.pT / 0.35), list = g.D.who; K.veil(c, 560, 560, 0.4 * k); K.at(c, 280, 270, { s: Math.max(0.05, K.pop(k)) }, () => K.at(c, -280, -270, {}, () => {
      K.card(c, 70, 112, 420, 312, { r: 20, lw: 4 }); K.ribbon(c, g.isTrial() ? 'Good driving!' : g.level === 4 ? `${r.saved} of ${r.of} ${r.of > 1 ? 'animals' : 'animal'} home` : `${r.saved} of ${r.of} ${r.of > 1 ? 'groups' : 'group'} saved`, 280, 114, { px: 24, col: r.all ? K.C.good : K.C.orange });
      list.forEach((q, i) => { const x = 280 + (i - (list.length - 1) / 2) * 116, ok = q.state === 'saved'; q.looks.forEach((l, j) => K.stampPerson(c, l, q.looks.length > 1 ? x - 17 + j * 34 : x, 224, 66, { mood: ok ? 'glad' : 'happy', arm: ok ? 'up' : 'wave', hop: ok ? Math.max(0, Math.sin(t * 6 + i + j)) * 0.14 : 0 })); if (g.level === 4) Q.pet(c, g.M.animals[q.animal], x + 1, 233, 42, { hop: ok ? Math.max(0, Math.sin(t * 6 + i + 2)) * 0.2 : 0 }); if (ok) K.tick(c, x + (q.looks.length > 1 ? 38 : 27), 158, 12); else P.helicopter(c, x + 66, 172, t); }); if (g.level === 4 && !g.isTrial()) { Q.puppy(c, 450, 414, 44, t, { flip: true, happy: g.mi === 2 }); if (g.mi < 2) K.badge(c, '?', 474, 366, 10, K.C.orange); }
      K.para(c, r.line, 92, 236, 376, 34, { max: 20, min: 16 }); K.box(c, 96, 276, 368, 62, 10, '#fff0c4', '#e0b45c', 1.8); K.label(c, g.level > 3 && !r.all ? `Con đi ${r.moves} lượt` : `Con đi ${r.moves} lượt · đường ngắn nhất ${r.best} lượt`, 280, 296, 17, K.TEXT, { max: 352 }); K.label(c, g.isTrial() ? 'Lượt lái thử này chưa tính điểm.' : r.bonus ? `Đường đi khéo: thêm ${r.bonus} điểm kỷ lục` : r.all ? 'Lần sau thử tìm đường ngắn hơn nhé!' : g.D.left <= 0 ? g.level === 4 ? 'Hết lượt trao rồi: đọc kỹ lời nhắn rồi hãy trao nhé.' : 'Hết còi rồi: đọc kỹ lời nhắn rồi hãy bấm còi nhé.' : 'Chỗ nào có số nhỏ thì đón trước nhé.', 280, 320, 15, K.SOFT, { weight: 700, max: 352 });
      K.button(c, NEXT, g.mi >= R.MISSIONS - 1 ? 'Finish' : g.isTrial() ? 'Start' : 'Next', { key: 'Enter', tone: 'green', px: 22 });
    }));
  }
  function ending(c, t) {
    const r = g.result, win = r.goal; if (g.level === 6 && win) { const folk = [...new Set(g.safe.filter((l) => typeof l === 'string'))]; Q.finale(c, t, g.endT / 2.4, folk, g.home || 'school', MIRA, true); if (!A.done) { A.done = true; } if (g.endT > 0.6 && !A.lit) { A.lit = true; fx.confetti(280, 60, 44); } fx.draw(c);
      if (g.endT < 3) { const k = K.pop(K.clamp((g.endT - 0.5) / 0.4)); if (k > 0.02) K.at(c, 280, 70, { s: k }, () => K.ribbon(c, 'The morning after the long night', 0, 0, { px: 23, col: K.C.good })); } else levelEnd(c, g.levelRow, { title: `${g.right} / ${R.GROUPS}`, line: g.right === R.GROUPS ? 'All safe in one place. What a night!' : 'The valley is safe. What a night!', mask: levelMask(r), pts: g.pts, k: (g.endT - 3) / 0.35, t, y: 26, h: 250 }); return; }
    rest0(c, t); if (g.level === 4 || g.level === 5) { if (!A.done) { A.done = true; if (win) fx.confetti(280, 120, 44); } if (g.level === 4) Q.petEnd(c, t, g.rows, MIRA, win); else Q.crewEnd(c, t, g.safe.filter((_, i) => i % 2 === 0), MIRA, win); fx.draw(c); levelEnd(c, g.levelRow, { title: `${g.right} / ${R.GROUPS}`, line: win ? (g.level === 4 ? 'And the puppy has a home: yours!' : r.clean ? 'You always knew who came first!' : 'Everybody helped somebody!') : 'Good try! Read each message to its end.', mask: levelMask(r), pts: g.pts, k: g.endT / 0.35, t, y: 44, h: 256 }); return; } if (!A.done) { A.done = true; if (win) fx.confetti(280, 120, 44); } levelEnd(c, g.levelRow, { title: `${g.right} / ${R.GROUPS}`, line: win ? (g.right === R.GROUPS ? 'You saved everybody in the valley!' : 'You saved the valley. Great work!') : 'Good try! Read each message to its end.', mask: levelMask(r), pts: g.pts, k: g.endT / 0.35, t, y: 44, h: 256 });
    const hop = (i) => (win ? Math.max(0, Math.sin(t * 5 + i * 1.3)) * 0.12 : 0); ['farmer', 'grandma', 'ben', 'lily'].forEach((l, i) => K.stampPerson(c, l, 70 + i * 56, 490 + (i % 2) * 8, i > 1 ? 84 : 98, { mood: 'glad', arm: win ? 'up' : 'wave', hop: hop(i) })); P.truck(c, 372, 494, t, { s: 1.7, roll: 0 }); K.stampPerson(c, MIRA, 488, 496, 104, { mood: 'glad', arm: win ? 'up' : 'wave', hop: hop(5) }); fx.draw(c);
  }
  return (c, t) => {
    const dt = stepOf(t); if (g.over) { ending(c, t); fx.update(dt); return; } if (!g.M) { rest0(c, t); return; } follow(dt); const low = g.phase === 'scene' || g.phase === 'flag' ? LOW : 0; if (low) { c.fillStyle = P.landOf(g.danger()); c.fillRect(0, 0, 560, low + 2); } map.draw(c, 0, low);
    if (g.phase === 'scene') { scene(c, t); warning(c, t); hearAt(c, 18); { const s = g.level === 4 ? ['Read the warning. Who is still outside?', 'Người đã an toàn cả rồi: hôm nay con đi đón các con vật.'] : g.change ? ['Read the news. Where is it safe now?', 'Có tin mới! Chỗ trú ẩn lúc nãy không còn an toàn nữa.'] : g.level === 6 && g.mi === 2 ? ['Two more messages are coming in!', 'Mưa rửa sạch tro rồi. Còn hai lời nhắn cuối cùng.'] : ['Read the warning. Where will it be safe?', 'Đọc hết lời cảnh báo nhé: có chỗ an toàn, có chỗ phải tránh xa.']; line(c, s[0], 'paper', g.host(), { vi: s[1] }); } K.arrow(c, 522, 492, 8 + Math.sin(t * 6), 'right'); return; } if (g.phase === 'flag') { choosing(c, t); warning(c, t); hearAt(c, 18); fx.draw(c); cont(c); return; }
    onMap(c, t); fx.draw(c);
    // the confetti of a rescue never lies on a name
    if (g.level > 3 && A.pop && A.popT < 3 && g.phase === 'drive') { g.M.town.at.forEach((id, i) => P.nameAt(c, id, i, gone.includes(i))); namesOnMap(c); }
    radio(c, t); hearAt(c, 16); bottom(c, t); if (g.phase === 'report') report(c, t); cont(c);
  };
  /** "Press to go on", when an answer may be skipped. */
  function cont(c) { if (g.shown && g.shown.min <= 0 && g.shown.t > 0.3) K.arrow(c, 530, 538, 8 + Math.sin(A.last * 6), 'right'); }
}
const NAME = { lava: 'the volcano', storm: 'the storm', flood: 'the flood', quake: 'the earthquake', fire: 'the forest fire', rocks: 'the landslide', wave: 'the giant wave', snow: 'the snowstorm' };
const VI = { lava: 'dung nham', ash: 'tro bụi', storm: 'bão', flood: 'nước lũ', quake: 'vết nứt', fire: 'lửa', rocks: 'đá lở', wave: 'nước biển', snow: 'tuyết' };

/** The level map: the valley on a quiet day. */
const CALM = { art: null };
export const MAP = { title: '🚨 Rescue Run', look: MIRA, music: 'race', scene(c, t) { if (!CALM.art) CALM.art = peace(); CALM.art(c, t); } };
