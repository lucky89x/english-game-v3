// (22/12, turn 141) Fairy Games, the deeper game: the board (docs/KE_HOACH_MINI_GAME_SAU.md, 2.8). The rules and the sentences are in
// core/deep/fairygames.js, the pictures and the boxes to press in fairygames_art.js. A visit is a list of stages (g.plan, data of stagesOf): the race,
// two events, in level 3 also the programme and an announcement, then today's news. Level 4: the race, three sheets of the referee, the news (on a first visit one unscored try of the referee comes before the race). Level 5:
// the captain's list, two events, the news about a friend, two events, the last race, the medals. Reading g.stage after the last stage gives null and is safe.
import { painter, mapScene, IDEA, MOVE2, READY, LANE, PEGS, MUSH, STEP4, HATBOX, ROW4, GO, NEWS3, LINES, PRINT } from './fairygames_art.js';
import { RULE3, WHISTLE, CALL2, WHY3, SEE, TEAM4, SEAT4, TEAM3, SEAT2, START, STAND3, STEPS3 } from './fairygames_art2.js';
import * as S from '../../core/deep/fairygames.js';
import { Again, pickFresh } from '../../core/levels.js';
import { flowTiles, stepTile, HEAR_HIT } from '../levels.js';
import { inBox, prizeNote, hold, skip, wane, rest, say, again } from '../landgames.js';
import { readTime } from '../speech.js';
import { pickIndex } from '../../core/keys.js';

