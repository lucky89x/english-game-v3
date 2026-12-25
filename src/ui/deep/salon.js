// (22/12, turn 143) Beauty Salon, the deeper game: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.11). The rules and the sentences are in
// core/deep/salon.js, the pictures in ui/deep/salon_art.js. Here: what the keys do, the steps of a visit, the points. Nothing runs against a clock.
// bench(): the hands at the tools, the same in every level. deepGame(): one customer after the other (levels 1-4; in level 4 the theatre opens after
// five of them, g.door). nightGame(): level 5, four actors in any order (g.cast, g.cur), the page (g.page), the accident (g.news), the two new lines (g.added), the play (g.play).
import * as S from '../../core/deep/salon.js';
import { Again, pickFresh } from '../../core/levels.js';
import { fromSalonOrder } from '../../core/wardrobe.js';
import { inBox, skip, wane, rest, say, again, HEAR_HIT } from '../landgames.js';
import { pickIndex } from '../../core/keys.js';
import { readTime } from '../speech.js';
import { COLORS } from '../style.js';
import { painter, idea, scene, AT, LADIES } from './salon_art.js';
import { ideaLate, NIGHT_AT } from './salon_art2.js';

/** How long the picture of a step lasts; a press after 0.35 s goes on at once. */
const LAST = { wash: 1.7, cut: 1.1, dry: 1.3, style: 1.2, col: 1.6, wait: 1.5, lips: 0.9, nails: 0.9, paint: 1.1, prop: 0.8 }, ALOUD = ['flop', 'fell', 'spots', 'early', 'gone', 'mush', 'ready', 'smeared'];
const ENTER = (code) => code === 'Enter' || code === 'NumpadEnter', mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
/** What a happy customer brings for the hero. */
const gifts = (h) => fromSalonOrder({ style: h.style === 'plain' ? (h.len === 1 ? 'short' : 'long') : h.style, hair: COLORS[h.col] ? h.col : '', nails: h.nails || '' });

