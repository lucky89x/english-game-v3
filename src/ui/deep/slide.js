// (22/12, turn 142) Snow Slide, the deeper game: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.12). The rules and the sentences are in core/deep/slide.js, the
// pictures in ui/deep/slide_art.js. Here: what the hands do, how the sledge moves, what counts.
//
// One number runs through everything: g.pos, the way the sledge has come. Things on the slope stand at `at`, a gate at g.pos + g.d. Between two gates the
// child skis freely; when the last thing is behind her the next gate comes into sight with its sentence and nothing else is on the snow. Two speeds, chosen
// by the child: the slow one gives time to read (reading time + 2 s before the gate starts to come, then 6 s), the fast one doubles crystals and gates but
// leaves only reading time + 3 s. A gate counts as a fast one only when she was fast from its first word on and did not brake.
//
// Levels 4-6 (turn 145) are the same ride with something on the sledge. There every gate waits (THINK seconds more than the reading), also for a fast child.
//   4 the sledge taxi: g.pax sits in the basket for two forks; between them she says something about the speed (g.wish), that is the skill star.
//   5 the load: g.load is what the sledge carries now; a gate brings the next change (q.load), a cloth hides it until the sledge is through.
//   6 the night with the Yeti: who speaks decides; three times he stands in the way and the child talks to him.
// A step of the kind 'ask' (packing the load, talking to the Yeti) is a question with three big answers while the sledge stands still: g.ask.
import * as S from '../../core/deep/slide.js';
import { Again, pickFresh } from '../../core/levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { HEAR_HIT } from '../levels.js';
import { readTime } from '../speech.js';
import { painter, ideaPics, mapScene } from './slide_art.js';
import { latePics } from './slide_art2.js';

export const LX = [130, 280, 430], SLOW = 175, FAST = 290, SPACE = 150, FIRST = 330, GATE_FAR = 470, GATE_NEAR = 330, JUMP = 235, UP = { x: 494, y: 402, w: 60, h: 54 }, DOWN = { x: 494, y: 462, w: 60, h: 54 }, GO_TIME = 1.1, HOME_ROWS = 11, THINK = { 4: 6, 5: 7, 6: 5 }, ASK_WAIT = 60;
const CRASH = 5, GATE_PTS = 10, MENDED = 5, AIR = 3, ASK_PTS = 10, PLEASED_PTS = 5, LISTEN = 3.6;
/** The three answers of a question: a row of pictures (packing) or lines one under the other (talking). */
export const askBoxes = (kind) => [0, 1, 2].map((i) => (kind === 'pack' ? { x: 34 + i * 168, y: 206, w: 156, h: 190 } : { x: 70, y: 334 + i * 62, w: 420, h: 54 }));
/** The seconds a sentence needs, also when nobody reads it aloud. */
const readIn = (s) => Math.max(readTime(s), s.split(' ').length * 0.45);