const RUN = 1.1, AIM_AUTO = 4, NEAR_MIDDLE = 0.24, LAST = 'That is the last gate. After it, run to the finish!', FROM_HEAD = 'Now do what the order said!';
const MOVE = { ArrowUp: 'jump', KeyW: 'jump', ArrowDown: 'crawl', KeyS: 'crawl', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' }, STEP = { ArrowUp: 'jump', KeyW: 'jump', ArrowDown: 'bow', KeyS: 'bow', ArrowLeft: 'clap', KeyA: 'clap', ArrowRight: 'spin', KeyD: 'spin' };
/** What the card before a stage says. */
const INTRO = { race: ['The Race', 'Do this gate, and remember the order for the next one!'], before: ['The Race', 'First, run the race yourself. Then you are the referee!'], forks: ['Two Ways', 'Choose a way, and keep the order in your head!'], toss: ['Ring Toss', 'Find the right peg, then throw your ring!'], hop: ['Mushroom Hop', 'Read to the end, and then hop!'], dance: ['Fairy Dance', 'Read to the end, and then dance!'], hats: ['Hat Game', 'I have hidden a ring. Which hat is it under?'], plan: ['The Programme', 'Choose two events for this afternoon!'], report: ['Today\'s News', 'Tell everybody what you did today!'], ref: ['The Referee', 'Read the three rules, then watch the runner!'], team: ['The Golden Cup', 'Flora\'s team has 9 points. Can your team get 10?'], swap: ['News!', 'Something has happened to your team!'], final: ['The Last Race', 'The sun is going down, and everybody is watching!'], medals: ['The Medals', 'Who gets gold, and who gets silver?'] };
const HELP = { race: 'Thẻ nói về cổng KẾ TIẾP: đọc và nhớ. Cổng trước mặt làm theo lệnh vừa đọc lúc nãy: phím ↑ nhảy, ↓ bò, ← → rẽ, hoặc bấm nút.', forks: 'Chọn đường (phím 1, 2). Đọc lệnh, nhớ rồi bấm Space. Thẻ gập lại, con làm theo trí nhớ: ↑ nhảy, ↓ bò, ← → rẽ.', toss: 'Đọc hết câu, chọn cọc (phím 1–4 hoặc bấm vào cọc), rồi bấm Space khi vòng ở giữa.', hop: 'Đọc hết câu rồi nhảy lên các cây nấm đúng thứ tự: phím 1–4 hoặc bấm vào nấm.', dance: 'Đọc hết câu rồi nhảy múa: ← vỗ tay, ↑ nhảy, ↓ cúi chào, → xoay, hoặc bấm nút.', hats: 'Đọc hết câu rồi mở một chiếc mũ: phím 1–4 hoặc bấm vào mũ.', plan: 'Chọn hai trò (phím 1–4 hoặc bấm vào dòng), rồi bấm Go (Space). Có trò đóng cửa, có trò trùng giờ: đọc ghi chú!', news: 'Nghe thông báo rồi chọn trò con còn vào được: phím 1–3 hoặc bấm vào biển.', report: 'Bấm vào chữ để điền chỗ trống (mũi tên và Enter). Bấm vào dòng để sửa. Xong thì bấm Print (Space).', ref: 'Đọc luật rồi bấm Space. Xem bạn chạy. Luật nào bị phạm: phím 1–3 hoặc bấm vào luật đó. Không phạm: phím 4. Xem lại: phím 5.', team: '↑↓ chọn bạn, phím 1–4 chọn trò cho bạn ấy (hoặc bấm). Đủ người thì bấm Go (Space).', swap: 'Đọc lời mới. ↑↓ chọn bạn, phím 1–2 giao trò (hoặc bấm). Vừa ý thì bấm Go (Space).', final: 'Đọc hai lệnh, nhớ rồi bấm Space. Thẻ gập lại, con làm theo trí nhớ: ↑ nhảy, ↓ bò, ← → rẽ.', medals: 'Đọc câu, rồi chọn bạn được vàng trước, bạn được bạc sau: phím 1–3 hoặc bấm vào bạn ấy.' };
/** The seconds a sentence needs, also when nobody reads it aloud. */
const readIn = (s) => Math.max(readTime(s), s.split(' ').length * 0.45);
/** The best points of each event, from the save. */
const recordsOf = (st) => { const e = st && typeof st.ev === 'object' && st.ev ? st.ev : {}; return Object.fromEntries(S.EVENTS.map((k) => [k, Number.isFinite(e[k]) && e[k] > 0 ? Math.min(999, Math.floor(e[k])) : 0])); };

export function deepGame(rnd = Math.random, { grade = 6, level = 1, st = null, helper = false, first = false, guest = false } = {}) {
  const row = S.LEVELS[level - 1], TIME = (grade >= 8 ? 9 : 10) + (helper ? 3 : 0), pool = (ids, k) => pickFresh(ids.map((id) => ({ id })), k, st || {}, rnd).map((x) => x.id), best = recordsOf(st);
  const g = { title: '🧚 Fairy Games', help: '', music: 'chiptune', learn: 'listening', tap: true, look: 'fairy', hostName: 'Bluebell', levelRow: row, helper, best, paper: st && Array.isArray(st.news) ? st.news.filter((s) => typeof s === 'string' && s.length < 110).slice(0, 3) : [],
    plan: [...(first && level === 3 ? [{ st: 'news', trial: true, n: 0 }] : first && level > 3 ? [{ st: level === 4 ? 'ref' : 'team', trial: true, n: 0 }] : []), ...S.stagesOf(level)], si: -1, stage: null, phase: 'start', n: 0, right: 0, pts: 0, gain: 0, marks: [], ra: null, ev: null, q: null, got: [], sel: [], peg: -1, aim: null, fly: null, shown: null, calm: 0, quiet: 0, left: 0, limit: TIME, wait: 0, over: false, endT: 0, result: null };
  const rule = () => { const s = g.stage || (g.si < 0 ? g.plan[0] : null), k = !s ? (level === 5 ? 'medals' : 'report') : s.st === 'race' ? (s.final ? 'final' : s.forks ? 'forks' : 'race') : s.st === 'event' ? s.ev : s.st; g.help = `${HELP[k]} Phím R: nghe lại. ${prizeNote('fairygames', guest)}`; return k; };
  const log = { race: [], short: 0, events: [], toss: { n: 0, ok: 0 }, hop: { n: 0, ok: 0, wet: 0 }, dance: { n: 0, ok: 0 }, hats: { n: 0, ok: 0 }, closed: '', ref: { n: 0, ok: 0, green: 0, asked: 0, why: 0 } }, seen = new Set(), lost = new Set(), skill = { race: 0, short: 0, plan: 0, why: 0, mate: 0 }; g.log = log;
  let back = null, evs = null;
  // ---- points
  const mark = (ok, id, again2 = true) => { g.n += 1; g.marks.push(ok ? 'right' : 'wrong'); if (ok) g.right += 1; if (id) { seen.add(id); if (!ok) { lost.add(id); if (back && again2) back.missed(g.n, id, id); } } }, earn = (p) => { g.pts += p; g.gain = p; };
  const show = (o, min, max = 6) => { g.shown = { ...o, ...hold(min, o.line, max) }; say(g, o.line, 0.85); }, clock = (s, limit = TIME) => { g.quiet = readIn(s) + 2; g.left = g.limit = limit; };
  // ---- the stages
  const next = () => {
    g.si += 1; g.stage = g.plan[g.si] || null; g.shown = null; g.calm = 0.4; g.gain = 0; g.q = g.aim = g.fly = null; g.peg = -1; g.got = []; back = new Again(2, 1); const k = rule();
    if (!g.stage) { g.phase = 'over'; g.over = true; g.result = outcome(); return; } if (g.stage.st === 'news') { startNews(); return; } if (g.stage.mate !== undefined) { startMate(); return; } if (g.stage.trial) { if (g.stage.st === 'ref') startRef(); else startTeam(); return; } g.phase = 'intro'; g.intro = INTRO[level === 4 && k === 'race' ? 'before' : k]; g.wait = Math.max(2.2, readIn(g.intro[1]) + 0.6); say(g, g.intro[1]);
  };
  const begin = () => { g.calm = 0.4; const s = g.stage.st; if (s === 'race') startRace(); else if (s === 'event') startEvent(); else if (s === 'plan') startPlan(); else if (s === 'ref') startRef(); else if (s === 'team') startTeam(); else if (s === 'swap') startSwap(); else if (s === 'medals') startMedals(); else startReport(); };
  const outcome = () => ({ goal: g.right >= S.NEED, clean: g.right >= S.TOTAL - 1, skill: (level === 1 ? skill.race >= S.RACE : level === 2 ? skill.short >= S.SHORT_NEED : level === 3 ? skill.plan >= 2 : level === 4 ? skill.why >= 2 : skill.mate >= S.MATES) && g.right >= S.NEED && !helper, helper });
  // ---- the race. Level 1 and 3: a chain of gates, the card is always one gate ahead. Level 2: legs with a choice, the card is folded away.
  const startRace = () => {
    const forks = !!g.stage.forks, N = g.stage.n, warm = S.runIds(level, grade, 'warm'), all = S.runIds(level, grade), some = pool(all, N), hard = pool(S.runIds(level, grade, 'pair'), N), legs = [], used = []; let last = null;
    const make = (ids) => { const r = S.makeRun(ids, { last: forks ? null : last, used, rnd }); if (!forks) { last = r.gates[0]; used.push(last.thing); } return r; }, ways = S.LANES.map((_, i) => i).sort(() => rnd() - 0.5);
    for (let i = first && level < 3 ? -1 : 0; i < N; i++) legs.push({ trial: i < 0, ...(g.stage.final ? { run: make([hard[i % hard.length], ...hard]) } : forks ? { ways: [make([hard[Math.max(0, i) % hard.length], ...hard]), make(i < 1 ? [warm[i + 1], ...warm] : [some[i], ...some])], signs: S.LANES[ways[Math.max(0, i) % ways.length]] } : { run: make(i < 1 ? [warm[(i + 1 + Math.floor(rnd() * 2)) % 2], ...warm] : [some[i - 1], ...some]) }) });
    g.phase = 'race'; g.ra = { forks, legs, leg: 0, gate: 0, mode: '', t: 0, need: RUN, card: '', did: '', to: null, pass: false, make: (id) => make([id, ...all]) }; startLeg();
  };
  const legNow = () => g.ra.legs[g.ra.leg], gateNow = () => { const l = g.ra && legNow(); return l && l.run ? l.run.gates[g.ra.gate] || null : null; }; g.gateNow = gateNow;
  const startLeg = () => { const ra = g.ra, l = legNow(); ra.gate = 0; ra.t = 0; ra.did = ''; g.gain = 0; g.calm = Math.max(g.calm, 0.45); if (ra.forks && !l.run) { ra.mode = 'choose'; g.wait = 15; say(g, l.trial ? 'Just a try: which way do you want to go?' : 'Which way do you want to go?'); return; } ra.mode = 'read'; ra.card = l.run.text; clock(ra.card); say(g, ra.card); };
  const choose = (i) => { const l = legNow(); l.run = l.ways[i]; l.short = i === 0; if (l.short) log.short += 1; startLeg(); g.calm = 0.3; };
  /** Off to a gate: to = [leg, gate]. She runs for at least RUN seconds, longer when the card is not read yet; a press makes her hurry. pass: the gate was opened for her. */
  const run = (to, need, pass = false) => { const ra = g.ra; ra.mode = 'run'; ra.t = 0; ra.to = to; ra.need = Math.max(RUN, need); ra.pass = pass; g.calm = 0.5; }, hurry = () => { const ra = g.ra; if (ra.t > RUN - 0.3) ra.need = Math.min(ra.need, ra.t + 0.3); };
  const arrive = () => {
    const ra = g.ra; [ra.leg, ra.gate] = ra.to; ra.t = 0; ra.did = ''; g.calm = 0.25; g.gain = 0; if (ra.leg >= ra.legs.length) { endRace(); return; } ra.mode = 'gate';
    if (ra.forks) { ra.card = ''; g.line = FROM_HEAD; clock(FROM_HEAD); return; } const n = ra.legs[ra.leg + 1]; ra.card = n ? n.run.text : LAST; clock(ra.card); say(g, ra.card);
  };
  /** The race is over, or an order that went wrong comes once more. */
  const endRace = () => { const ra = g.ra, a = back.due(g.n); if (!a) { next(); return; } ra.legs.push({ extra: true, id: a.id, run: ra.make(a.id) }); ra.leg = ra.legs.length - 1; startLeg(); };
  const move = (m) => {
    const ra = g.ra, x = gateNow(); if (!ra || ra.mode !== 'gate' || g.shown || !x || (m && !(m in S.OPP && (S.kindOf(x.thing) === 'hurdle') === (m === 'jump' || m === 'crawl')))) return;
    const l = legNow(), ok = m === x.move, more = ok && ra.gate + 1 < l.run.gates.length, unread = Math.max(0, g.quiet - 1.4); ra.did = m; if (!more) l.done = ok; log.race.push({ thing: x.thing, move: x.move, did: m, ok }); if (more) { run([ra.leg, ra.gate + 1], RUN); return; }
    if (l.extra) { if (ok) { back.mended(l.id); lost.delete(l.id); earn(5); } } else if (!l.trial) { mark(ok, l.run.id); if (ok) { earn(l.short ? 20 : 10); skill.race += 1; if (l.short) skill.short += 1; } }
    if (ok && !ra.forks) { run([ra.leg + 1, 0], unread); return; } const why = l.run.marks[ra.gate]; if (!ok) ra.card = l.run.text;
    show({ ok, line: ok ? (l.short || g.stage.final ? 'Two things, and both are right!' : 'Well remembered!') : `The order said: "${why}".`, mark: why }, ok ? 1.6 : 3);
  };
  const afterMove = () => { const ra = g.ra, sh = g.shown, n = ra.legs[ra.leg + 1]; g.shown = null; if (ra.forks) { if (sh.ok) ra.did = ''; if (n) { ra.leg += 1; startLeg(); } else endRace(); return; } ra.card = n ? n.run.text : LAST; if (n) say(g, ra.card); run([ra.leg + 1, 0], n ? readIn(ra.card) + 0.6 : RUN, true); };
  // ---- an event: n tasks, and once more the one that went wrong
  const startEvent = () => { g.shown = null; const { ev } = g.stage, n = g.stage.mate === undefined ? g.stage.n : 1; g.ev = { name: ev, n, i: 0, ids: pool(S.eventIds(ev, grade), n), pts: 0, extra: '' }; log.events.push(ev); task(g.ev.ids[0]); };
  const task = (id) => { g.phase = 'event'; g.q = S.makeTask(g.ev.name, id, rnd); g.got = []; g.peg = -1; g.aim = g.fly = null; g.gain = 0; g.calm = 0.5; clock(g.q.text); say(g, g.q.text); };
  const settle = (ok, at = -1, slow = false) => {
    const e = g.ev, l = log[e.name], why = ok ? null : S.reason(g.q, at), before = g.pts; g.gain = 0; if (e.name !== 'toss' || !slow) l.n += 1; if (ok) l.ok += 1; else if (e.name === 'hop' && !slow) l.wet += 1; const plus = g.fly && g.fly.perfect && ok ? 5 : 0;
    if (e.extra) { if (ok) { back.mended(e.extra); lost.delete(e.extra); earn(5); } } else { mark(ok, g.q.id); if (ok) earn(10 + plus); } e.pts += g.pts - before;
    show({ ok, at, slow, line: ok ? (plus ? 'Right, and what a perfect throw!' : 'Well done!') : why.line, mark: why ? why.mark : '' }, ok ? 1.5 : 3);
  };
  const afterTask = () => { const e = g.ev; g.shown = null; e.i += 1; if (e.i < e.n) { task(e.ids[e.i]); return; } const a = e.extra ? null : back.due(g.n); if (a) { e.extra = a.id; task(a.id); return; } g.best[e.name] = Math.max(g.best[e.name], e.pts); next(); };
  const act = (i) => {      // one press in an event: a peg, a mushroom, a step or a hat
    if (g.phase !== 'event' || g.shown || g.fly || i < 0 || i > 3) return; const q = g.q; if (q.kind === 'toss') { if (g.peg !== i) { g.peg = i; g.aim = { t: 0 }; g.calm = 0.25; } else letGo(); return; } if (q.kind === 'hats') { settle(i === q.a, i); return; }
    g.got.push(q.kind === 'dance' ? S.STEPS[i] : i); g.quiet = Math.max(g.quiet, 1); if (!S.onWay(q, g.got)) settle(false, g.got.length - 1); else if (g.got.length === q.seq.length) settle(true, g.got.length - 1);
  };
  const swing = (t) => Math.sin(t * 3.1 + 1.2); g.swing = swing;
  const letGo = () => { if (!g.aim || g.fly) return; g.fly = { t: 0, perfect: Math.abs(swing(g.aim.t)) < NEAR_MIDDLE, from: swing(g.aim.t) }; };
  // ---- the programme and the announcement (level 3)
  const startPlan = () => { g.phase = 'plan'; g.q = S.makePlan(grade, rnd); g.sel = []; g.cur = 0; const all = [g.q.text, ...g.q.notes.map((n) => n.text)].join(' '); clock(all, 60 + (helper ? 20 : 0)); say(g, all); };
  const toggle = (i) => { if (i < 0 || i > 3 || g.shown) return; const k = g.sel.indexOf(i); if (k >= 0) g.sel.splice(k, 1); else { if (g.sel.length > 1) g.sel.shift(); g.sel.push(i); } g.cur = i; };
  const setOff = (late = false) => {
    if (g.shown || g.sel.length < 2 && !late) return; const q = g.q, ok = S.planRight(q, g.sel), why = ok ? null : S.planReason(q, g.sel), pair = S.inOrder(q, ok ? g.sel : q.good[Math.floor(rnd() * q.good.length) % q.good.length]), name = (i) => q.rows[i].ev, other = [0, 1, 2, 3].find((i) => i !== q.closed && !pair.includes(i)); mark(ok, `plan-${q.notes.find((n) => n.kind === 'close').id}`); if (ok) { earn(10); skill.plan += 1; } else g.gain = 0;
    log.closed = name(q.closed); evs = { P: name(pair[1]), O: name(other), X: name(q.closed) }; const e = g.plan.find((s, i) => i > g.si && s.st === 'event'); if (e) e.ev = name(pair[0]); show({ ok, pair, note: why ? why.note : -1, line: ok ? `Good plan! Let's go to the ${S.EVENT_NAME[name(pair[0])]} first.` : why.line }, ok ? 2 : 4);
  };
  const startNews = () => { const t = g.stage.trial, all = [...S.EVENTS].sort(() => rnd() - 0.5), who = t || !evs ? { P: all[0], O: all[1], X: all[2] } : evs, ids = S.newsIds(grade); g.phase = 'news'; g.q = S.makeNews(who, t ? ids[0] : pool(ids, 1)[0], rnd); clock(g.q.text, TIME + 3); say(g, g.q.text); };
  const visit = (i) => { if (g.shown || i < 0 || i > 2) return; answerNews(g.q.all[i]); }, answerNews = (ev) => { const q = g.q, ok = ev === q.a, why = ok ? null : S.newsReason(q, ev || q.all.find((e) => e !== q.a)); g.gain = 0; if (!g.stage.trial) { mark(ok, q.id); if (ok) { earn(10); skill.plan += 1; } const e = g.plan.find((s, i) => i > g.si && s.st === 'event'); if (e) e.ev = q.a; } show({ ok, at: ev, line: ok ? `Yes! To the ${S.EVENT_NAME[q.a]}!` : why.line, mark: why ? why.mark : '' }, ok ? 1.6 : 3.4); };
  // ---- the referee (level 4): a sheet of rules, a run, the call; in the sheet of Flora also her question
  const startRef = () => {
    const ids = (list) => pool(list, list.length), sheets = g.stage.trial ? [{ ...S.makeSheet([], { one: grade >= 8 ? 'rb6' : 'ra7', broken: [true], who: ['Tom'], rnd }), trial: true }] : S.makeSheets(grade, rnd, ids);
    if (!g.stage.trial) log.events.push('ref', 'why'); g.phase = 'ref'; g.rf = { sheets, si: 0, ri: 0, mode: '', t: 0, total: 0, looks: 0, call: -1, slow: null, q: null }; openSheet();
  };
  const sheetNow = () => g.rf.sheets[g.rf.si], runNow = () => sheetNow().runs[g.rf.ri], runnerName = () => (runNow().who === 'you' ? 'you' : runNow().who); g.sheetNow = sheetNow; g.runNow = runNow;
  const openSheet = () => { const f = g.rf, s = sheetNow(); f.ri = 0; g.shown = null; g.gain = 0; if (s.by === 'Flora' && !f.stormed) { f.stormed = true; f.mode = 'storm'; g.wait = 6; g.calm = 0.6; say(g, 'Stop! I am the referee now, and these are MY rules!'); return; } readRules(); };
  const readRules = () => { const f = g.rf, all = sheetNow().rules.map((r) => r.text).join(' '); f.mode = 'read'; f.t = 0; f.call = -1; f.looks = 0; f.slow = null; g.calm = 0.45; g.gain = 0; clock(f.ri ? '' : all, 40); if (f.ri) say(g, runNow().who === 'you' ? 'Now it is your turn. Be honest!' : `The next runner is ${runNow().who}.`); else say(g, all); };
  const whistle = (from = '') => { const f = g.rf; f.mode = 'run'; f.from = from; f.t = 0; f.total = S.runSteps(sheetNow(), runNow()).total; g.calm = 0.5; };
  const ranOut = () => { const f = g.rf; if (f.from === 'why') { f.mode = 'why'; g.calm = 0.3; g.left = Math.max(g.left, TIME); return; } f.mode = 'call'; f.t = 0; g.calm = 0.25; const s = sheetNow(); g.line = s.rules.length > 1 ? 'Which rule was broken? Or was it fair?' : 'Was the rule broken? Or was it fair?'; clock(g.line, TIME + 8); };
  const lookAgain = () => { const f = g.rf; f.looks += 1; whistle(f.mode); };
  const call = (i) => {
    const f = g.rf, s = sheetNow(), r = runNow(); if (g.shown || i < -1 || i > 3 || (i < 3 && i >= s.rules.length)) return; const ok = S.callRight(r, i), why = ok ? null : S.callReason(s, r, i), k = why ? why.k : r.broken >= 0 ? r.broken : Math.max(0, s.rules.findIndex((x) => x.bait.includes(r.v[x.at]))); f.call = i; g.gain = 0; f.mode = 'call';
    if (!s.trial) { mark(ok, s.rules[k].id, false); s.rules.forEach((x) => seen.add(x.id)); log.ref.n += 1; if (ok) { log.ref.ok += 1; earn(f.looks ? 10 : 15); } if (i === 3) log.ref.green += 1; }
    f.slow = ok ? null : S.partOf(s, r, why.at); show({ ok, call: i, rule: why ? why.k : r.broken, line: ok ? (r.broken < 0 ? 'Right, it was fair! The green flag!' : `Right! ${r.who === 'you' ? 'You were honest:' : 'Rule'} ${r.who === 'you' ? `rule ${r.broken + 1}` : r.broken + 1} was broken.`) : why.line }, ok ? 1.7 : Math.max(3.2, (f.slow[1] - f.slow[0]) / 0.5 + 0.7), 7);
  };
  const afterCall = () => { const f = g.rf, s = sheetNow(); g.shown = null; f.slow = null; if (s.by === 'Flora' && !f.q) { f.q = S.makeWhy(s, runNow(), grade, rnd, f.asked); f.asked = f.q.at; f.mode = 'why'; f.t = 0; g.gain = 0; g.calm = 0.5; log.ref.asked += f.q.kind === 'broken' ? 1 : 0; clock([f.q.text, ...f.q.options].join(' '), TIME + 8); say(g, f.q.text); return; } f.q = null; f.ri += 1; if (f.ri < s.runs.length) { readRules(); return; } f.si += 1; if (f.si < f.sheets.length) openSheet(); else next(); };
  const answerWhy = (i) => { const q = g.rf.q, ok = i === q.a; if (g.shown || i < -1 || i > 2) return; mark(ok, `why-${q.kind}-${sheetNow().rules[Math.max(0, runNow().broken)].id}`, false); g.gain = 0; if (ok) { earn(15); skill.why += 1; log.ref.why += 1; } show({ ok, at: i, line: ok ? (q.kind === 'broken' ? 'Hmm... You are right. That is a good answer!' : 'Oh, really? Sorry, you are right!') : i < 0 ? `Time is up! The answer: "${q.options[q.a]}"` : q.why(i) }, ok ? 1.8 : 3.4); };
  // ---- the captain's list (level 5)
  const openTeam = (q, list) => { g.phase = 'team'; g.tm = { q, list, cur: Math.max(0, q.friends.findIndex((_, i) => !list.includes(i))) }; g.gain = 0; g.calm = 0.5; const all = q.friends.map((f) => f.text).join(' '); clock(all, 75 + (helper ? 25 : 0)); return all; };
  const startTeam = () => { const all = openTeam(S.makeTeam(pool(S.clueIds(grade), S.clueIds(grade).length), grade, rnd, !!g.stage.trial), []); g.tm.list = g.tm.q.evs.map(() => -1); g.tm.cur = 0; if (g.stage.trial) { g.tm.trial = true; } say(g, all); };
  const startSwap = () => { const { q, list } = g.team, rest2 = [q.friends[list[2]], q.friends[list[3]]], w = S.makeSwap(rest2, q.evs.slice(2), grade, rnd); openTeam(w, [...w.list]); g.tm.swap = true; g.tm.cur = w.ill; say(g, w.friends[w.ill].text); };
  const seat = (e) => { const m = g.tm; if (g.shown || e < 0 || e >= m.q.evs.length) return; const f = m.cur, was = m.list.indexOf(f), other = m.list[e]; if (other === f) { m.list[e] = -1; return; } m.list[e] = f; if (was >= 0) m.list[was] = other; if (!m.swap) { const n = m.q.friends.length, free = Array.from({ length: n }, (_, k) => (f + k) % n).find((k) => !m.list.includes(k)); if (free !== undefined) m.cur = free; } };
  const goTeam = (late = false) => {
    const m = g.tm, q = m.q; if (g.shown || (m.list.includes(-1) && !late)) return; m.list.forEach((x, e) => { if (x < 0) m.list[e] = q.friends.findIndex((_, i) => !m.list.includes(i)); });
    if (m.trial) { const bad = q.evs.findIndex((e, i) => !q.friends[m.list[i]].can.includes(e)); show({ ok: bad < 0, bad: bad < 0 ? -1 : m.list[bad], line: bad < 0 ? 'Good, they are happy! Now your real team.' : `Remember the words: "${q.friends[m.list[bad]].mark}"!` }, bad < 0 ? 1.8 : 3); return; }
    const from = m.swap ? 2 : 0; if (!m.swap) g.team = { q, list: [...m.list] }; g.plan.forEach((s) => { if (s.mate >= from) { s.ev = q.evs[s.mate - from]; s.who = q.friends[m.list[s.mate - from]]; } }); show({ ok: true, plain: true, bad: -1, line: 'Your list is ready. Good luck, captain!' }, 1.6);
  };
  const startMate = () => { const { ev, who } = g.stage; g.phase = 'mate'; g.mt = { ev, who, ok: who.can.includes(ev), t: 0 }; g.calm = 0.5; say(g, `${who.animal === 'pip' ? 'Pip' : `The ${who.animal}`} is in the ${S.EVENT_NAME[ev]}!`); };
  const mateDone = () => { const m = g.mt; mark(m.ok, m.who.id, false); g.gain = 0; if (m.ok) { earn(10); skill.mate += 1; } show({ ok: m.ok, line: S.mateLine(m.who, m.ev, m.ok) }, m.ok ? 1.6 : 3); };
  // ---- the medals (level 5)
  const startMedals = () => { const ids = pool(S.medalIds(grade), 3), sp = [...S.SPORTS].sort(() => rnd() - 0.5); g.md = { i: 0, list: ids.map((id, k) => S.makeMedals(id, sp[k], rnd)), won: [] }; medal(); };
  const medal = () => { const m = g.md; g.phase = 'medals'; g.q = m.list[m.i]; m.won = []; g.shown = null; g.gain = 0; g.calm = 0.5; clock(g.q.text, TIME + 5); say(g, g.q.text); };
  const give = (i) => { const m = g.md, q = g.q; if (g.shown || i < 0 || i > 2) return; const a = q.all[i], at = m.won.indexOf(a); if (at >= 0) { m.won.length = at; return; } m.won.push(a); g.quiet = Math.max(g.quiet, 2); if (m.won.length === 2) judge(); };
  const judge = (late = false) => { const m = g.md, q = g.q, ok = !late && m.won[0] === q.seq[0] && m.won[1] === q.seq[1]; mark(ok, q.id, false); g.gain = 0; if (ok) earn(15); show({ ok, line: ok ? 'Right! Everybody is clapping.' : late ? 'Time is up! This is the right order.' : `Look at the words "${q.mark}"!`, mark: q.mark }, ok ? 2 : 3.6); };
  const afterMedal = () => { const m = g.md; m.i += 1; if (m.i < m.list.length) { medal(); return; } g.said = [g.right >= S.NEED ? 'My team won the Golden Cup!' : 'My team came second, and I got a silver medal.']; next(); };
  // ---- today's news
  const startReport = () => { g.phase = 'report'; g.q = S.makeReport(log, grade, rnd, (ids) => pool(ids, ids.length)); g.fill = [-1, -1, -1]; g.cur = 0; g.tile = 0; g.boxes = flowTiles(g.q.tiles, { y: 326, px: 16.5 }); clock(g.q.gaps.map((x) => `${x.before} ${x.after}`).join(' '), 90); say(g, g.q.text); };
  const put = (i) => { if (g.shown || i < 0 || i >= g.q.tiles.length) return; const at = g.fill.indexOf(i); if (at >= 0) { g.fill[at] = -1; g.cur = at; return; } g.fill[g.cur] = i; g.tile = i; const free = [1, 2].map((k) => (g.cur + k) % 3).find((k) => g.fill[k] < 0); if (free !== undefined) g.cur = free; }, clear = (r) => { if (g.shown || r < 0) return; g.cur = r; g.fill[r] = -1; };
  const print = (late = false) => {
    if (g.shown || g.fill.includes(-1) && !late) return; const q = g.q, oks = q.gaps.map((x, k) => q.tiles[g.fill[k]] === x.right), bad = oks.indexOf(false), sum = oks.filter(Boolean).length; oks.forEach((ok, k) => mark(ok, q.gaps[k].id)); g.gain = 0; if (sum) earn(sum * 10); g.said = q.gaps.map((x) => `${x.before} ${x.right} ${x.after}`);
    show({ ok: bad < 0, oks, bad, line: bad < 0 ? 'Every word is true. Print it!' : g.fill[bad] < 0 ? 'Time is up! Read the right words.' : S.gapReason(q.gaps[bad], q.tiles[g.fill[bad]]) }, bad < 0 ? 2.4 : 4.5, 8);
  };
  // ---- hands
  g.hear = () => again(g);
  // "Chưa hiểu" (ui/arcade.js): an order that she has to carry in her head (two gates) is not told again; the report with its gaps
  g.whyLine = () => {
    const { q, ra, rf, phase } = g, sh = g.shown; if (phase === 'race' && ra) return sh ? [legNow().run ? legNow().run.text : '', g.line] : ra.mode === 'choose' ? 'Which way do you want to go?' : ra.forks && ra.mode !== 'read' ? '' : ra.card;
    if (phase === 'report') return q.gaps.map((x) => `${x.before} ___ ${x.after}`); if (phase === 'plan') return [sh ? g.line : '', ...q.notes.map((n) => n.text)]; if (phase === 'event' || phase === 'news') return [q.text, sh ? g.line : ''];
    if (phase === 'ref' && rf.mode !== 'storm') return [sh ? g.line : '', ...(rf.mode === 'why' && rf.q && !sh ? [rf.q.text] : []), ...sheetNow().rules.map((r) => r.text)]; if (phase === 'team') return [sh ? g.line : '', ...g.tm.q.friends.map((f) => f.text)];
    return phase === 'mate' ? [g.line, g.mt.who.text] : phase === 'medals' ? [q.text, sh ? g.line : ''] : g.line;
  };
  // the counter only goes up, also after a first try that is not scored
  let at = 0;
  g.info = () => `${at = Math.max(at, Math.min(S.TOTAL, g.n + (g.over || g.shown ? 0 : 1)))}/${S.TOTAL} · ✔ ${g.right} · ${g.pts} điểm`;
  const yes = (code) => code === 'Space' || code === 'Enter' || code === 'NumpadEnter';
  g.key = (code) => {
    if (g.over || !g.stage || skip(g)) return; const p = g.phase, ra = g.ra;
    if (p === 'intro') { if (yes(code)) begin(); return; }
    if (p === 'race') {
      if (ra.mode === 'choose') { const i = code === 'ArrowLeft' ? 0 : code === 'ArrowRight' ? 1 : pickIndex(code, 2); if (i >= 0) choose(i); } else if (ra.mode === 'read') { if (yes(code)) run([ra.leg, 0], RUN); } else if (ra.mode === 'gate') { if (MOVE[code]) move(MOVE[code]); } else if (yes(code)) hurry();
      return;
    }
    if (p === 'event') { if (g.q.kind === 'toss' && g.peg >= 0) { if (yes(code)) letGo(); else act(pickIndex(code, 4)); } else act(g.q.kind === 'dance' && STEP[code] ? S.STEPS.indexOf(STEP[code]) : g.q.kind === 'dance' ? -1 : pickIndex(code, 4)); return; }
    if (p === 'plan') { if (code === 'ArrowUp' || code === 'ArrowDown') g.cur = (g.cur + (code === 'ArrowUp' ? 3 : 1)) % 4; else if (code === 'Enter' && g.sel.length < 2) toggle(g.cur); else if (yes(code)) setOff(); else toggle(pickIndex(code, 4)); return; }
    if (p === 'news') { visit(pickIndex(code, 3)); return; }
    if (p === 'ref') { const f = g.rf, n = pickIndex(code, 5); if (f.mode === 'storm') { if (yes(code)) readRules(); } else if (f.mode === 'read') { if (yes(code)) whistle(); } else if (f.mode === 'why') { if (n === 3) lookAgain(); else if (n < 3) answerWhy(n < 0 ? -9 : n); } else if (n >= 0 && f.from !== 'why' && (f.mode === 'call' || f.t > 1.2)) { if (n < 3 || (n === 3 && f.mode === 'call')) call(n); else if (f.mode === 'call') lookAgain(); } return; }
    if (p === 'team') { const m = g.tm, k = m.q.friends.length; if (code === 'ArrowUp' || code === 'ArrowDown') m.cur = (m.cur + (code === 'ArrowUp' ? k - 1 : 1)) % k; else if (yes(code)) goTeam(); else seat(pickIndex(code, m.q.evs.length)); return; }
    if (p === 'mate') return; if (p === 'medals') { if (code === 'Backspace') g.md.won.pop(); else give(pickIndex(code, 3)); return; }
    if (code === 'Space') print(); else if (code === 'Enter' || code === 'NumpadEnter') { if (g.fill.includes(-1)) put(g.tile); else print(); } else if (code === 'Backspace' || code === 'Delete') { const k = g.fill[g.cur] >= 0 ? g.cur : [0, 1, 2].map((d) => (g.cur + 2 - d) % 3).find((d) => g.fill[d] >= 0); if (k !== undefined) clear(k); } else g.tile = stepTile(g.boxes, g.tile, code);
  };
  g.click = (x, y) => {
    if (g.over || !g.stage) return; if (inBox(x, y, HEAR_HIT)) { again(g); return; } if (skip(g)) return; const p = g.phase, ra = g.ra, find = (list) => list.findIndex((b) => inBox(x, y, b));
    if (p === 'intro') begin();
    else if (p === 'race') { if (ra.mode === 'choose') { const i = find(LANE); if (i >= 0) choose(i); } else if (ra.mode === 'read') { if (inBox(x, y, READY)) run([ra.leg, 0], RUN); } else if (ra.mode === 'gate') { const i = find(MOVE2), h = S.kindOf(gateNow().thing) === 'hurdle'; if (i >= 0) move(h ? ['jump', 'crawl'][i] : ['left', 'right'][i]); } else hurry(); }
    else if (p === 'event') { const k = g.q.kind; if (k === 'toss' && g.peg >= 0) { const i = find(PEGS); if (i >= 0) act(i); else if (y > 150) letGo(); } else act(find(k === 'toss' ? PEGS : k === 'hop' ? MUSH : k === 'hats' ? HATBOX : STEP4)); }
    else if (p === 'plan') { if (inBox(x, y, GO)) setOff(); else toggle(find(ROW4)); } else if (p === 'news') visit(find(NEWS3));
    else if (p === 'ref') { const f = g.rf; if (f.mode === 'storm') readRules(); else if (f.mode === 'read') { if (inBox(x, y, WHISTLE)) whistle(); } else if (f.mode === 'why') { if (inBox(x, y, SEE)) lookAgain(); else { const i = find(WHY3); if (i >= 0) answerWhy(i); } } else if (f.from !== 'why' && (f.mode === 'call' || f.t > 1.2)) { const i = find(RULE3); if (i >= 0) call(i); else if (f.mode === 'call') { if (inBox(x, y, CALL2[0])) call(3); else if (inBox(x, y, CALL2[1])) lookAgain(); } } }
    else if (p === 'team') { const m = g.tm, i = find(m.q.friends.length === 4 ? TEAM4 : TEAM3); if (i >= 0 && i < m.q.friends.length) m.cur = i; else if (inBox(x, y, START)) goTeam(); else seat(find(m.q.evs.length === 4 ? SEAT4 : SEAT2)); }
    else if (p === 'mate') return; else if (p === 'medals') { const i = find(STAND3), j = find(STEPS3); if (i >= 0) give(i); else if (j >= 0 && j < g.md.won.length) g.md.won.length = j; }
    else if (inBox(x, y, PRINT)) print(); else { const i = find(g.boxes); if (i >= 0) put(i); else clear(find(LINES)); }
  };
  // ---- the clock: nothing is counted before a sentence can have been read to its end
  g.update = (dt) => {
    rest(g, dt); if (g.phase === 'start') { next(); return; } if (g.over) { g.endT += dt; return; } const p = g.phase, ra = g.ra;
    if (g.shown) { if (!wane(g, dt)) return; if (p === 'race') afterMove(); else if (p === 'event') afterTask(); else if (p === 'ref') { afterCall(); } else if (p === 'mate') startEvent(); else if (p === 'medals') afterMedal(); else next(); return; }
    if (p === 'intro') { g.wait -= dt; if (g.wait <= 0) begin(); return; }
    if (p === 'race') { ra.t += dt; if (ra.mode === 'run') { if (ra.t >= ra.need) arrive(); return; } if (ra.mode === 'choose') { g.wait -= dt; if (g.wait <= 0) choose(1); return; } }
    if (p === 'mate') { g.mt.t += dt; if (g.mt.t > 1.7) mateDone(); return; } if (p === 'ref') { const f = g.rf; if (f.mode === 'storm') { g.wait -= dt; if (g.wait <= 0) readRules(); return; } if (f.mode === 'run') { f.t += dt; if (f.t >= f.total) ranOut(); return; } }
    if (g.fly) { g.fly.t += dt / 0.55; if (g.fly.t >= 1) settle(g.peg === g.q.a, g.peg); return; } if (g.aim) { g.aim.t += dt; if (g.aim.t > AIM_AUTO) letGo(); return; }
    if (g.quiet > 0) { g.quiet -= dt; return; } g.left -= dt; if (g.left > 0) return;
    if (p === 'race') { if (ra.mode === 'read') run([ra.leg, 0], RUN); else move(''); } else if (p === 'event') settle(false, g.got.length ? g.got.length : -1, true); else if (p === 'plan') setOff(true); else if (p === 'news') answerNews(''); else if (p === 'ref') { if (g.rf.mode === 'read') whistle(); else if (g.rf.mode === 'why') answerWhy(-1); else call(-1); } else if (p === 'team') goTeam(true); else if (p === 'medals') judge(true); else print(true);
  };
  g.done = () => (g.over && g.endT > 2.4 ? { id: 'fairygames', score: g.right, right: g.right, asked: S.TOTAL, ...g.result, pts: g.pts, seen: [...seen], miss: [...lost], keep: { ev: { ...g.best }, news: g.said || g.paper }, text: `Fairy Games: ${g.right} of ${S.TOTAL} points!` } : null);
  rule(); const art = painter(g); g.draw = (c, w, h, t) => art(c, t); g.ideaPic = (c, t) => IDEA[level - 1](c, t);
  return g;
}

/** The level map: the race track of the fairy island. */
export const MAP = { title: '🧚 Fairy Games', look: 'fairy', music: 'chiptune', scene: mapScene };