/** The hands at the tools. o.mirror(): she holds up the mirror, o.line(): what R says again. */
function bench(g, o) {
  const b = {};
  b.speakUp = (line, aloud) => { g.talk = line; g.talkT = 2.6; if (aloud) { say(g, line, 0.95); g.line = o.line(); } };
  b.doStep = (s) => {
    g.open = ''; g.pots = []; const r = S.apply(g.h, s); if (r.no) { b.speakUp(S.NOPE[r.no], true); g.nope = r.no; return; }
    g.anim = { step: s, kind: s.split(':')[0], t: 0, dur: LAST[s.split(':')[0]], from: g.h, to: r.h, say: r.say }; g.h = r.h; g.steps += 1; const lines = S.REACT[r.say]; b.speakUp(lines[g.steps % lines.length], ALOUD.includes(r.say));
  };
  /** An animation that runs: false when it is too young to be cut short. */
  b.free = () => { if (!g.anim) return true; if (g.anim.t < 0.35) return false; g.anim = null; return true; };
  // levels 4 and 5: a press during the first moment of a step is not lost: it waits (three at the most) and is then done, in order;
  // the same press twice in that moment is a shaky finger, not a second step
  const late = []; let doing = false, was = null; const twin = (p) => was && (typeof p === 'string' ? p === was : was.x !== undefined && Math.hypot(p.x - was.x, p.y - was.y) < 24); b.drop = () => { late.length = 0; };
  b.hold = (at, press) => { if (!o.hold || doing) return false; const busy = late.length || (g.anim && g.anim.t < 0.35), same = twin(at); was = at; if (!busy) return false; if (!same && late.length < 3) late.push(press); return true; };
  b.useTool = (i) => {
    const t = g.tools[i]; if (!t || !b.free()) return; g.sel = i; if (t.id === 'col' && g.h.working) { b.doStep('wait'); return; }
    if (t.items || t.id === 'col') { g.open = g.open === t.id ? '' : t.id; g.pots = []; g.item = 0; g.moved = false; } else b.doStep(t.id);
  };
  const menu = () => { const t = g.tools.find((x) => x.id === g.open); return t ? t.items || S.POTS.map((p) => ['pot', p]) : []; };
  const choose = (i) => {
    const m = menu(); if (i < 0 || i >= m.length || !b.free()) return; g.item = i; if (g.open !== 'col') { b.doStep(m[i][0]); return; }
    const p = S.POTS[i], k = g.pots.indexOf(p); if (k >= 0) g.pots.splice(k, 1); else { if (g.pots.length > 1) g.pots.shift(); g.pots.push(p); }
  };
  const paint = () => { if (g.open === 'col' && g.pots.length) b.doStep('col:' + S.mixOf(g.pots)); };
  b.key = (code) => {
    const enter = ENTER(code), dir = { ArrowRight: 1, ArrowLeft: -1 }[code] || 0, tools = g.tools;
    if (g.open) {
      const n = menu().length, wide = g.open === 'col' ? 0 : 2; if (code === 'Backspace' || code === 'Delete') { g.open = ''; return; } if (code === 'Space') { paint(); return; } if (enter) { if (g.open === 'col' && !g.moved) paint(); else choose(g.item); return; }
      if (dir) { if (!g.moved) g.moved = true; else g.item = (g.item + dir + n) % n; return; } if (wide && (code === 'ArrowUp' || code === 'ArrowDown')) { if (g.moved && n > 2) g.item = (g.item + (code === 'ArrowUp' ? n - 2 : 2)) % n; g.moved = true; return; } choose(pickIndex(code, n)); return;
    }
    if (code === 'Space') o.mirror(); else if (enter) { if (g.sel >= 0) b.useTool(g.sel); } else if (dir) g.sel = g.sel < 0 ? 0 : (g.sel + dir + tools.length) % tools.length; else { const i = pickIndex(code, tools.length); if (i >= 0) b.useTool(i); }
  };
  b.click = (x, y) => {
    if (inBox(x, y, AT.mirror)) { o.mirror(); return; } const t = g.tools.findIndex((_, i) => inBox(x, y, AT.tool(i, g.tools.length))); if (t >= 0) { b.useTool(t); return; } if (!g.open) return;
    if (g.open === 'col' && inBox(x, y, AT.paint)) { paint(); return; } if (inBox(x, y, AT.close)) { g.open = ''; return; } choose(menu().findIndex((_, i) => inBox(x, y, g.open === 'col' ? AT.pot(i) : AT.item(i, menu().length))));
  };
  b.tick = (dt) => {
    if (g.anim) { g.anim.t += dt; if (g.anim.t >= g.anim.dur) g.anim = null; } g.talkT = Math.max(0, g.talkT - dt); if (g.shown) { b.drop(); return; }
    doing = true; while (late.length && !(g.anim && g.anim.t < 0.35)) { late.shift()(); if (g.shown) b.drop(); } doing = false;
  };
  return b;
}