const RIDE = 'phím ← → (hoặc bấm vào làn) rồi bấm Go! (Space)', HELP = {
  4: `Xem ba biển báo, lái vào đường hợp với CẢ câu của khách: ${RIDE}. Khách chê tốc độ: ↑ nhanh hơn, ↓ chậm lại. Sai mất một tim.`,
  5: `Hàng sau lưng con thay đổi: tính lại rồi lái vào cổng đủ cao, đủ rộng, đủ chắc: ${RIDE}. Một thùng cao 1 m, rộng 1 m. Sai mất một tim.`,
  6: `Olaf nói thật, Yeti nói ngược. Lái vào cổng đúng: ${RIDE}. Yeti chặn đường thì chọn câu (1, 2, 3) để ông ấy làm điều con muốn. Sai cổng mất một tim.`,
};

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
  const row = S.LEVELS[level - 1], late = level > 3, far = level === 5 ? 400 : GATE_FAR, kinds = late ? [] : S.gatePlan(level, rnd), lanes = S.laneBag(rnd), count = (k) => kinds.filter((x) => x === k).length, pool = (ids, k) => pickFresh(ids.map((id) => ({ id })), k, st || {}, rnd).map((x) => x.id);
  const text = late ? [] : pool(S.senseIds(level, grade), count('sense')), form = pool(S.formIds(), count('form')), pics = late ? [] : S.pictureIds(level, grade), some = pool(pics, pics.length), queue = Array.from({ length: count('picture') }, (_, i) => some[i % some.length]);
  if (level === 1) { const easy = S.mixed(text.slice(0, 3), rnd); text.splice(0, 3, ...easy); }
  let box = null;
  /** The steps of the levels 4-6: the same three runs of four gates, with a question here and there. */
  function later() {
    const run = (i) => (i % S.RUN ? [] : [{ kind: 'run', run: i / S.RUN }]);
    if (level === 4) return S.passengers(grade, pool, rnd).flatMap((p, n) => [0, 1].flatMap((part) => [...run(n * 2 + part), { kind: 'gate', what: 'fork', part, pax: p, make: () => S.rideGate(p.id, part, { a: lanes[n * 2 + part], rnd }) }]));
    if (level === 5) { box = S.loadPlan(grade, pool, rnd); const packs = S.packPlan(grade, pool, rnd); return box.plan.flatMap((k, i) => [...run(i), ...(i % S.RUN ? [] : [{ kind: 'ask', task: S.packTask(packs[i / S.RUN]) }]), { kind: 'gate', what: k, make: () => S.loadGate(S.nextLoad(k, box, g.load, grade, rnd), g.load, { a: lanes[i], rnd }) }]); }
    const talks = pool(S.talkIds(grade), 3); return S.yetiPlan(grade, pool, rnd).flatMap((id, i) => [...run(i), ...(i % S.RUN === 3 ? [{ kind: 'ask', task: S.talkTask(talks[(i - 3) / S.RUN], rnd) }] : []), { kind: 'gate', what: id, make: () => S.yetiGate(id, { a: lanes[i], rnd }) }]);
  }
  const steps = [...(first ? [{ kind: 'gate', trial: true, make: () => trial() }] : []), ...kinds.flatMap((k, i) => [...(i % S.RUN ? [] : [{ kind: 'run', run: i / S.RUN }]), { kind: 'gate', what: k, make: () => S.makeGate(k === 'form' ? form.shift() : k === 'sense' ? text.shift() : queue.shift(), { a: lanes[i], rnd }) }]), ...(late ? later() : []), { kind: 'home' }];
  const g = { title: '🛷 Snow Slide', help: `${late ? HELP[level] : 'Đọc HẾT câu rồi lái xe vào cổng hợp với câu: phím ← → (hoặc bấm vào làn). Chắc rồi thì bấm Go! (Space). Giữa hai cổng: nhặt pha lê, tránh đá. ↑ lướt nhanh (điểm gấp đôi, ít giờ đọc hơn), ↓ chậm lại. Sai mất một tim.'} ${prizeNote('slide', guest)}`,
    music: 'race', learn: 'reading', tap: true, look: 'fisher', hostName: 'Olaf', levelRow: row, grade, phase: 'start', step: null, stepAt: 0, run: 0, rush: false, lane: 1, x: LX[1], pos: 0, v: 0, pace: 0, items: [], last: 0, gate: null, d: 0, left: 0, limit: 1, quiet: 0, age: 0, brave: false, passed: null,
    n: 0, right: 0, fastRight: 0, hearts: S.HEARTS, closed: false, marks: [], pts: 0, gems: 0, purse: 0, runGems: 0, shown: null, toast: null, calm: 0, jumpAt: -999, armed: false, hop: 0, crash: 0, events: [], home: false, endT: 0, over: false, helper, t: 0,
    level, friend: box ? S.stowaway(box.stow) : '', pax: null, wish: null, pleased: 0, load: level === 5 ? { ...S.LOAD0 } : null, ask: null, asked: 0, road: null, lead: 0, trace: [], shadow: level === 6 && st && Array.isArray(st.ghost) && st.ghost.length === S.GATES && st.ghost.every((x) => Number.isFinite(x) && x >= 0) ? st.ghost : null };
  const back = new Again(2), seen = [], tell = (what, o = {}) => { g.events.push({ what, ...o }); if (g.events.length > 30) g.events.shift(); };
  const trial = () => (level === 4 ? S.rideGate('v0', 0, { a: 0, rnd }) : level === 5 ? S.loadGate('c1', g.load, { a: 2, rnd }) : level === 6 ? S.yetiGate('y1', { a: 2, rnd, plain: true }) : level === 1 ? S.wordGate('s0', { a: 0, rnd }) : S.pictureGate([level === 2 ? 'p0' : 'q1'], { a: 2, rnd }));
  // ---- the steps of a visit
  const ski = (n, rich = false, lead = FIRST) => {
    const from = g.pos + lead, rows = S.slopeRows(rnd, { level: late ? (rnd() < 0.6 ? 3 : 2) : level, n, lane: g.lane, rich }); g.phase = 'ski'; g.gate = null; g.ice = [];
    g.items = rows.flatMap((r, i) => r.items.map((x) => ({ ...x, at: from + i * SPACE + (x.plus ? 45 : 0), x: LX[x.lane], w: rnd() * 6, gone: false }))); rows.forEach((r, i) => { const a = from + i * SPACE - 75, b = a + SPACE, old = g.ice[g.ice.length - 1]; if (r.ice) { if (old && old[1] === a) old[1] = b; else g.ice.push([a, b]); } }); g.last = from + (rows.length - 1) * SPACE + 60;
  };
  /** Another task with the idea of one that went wrong, in the levels 4-6. */
  const mend = (idea) => (level === 4 ? S.rideGate(S.samePassenger(idea, grade, seen, rnd), 0, { rnd }) : level === 6 ? S.yetiGate(idea, { rnd }) : (() => { const all = S.loadIds(grade, idea).filter((id) => S.canChange(id, g.load)), fresh = all.filter((id) => !seen.includes(id)), list = fresh.length ? fresh : all; return S.loadGate(list.length ? list[Math.floor(rnd() * list.length) % list.length] : S.nextLoad('one', box, g.load, grade, rnd), g.load, { rnd }); })());
  /** The way between the two forks of a passenger: she says something about the speed. Somebody who wants it slower sits on a sledge that has started fast. */
  const listen = (p) => { g.pace = p.want === '-' ? 1 : 0; g.toast = null; ski(p.want === '0' ? 5 : 7, false, LISTEN * (g.pace ? FAST : SLOW)); g.wish = { ...p, who: g.pax ? g.pax.who : '', t: 0, from: g.pos + (g.last - g.pos) * 0.55, good: 0, all: 0 }; tell('wish'); say(g, p.line, 0.95); };
  const startAsk = (q) => { g.phase = 'ask'; g.items = []; g.gate = null; g.pace = 0; seen.push(q.id); g.ask = { q, t: 0, wait: q.kind === 'talk' ? 2.3 : 0.2, sel: -1, pick: -1 }; g.askBoxes = askBoxes(q.kind); };
  const answer = (i) => {
    const o = g.ask; if (i < 0 || !o || o.wait > 0 || o.t < 0.5 || o.pick >= 0 || g.calm > 0) return; const q = o.q, ok = i === q.a, line = ok ? q.said : q.why(i).line; o.pick = i; if (ok) { g.asked += 1; earn(ASK_PTS); } if (q.kind === 'pack') pack(ok);
    g.shown = { ask: true, ok, line, why: ok ? null : q.why(i), ...hold(1.4, line, 7) }; g.shown.t = Math.max(g.shown.t, 2.4 + line.split(' ').length * 0.4); tell(ok ? 'asked' : 'oops', { gain: ok ? ASK_PTS : 0, kind: q.kind }); say(g, line, 0.9);
  };
  /** Whatever the child chose: the load leaves as it should be packed. */
  const pack = () => { g.load = { ...S.PACKS[g.ask.q.a], kg: 40 + 10 * Math.floor(rnd() * 5) }; };
  /** What comes after a gate or a card: the next step, a card between two runs, or the way home. A missed idea comes back first. */
  const next = () => {
    if (g.closed && steps[g.stepAt] && steps[g.stepAt].kind === 'run') g.stepAt = steps.length - 1;      // no hearts left: this run to its end, then home
    const s = steps[g.stepAt], due = g.step && !g.step.extra && s && (late ? s.kind === 'run' || (s.kind === 'gate' && !s.part) : s.kind !== 'home') ? back.due(g.n) : null; if (due) { g.step = { kind: 'gate', extra: true, id: due.id, make: () => (late ? mend(due.idea) : S.makeGate(S.sameIdea(due.idea, level, grade, seen, rnd), { rnd })) }; ski(g.pace ? 7 : 4); return; }
    g.step = s; g.stepAt += 1; if (!s) { g.phase = 'over'; g.over = true; g.result = outcome(); return; }
    if (s.kind === 'home') { g.home = true; tell('home'); ski(HOME_ROWS, true); return; } if (s.kind === 'gate') { if (s.part) listen(s.pax); else ski(g.pace ? 7 : 4); return; } if (s.kind === 'ask') { startAsk(s.task); return; }
    g.run = s.run; if (!g.run) { tell('run'); next(); return; } g.phase = 'card'; g.items = []; g.shown = { card: true, was: g.marks.slice((g.run - 1) * S.RUN, g.run * S.RUN), gems: g.runGems, min: 1.2, t: 6 }; g.runGems = 0;
  };
  const startGate = () => {
    const q = g.step.make(); if (g.wish) judge(); if (level === 4) { g.pace = 0; if (!g.step.part) { g.pax = { id: q.id, who: q.who }; tell('on', { who: q.who, guest: !g.step.trial && !g.step.extra }); } } g.gate = q; g.phase = 'gate'; g.items = []; g.age = 0; g.d = far; g.brave = g.pace === 1 && !late; g.toast = null; g.passed = null; g.rush = false; if (!g.step.trial && !g.step.part) seen.push(q.id);
    const read = readIn(q.text), more = helper ? 2 : 0; g.quiet = g.brave ? 0 : read + (THINK[level] || 2) + more; g.wait = Math.max(1, g.quiet); g.left = g.limit = g.brave ? read + 3 + more : 6; tell('gate'); say(g, q.text, q.who === 'yeti' ? 0.85 : 0.95);
  };
  /** Was the passenger content with the speed for most of the second half of the way? */
  const judge = () => { const w = g.wish; g.wish = null; const ok = w.all > 0 && w.good / w.all >= 0.5; if (ok) { g.pleased += 1; earn(PLEASED_PTS); } tell('speed', { ok, gain: ok ? PLEASED_PTS : 0 }); };
  const brake = () => { g.pace = 0; if (g.phase !== 'gate' || !g.brave) return; g.brave = false; g.left += 5; g.limit = g.left; tell('brake'); };
  const go = () => { if (g.phase !== 'gate' || g.age < 0.5 || g.calm > 0 || g.rush) return; g.quiet = 0; g.left = Math.min(g.left, GO_TIME); g.rush = true; tell('go'); };
  const earn = (p) => { g.pts = Math.max(0, g.pts + p); };
  const ok0 = (n) => n !== '2', through = () => {
    const q = g.gate, i = g.lane, ok = i === q.a, count = !g.step.trial && !g.step.extra, fast = g.brave; g.rush = false; g.passed = { q, i, ok, at: g.pos }; if (q.load) { g.load = q.load; const u = /^u(\d)([012])$/.exec(q.id); g.stow = u && ok0(u[2]) ? S.stowaway(+u[1]) : u ? '' : g.stow; } if (q.paths) g.road = q.paths[i];
    if (count) { g.n += 1; if (!g.closed) { g.marks.push(ok ? 'right' : 'wrong'); if (ok) { g.right += 1; if (fast) g.fastRight += 1; } else g.hearts -= 1; } g.trace.push(g.pts); if (level === 6 && g.run === 2) g.lead += ok ? -75 : 55; } let gain = 0;
    if (ok) { gain = g.step.trial ? 0 : g.step.extra || g.closed ? MENDED : GATE_PTS * (fast ? 2 : 1); earn(gain); if (g.step.extra) back.mended(g.step.id); g.toast = { q, i, t: 2.2, gain }; if (count) g.trace[g.trace.length - 1] = g.pts; tell('right', { lane: i, gain, fast }); if (late) { bye(q, true); if (!g.toast.say && !(steps[g.stepAt] && steps[g.stepAt].part && !g.step.extra)) say(g, q.full, 1); } else say(g, q.full, 1); next(); if (g.phase === 'card') g.shown.wait = 1.6; return; }
    const why = q.why(i), heart = count && !g.closed, end = heart && g.hearts === 0; if (count) back.missed(g.n, level === 4 || level === 5 ? q.idea : q.id, q.id); if (end) g.closed = true; g.phase = 'stuck'; g.pace = 0; g.v = 0; g.shown = { ok: false, i, q, why, line: why.line, end, counts: count, ...hold(1.8, why.line, 7) }; if (late) { bye(q, false); } g.shown.t = Math.max(g.shown.t, 3 + why.line.split(' ').length * 0.4 + (end ? 2.5 : 0)); tell('wrong', { lane: i, heart }); say(g, why.line, 0.85);
  };
  /** Somebody has something to say after a gate: a passenger who has arrived, the Yeti who is glad (and says that he is not). */
  const bye = (q, ok) => {
    if (level === 4 && (g.step.part || g.step.extra || g.step.trial)) { const both = ok && (!g.step.part || g.half === q.id); if (both && q.bye && !g.step.extra) g.toast.say = { who: q.who, line: q.bye }; g.gone = g.pax; g.pax = null; tell('off', { who: q.who, ok }); }
    if (level === 4 && !g.step.part) g.half = ok ? q.id : ''; if (level === 6 && ok && q.who !== 'olaf') { g.toast.say = { who: 'yeti', line: S.GRUMBLES[g.n % S.GRUMBLES.length] }; } if (g.toast && g.toast.say) { g.toast.t = 3; say(g, g.toast.say.line, 0.95); }
  };
  const skilled = () => (level === 4 ? g.pleased >= S.PLEASED : late ? g.asked === 3 : g.fastRight >= S.FAST_NEED);
  const outcome = () => { const goal = g.right >= S.NEED; return { goal, clean: g.right === S.GATES, skill: skilled() && !helper, helper }; };
  // ---- hands
  const iced = () => g.phase === 'ski' && (g.ice || []).some(([a, b]) => g.pos >= a && g.pos <= b), turn = (dir) => { const to = S.steer(g.lane, dir, iced()); if (to !== g.lane) tell(iced() ? 'slide' : 'turn', { dir }); g.lane = to; };
  const jump = () => { if (g.phase !== 'ski') return; const r = g.items.find((x) => x.kind === 'ramp' && !x.gone && x.at - g.pos < 210 && x.at > g.pos); if (r && r.lane === g.lane) g.armed = true; else if (g.hop <= 0) g.hop = 0.35; };
  g.askBoxes = [];
  g.hear = () => again(g);
  // "Chưa hiểu" (ui/arcade.js): what the passenger, Olaf or the Yeti says, with the answer to a wrong gate
  g.whyLine = () => {
    const sh = g.shown, said = (q) => (q.who === 'both' ? [q.olaf, q.yeti] : [q.text]); if (g.phase === 'gate' && g.gate) return said(g.gate); if (g.phase === 'stuck' && sh) return [sh.line, ...said(sh.q)];
    if (g.phase === 'ask' && g.ask.wait <= 0) return [sh ? sh.line : '', g.ask.q.text]; if (g.phase !== 'ski') return ''; if (g.wish) return g.wish.line; const o = g.toast; return o ? (o.say ? o.say.line : said(o.q)) : '';
  };
  /** The gate she is at. It never goes back, also when two ideas come once more after the card between two runs. */
  let shown = 1; const where = () => { shown = Math.max(shown, Math.min(S.GATES, g.n + (g.over || g.home || g.phase === 'ask' || g.phase === 'card' || (g.phase === 'stuck' && g.shown.counts) || (g.step && g.step.extra) ? 0 : 1))); return shown; };
  g.info = () => `${where()}/${S.GATES} · ✔ ${g.right} · ${g.pts}đ`;
  g.key = (code) => {
    if (g.over) { if (g.endT > 1.8 && /Enter|Space/.test(code)) g.endT = 99; return; } if (!g.step) return; const dir = code === 'ArrowLeft' || code === 'KeyA' ? -1 : code === 'ArrowRight' || code === 'KeyD' ? 1 : 0;
    if (g.phase === 'ask') {
      if (g.shown) { if (/Enter|Space/.test(code)) skip(g); return; } const m = /^(?:Digit|Numpad)([1-3])$/.exec(code), o = g.ask, go1 = dir || (/ArrowUp|KeyW/.test(code) ? -1 : /ArrowDown|KeyS/.test(code) ? 1 : 0);
      if (m) answer(+m[1] - 1); else if (go1) o.sel = o.sel < 0 ? (go1 > 0 ? 0 : 2) : (o.sel + go1 + 3) % 3; else if (/Enter|Space/.test(code) && o.sel >= 0) answer(o.sel); return;
    }
    if (dir) { turn(dir); return; }      // steering is never lost, also while a message is open
    const push = ['Space', 'Enter', 'NumpadEnter'].includes(code); if (g.shown) { if (push && !(g.shown.wait > 0)) skip(g); return; }
    if (code === 'ArrowDown' || code === 'KeyS') brake(); else if (code === 'ArrowUp' || code === 'KeyW') { if (g.phase === 'gate') go(); else if (g.phase === 'ski') g.pace = 1; } else if (push && g.calm <= 0) { if (g.phase === 'gate') go(); else jump(); }
  };
  g.click = (x, y) => {
    if (g.over) { if (g.endT > 1.8) g.endT = 99; return; } if (!g.step) return; if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (g.shown) { if (!(g.shown.wait > 0)) skip(g); return; } if (g.phase === 'ask') { answer(askBoxes(g.ask.q.kind).findIndex((b) => inBox(x, y, b))); return; }
    if (inBox(x, y, UP)) { if (g.phase === 'gate') go(); else g.pace = 1; return; } if (inBox(x, y, DOWN)) { brake(); return; } if (y < 104) return;
    const to = x < 205 ? 0 : x < 355 ? 1 : 2; if (to === g.lane) { jump(); return; } turn(Math.sign(to - g.lane)); if (g.lane !== to && !iced()) turn(Math.sign(to - g.lane));
  };
  // ---- what lies on the snow
  const crash = (x) => { const lost = Math.min(CRASH, g.purse); g.purse -= lost; earn(-lost); g.crash = 0.9; g.pace = 0; g.v = 50; x.gone = true; g.toast = null; tell('crash', { kind: x.kind, lost, lane: x.lane }); };
  const meet = (x) => {
    const near = Math.abs(x.x - g.x) < 48, up = g.pos - g.jumpAt < JUMP, times = g.pace ? 2 : 1;
    if (x.kind === 'crystal') { if (near && !up) { x.gone = true; earn(times); g.purse += times; g.gems += 1; g.runGems += 1; tell('gem', { lane: x.lane, n: times }); } } else if (x.kind === 'air') { if (near && up) { x.gone = true; earn(AIR * times); g.purse += AIR * times; g.gems += 1; g.runGems += 1; tell('air', { lane: x.lane, n: AIR * times }); } }
    else if (x.kind === 'ramp') { if (near) { if (g.armed) { g.jumpAt = g.pos; tell('jump'); } else g.hop = 0.35; } g.armed = false; } else if (near && !up && g.crash <= 0) crash(x);
  };
  const slide = (dt) => {
    const to = g.crash > 0.35 ? 60 : g.pace ? FAST : SLOW; g.v += (to - g.v) * Math.min(1, dt * 3.4); if (g.home && g.pos > g.last - 200) g.v += (110 - g.v) * Math.min(1, dt * 2);
    const was = g.pos; g.pos += g.v * dt; if (g.wish) { const w = g.wish; w.t += dt; if (g.pos > w.from) { w.all += dt; if (g.pace === (w.want === '+' ? 1 : 0)) w.good += dt; } } for (const x of g.items) { if (x.kind === 'penguin') x.x = (LX[x.lane] + LX[x.to]) / 2 + Math.sin(x.w + (x.at - g.pos) * 0.011) * 62; if (!x.met && x.at > was - 1e-6 && x.at <= g.pos) { x.met = true; meet(x); } }
    if (g.pos < g.last) return; if (g.step.kind === 'home') next(); else startGate();
  };
  g.update = (all) => { for (let rest0 = all; rest0 > 1e-6; rest0 -= 0.1) tick(Math.min(0.1, rest0)); };
  const tick = (dt) => {
    g.t += dt; rest(g, dt); if (g.phase === 'start') { g.pos = 0; next(); return; } if (g.over) { g.endT += dt; g.v *= Math.exp(-3 * dt); g.pos += g.v * dt; g.x += (LX[1] - g.x) * Math.min(1, dt * 3); return; }
    for (const k of ['crash', 'hop']) if (g[k] > 0) g[k] -= dt; if (g.toast) { g.toast.t -= dt; if (g.toast.t <= 0) g.toast = null; }
    if (late && g.home) g.lead += ((g.right >= S.NEED ? -110 : 230) - g.lead) * Math.min(1, dt * 0.6);
    if (g.shown && g.shown.wait > 0) { g.shown.wait -= dt; g.v = SLOW * 0.6; g.pos += g.v * dt; return; }
    if (g.shown) { if (!wane(g, dt)) return; g.shown = null; g.v = 40; next(); return; }
    if (g.phase === 'ask') {      // the sledge stops, then the question waits for the child (a minute, for somebody who has gone away)
      const o = g.ask; g.v *= Math.exp(-(o.wait > 0 ? 1.6 : 6) * dt); g.pos += g.v * dt; if (o.wait > 0) { o.wait -= dt; if (o.wait <= 0) { g.toast = null; g.passed = null; tell('question', { kind: o.q.kind }); say(g, o.q.text, 0.95); } return; }
      o.t += dt; if (o.t > ASK_WAIT) { if (o.q.kind === 'pack') pack(); next(); } return;
    }
    g.x += (LX[g.lane] - g.x) * Math.min(1, dt * 11); if (g.phase === 'ski') { slide(dt); return; }
    // the gate: it waits far away until the sentence can have been read, then it comes; the answer is the lane she is in when she goes through
    g.age += dt; if (g.quiet > 0) { const v = (far - GATE_NEAR) / (late ? g.wait : readIn(g.gate.text) + 2 + (helper ? 2 : 0)); g.quiet -= dt; const way = Math.min(v * dt, Math.max(0, g.d - GATE_NEAR)); g.d -= way; g.pos += way; g.v = v; return; }
    const v = g.d / Math.max(0.001, g.left), way = Math.min(g.d, v * dt); g.d -= way; g.pos += way; g.left -= dt; g.v = v; if (g.left <= 0) { g.pos += g.d; g.d = 0; through(); }
  };
  g.done = () => (g.over && g.endT > 6 ? { id: 'slide', score: g.right, right: g.right, asked: Math.min(S.GATES, g.marks.length), ...g.result, pts: g.pts, seen: [...new Set(seen)], miss: back.miss, ...(level === 6 && g.trace.length === S.GATES && g.pts > ((st && st.pts && st.pts[5]) || 0) ? { keep: { ghost: g.trace } } : {}), text: `Snow Slide: ${g.right} of ${S.GATES} gates!` } : null);
  const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => (ideaPics[level - 1] || latePics[level - 4])(c, t);
  return g;
}

export const MAP = { title: '🛷 Snow Slide', look: 'fisher', music: 'race', scene: (c, t) => mapScene(c, t) };