export function deepGame(rnd = Math.random, o = {}) {
  if (o.level === 5) return nightGame(rnd, o);
  const { grade = 6, level = 1, st = null, helper = false, first = false } = o, TOTAL = S.customersOf(level), four = level === 4, wall = level === 3 ? S.makeWall(rnd) : null, used = [], tools = S.toolsOf(level);
  const folk = mixed(LADIES.map((_, i) => i), rnd);
  // one frame for each customer: never the same twice, those the child has not seen first
  const pools = S.plan(level, grade), steps = [...(first ? [{ kind: 'trial' }] : []), ...pools.map((ids) => { const [p] = pickFresh(ids.filter((id) => !used.includes(id)).map((id) => ({ id })), 1, st || {}, rnd); used.push(p.id); return { kind: 'customer', ids: [p.id, ...ids] }; })]; if (four) steps.splice(steps.length - 3, 0, { kind: 'door' });
  const g = { title: '💇 Beauty Salon', help: four ? 'Khách chỉ kể chuyện khó của mình (R: nghe lại). Con tự nghĩ xem làm gì thì giúp được, theo thứ tự nào, rồi giơ gương thần (Space). Có khi nhiều cách đều đúng! Sai thì con được sửa một lần. Dụng cụ: phím số. Backspace: đóng bảng chọn.' : `Đọc lời khách (R: nghe lại), dùng ${tools.length} dụng cụ (phím 1–${tools.length}) theo ĐÚNG THỨ TỰ khách muốn, rồi giơ gương (Space). Khách không dặn gì thì tóc phải khô. Sai thì con được sửa một lần, nhưng tóc đã cắt không nối lại được! Backspace: đóng bảng chọn.`, tap: true, look: 'hairdresser', hostName: 'Ruby',
    levelRow: S.LEVELS[level - 1], level, tools, wall, helper, total: TOTAL, theatre: false, door: null, phase: 'start', step: null, at: 0, n: 0, right: 0, firsts: 0, neat: 0, score: 0, pts: 0, gain: 0, task: null, h: null, who: 0, steps: 0, open: '', pots: [], sel: -1, tries: 0, bad: null, talk: '', talkT: 0, damp: false, anim: null, shown: null, calm: 0, photos: [], ids: [], won: [], over: false, endT: 0, seq: 0 };
  const back = new Again(2, 1), seen = [];
  // ---- the customers
  const next = () => {
    g.shown = null; g.bad = null; g.calm = 0.5; g.gain = 0; g.steps = 0; g.tries = 0; g.open = ''; g.sel = -1; g.talk = ''; g.talkT = 0; g.anim = null;
    const once = g.at < steps.length && !g.theatre ? back.due(g.n) : null; g.step = once ? { kind: 'extra', ids: [once.idea], id: once.id } : steps[g.at]; if (!g.step) { g.phase = 'over'; g.over = true; g.result = outcome(); return; } if (!once) g.at += 1;
    if (g.step.kind === 'door') { g.phase = 'door'; g.door = { part: 0, age: 0 }; say(g, S.STAGE_SAYS.door); return; }
    g.task = null; if (g.step.kind === 'trial') g.task = S.trialTask(level, wall, rnd); for (const id of g.step.ids || []) if (!g.task && !(four && id !== g.step.ids[0] && seen.includes(id))) g.task = S.makeTask(id, wall, rnd);
    if (g.step.kind === 'customer') seen.push(g.task.id); g.h = S.hairOf(g.task); g.who = folk[g.seq++ % folk.length]; g.phase = 'work'; say(g, g.task.text);
  };
  /** Level 4: the director comes in; the second press shows the new room and its two tools. */
  const onDoor = () => { if (g.door.age < 0.8) return; g.door.age = 0; if (!g.door.part) { g.door.part = 1; g.theatre = true; g.tools = S.toolsOf(4, true); say(g, S.STAGE_SAYS.wear); } else { g.door = null; next(); } };
  const outcome = () => (four ? { goal: g.firsts >= S.NEED4, clean: g.firsts === TOTAL, skill: g.neat >= S.NEAT4 && !helper, helper } : { goal: g.right >= S.NEED && g.firsts >= S.NEED_FIRST, clean: g.firsts === S.CUSTOMERS, skill: g.neat >= S.NEED_NEAT && !helper, helper });
  // wet hair that nobody wanted wet is a rule of the salon, not English: the first time in a visit the customer only says so, it is no try; an actor
  // without any painted face the same
  const mirror = () => {
    if (!b.free()) return; g.open = ''; if (!g.steps) { b.speakUp('Please do something first!', true); return; }
    const bad = S.check(g.task, g.h); if (bad && bad.id === 'damp' && !g.damp) { g.damp = true; b.speakUp('My hair is still wet. Dry it, please!', true); return; }
    if (g.theatre && bad && bad.id === 'paint' && !g.h.paint && !g.h.smear && !g.bare) { g.bare = true; b.speakUp('I still look like me! Paint my face, please!', true); return; }
    const scored = g.step.kind === 'customer', firstLook = !g.tries, end = !bad || !firstLook || !bad.fix, neat = !bad && g.steps <= g.task.plan.length; g.tries += 1; g.talk = '';
    const list = !bad ? (four && !g.theatre ? [S.SOLVED[g.task.scene]] : firstLook ? (g.theatre ? S.READY : S.HAPPY) : S.MENDED) : null, line = list ? list[(g.n * 2 + g.seq) % list.length] : bad.line; g.bad = bad || (end ? null : g.bad); let gain = 0;
    if (end && scored) {
      g.n += 1; g.ids.push(g.task.id); g.photos.push({ who: g.who, h: g.h, ok: !bad, first: !bad && firstLook, dress: g.task.role || '' }); if (!bad) { g.right += 1; if (firstLook) g.firsts += 1; if (neat) g.neat += 1; const p = firstLook ? S.PAY.first : S.PAY.mended; g.score += p; gain = p + (neat ? S.PAY.neat : 0); if (firstLook) g.won.push(...gifts(g.h)); } else back.missed(g.n, g.task.id, g.task.id);
    } else if (end && g.step.kind === 'extra' && !bad) { back.mended(g.step.id); gain = S.PAY.extra; }
    g.pts += gain; g.gain = gain; g.shown = { ok: !bad, last: end, line, neat, way: !!bad && end, counts: end && scored, min: !bad ? 1.4 : end ? 2.6 : 1.6, t: Math.min(9, Math.max(!bad ? (four ? 3.8 : 2.4) : end ? 6 : 3.2, readTime(line) + (bad && end ? 3 : 0))) }; say(g, line, 0.9);
  };
  // ---- hands
  const b = bench(g, { mirror, hold: four, line: () => g.task.text });
  g.hear = () => again(g);
  // "Chưa hiểu" (ui/arcade.js): the wish at the top, with what the customer says in the mirror
  g.whyLine = () => (g.door ? g.line : g.task && g.phase === 'work' ? [g.shown ? g.shown.line : g.talkT > 0 && g.talk ? g.talk : g.bad ? g.bad.line : '', g.task.text] : '');
  g.info = () => `${Math.min(g.n + (g.over || g.door || (g.shown && g.shown.counts) ? 0 : 1), TOTAL)}/${TOTAL} · ✔ ${g.firsts} · ${g.pts}đ`;
  g.key = (code) => {
    if (g.over) { if (g.endT > 1.8 && /Enter|Space/.test(code)) g.endT = 99; return; } if (g.door) { if (ENTER(code) || code === 'Space') onDoor(); return; } if (g.phase !== 'work' || skip(g) || b.hold(code, () => g.key(code))) return; b.key(code);
  };
  g.click = (x, y) => {
    if (g.over) { if (g.endT > 1.8) g.endT = 99; return; } if (g.door) { if (inBox(x, y, HEAR_HIT)) again(g); else onDoor(); return; } if (g.phase !== 'work') return; if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (skip(g) || b.hold({ x, y }, () => g.click(x, y))) return; b.click(x, y);
  };
  g.update = (dt) => {
    rest(g, dt); if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; } if (g.door) { g.door.age += dt; return; } b.tick(dt);
    if (!g.shown || !wane(g, dt)) return; if (g.shown.last) next(); else { g.shown = null; g.calm = Math.max(g.calm, 0.4); g.line = g.task.text; if (four) g.sel = -1; }
  };
  g.done = () => (g.over && g.endT > 5 ? { id: 'salon', score: g.score, right: g.right, asked: TOTAL, ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, study: 'reading', unlock: g.won, text: `Beauty Salon: ${g.right} of ${TOTAL} customers went home happy!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => (four ? ideaLate(4, c, t) : idea(level, c, t)); return g;
}

// ================================================================ level 5: opening night (23/12, turn 145)
// g.phase: 'work' (the make-up room), 'play' (the curtain is open), 'over'. g.cast: the actors with everything the child has done to each of them; g.h, g.steps,
// g.tries, g.bad belong to the one in front of the mirror. The page can be opened again and again, also during the play.
const OWN = ['task', 'h', 'who', 'steps', 'tries', 'bad'];
function nightGame(rnd, { grade = 6, level = 5, st = null, helper = false, first = false } = {}) {
  const [pick] = pickFresh(S.nightsFor(grade).map((id) => ({ id })), 1, st || {}, rnd), night = S.makeNight(pick.id, rnd), folk = mixed(LADIES.map((_, i) => i), rnd), missed = new Set();
  const g = { title: '🎭 Beauty Salon', help: 'Đọc trang giấy: R mở lại bao nhiêu lần cũng được. ↑ ↓ hoặc bấm vào hình: chọn diễn viên nào trước cũng được. Dụng cụ: phím 1–7, giơ gương: Space. Trang giấy không nói tới thì để nguyên! Nước làm trôi mặt vẽ, nên làm tóc trước. Rồi màn kéo lên.', tap: true, look: 'hairdresser', hostName: 'Ruby', music: 'jazz',
    levelRow: S.LEVELS[4], level, tools: S.toolsOf(5), wall: null, helper, total: S.customersOf(5), theatre: true, phase: 'work', night: null, trial: false, cast: [], cur: 0, page: false, pageT: 0, reads: 0, news: null, newsDone: false, added: null, play: null, lineOk: false, step: { kind: 'customer' }, n: 0, right: 0, firsts: 0, neat: 0, score: 0, pts: 0, gain: 0, task: null, h: null, who: 0, steps: 0, tries: 0, bad: null, damp: false, open: '', pots: [], sel: -1, talk: '', talkT: 0, anim: null, shown: null, calm: 0, photos: [], ids: [], won: [], over: false, endT: 0, toSay: '' };
  const me = () => g.cast[g.cur], store = () => { const a = me(); if (a) for (const k of OWN) a[k] = g[k]; }, focus = (i) => { store(); g.cur = i; const a = me(); for (const k of OWN) g[k] = a[k]; g.open = ''; g.pots = []; g.anim = null; g.talk = ''; g.talkT = 0; g.line = g.night.text; };
  const setUp = (n, trial) => { g.night = n; g.trial = trial; g.step = { kind: trial ? 'trial' : 'customer' }; g.cast = n.cast.map((a, i) => ({ role: a.role, task: a.task, h: S.hairOf(a.task), who: folk[(trial ? 5 : 0) + i], steps: 0, tries: 0, bad: null, state: '', mended: '' })); g.damp = false; g.bare = false; g.cur = 0; g.task = null; const a = me(); for (const k of OWN) g[k] = a[k]; g.sel = -1; open(true); };
  /** The page. The first time it is read aloud; later only R reads it. */
  const open = (aloud = false) => { g.page = true; g.pageT = 0; g.reads += 1; b.drop(); g.open = ''; g.line = g.night.text; if (aloud) g.toSay = g.line; }, shut = () => { if (g.pageT > 0.6) { g.page = false; g.calm = 0.2; g.line = g.play ? g.play.line : g.night.text; } };
  const choose = (i) => { const a = g.cast[i]; if (!a || i === g.cur || !b.free()) return; if (a.state && !g.added) { b.speakUp(`The ${a.role} is ready for the stage.`); return; } focus(i); }, stepTo = (d) => { const n = g.cast.length; let k = g.cur; for (let j = 0; j < n; j++) { k = (k + d + n) % n; if (!g.cast[k].state || g.added) break; } choose(k); };
  const mirror = () => {
    if (!b.free()) return; g.open = ''; if (!g.steps) { b.speakUp('Please do something first!', true); return; } if (g.added) { mirrorAdded(); return; } const bad = S.check(g.task, g.h); if (bad && bad.id === 'damp' && !g.damp) { g.damp = true; b.speakUp('My hair is still wet. Dry it, please!', true); return; }
    if (g.theatre && bad && bad.id === 'paint' && !g.h.paint && !g.h.smear && !g.bare) { g.bare = true; b.speakUp('I still look like me! Paint my face, please!', true); return; }
    const a = me(), firstLook = !g.tries, end = !bad || !firstLook || !bad.fix, neat = !bad && g.steps <= g.task.plan.length, own = !g.trial && !a.mended; g.tries += 1; g.talk = ''; g.bad = bad; let gain = 0; const line = bad ? bad.line : (firstLook ? S.READY : S.MENDED)[(g.n + g.cur) % 3];
    if (end) {
      a.ok = !bad; if (own) { g.n += 1; g.ids.push(a.role); if (!bad) { g.right += 1; if (firstLook) g.firsts += 1; if (neat) g.neat += 1; const p = firstLook ? S.PAY.first : S.PAY.mended; g.score += p; gain = p + (neat ? S.PAY.neat : 0); if (firstLook) g.won.push(...gifts(g.h)); } if (bad || !firstLook) missed.add(night.id); }
      else if (a.mended && !bad) gain = S.PAY.rescue;
    }
    g.pts += gain; g.gain = gain; g.shown = { ok: !bad, last: end, line, neat, way: !!bad && end, counts: end && own, min: !bad ? 1.2 : end ? 2.6 : 1.6, t: Math.min(9, Math.max(!bad ? 3 : end ? 6 : 3.2, readTime(line) + (bad && end ? 3 : 0))) }; say(g, line, 0.9);
  };
  // ---- the new line: when all four are ready, the director adds a sentence about one of them. The child finds out who it is and what is missing.
  const addLine = (round = 1) => { store(); if (round > 1) night.add = night.more; for (const a of g.cast) { if (a.role === night.add[0]) a.h = { ...a.h, prop: null }; Object.assign(a, { was: a.h, steps: 0, tries: 0, bad: null }); } g.h = me().h; g.steps = 0; g.tries = 0; g.bad = null; g.added = { round, tries: 0, line: night.add[2] }; g.news = { kind: 'line', round, i: g.cur, line: night.add[2], age: 0 }; say(g, `${round > 1 ? S.STAGE_SAYS.added2 : S.STAGE_SAYS.added} ${night.add[2]}`); };
  const mirrorAdded = () => {
    const a = me(), line = S.addedFault(night, a.role, g.h, a.was), n = g.added; n.tries += 1; const end = !line || n.tries > 1, gain = line ? 0 : S.PAY.rescue; if (line) { g.h = a.was; g.steps = 0; } if (line && end) { store(); focus(g.cast.findIndex((x) => x.role === night.add[0])); g.h = S.apply({ ...me().was, prop: null }, `prop:${night.add[1]}`).h; g.steps = 1; }
    g.pts += gain; g.gain = gain; const says = !line ? 'Yes! That new line was about me.' : end ? 'It was about me. Ruby has helped me now.' : line; g.shown = { ok: !line, last: end, line: says, neat: !line, way: false, counts: false, min: end ? 1.4 : 1.6, t: Math.max(3.2, readTime(says)) }; say(g, says, 0.9);
  };
  const b = bench(g, { mirror, hold: true, line: () => g.night.text });
  const after = () => {
    const last = g.shown.last; g.shown = null; g.calm = 0.5; g.sel = -1; if (!last) { g.line = g.night.text; return; } if (g.added) { store(); for (const a of g.cast) if (a.role !== night.add[0]) a.h = a.was; focus(g.cur); if (g.added.round < 2) addLine(2); else curtain(); return; } me().state = me().ok ? 'ok' : 'no'; store(); if (g.trial) { setUp(night, false); return; } if (trouble()) return;
    const n = g.cast.length; for (let k = 1; k <= n; k++) { const i = (g.cur + k) % n; if (!g.cast[i].state) { focus(i); return; } } addLine();
  };
  // ---- the accident: somebody who was ready comes back wet, or with leaves in her hair
  const trouble = () => {
    if (g.newsDone || g.n < 2) return false; const can = g.cast.map((a, i) => ({ i, kinds: a.state === 'ok' ? S.ACCIDENTS.filter((k) => S.canHappen(k.id, a.task)) : [] })).filter((x) => x.kinds.length); if (!can.length) return false; g.newsDone = true;
    const best = can.filter((x) => g.cast[x.i].h.style !== 'plain'), { i, kinds } = (best.length ? best : can)[Math.floor(rnd() * (best.length || can.length)) % (best.length || can.length)], kind = kinds[Math.floor(rnd() * kinds.length) % kinds.length], a = g.cast[i], r = S.accident(kind.id, a.task, a.h);
    Object.assign(a, { h: r.h, task: { ...a.task, plan: r.plan }, steps: 0, tries: 0, bad: null, state: '', mended: kind.id }); g.news = { i, kind: kind.id, line: kind.text(a.role), age: 0 }; say(g, g.news.line); return true;
  };
  const closeNews = () => { if (g.news.age < 0.9) return; const { i, kind } = g.news; g.news = null; g.calm = 0.5; if (kind === 'line') { g.night = { ...night, text: g.night.text.replace(' In the end,', ` ${night.add[2]} In the end,`) }; g.line = night.add[2]; return; } const a = g.cast[i]; g.cur = i; for (const k of OWN) g[k] = a[k]; g.open = ''; g.sel = -1; g.anim = null; g.talkT = 0; g.line = g.night.text; };
  // ---- the play: g.play.beats one after the other; the one that asks waits for the last line
  const curtain = () => {
    g.phase = 'play'; g.open = ''; const beats = [{ kind: 'open', line: S.STAGE_SAYS.open }], odd = new Set(); night.play.forEach(([role, line], i) => { const a = g.cast.find((x) => x.role === role); if (!a.ok && !odd.has(role)) { odd.add(role); beats.push({ kind: 'line', role, line: S.STAGE_SAYS.joke.replace('{role}', role), joke: true }); } beats.push({ kind: 'line', role, line, last: i === night.play.length - 1 }); });
    const lastRole = night.play[night.play.length - 1][0]; beats.push({ kind: 'ask', role: lastRole, line: S.forgotLine(lastRole) }); g.play = { beats, k: -1, t: 0, line: '', sel: -1, wrong: [], said: '', tries: 0, note: '' }; advance();
  };
  const advance = () => { const p = g.play; p.k += 1; p.t = 0; const s = p.beats[p.k]; if (!s) { g.phase = 'over'; g.over = true; g.result = { goal: g.firsts >= S.NEED5, clean: g.firsts === g.total && g.lineOk, skill: g.neat >= S.NEAT5 && !helper, helper }; g.line = S.STAGE_SAYS.bravo; return; } p.line = s.line; say(g, s.line, 0.95); };
  const timeOf = (s) => (s.kind === 'open' ? 3.2 : Math.min(9, Math.max(2.4 + s.line.split(' ').length * 0.32, readTime(s.line) + 0.8)));
  const whisper = (i) => {
    const p = g.play, s = p.beats[p.k], line = night.says[i]; if (!line || s.kind !== 'ask' || p.t < 0.6 || p.wrong.includes(i) || p.said) return; p.sel = i; p.tries += 1; const ok = line === night.end;
    if (ok || p.tries > 1) { if (ok) { g.lineOk = p.tries === 1; g.pts += g.lineOk ? S.PAY.line : S.PAY.line2; } p.said = night.end; if (!g.lineOk) missed.add(night.id); p.beats.push({ kind: 'line', role: s.role, line: night.end, end: true, told: !ok }, { kind: 'line', role: night.after[0], line: night.after[1], end: true }, { kind: 'bow', line: S.STAGE_SAYS.bravo }); advance(); return; }
    p.wrong.push(i); p.note = S.STAGE_SAYS.wrong; p.sel = -1; p.noteT = 0; say(g, p.note, 0.95);
  };
  const go = () => { const p = g.play, s = p.beats[p.k]; if (s.kind === 'ask' || p.t < 0.6) return; advance(); };
  // ---- hands
  g.hear = () => { if (g.over || !g.night) return; if (g.page || g.shown || g.news || (g.play && g.play.beats[g.play.k].kind !== 'ask')) again(g); else { g.calm = 0; open(); } };
  // "Chưa hiểu" (ui/arcade.js): the page of the play only while it is open; else what is said at the top
  g.whyLine = () => {
    const { page, news, play, shown: sh, night: N } = g; if (!N) return ''; if (page) return g.pageT > 0 || g.reads > 1 ? N.text : ''; if (news) return news.line; if (play) return play.note && play.beats[play.k].kind === 'ask' ? play.note : play.beats[play.k].line; const a = g.cast && g.cast[g.cur]; if (!a) return '';
    return [sh ? sh.line : g.bad ? g.bad.line : '', g.bad && g.bad.mark ? S.sentenceOf(N.text, g.bad.mark) : g.added ? g.added.line : a.mended ? 'Look at me now! Can you get me ready again?' : `I'm the ${a.role}. What does the page say about me?`];
  };
  g.info = () => (g.trial ? 'Làm thử' : g.play || g.over ? `Đêm diễn · ✔ ${g.firsts}` : `${Math.min(g.n + (g.shown && g.shown.counts ? 0 : 1), g.total)}/${g.total} · ✔ ${g.firsts}`) + (g.pts ? ` · ${g.pts}đ` : '');
  g.key = (code) => {
    const enter = ENTER(code) || code === 'Space'; if (g.over) { if (g.endT > 1.8 && enter) g.endT = 99; return; } if (g.page) { if (enter || code === 'Backspace') shut(); return; } if (g.news) { if (enter) closeNews(); return; }
    if (g.play) { const p = g.play, i = pickIndex(code, 3), d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[code]; if (p.beats[p.k].kind !== 'ask') { if (enter) go(); return; } if (i >= 0) whisper(i); else if (d) p.sel = p.sel < 0 ? (d > 0 ? 0 : 2) : (p.sel + d + 3) % 3; else if (enter && p.sel >= 0) whisper(p.sel); return; }
    if (skip(g) || b.hold(code, () => g.key(code))) return; if (!g.open && (code === 'ArrowUp' || code === 'ArrowDown')) { stepTo(code === 'ArrowUp' ? -1 : 1); return; } b.key(code);
  };
  g.click = (x, y) => {
    if (g.over) { if (g.endT > 1.8) g.endT = 99; return; } if (g.page) { if (inBox(x, y, HEAR_HIT)) again(g); else shut(); return; } if (g.news) { if (inBox(x, y, HEAR_HIT)) again(g); else closeNews(); return; }
    if (g.play) { const ask = g.play.beats[g.play.k].kind === 'ask'; if (inBox(x, y, HEAR_HIT)) { g.hear(); return; } if (!ask) { go(); return; } const i = [0, 1, 2].findIndex((k) => inBox(x, y, NIGHT_AT.say(k))); if (i >= 0) whisper(i); else if (inBox(x, y, NIGHT_AT.page2)) open(); return; }
    if (skip(g)) return; if (inBox(x, y, NIGHT_AT.page)) { g.hear(); return; } if (b.hold({ x, y }, () => g.click(x, y))) return; if (!g.open || y < 248) { const i = g.cast.findIndex((_, k) => inBox(x, y, NIGHT_AT.actor(k))); if (i >= 0) { choose(i); return; } } b.click(x, y);
  };
  g.update = (dt) => {
    if (g.toSay) { say(g, g.toSay); g.toSay = ''; } if (g.over) { g.endT += dt; return; } if (g.page) { g.pageT += dt; return; } rest(g, dt); if (g.news) { g.news.age += dt; return; }
    if (g.play) { const p = g.play, s = p.beats[p.k]; p.t += dt; if (p.note) p.noteT += dt; if (s.kind !== 'ask' && p.t > timeOf(s)) advance(); return; } b.tick(dt); if (g.shown && wane(g, dt)) after();
  };
  g.done = () => (g.over && g.endT > 6 ? { id: 'salon', score: g.score, right: g.right, asked: g.total, ...g.result, pts: g.pts, seen: [night.id], miss: [...missed], study: 'reading', unlock: g.won, text: `Opening night: ${g.right} of ${g.total} actors were ready for the stage!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => ideaLate(5, c, t); g.script = night; setUp(first ? S.trialNight() : night, first); return g;
}
export const MAP = { title: 'Beauty Salon', look: 'hairdresser', music: 'lofi', scene };
