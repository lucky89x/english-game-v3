// (22/12, turn 141) Fairy Games, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.8), levels 1-5. Pure rules and sentences; the board is
// ui/deep/fairygames.js, the pictures ui/deep/fairygames_art.js.
//
// 14 points a visit, 10 for the prize: the race 4, two events 4 + 3, today's news 3.
//   RACE: every order is given one obstacle EARLY: the card on the board is about the NEXT gate, the gate in front must be done from memory.
//   LEVEL 2: at every fork a short way (one order with two parts, more record points) or a long way (one part). The order is folded away.
//   LEVEL 3: the programme: which events are open, which are at the same time? After the first event an announcement changes the plan.
//   EVENTS: ring toss, mushroom hop, fairy dance, hat game. Each task is a sentence with exactly one answer, and the words that a hasty
//   reader picks out (colours, "tallest", the first verb) lead to a wrong one.
//   TODAY'S NEWS: a report about THIS visit, filled from tiles; the log of the visit decides what is true.
//   LEVEL 4: the referee: three rules, a run of eight seconds, which rule was broken? In the last sheet Flora argues, and one runner is the child.
//   LEVEL 5: the Golden Cup: the captain gives each friend an event, a friend falls ill, all five events against Flora's team, then the medals.
// Later levels: add a row to LEVELS, a plan to stagesOf() and frames to the lists below; nothing else counts levels.
// Every task: { id, text, mark or tests (the words that decide), half(rnd): what somebody does who only picks out the key words }.

export const TITLE = 'Fairy Games', TOTAL = 14, NEED = 10, RACE = 4, REPORT = 3, SHORT_NEED = 3, CALLS = 8, MATES = 4;
export const LEVELS = [
  { en: 'The next gate', vi: 'Nhớ trước một bước', goal: 'Đạt 10 trên 14 điểm', clean: 'Đạt từ 13 điểm trở lên', skill: 'Nhớ đúng cả 4 chặng chạy',
    idea: { en: 'The card tells you about the NEXT gate. Read it, and keep it in your head!', vi: 'Tấm thẻ nói về cổng KẾ TIẾP. Con đọc và nhớ, rồi mới làm cổng trước mặt.' } },
  { en: 'Two ways to go', vi: 'Hai ngả đường', goal: 'Đạt 10 trên 14 điểm', clean: 'Đạt từ 13 điểm trở lên', skill: 'Chạy đúng 3 đường ngắn',
    idea: { en: 'The short way has two gates, and the long way has one. You choose!', vi: 'Đường ngắn có hai cổng, được nhiều điểm hơn. Đường dài có một cổng. Con tự chọn!' } },
  { en: 'The programme', vi: 'Xem lịch, chọn trò', goal: 'Đạt 10 trên 14 điểm', clean: 'Đạt từ 13 điểm trở lên', skill: 'Cả hai lần chọn trò đều đúng',
    idea: { en: 'Choose two events. Read the notes: one is closed, and two are at the same time!', vi: 'Con chọn hai trò. Đọc kỹ ghi chú: có trò đóng cửa, có trò trùng giờ.' } },
  { en: 'The referee', vi: 'Con làm trọng tài', goal: 'Đạt 10 trên 14 điểm', clean: 'Đạt từ 13 điểm trở lên', skill: 'Trả lời đúng cả 2 câu hỏi của Flora',
    idea: { en: 'You are the referee! Read the three rules, watch the run, and find the broken rule.', vi: 'Đọc ba luật, xem bạn chạy, rồi tìm luật bị phạm.' } },
  { en: 'The Golden Cup', vi: 'Đội trưởng đi tranh cúp', goal: 'Đạt 10 trên 14 điểm', clean: 'Đạt từ 13 điểm trở lên', skill: 'Xếp đúng việc cho cả 4 bạn',
    idea: { en: 'You are the captain! Give each friend the right event, and win the cup from Flora\'s team.', vi: 'Xếp cho mỗi bạn một trò hợp, rồi tranh cúp.' } },
];
export const HELPER = { en: 'I will hold up the last order for you, and underline the important words.', vi: 'Tiên Bluebell giơ lại lệnh vừa rồi cho con xem, gạch chân chữ quan trọng và cho thêm thời gian. Con có muốn được giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'mustn\'t:không được|hadn\'t:chưa, đã không|mustn:không được (mustn\'t)|either:cũng (không); một trong hai|neither:không cái nào trong hai|nor:cũng không|clap:vỗ tay; cái vỗ tay|clapping:vỗ tay|bow:cúi chào|bowing:cúi chào|spin:xoay một vòng|spinning:xoay vòng|jumping:nhảy lên|except:trừ|programme:chương trình, lịch|event:trò thi, sự kiện|events:các trò thi, sự kiện|toss:trò ném|unless:trừ khi|otherwise:nếu không thì|asleep:đang ngủ|awake:đang thức|opposite:ngược lại|taller:cao hơn|shorter:thấp hơn, ngắn hơn|tallest:cao nhất|shortest:thấp nhất|peg:cái cọc|pegs:những cái cọc|landed:đã rơi trúng|announcement:thông báo|cancelled:đã bị huỷ|usual:thường lệ|threw:đã ném (throw)|softer:mềm hơn|loudly:thật to|crawled:đã bò|hopped:đã nhảy lò cò|hoped:đã hy vọng|gap:chỗ trống|gaps:những chỗ trống|gate:cổng|gates:những cổng|instead:thay vì|neighbour:hàng xóm|drum:cái trống|none:không cái nào|places:chỗ|full:đầy, hết chỗ|wake:đánh thức|branch:cành cây|rope:sợi dây|fountain:đài phun nước|arrow:mũi tên|blown:đã thổi (blow)|rang:đã rung chuông (ring)|thrown:đã ném (throw)|began:đã bắt đầu (begin)|begun:đã bắt đầu (begin)|spun:đã xoay (spin)|referee:trọng tài|rung:được rung (ring)|beaten:bị đánh bại (beat)|captain:đội trưởng|whistle:tiếng còi, cái còi|blew:đã thổi (blow)|bowed:đã cúi chào|clapped:đã vỗ tay|podium:bục nhận giải|gold:vàng|silver:bạc|bronze:đồng|medal:huy chương|ceremony:lễ trao giải|scored:đã ghi điểm|teammate:đồng đội';
export const NAMES = ['Bluebell', 'Pip', 'Flora', 'Ben', 'Lily', 'Tom', 'Mia', 'Zoe'];

// ---------------------------------------------------------------- small helpers
const pick = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length];
const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const up = (s) => s[0].toUpperCase() + s.slice(1), bandOf = (grade) => (grade >= 8 ? 'B' : 'A'), ALL4 = [0, 1, 2, 3], SIDES = ['left', 'right'];
const cross = (...sets) => sets.reduce((a, b) => a.flatMap((x) => b.map((y) => [...x, y])), [[]]);
const mine = (list, grade) => list.filter((f) => !f.bands || f.bands === bandOf(grade));
export const TIMES = ['never', 'once', 'twice', 'three times', 'four times', 'five times', 'six times'], COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];

// ---------------------------------------------------------------- the race
export const HURDLES = ['rope', 'log', 'branch'], TURNS = ['fountain', 'big tree', 'bridge', 'bell'], SLEEPERS = ['cat', 'frog', 'owl'];
export const OPP = { jump: 'crawl', crawl: 'jump', left: 'right', right: 'left' };
export const BASE = { jump: 'jump over', crawl: 'crawl under', left: 'turn left', right: 'turn right' }, DID = { jump: 'jumped over', crawl: 'crawled under', left: 'turned left', right: 'turned right' };
export const kindOf = (thing) => (HURDLES.includes(thing) ? 'hurdle' : 'turn');
/** One gate: what stands there, the right move, and what can be seen only when she is there: a sleeping animal, a flag, an arrow. */
const gate = (thing, move, facts = {}) => ({ thing, move, animal: '', flag: '', arrow: '', ...facts });
// make({ m, o, th, a, arrow, coin, rnd }): m the right move, o the other one, th the thing, a an animal, arrow the way a sign points, coin true or false.
// Gives { text, gates, marks (one for each gate), half (for each gate the moves a hasty reader could choose from) }.
const one = (text, g, mark, half) => ({ text, gates: [g], marks: [mark], half: [half] });
/** Orders for one gate. warm: plain ones. facts: the picture of the gate decides. */
export const RUNS = [
  { id: 'r1', kind: 'hurdle', warm: true, make: ({ m, th, coin }) => one(`${coin ? up(BASE[m]) : `Please ${BASE[m]}`} the ${th}!`, gate(th, m), coin ? up(BASE[m]) : BASE[m], [m]) },
  { id: 'r2', kind: 'turn', warm: true, make: ({ m, th, arrow }) => one(`Turn ${m} at the ${th}!`, gate(th, m, { arrow }), `Turn ${m}`, [m]) },
  { id: 'r3', bands: 'A', kind: 'hurdle', make: ({ m, o, th }) => one(`Don't ${BASE[o]} the ${th}. ${up(BASE[m])} it!`, gate(th, m), `Don't ${BASE[o]}`, [o, m]) },
  { id: 'r4', bands: 'A', kind: 'turn', make: ({ m, o, th, arrow }) => one(`At the ${th}, don't turn ${o}. Turn ${m}!`, gate(th, m, { arrow }), `don't turn ${o}`, [o, m]) },
  { id: 'r5', kind: 'turn', make: ({ m, o, th, arrow }) => one(`Everybody is turning ${o} at the ${th}, but you must turn ${m}!`, gate(th, m, { arrow }), `but you must turn ${m}`, [o, m]) },
  { id: 'r6', bands: 'A', kind: 'hurdle', only: 'crawl', make: ({ th, a }) => one(`${a === 'owl' ? 'An' : 'A'} ${a} is asleep on the ${th}. Don't jump, or you will wake it!`, gate(th, 'crawl', { animal: a }), 'Don\'t jump', ['jump']) },
  { id: 'r7', bands: 'A', kind: 'turn', facts: true, make: ({ m, o, th, coin }) => one(coin ? `Follow the arrow at the ${th}!` : `Don't follow the arrow at the ${th}: it is wrong!`, gate(th, m, { arrow: coin ? m : o }), coin ? 'Follow the arrow' : 'Don\'t follow', [coin ? m : o]) },
  { id: 'c1', kind: 'hurdle', bands: 'A', facts: true, make: ({ m, o, th, a, coin }) => one(`If there is ${a === 'owl' ? 'an' : 'a'} ${a} on the ${th}, ${coin ? BASE[m] : BASE[o]} the ${th}. If not, ${(coin ? BASE[o] : BASE[m])} it!`, gate(th, m, { animal: coin ? a : '' }), coin ? `If there is ${a === 'owl' ? 'an' : 'a'} ${a}` : 'If not', [m, o]) },
  { id: 'c2', kind: 'turn', bands: 'A', facts: true, make: ({ m, o, th, coin }) => one(`If the flag at the ${th} is red, turn ${coin ? m : o}. If it is blue, turn ${coin ? o : m}!`, gate(th, m, { flag: coin ? 'red' : 'blue' }), coin ? 'is red' : 'is blue', [m, o]) },
  { id: 'b1', bands: 'B', kind: 'hurdle', make: ({ m, o, th }) => one(`You mustn't ${BASE[o]} the ${th}, but you may ${BASE[m]} it.`, gate(th, m), `mustn't ${BASE[o]}`, [o, m]) },
  { id: 'b2', bands: 'B', kind: 'turn', make: ({ m, o, th, arrow }) => one(`Instead of turning ${o} at the ${th}, turn ${m}!`, gate(th, m, { arrow }), `Instead of turning ${o}`, [o, m]) },
  { id: 'b3', bands: 'B', kind: 'hurdle', only: 'crawl', make: ({ th, a }) => one(`The ${a} on the ${th} is asleep, so don't jump over its bed!`, gate(th, 'crawl', { animal: a }), 'don\'t jump', ['jump']) },
  { id: 'c3', bands: 'B', kind: 'hurdle', facts: true, make: ({ m, th, a }) => one(`Jump over the ${th} unless there is ${a === 'owl' ? 'an' : 'a'} ${a} on it. In that case, crawl!`, gate(th, m, { animal: m === 'crawl' ? a : '' }), 'unless', ['jump', 'crawl']) },
  { id: 'c4', bands: 'B', kind: 'turn', facts: true, make: ({ m, o, th, coin }) => one(`Turn ${coin ? m : o} at the ${th} only if the flag is red. Otherwise, turn ${coin ? o : m}!`, gate(th, m, { flag: coin ? 'red' : 'blue' }), coin ? 'only if the flag is red' : 'Otherwise', [m, o]) },
  { id: 'c5', bands: 'B', kind: 'turn', facts: true, make: ({ m, o, th }) => one(`At the ${th}, go the opposite way to the arrow!`, gate(th, m, { arrow: o }), 'the opposite way', [o]) },
];
/** Orders with two parts (the short way of level 2). t2: another thing of the same kind. */
const two = (text, a, b, marks, half) => ({ text, gates: [a, b], marks, half });
export const PAIRS = [
  { id: 'p1', bands: 'A', kind: 'hurdle', make: ({ m, o, th }) => two(`${up(BASE[m])} the first ${th} and ${BASE[o]} the second one!`, gate(th, m), gate(th, o), ['the first', 'the second one'], [[m], [o]]) },
  { id: 'p2', bands: 'A', kind: 'turn', make: ({ m, o, th, arrow }) => two(`Turn ${m} at the first ${th}, then turn ${o} at the second one!`, gate(th, m, { arrow }), gate(th, o, { arrow }), ['at the first', 'at the second one'], [[m], [o]]) },
  { id: 'p3', bands: 'A', kind: 'hurdle', make: ({ m, th, t2 }) => two(`${up(BASE[m])} the ${th} and do the same at the ${t2}!`, gate(th, m), gate(t2, m), [up(BASE[m]), 'do the same'], [[m], [m, OPP[m]]]) },
  { id: 'p4', bands: 'A', kind: 'hurdle', make: ({ m, o, th }) => two(`Don't ${BASE[o]} the first ${th}. ${up(BASE[o])} the second one!`, gate(th, m), gate(th, o), [`Don't ${BASE[o]}`, 'the second one'], [[o], [o]]) },
  { id: 'p5', bands: 'A', kind: 'hurdle', make: ({ m, th, turn, side }) => two(`${up(BASE[m])} the ${th}. At the ${turn}, don't follow the arrow!`, gate(th, m), gate(turn, OPP[side], { arrow: side }), [up(BASE[m]), 'don\'t follow'], [[m], [side]]) },
  { id: 'p6', kind: 'turn', make: ({ m, th, t2, arrow }) => two(`Turn ${m} at the ${th} and do the opposite at the ${t2}!`, gate(th, m, { arrow }), gate(t2, OPP[m], { arrow }), [`Turn ${m}`, 'do the opposite'], [[m], [m]]) },
  { id: 'q1', bands: 'B', kind: 'hurdle', make: ({ m, o, th }) => two(`${up(BASE[o])} the second ${th}, but ${BASE[m]} the first one!`, gate(th, m), gate(th, o), [`${BASE[m]} the first one`, 'the second'], [[o], [m]]) },
  { id: 'q2', bands: 'B', kind: 'turn', make: ({ m, o, th, arrow }) => two(`Before you turn ${o} at the second ${th}, turn ${m} at the first one!`, gate(th, m, { arrow }), gate(th, o, { arrow }), ['at the first one', 'at the second'], [[o], [m]]) },
  { id: 'q3', bands: 'B', kind: 'hurdle', make: ({ m, o, th }) => two(`You must ${BASE[m]} the first ${th}, but you mustn't do that at the second one!`, gate(th, m), gate(th, o), [`must ${BASE[m]}`, 'you mustn\'t do that'], [[m], [m]]) },
  { id: 'q4', bands: 'B', kind: 'hurdle', make: ({ m, o, th, t2 }) => two(`You mustn't ${BASE[o]} either the ${th} or the ${t2}!`, gate(th, m), gate(t2, m), [`mustn't ${BASE[o]}`, 'either'], [[o], [o]]) },
  { id: 'q5', bands: 'B', kind: 'hurdle', make: ({ m, th, turn, side }) => two(`After you have ${DID[m]} the ${th}, go the opposite way to the arrow at the ${turn}!`, gate(th, m), gate(turn, OPP[side], { arrow: side }), [DID[m], 'the opposite way'], [[m], [side]]) },
];
export const runFrame = (id) => RUNS.find((f) => f.id === id) || PAIRS.find((f) => f.id === id);
/** The ids of the race orders of a level. what: 'warm' | 'idea' | 'pair'. */
export function runIds(level, grade, what = 'idea') {
  if (what === 'warm') return ['r1', 'r2']; if (what === 'pair') return mine(PAIRS, grade).map((f) => f.id);
  return mine(RUNS, grade).filter((f) => !f.warm && (level === 1 ? !f.facts || f.id === 'r7' || f.id === 'c5' : level === 3 || level === 4 ? f.facts || f.only : true)).map((f) => f.id);
}
/** One order: the first frame of ids that fits after `last` (the gate before it). Two gates of the same kind side by side never want the same move and are
 *  never the same thing, so somebody who does what the card says NOW is wrong. used: things of the last gates. */
export function makeRun(ids, { last = null, used = [], rnd = Math.random } = {}) {
  for (let k = 0; k < 900; k++) {
    const f = runFrame(ids[Math.floor(k / 60) % ids.length]), list = f.kind === 'turn' ? TURNS : HURDLES, fresh = list.filter((x) => !used.slice(-2).includes(x)), [th, t2] = mixed(fresh.length ? fresh : list, rnd);
    const m = f.only || (f.kind === 'turn' ? pick(SIDES, rnd) : pick(['jump', 'crawl'], rnd)); if (last && kindOf(last.thing) === f.kind && (last.move === m || last.thing === th)) continue;
    const q = f.make({ m, o: OPP[m], th, t2: t2 || list.find((x) => x !== th), a: pick(SLEEPERS, rnd), arrow: pick(SIDES, rnd), coin: rnd() < 0.5, turn: pick(TURNS, rnd), side: pick(SIDES, rnd), rnd });
    return { id: f.id, long: q.gates.length > 1, ...q };
  }
  throw new Error('no order for ' + ids);
}
/** What the two signs at a fork say: [the short way, the long way]. */
export const LANES = [['This way is short, but there are two gates.', 'This way is long, but there is only one gate.'], ['Do you like hard work? Two gates!', 'Take it easy: one gate, but a longer walk.'], ['Two things to remember!', 'Only one thing to remember.'], ['A short way for clever runners: two gates.', 'A long and easy way: one gate.']];

// ---------------------------------------------------------------- the ring toss
export const PEG_COLOURS = ['red', 'blue', 'yellow', 'green'];
const LEAD = ['Throw the ring onto ', 'Your ring must land on ', 'Now for '], col = (pegs, c) => pegs.findIndex((p) => p.colour === c);
const seen1 = (np, tests, keys, text = '') => ({ np, tests, keys, text });
const by = (pegs, up1) => [...ALL4].sort((a, b) => (up1 ? pegs[b].h - pegs[a].h : pegs[a].h - pegs[b].h));
// all(pegs): every sentence of the frame. tests: [words, is it true of peg i]. keys: the pegs a hasty reader would aim at.
export const TOSSES = [
  { id: 't1', bands: 'A', all: (p) => cross(PEG_COLOURS, PEG_COLOURS).map(([x, y]) => { const a = col(p, x), b = col(p, y); return Math.abs(a - b) === 2 && seen1(`the peg between the ${x} one and the ${y} one`, [['between', (i) => i === (a + b) / 2]], [a, b]); }) },
  { id: 't2', bands: 'A', all: () => cross([1, 2], SIDES).map(([n, s]) => seen1(`the ${['', 'second', 'third'][n]} peg from the ${s}`, [[`from the ${s}`, (i) => i === (s === 'left' ? n : 3 - n)]], [s === 'left' ? 3 - n : n])) },
  { id: 't3', all: (p) => cross(PEG_COLOURS, SIDES).map(([x, s]) => { const a = col(p, x), d = s === 'left' ? -1 : 1; return seen1(`the peg just to the ${s} of the ${x} one`, [[`to the ${s} of`, (i) => i === a + d]], [a]); }) },
  { id: 't4', bands: 'A', all: (p) => cross(PEG_COLOURS, [true, false]).map(([x, tall]) => { const list = by(p, tall); return col(p, x) === list[0] && seen1(`the ${tall ? 'tallest' : 'shortest'} peg that isn't ${x}`, [[`isn't ${x}`, (i) => p[i].colour !== x], [tall ? 'tallest' : 'shortest', (i) => i === list[1]]], [list[0]]); }) },
  { id: 't5', bands: 'A', all: (p) => cross(PEG_COLOURS, [true, false]).map(([x, tall]) => { const a = col(p, x); if (a < 1 || a > 2) return null; const w = tall ? 'taller' : 'shorter', best = (p[a - 1].h > p[a + 1].h) === tall ? a - 1 : a + 1; return seen1(`the ${w} one`, [['next to', (i) => Math.abs(i - a) === 1], [`the ${w} one`, (i) => i === best]], [a, a === 1 ? 3 : 0], `Look at the two pegs next to the ${x} one. Choose the ${w} one!`); }) },
  { id: 't6', bands: 'B', all: (p) => cross(PEG_COLOURS, PEG_COLOURS).map(([x, y]) => { const a = p[col(p, x)].h, b = p[col(p, y)].h; return b - a === 2 && seen1(`the peg that is taller than the ${x} one but shorter than the ${y} one`, [[`taller than the ${x} one`, (i) => p[i].h > a], [`shorter than the ${y} one`, (i) => p[i].h < b]], [col(p, x), col(p, y)]); }) },
  { id: 't7', bands: 'B', all: (p) => cross(PEG_COLOURS, SIDES).map(([x, s]) => { const a = col(p, x), d = s === 'left' ? 1 : -1; return seen1(`the peg which has the ${x} one on its ${s}`, [[`on its ${s}`, (i) => i === a + d]], [a, a - d].filter((i) => i >= 0 && i < 4)); }) },
  { id: 't8', bands: 'B', all: (p) => [true, false].map((tall) => { const list = by(p, tall); return seen1(`the second ${tall ? 'tallest' : 'shortest'} peg`, [[`second ${tall ? 'tallest' : 'shortest'}`, (i) => i === list[1]]], [list[0]]); }) },
  { id: 't9', bands: 'B', all: (p) => cross(PEG_COLOURS, PEG_COLOURS, [true, false]).map(([x, y, tall]) => { if (x >= y) return null; const w = tall ? 'taller' : 'shorter', rest = ALL4.filter((i) => p[i].colour !== x && p[i].colour !== y), best = (p[rest[0]].h > p[rest[1]].h) === tall ? rest[0] : rest[1]; return seen1(`the ${w} of the other two`, [[`neither the ${x} peg nor the ${y} one`, (i) => rest.includes(i)], [w, (i) => i === best]], [col(p, x), col(p, y)], `Choose neither the ${x} peg nor the ${y} one, but the ${w} of the other two!`); }) },
];
const hits4 = (d) => ALL4.filter((i) => d.tests.every(([, f]) => f(i)));
/** The fair sentences of a frame for four things: one answer, and not where the key words lead. */
export const fair4 = (list) => list.filter((d) => { if (!d) return false; const h = hits4(d); return h.length === 1 && !d.keys.includes(h[0]); }).map((d) => ({ ...d, a: hits4(d)[0] }));
export function makeToss(id, rnd = Math.random) {
  const f = TOSSES.find((x) => x.id === id);
  for (let k = 0; k < 400; k++) { const cs = mixed(PEG_COLOURS, rnd), hs = mixed([1, 2, 3, 4], rnd), pegs = cs.map((colour, i) => ({ colour, h: hs[i] })), list = fair4(f.all(pegs)); if (list.length) { const d = pick(list, rnd); return { kind: 'toss', id, pegs, text: d.text || `${pick(LEAD, rnd)}${d.np}!`, np: d.np, a: d.a, tests: d.tests, keys: d.keys, half: (r) => pick(d.keys, r) }; } }
  throw new Error('no toss ' + id);
}

// ---------------------------------------------------------------- the mushroom hop
export const HOP_COLOURS = ['red', 'blue', 'yellow', 'purple'];
// make({ cs: the four colours from left to right, a, b, c, d: four different places in mixed order, coin, rnd }) → { text, seq, mark, half (places in the order a hasty reader sees them) } or null
const hop = (text, seq, mark, half) => ({ text, seq, mark, half });
export const HOPS = [
  { id: 'h1', bands: 'A', make: ({ cs, a, b }) => hop(`Hop on the ${cs[a]} mushroom, then on the ${cs[b]} one. Then go back to the one you started on!`, [a, b, a], 'the one you started on', [a, b, 0]) },
  { id: 'h2', bands: 'A', make: ({ cs, a, coin }) => { const l = ALL4.filter((i) => i !== a); return hop(`Hop on every mushroom except the ${cs[a]} one. Go from ${coin ? 'left to right' : 'right to left'}!`, coin ? l : l.reverse(), `except the ${cs[a]} one`, [a, ...l]); } },
  { id: 'h3', bands: 'A', make: ({ cs, a, b, c }) => hop(`Before you hop on the ${cs[b]} mushroom, hop on the ${cs[a]} one. Finish on the ${cs[c]} one!`, [a, b, c], 'Before', [b, a, c]) },
  { id: 'h4', make: ({ cs, coin }) => { const [s, d] = coin ? [0, 1] : [3, -1]; return hop(`Start on the ${cs[s]} mushroom. Hop over the next one, then hop back to the one you missed!`, [s, s + 2 * d, s + d], 'Hop over the next one', [s, s + d, s + 2 * d]); } },
  { id: 'h5', bands: 'A', make: ({ cs, a, b, c }) => hop(`Hop on the ${cs[a]} mushroom last. First hop on the ${cs[b]} one, then on the ${cs[c]} one!`, [b, c, a], 'last', [a, b, c]) },
  { id: 'h6', bands: 'B', make: ({ cs, a, b, c }) => hop(`After the ${cs[a]} mushroom, hop on the ${cs[b]} one. But start with the ${cs[c]} one!`, [c, a, b], `start with the ${cs[c]} one`, [a, b, c]) },
  { id: 'h7', bands: 'B', make: ({ cs, a, b, c }) => hop(`Start on the ${cs[a]} mushroom and finish on the ${cs[c]} one. On the way, hop on the ${cs[b]} one!`, [a, b, c], 'On the way', [a, c, b]) },
  { id: 'h8', bands: 'B', make: ({ cs, coin }) => { const e = coin ? 0 : 3; return hop(`Hop on the two mushrooms in the middle, starting with the one on the right. Then finish on the ${cs[e]} one!`, [2, 1, e], 'the one on the right', [1, 2, e]); } },
  { id: 'h9', bands: 'B', make: ({ cs, a, coin }) => { const l = ALL4.filter((i) => i !== a); return hop(`Hop on every mushroom but the ${cs[a]} one, starting at the ${coin ? 'left' : 'right'} end!`, coin ? l : l.reverse(), `every mushroom but the ${cs[a]} one`, [a, ...l]); } },
  { id: 'h10', bands: 'B', make: ({ cs, a, b, c }) => hop(`Don't hop on the ${cs[a]} mushroom until you have been on the ${cs[b]} one and then the ${cs[c]} one!`, [b, c, a], 'until', [a, b, c]) },
];
export function makeHop(id, rnd = Math.random) {
  const f = HOPS.find((x) => x.id === id);
  for (let k = 0; k < 200; k++) { const cs = mixed(HOP_COLOURS, rnd), [a, b, c, d] = mixed(ALL4, rnd), q = f.make({ cs, a, b, c, d, coin: rnd() < 0.5, rnd }); if (q && String(q.half.slice(0, q.seq.length)) !== String(q.seq)) return { kind: 'hop', id, colours: cs, text: q.text, seq: q.seq, mark: q.mark, half: (r) => (q.half.length > 3 ? q.half.slice(0, 3) : id === 'h1' ? [q.half[0], q.half[1], pick(ALL4.filter((i) => i !== q.half[1]), r)] : q.half) }; }
  throw new Error('no hop ' + id);
}

// ---------------------------------------------------------------- the fairy dance
/** The four steps, on the arrow keys: up, down, left, right. */
export const STEPS = ['jump', 'bow', 'clap', 'spin'], ING = { jump: 'jumping', bow: 'bowing', clap: 'clapping', spin: 'spinning' };
// make({ a, b, c, d: the four steps mixed, frogs 2-3, asleep }) → { text, seq, mark, half }
const dance = (text, seq, mark, half) => ({ text, seq, mark, half });
export const DANCES = [
  { id: 'd1', bands: 'A', make: ({ a, b, c }) => dance(`${up(a)} twice, ${b} once and then ${c}!`, [a, a, b, c], 'twice', [a, b, c]) },
  { id: 'd2', bands: 'A', make: ({ a, b, c, d }) => dance(`Don't ${a}! ${up(b)}, ${c} and then ${d}!`, [b, c, d], `Don't ${a}`, [a, b, c]) },
  { id: 'd3', make: ({ a, b }) => dance(`${up(a)} three times, but ${b} before the last ${a}!`, [a, a, b, a], `before the last ${a}`, [a, a, a, b]) },
  { id: 'd4', bands: 'A', make: ({ a, b }) => dance(`${up(a)} and ${b}. Then do the same again!`, [a, b, a, b], 'do the same again', [a, b]) },
  { id: 'd5', bands: 'A', make: ({ a, b, frogs }) => dance(`${up(a)} once for each frog you can see. Then ${b}!`, [...Array(frogs).fill(a), b], 'once for each frog', [a, b]) },
  { id: 'd6', bands: 'A', make: ({ a, b, c, asleep }) => dance(`If Pip is asleep, ${a}. If he is awake, ${b}. Then ${c} twice!`, [asleep ? a : b, c, c], asleep ? 'is asleep' : 'is awake', [a, b, c]) },
  { id: 'd7', bands: 'B', make: ({ a, b }) => dance(`${up(a)} twice, but ${b} after every ${a}!`, [a, b, a, b], `after every ${a}`, [a, a, b]) },
  { id: 'd8', bands: 'B', make: ({ a, b, c }) => dance(`Instead of ${ING[a]}, ${b} twice. Then ${c}!`, [b, b, c], `Instead of ${ING[a]}`, [a, b, b]) },
  { id: 'd9', bands: 'B', make: ({ a, b, asleep }) => dance(`${up(a)} three times unless Pip is asleep. If he is, ${b} twice!`, asleep ? [b, b] : [a, a, a], 'unless Pip is asleep', asleep ? [a, a, a] : [a, b, b]) },
  { id: 'd10', bands: 'B', make: ({ a, b, c }) => dance(`${up(a)} both before and after you ${b}. Then ${c}!`, [a, b, a, c], 'both before and after', [a, b, c]) },
  { id: 'd11', bands: 'B', make: ({ a, b, frogs }) => dance(`${up(a)} as many times as there are frogs. Then ${b}!`, [...Array(frogs).fill(a), b], 'as many times as there are frogs', [a, b]) },
];
export function makeDance(id, rnd = Math.random) { const [a, b, c, d] = mixed(STEPS, rnd), frogs = 2 + Math.floor(rnd() * 2), asleep = rnd() < 0.5, q = DANCES.find((x) => x.id === id).make({ a, b, c, d, frogs, asleep }); return { kind: 'dance', id, frogs, asleep, text: q.text, seq: q.seq, mark: q.mark, half: () => q.half }; }

// ---------------------------------------------------------------- the magic hats
export const HAT_COLOURS = ['red', 'blue', 'yellow', 'green'], SIGNS = ['star', 'moon', 'flower'];
const isEnd = (i) => i === 0 || i === 3, hat = (h, x) => h.findIndex((q) => q.colour === x);
const big = (h, s) => [s, (i) => h[i].size === s], sign = (h, x, w) => [w, (i) => h[i].sign === x], bare = (h, x, w) => [w, (i) => h[i].sign !== x], ends = (yes, w) => [w, (i) => isEnd(i) === yes];
const clue = (text, tests, keys) => ({ text, tests, keys }), who = (f) => ALL4.filter(f);
// keys: the hats that match the words size, sign and colour without the small words (not, isn't, no, neither).
export const HATS = [
  { id: 'm1', bands: 'A', all: (h) => cross(['big', 'small'], SIGNS).map(([s, x]) => clue(`The ring is under a ${s} hat, but not the one with a ${x}.`, [big(h, s), bare(h, x, 'not the one')], who((i) => h[i].size === s && h[i].sign === x))).filter((d) => d.keys.length === 1) },
  { id: 'm2', bands: 'A', all: (h) => cross(SIGNS, HAT_COLOURS).map(([x, c]) => clue(`There is a ${x} on the hat, and the hat is next to the ${c} one.`, [sign(h, x, x), [`next to the ${c} one`, (i) => Math.abs(i - hat(h, c)) === 1]], who((i) => h[i].sign === x || h[i].colour === c))) },
  { id: 'm3', bands: 'A', all: (h) => HAT_COLOURS.map((c) => clue(`The ring isn't under the ${c} hat, and it isn't next to the ${c} hat.`, [[`isn't under the ${c} hat`, (i) => i !== hat(h, c)], [`isn't next to the ${c} hat`, (i) => Math.abs(i - hat(h, c)) !== 1]], [hat(h, c)])) },
  { id: 'm4', bands: 'A', all: (h) => ['big', 'small'].map((s) => clue(`The hat is ${s}, and it isn't at the end of the row.`, [big(h, s), ends(false, 'isn\'t at the end')], who((i) => h[i].size === s && isEnd(i)))) },
  { id: 'm5', bands: 'A', all: (h) => cross(['big', 'small'], SIGNS).map(([s, x]) => clue(`The hat isn't ${s}, and there is no ${x} on it.`, [[`isn't ${s}`, (i) => h[i].size !== s], bare(h, x, `no ${x}`)], who((i) => h[i].size === s || h[i].sign === x))) },
  { id: 'm6', bands: 'A', all: (h) => cross(HAT_COLOURS, HAT_COLOURS, SIGNS).map(([a, b, x]) => a < b && clue(`Look under the ${a} hat or the ${b} hat. There is no ${x} on the correct one!`, [[`the ${a} hat or the ${b} hat`, (i) => h[i].colour === a || h[i].colour === b], bare(h, x, `no ${x}`)], who((i) => (h[i].colour === a || h[i].colour === b) && h[i].sign === x))) },
  { id: 'n1', bands: 'B', all: (h) => cross(HAT_COLOURS, HAT_COLOURS, SIGNS).map(([a, b, x]) => a < b && clue(`The hat is neither ${a} nor ${b}, and there is no ${x} on it.`, [[`neither ${a} nor ${b}`, (i) => h[i].colour !== a && h[i].colour !== b], bare(h, x, `no ${x}`)], who((i) => h[i].colour === a || h[i].colour === b || h[i].sign === x))) },
  { id: 'n2', bands: 'B', all: (h) => SIGNS.map((x) => clue(`The ring is under a hat which has a ${x} on it but isn't at the end of the row.`, [sign(h, x, `has a ${x}`), ends(false, 'isn\'t at the end')], who((i) => h[i].sign === x && isEnd(i)))) },
  { id: 'n3', bands: 'B', all: (h) => cross(['big', 'small'], SIGNS).map(([s, x]) => clue(`All the ${s} hats are empty, and so is the one with the ${x}.`, [[`All the ${s} hats are empty`, (i) => h[i].size !== s], bare(h, x, 'so is the one')], who((i) => h[i].size === s || h[i].sign === x))).filter((_, k) => h.filter((q) => q.sign === SIGNS[k % 3]).length === 1) },
  { id: 'n4', bands: 'B', all: (h) => cross(HAT_COLOURS, HAT_COLOURS).map(([a, b]) => { if (a === b || h[hat(h, a)].size === h[hat(h, b)].size) return null; const yes = h[hat(h, a)].size === 'big'; return clue(`If the ${a} hat is bigger than the ${b} one, look under it. If it isn't, look under the ${b} one!`, [[yes ? 'is bigger' : 'If it isn\'t', (i) => i === hat(h, yes ? a : b)]], []); }) },
  { id: 'n5', bands: 'B', all: (h) => cross(HAT_COLOURS, ['big', 'small']).map(([c, s]) => clue(`Look at the hats on both sides of the ${c} one. The ring isn't under the ${s} one!`, [[`on both sides of the ${c} one`, (i) => Math.abs(i - hat(h, c)) === 1], [`isn't under the ${s} one`, (i) => h[i].size !== s]], who((i) => h[i].colour === c || Math.abs(i - hat(h, c)) === 1 && h[i].size === s))).filter((_, k) => !isEnd(hat(h, HAT_COLOURS[k >> 1]))) },
];
/** A clue is fair when it fits one hat, every part of it is needed, and the key words alone do not lead there. */
export function fairHats(f, h) {
  return f.all(h).filter((d) => { if (!d) return false; const at = hits4(d); if (at.length !== 1 || (f.id !== 'n4' && d.keys.every((k) => k === at[0]))) return false; return d.tests.length < 2 || d.tests.every((_, k) => ALL4.filter((i) => d.tests.every(([, t], j) => j === k || t(i))).length > 1); }).map((d) => ({ ...d, a: hits4(d)[0] }));
}
export function makeHats(id, rnd = Math.random) {
  const f = HATS.find((x) => x.id === id);
  for (let k = 0; k < 900; k++) { const cs = mixed(HAT_COLOURS, rnd), sz = mixed(['big', 'big', 'small', rnd() < 0.7 ? 'small' : 'big'], rnd), sg = mixed([pick(SIGNS, rnd), pick(SIGNS, rnd), pick(SIGNS, rnd), ''], rnd), hats = cs.map((colour, i) => ({ colour, size: sz[i], sign: sg[i] })), list = fairHats(f, hats); if (list.length) { const d = pick(list, rnd); return { kind: 'hats', id, hats, text: d.text, a: d.a, tests: d.tests, keys: d.keys, half: (r) => pick(d.keys.length ? d.keys : d.tests.length === 1 ? HAT_COLOURS.map((c) => hat(hats, c)).filter((i) => d.text.includes(hats[i].colour)) : ALL4, r) }; } }
  throw new Error('no hats ' + id);
}

// ---------------------------------------------------------------- all events alike
export const EVENTS = ['toss', 'hop', 'dance', 'hats'], EVENT_NAME = { toss: 'Ring Toss', hop: 'Mushroom Hop', dance: 'Fairy Dance', hats: 'Hat Game' };
const FRAMES = { toss: TOSSES, hop: HOPS, dance: DANCES, hats: HATS }, MAKE = { toss: makeToss, hop: makeHop, dance: makeDance, hats: makeHats };
export const eventIds = (ev, grade) => mine(FRAMES[ev], grade).map((f) => f.id);
export const makeTask = (ev, id, rnd = Math.random) => MAKE[ev](id, rnd);
/** Is this the whole answer? toss, hats: a place; hop: places; dance: steps. Partial answers: see onWay. */
export const taskRight = (q, at) => (q.seq ? String(at) === String(q.seq) : at === q.a);
/** For hop and dance: is everything done so far right? */
export const onWay = (q, got) => got.every((x, i) => x === q.seq[i]);
/** Why an answer was wrong: the words of the sentence that decided it, and one line. */
export function reason(q, at) { const t = q.tests ? (at >= 0 && q.tests.find(([, f]) => !f(at))) || q.tests[0] : null, mark = t ? t[0] : q.mark; return { mark, line: `Look again: "${mark}".` }; }

// ---------------------------------------------------------------- the programme (level 3)
export const SLOT = (s) => `${2 + Math.floor(s / 2)}:${s % 2 ? '30' : '00'}`, HOURS = ['two', 'three', 'four', 'five', 'six'];
export const inWords = (s) => (s % 2 ? `half past ${HOURS[(s - 1) / 2]}` : `${HOURS[s / 2]} o'clock`);
const GONE = { toss: 'A dragon has eaten all the rings, so nobody can play Ring Toss today.', hop: 'The mushrooms are very tired today. Please do not hop on them!', dance: 'Our band is ill, so there is no music and no dance today.', hats: 'The wind has blown all the magic hats away!' };
// close(E): the event is closed; needs: the weather. shift(E, row): changes the time. calm(E): sounds bad, but nothing changes.
export const NOTES = {
  close: [
    { id: 'x1', make: (n) => `Sorry, the ${n} is closed today.` }, { id: 'x2', make: (n, ev) => GONE[ev] },
    { id: 'x3', needs: 'rain', bands: 'A', make: (n) => `If it is raining, the ${n} is closed.` }, { id: 'x4', needs: 'rain', bands: 'B', make: (n) => `The ${n} is open unless it is raining.` },
    { id: 'x5', bands: 'B', make: (n) => `The ${n} has been cancelled because the ground is too wet.`, needs: 'rain' },
  ],
  shift: [
    { id: 's1', move: 1, long: 0, make: (n) => `The ${n} starts half an hour late today.` }, { id: 's2', move: 2, long: 0, make: (n, ev, r) => `The ${n} starts at ${inWords(r.at + 2)}, not at ${inWords(r.at)}.` },
    { id: 's3', move: 0, long: 1, make: (n) => `The ${n} is half an hour longer today.` }, { id: 's4', bands: 'B', move: -1, long: 0, make: (n, ev, r) => `The ${n} has been moved to ${inWords(r.at - 1)}.` },
    { id: 's5', bands: 'B', move: 0, long: 1, make: (n) => `The ${n} will finish half an hour later than usual.` },
  ],
  calm: [
    { id: 'k1', make: (n) => `The ${n} was closed yesterday, but it is open today.` }, { id: 'k2', needs: 'sun', make: (n) => `If it is raining, the ${n} is closed.` },
    { id: 'k3', bands: 'B', make: (n) => `The ${n} is open, although it is a little windy.` }, { id: 'k4', bands: 'B', needs: 'sun', make: (n) => `The ${n} will be cancelled only if it rains.` },
  ],
};
const clash = (a, b) => (a.at < b.at + b.len && b.at < a.at + a.len ? 'same' : a.at === b.at + b.len || b.at === a.at + a.len ? 'touch' : '');
const pairs = cross(ALL4, ALL4).filter(([i, j]) => i < j);
/** One programme: { weather, rows: [{ ev, at, len (as printed) }], notes: [{ id, kind, i, text }], now: [{ closed, at, len } as it really is], good: [[i, j], …] }.
 *  One event is closed, two of the others are at the same time, two pairs work; what is printed alone tempts to a wrong pair. */
export function makePlan(grade, rnd = Math.random) {
  for (let k = 0; k < 6000; k++) {
    const weather = pick(['sun', 'rain'], rnd), evs = mixed(EVENTS, rnd), rows = evs.map((ev) => ({ ev, at: Math.floor(rnd() * 6), len: rnd() < 0.3 ? 2 : 1 })).sort((a, b) => a.at - b.at), [x, s, c] = mixed(ALL4, rnd);
    const ok = (n) => (!n.bands || n.bands === bandOf(grade)) && (!n.needs || n.needs === weather), nx = pick(NOTES.close.filter(ok), rnd), ns = pick(NOTES.shift.filter(ok), rnd), nc = pick(NOTES.calm.filter(ok), rnd);
    if (nx.id === 'x2' && rows[x].ev === 'hats' && weather === 'rain') continue; const now = rows.map((r, i) => ({ closed: i === x, at: r.at + (i === s ? ns.move : 0), len: r.len + (i === s ? ns.long : 0) })); if (now.some((r) => r.at < 0 || r.at + r.len > 8)) continue;
    const open = pairs.filter(([i, j]) => i !== x && j !== x), state = open.map(([i, j]) => clash(now[i], now[j])); if (state.includes('touch') || state.filter((q) => q === 'same').length !== 1) continue;
    const good = open.filter((_, i) => !state[i]), look = pairs.filter(([i, j]) => clash(rows[i], rows[j]) !== 'same'), traps = look.filter(([i, j]) => !good.some(([a, b]) => a === i && b === j)); if (pairs.some(([i, j]) => clash(rows[i], rows[j]) === 'touch' && (i === x || j === x || !clash(now[i], now[j]))) || traps.length < 2 || !traps.some(([i, j]) => i !== x && j !== x)) continue;
    const name = (i) => EVENT_NAME[rows[i].ev], notes = mixed([{ id: nx.id, kind: 'close', i: x, text: nx.make(name(x), rows[x].ev, rows[x]) }, { id: ns.id, kind: 'shift', i: s, text: ns.make(name(s), rows[s].ev, rows[s]) }, { id: nc.id, kind: 'calm', i: c, text: nc.make(name(c), rows[c].ev, rows[c]) }], rnd);
    return { kind: 'plan', id: `${nx.id}${ns.id}${nc.id}`, weather, rows, notes, now, good, closed: x, text: 'Choose two events that you can go to. Read the notes!', half: (r) => pick(look, r) };
  }
  throw new Error('no programme');
}
export const planRight = (q, two2) => q.good.some(([i, j]) => two2.length === 2 && two2.includes(i) && two2.includes(j));
/** Why two events do not go together: { line, note: the note that says so (or -1) }. */
export function planReason(q, two2) {
  const x = two2.find((i) => q.now[i].closed), name = (i) => EVENT_NAME[q.rows[i].ev]; if (x !== undefined) return { line: `The ${name(x)} is closed today. Look at the note!`, note: q.notes.findIndex((n) => n.i === x) };
  if (two2.length < 2) return { line: 'Too late! You needed two events.', note: -1 }; const n = q.notes.findIndex((z) => z.kind === 'shift' && two2.includes(z.i)); const [a, b] = two2.map((i) => q.now[i]);
  return { line: a.at === b.at ? 'These two events start at the same time!' : 'One of them starts before the other one has finished!', note: clash(q.rows[two2[0]], q.rows[two2[1]]) === 'same' ? -1 : n };
}
/** The order in which one goes to two events. */
export const inOrder = (q, two2) => [...two2].sort((a, b) => q.now[a].at - q.now[b].at);

/** The announcement after the first event. P: the event she wanted next, O: the one that is left, X: the closed one. to: where she can go now. */
export const NEWS = [
  { id: 'a1', bands: 'A', to: 'X', make: (P, O, X) => `Good news: the ${X} is open again! But the ${P} and the ${O} are full.` },
  { id: 'a2', bands: 'A', to: 'P', make: (P, O, X) => `The ${O} is full and the ${X} is still closed. All the other events are open!` },
  { id: 'a3', bands: 'A', to: 'O', make: (P, O, X) => `There are no more places at the ${P} or the ${X}. Come to the ${O}!` },
  { id: 'a4', bands: 'A', to: 'P', make: (P, O, X) => `Don't go to the ${O}: it is over. Don't go to the ${X} either: it is closed.` },
  { id: 'a5', bands: 'B', to: 'X', make: (P, O, X) => `The ${P} and the ${O} have been cancelled, but the ${X} has just opened.` },
  { id: 'a6', bands: 'B', to: 'P', make: (P, O, X) => `The ${O} has already finished, and the ${X} won't open until tomorrow.` },
  { id: 'a7', bands: 'B', to: 'O', make: (P, O, X) => `Neither the ${P} nor the ${X} has any places left.` },
  { id: 'a8', bands: 'B', to: 'X', make: (P, O, X) => `Every event is full except the ${X}, which is open after all.` },
];
/** evs: { P, O, X } → keys of EVENTS. Returns { id, text, a: the event, all: the three in mixed order, half }. */
export function makeNews(evs, id, rnd = Math.random) {
  const f = NEWS.find((x) => x.id === id), n = (k) => EVENT_NAME[evs[k]], text = f.make(n('P'), n('O'), n('X')), all = mixed([evs.P, evs.O, evs.X], rnd), first = all.filter((e) => text.includes(EVENT_NAME[e])).sort((a, b) => text.indexOf(EVENT_NAME[a]) - text.indexOf(EVENT_NAME[b]));
  return { kind: 'news', id, text, a: evs[f.to], all, half: (r) => pick(first, r) };
}
/** The part of the announcement that speaks of this event (or the first part, when it is not named). */
export function newsReason(q, ev) { const parts = q.text.match(/[^.!?:,]+[.!?:,]?/g).map((s) => s.trim()), name = EVENT_NAME[ev], mark = (parts.find((s) => s.includes(name)) || parts[0]).replace(/^and |[.!?:,]$/g, ''); return { mark, line: `Look again: "${mark}".` }; }
export const newsIds = (grade) => mine(NEWS, grade).map((f) => f.id);

// ---------------------------------------------------------------- today's news: the report about this visit
// The log: { race: [{ thing, move, did: what she pressed ('' = nothing), ok }], short: how many short ways, events: ['toss', …], toss: { n, ok }, hop: …, dance: …, hats: …, closed }
// Every frame: when(log) and make(log, rnd) → { before, after, right, wrong: [[tile, why], …], count }. why: one line, said when this tile was chosen.
const TODAY = (w) => `It happened today, so we write "${w}".`, times = (n, of, thing, rnd) => mixed([1, 2, 3, 4, 5].filter((x) => x !== n && Math.abs(x - n) < 3 && x <= Math.max(3, of)), rnd).slice(0, 2).map((x) => [TIMES[x], `Count again: ${thing} ${TIMES[n]}.`]);
/** Gates she got past whose thing always wanted the same move: only these can be told without doubt. */
const sure = (log, kind) => log.race.filter((g) => g.ok && kindOf(g.thing) === kind && log.race.every((x) => x.thing !== g.thing || (x.ok && x.move === g.move)));
export const GAPS = [
  { id: 'g1', about: 'race', when: (l) => sure(l, 'hurdle').length, make: (l, rnd) => { const g = pick(sure(l, 'hurdle'), rnd), o = OPP[g.move]; return { before: 'In the race, I', after: `the ${g.thing}.`, right: DID[g.move], wrong: [[DID[o], `Remember: you ${DID[g.move]} the ${g.thing}!`], [BASE[g.move], TODAY(DID[g.move])]] }; } },
  { id: 'g2', about: 'race', when: (l) => sure(l, 'turn').length, make: (l, rnd) => { const g = pick(sure(l, 'turn'), rnd), o = OPP[g.move]; return { before: `At the ${g.thing}, I`, after: 'and ran on.', right: DID[g.move], wrong: [[DID[o], `Remember: you ${DID[g.move]} there!`], [BASE[g.move], TODAY(DID[g.move])]] }; } },
  { id: 'g3', about: 'race', bands: 'A', when: (l) => sure(l, 'hurdle').length, make: (l, rnd) => { const g = pick(sure(l, 'hurdle'), rnd), o = OPP[g.move]; return { before: 'I didn\'t', after: `the ${g.thing}. I ${DID[g.move]} it!`, right: BASE[o], wrong: [[DID[o], `After "didn't" we write "${BASE[o]}".`], [BASE[g.move], `You did that! Read the end: "I ${DID[g.move]} it".`]] }; } },
  { id: 'g4', about: 'race', bands: 'B', when: (l) => sure(l, 'hurdle').length, make: (l, rnd) => { const g = pick(sure(l, 'hurdle'), rnd), o = OPP[g.move]; return { before: 'Bluebell told me', after: `the ${g.thing}.`, right: `to ${BASE[g.move]}`, wrong: [[BASE[g.move], `We say: she told me "to ${BASE[g.move]}" it.`], [`to ${BASE[o]}`, `Remember: you ${DID[g.move]} the ${g.thing}!`]] }; } },
  { id: 'g5', about: 'race', last: true, when: () => true, make: () => ({ before: 'The race', after: 'when Bluebell rang the bell.', right: 'began', wrong: [['begin', TODAY('began')], ['begun', 'We write "has begun", but "it began".']] }) },
  { id: 'g6', about: 'race', count: true, when: (l) => l.short > 0, make: (l, rnd) => ({ before: 'I took the short way', after: 'in the race.', right: TIMES[l.short], wrong: times(l.short, 4, 'you took it', rnd) }) },
  { id: 'g7', about: 'toss', count: true, when: (l) => l.toss.ok > 0, make: (l, rnd) => ({ before: 'My ring landed on the correct peg', after: 'today.', right: TIMES[l.toss.ok], wrong: times(l.toss.ok, l.toss.n, 'it landed there', rnd) }) },
  { id: 'g8', about: 'toss', bands: 'A', when: (l) => l.toss.n > 1, make: (l) => ({ before: 'At the Ring Toss, I', after: `${COUNT[l.toss.n]} rings.`, right: 'threw', wrong: [['throw', TODAY('threw')], ['throwed', 'Be careful: throw, threw, thrown.']] }) },
  { id: 'g9', about: 'toss', bands: 'B', when: (l) => l.toss.n > 1, make: () => ({ before: 'While I', after: 'the rings, Pip was counting them.', right: 'was throwing', wrong: [['am throwing', 'It happened today: "I was throwing".'], ['throwing', 'A verb is missing: "I was throwing".']] }) },
  { id: 'g21', about: 'toss', last: true, when: () => true, make: () => ({ before: 'At the Ring Toss, Bluebell', after: 'me a ring.', right: 'gave', wrong: [['give', TODAY('gave')], ['gived', '"Give" is different: today give, yesterday gave.']] }) },
  { id: 'g10', about: 'hop', when: (l) => l.hop.n > 0 && !l.hop.wet, make: () => ({ before: 'At the pond, I didn\'t', after: 'off any mushrooms.', right: 'fall', wrong: [['fell', 'After "didn\'t" we write "fall".'], ['falling', 'After "didn\'t" we write "fall".']] }) },
  { id: 'g11', about: 'hop', count: true, when: (l) => l.hop.wet > 0, make: (l, rnd) => ({ before: 'At the pond, I fell into the water', after: 'today.', right: TIMES[l.hop.wet], wrong: times(l.hop.wet, l.hop.n, 'you fell in', rnd) }) },
  { id: 'g12', about: 'hop', bands: 'A', when: (l) => l.hop.n, make: () => ({ before: 'This afternoon, I', after: 'from mushroom to mushroom.', right: 'hopped', wrong: [['hop', TODAY('hopped')], ['hoped', '"Hoped" comes from "hope". We need "hopped".']] }) },
  { id: 'g13', about: 'hop', bands: 'B', when: (l) => l.hop.n, make: () => ({ before: 'The mushrooms were', after: 'than my bed!', right: 'softer', wrong: [['soft', 'Look at "than": we need "softer".'], ['more soft', '"Soft" is a short word: "softer".']] }) },
  { id: 'g14', about: 'dance', bands: 'A', when: (l) => l.dance.n, make: () => ({ before: 'The frogs', after: 'music, and I danced.', right: 'played', wrong: [['play', TODAY('played')], ['playing', 'A verb is missing: "The frogs played".']] }) },
  { id: 'g15', about: 'dance', count: true, when: (l) => l.dance.ok > 0, make: (l, rnd) => ({ before: 'I got the dance steps right', after: 'today.', right: TIMES[l.dance.ok], wrong: times(l.dance.ok, l.dance.n, 'you got them right', rnd) }) },
  { id: 'g16', about: 'dance', bands: 'B', when: (l) => l.dance.n, make: () => ({ before: 'The frogs played so', after: 'that Pip woke up.', right: 'loudly', wrong: [['loud', 'How did they play? "Loudly".'], ['noisy', '"Noisy" cannot tell us how they played.']] }) },
  { id: 'g17', about: 'hats', count: true, when: (l) => l.hats.ok > 0, make: (l, rnd) => ({ before: 'I found the ring under a hat', after: 'today.', right: TIMES[l.hats.ok], wrong: times(l.hats.ok, l.hats.n, 'you found it', rnd) }) },
  { id: 'g18', about: 'hats', bands: 'A', when: (l) => l.hats.n, make: () => ({ before: 'At the Hat Game, the ring', after: 'under a hat.', right: 'was', wrong: [['is', TODAY('was')], ['were', 'There was only one ring, so we write "was".']] }) },
  { id: 'g19', about: 'hats', bands: 'B', when: (l) => l.hats.n, make: () => ({ before: 'The ring', after: 'under a hat by Bluebell.', right: 'was hidden', wrong: [['hid', 'Look at "by Bluebell": the ring "was hidden".'], ['was hiding', 'The ring did nothing! It "was hidden".']] }) },
  { id: 'g20', about: 'race', needs: 'closed', when: (l) => l.closed && !l.events.includes(l.closed), make: (l) => ({ before: `The ${EVENT_NAME[l.closed]} was closed, so I`, after: 'go there.', right: 'couldn\'t', wrong: [['can\'t', 'Look at "was closed": "I couldn\'t".'], ['wasn\'t', 'We say "I couldn\'t go".']] }) },
];
// ---------------------------------------------------------------- today's news of a referee (level 4)
export const GAPS4 = [
  { id: 'h1', about: 'ref', count: true, when: (l) => l.ref.green > 0, make: (l, rnd) => ({ before: 'I showed the green flag', after: 'today.', right: TIMES[l.ref.green], wrong: times(l.ref.green, l.ref.n, 'you showed it', rnd) }) },
  { id: 'h2', about: 'ref', bands: 'A', when: () => true, make: () => ({ before: 'I', after: 'the whistle, and the runners started.', right: 'blew', wrong: [['blow', TODAY('blew')], ['blowed', 'Be careful: blow, blew, blown.']] }) },
  { id: 'h3', about: 'ref', bands: 'B', when: () => true, make: () => ({ before: 'The rules must', after: 'by every runner.', right: 'be followed', wrong: [['follow', 'The rules do nothing! They must "be followed".'], ['followed', 'After "must" we need "be": "be followed".']] }) },
  { id: 'h4', about: 'ref', bands: 'A', when: () => true, make: () => ({ before: 'I watched every runner very', after: 'from the start to the finish.', right: 'carefully', wrong: [['careful', 'How did you watch? "Carefully".'], ['more careful', 'After "watched" we need "carefully".']] }) },
  { id: 'h5', about: 'ref', bands: 'B', when: () => true, make: () => ({ before: 'I had read the rules before the runners', after: 'the race.', right: 'started', wrong: [['start', TODAY('started')], ['have started', 'It is over now: "before they started".']] }) },
  { id: 'w1', about: 'why', bands: 'A', when: (l) => l.ref.why > 0, make: () => ({ before: 'Flora asked me a question, and I', after: 'her the truth.', right: 'told', wrong: [['said', 'We "tell" somebody the truth: "I told her".'], ['tell', TODAY('told')]] }) },
  { id: 'w2', about: 'why', bands: 'A', when: () => true, make: () => ({ before: 'Flora', after: 'very happy with me at first.', right: 'wasn\'t', wrong: [['isn\'t', TODAY('wasn\'t')], ['weren\'t', 'Flora is one person: "wasn\'t".']] }) },
  { id: 'w3', about: 'why', bands: 'B', when: (l) => l.ref.asked > 0, make: () => ({ before: 'Flora wanted to know', after: 'fair.', right: 'why it wasn\'t', wrong: [['why wasn\'t it', 'She "wanted to know why it wasn\'t": the subject comes first.'], ['because it wasn\'t', 'She asked "Why?", so we need "why".']] }) },
  { id: 'w4', about: 'why', bands: 'B', when: () => true, make: () => ({ before: 'At first, Flora', after: 'with me.', right: 'didn\'t agree', wrong: [['doesn\'t agree', TODAY('didn\'t agree')], ['wasn\'t agree', '"Agree" is a verb: "she didn\'t agree".']] }) },
];
const ALL_GAPS = [...GAPS, ...GAPS4];
/** Gaps that never stand in one report: a tile of one could also be true in the other ("I didn't throw the rope: I jumped over it"). */
const APART = [['g3', 'g8'], ['g3', 'g21'], ['g2', 'h5'], ['g5', 'h5']], quarrel = (gaps) => APART.some(([a, b]) => gaps.some((g) => g.id === a) && gaps.some((g) => g.id === b));
/** Three gaps about this visit (the race, then the two events), and the tiles: { gaps, tiles }. At most one gap counts something. prefer(ids): the order to try them in. */
export function makeReport(log, grade, rnd = Math.random, prefer = (ids) => ids) {
  const about = ['race', ...log.events.slice(0, 2)];
  for (let k = 0; k < 200; k++) {
    let counted = false; const gaps = about.map((w) => {
      const all = mine(ALL_GAPS, grade).filter((f) => f.about === w && !(counted && f.count) && f.when(log)), main = all.filter((f) => !f.last), ids = prefer(mixed(main.length ? main : all, rnd).map((f) => f.id)), id = k < 3 || rnd() < 0.4 ? ids[0] : pick(ids, rnd), f = ALL_GAPS.find((x) => x.id === id); if (f.count) counted = true;
      return { id, ...f.make(log, rnd) };
    });
    if (quarrel(gaps)) continue; const rights = gaps.map((g) => g.right), rest = gaps.flatMap((g) => g.wrong.map(([s]) => s)); if (new Set([...rights, ...rest]).size !== rights.length + rest.length) continue;
    return { kind: 'report', gaps, tiles: mixed([...rights, ...rest], rnd), text: 'Tell the truth about today. Fill the three gaps!' };
  }
  throw new Error('no report');
}
/** Why a tile was wrong in a gap: its own line, or the plain one for a tile that belongs to another gap. */
export const gapReason = (g, tile) => (g.wrong.find(([s]) => s === tile) || ['', `The right words are "${g.right}".`])[1];

// ---------------------------------------------------------------- level 4: the referee
// A sheet: a course of four stations, three rules and two runs. A run is a value for each aspect: start 'wait' | 'early'; h1, h2 (the two hurdles)
// 'jump' | 'crawl' | 'touch' (a jump that hits it); bell 0-3 (how often it rings); bridge '' | 'stop' | 'before' | 'after' (the clap); end '' | 'bow'.
// A rule: good and bad: the values that keep and break it; bait: good ones that look like a mistake; hasty: what somebody calls a mistake who only
// picks out the key words. A run breaks one rule or none, and nearly every run holds an odd thing that no rule forbids.
export const RUNNERS = ['Ben', 'Lily', 'Tom', 'Mia', 'Zoe'], VALUES = { start: ['wait', 'early'], h: ['jump', 'crawl', 'touch'], bell: [0, 1, 2, 3], bridge: ['', 'stop', 'before', 'after'], end: ['', 'bow'] };
const an = (a) => `${a === 'owl' ? 'An' : 'A'} ${a}`, rule = (text, mark, good, bait, hasty, bad = null) => ({ text, mark, good, bait, hasty, bad });
export const RULES = [
  { id: 'ra1', bands: 'A', on: 'h', make: (th) => rule(`You must jump over the ${th}.`, 'must jump', ['jump', 'touch'], ['touch'], ['crawl']) },
  { id: 'ra2', bands: 'A', on: 'h', make: (th) => rule(`You mustn't crawl under the ${th}.`, 'mustn\'t crawl', ['jump', 'touch'], ['touch'], ['jump', 'touch']) },
  { id: 'ra3', bands: 'A', on: 'h', make: (th) => rule(`You mustn't jump over the ${th}.`, 'mustn\'t jump', ['crawl'], ['crawl'], ['crawl'], ['jump']) },
  { id: 'ra4', bands: 'A', on: 'h', free: true, make: (th) => rule(`You can jump over the ${th} or crawl under it.`, 'or crawl under it', ['jump', 'crawl', 'touch'], ['crawl', 'touch'], ['crawl', 'touch']) },
  { id: 'ra5', bands: 'A', on: 'h', make: (th) => rule(`You mustn't touch the ${th}.`, 'mustn\'t touch', ['jump', 'crawl'], ['crawl'], ['touch']) },
  { id: 'ra6', bands: 'A', on: 'h', nap: true, make: (th, a) => rule(`${an(a)} is asleep on the ${th}. Don't jump over it!`, 'Don\'t jump', ['crawl'], ['crawl'], ['crawl'], ['jump']) },
  { id: 'ra7', bands: 'A', on: 'bell', make: () => rule('You must ring the bell twice.', 'twice', [2], [], [1, 3, 0]) },
  { id: 'ra8', bands: 'A', on: 'bell', make: () => rule('Ring the bell once or twice, but not three times.', 'not three times', [1, 2], [2], [2, 3], [3]) },
  { id: 'ra9', bands: 'A', on: 'bell', make: () => rule('Don\'t forget to ring the bell!', 'Don\'t forget to ring', [1, 2, 3], [2, 3], [2, 3]) },
  { id: 'ra10', bands: 'A', on: 'bridge', make: () => rule('You mustn\'t stop on the bridge.', 'mustn\'t stop', ['', 'before', 'after'], ['before', 'after'], ['stop']) },
  { id: 'ra11', bands: 'A', on: 'bridge', make: () => rule('You must clap before you cross the bridge.', 'before you cross', ['before'], [], [''], ['', 'after']) },
  { id: 'ra12', bands: 'A', on: 'bridge', make: () => rule('Don\'t clap before the bridge. Clap after it!', 'Clap after it', ['after'], [], ['after', 'before'], ['', 'before']) },
  { id: 'ra13', bands: 'A', on: 'start', make: () => rule('You mustn\'t start before the whistle.', 'before the whistle', ['wait'], [], ['early']) },
  { id: 'ra14', bands: 'A', on: 'end', make: () => rule('After the finish, you must bow.', 'you must bow', ['bow'], [], ['']) },
  { id: 'rb1', bands: 'B', on: 'h', free: true, make: (th) => rule(`You don't have to jump over the ${th}. You may crawl under it, too.`, 'don\'t have to jump', ['jump', 'crawl', 'touch'], ['crawl', 'touch'], ['crawl', 'jump', 'touch']) },
  { id: 'rb2', bands: 'B', on: 'h', make: (th) => rule(`The ${th} must not be touched.`, 'must not be touched', ['jump', 'crawl'], ['crawl'], ['touch']) },
  { id: 'rb3', bands: 'B', on: 'h', make: (th) => rule(`Nobody is allowed to crawl under the ${th}.`, 'Nobody is allowed to crawl', ['jump', 'touch'], ['touch'], ['jump', 'touch']) },
  { id: 'rb4', bands: 'B', on: 'h', make: (th) => rule(`Crawling under the ${th} is allowed, but touching it isn't.`, 'touching it isn\'t', ['jump', 'crawl'], ['jump', 'crawl'], ['jump']) },
  { id: 'rb5', bands: 'B', on: 'h', nap: 'maybe', make: (th, a) => (a ? rule(`You must jump over the ${th} unless an animal is asleep on it.`, 'unless an animal is asleep', ['crawl'], ['crawl'], ['crawl'], []) : rule(`You must jump over the ${th} unless an animal is asleep on it.`, 'unless an animal is asleep', ['jump', 'touch'], ['touch'], ['jump', 'touch'])) },
  { id: 'rb6', bands: 'B', on: 'bell', make: () => rule('The bell must be rung at least twice.', 'at least twice', [2, 3], [3], [1, 3], [1]) },
  { id: 'rb7', bands: 'B', on: 'bell', make: () => rule('The bell mustn\'t be rung more than twice.', 'more than twice', [1, 2], [1], [1, 2], [3]) },
  { id: 'rb8', bands: 'B', on: 'bridge', make: () => rule('You must cross the bridge without stopping.', 'without stopping', ['', 'before', 'after'], ['before', 'after'], ['', 'before']) },
  { id: 'rb9', bands: 'B', on: 'bridge', make: () => rule('You mustn\'t clap until you have crossed the bridge.', 'until you have crossed', ['after', ''], ['after'], ['after'], ['before']) },
  { id: 'rb10', bands: 'B', on: 'start', make: () => rule('Nobody may start until the whistle blows.', 'until the whistle blows', ['wait'], [], ['early']) },
  { id: 'rb11', bands: 'B', on: 'end', make: () => rule('As soon as you have finished, you must bow.', 'you must bow', ['bow'], [], ['']) },
  { id: 'rb12', bands: 'B', on: 'bell', make: () => rule('If you don\'t ring the bell, you are out of the race.', 'If you don\'t ring', [1, 2, 3], [2, 3], [2, 3]) },
];
export const ruleIds = (grade) => mine(RULES, grade).map((f) => f.id);
/** What was wrong or odd at one place, said in the past about who ('Ben' or 'I'): [the words, is it true for this value?]. */
export function claims(at, thing, who, grade) {
  const B = bandOf(grade) === 'B', c = (s, ...vals) => ({ s: `${who} ${s}.`, vals });
  if (at === 'h1' || at === 'h2') return [c(`jumped over the ${thing}`, 'jump', 'touch'), c(`crawled under the ${thing}`, 'crawl'), c(`touched the ${thing}`, 'touch'), c(`didn't touch the ${thing}`, 'jump', 'crawl')];
  if (at === 'bell') return [c('didn\'t ring the bell', 0), c('rang the bell only once', 1), c('rang the bell twice', 2), c('rang the bell three times', 3)];
  if (at === 'bridge') return [c('stopped on the bridge', 'stop'), c(B ? 'crossed the bridge without stopping' : 'didn\'t stop on the bridge', '', 'before', 'after'), c(B ? 'clapped before crossing the bridge' : 'clapped before the bridge', 'before'), c(B ? 'clapped after crossing the bridge' : 'clapped after the bridge', 'after'), c('didn\'t clap at all', '', 'stop')];
  if (at === 'start') return [c(B ? 'started too early' : 'started before the whistle', 'early'), c('waited for the whistle', 'wait')];
  return [c(B ? 'finished without bowing' : 'didn\'t bow at the end', ''), c('bowed at the end', 'bow')];
}
const thingAt = (sheet, at) => (at === 'h1' ? sheet.hs[0] : at === 'h2' ? sheet.hs[1] : at);
/** One run on a sheet. broken: the number of the rule it breaks, or -1. */
function makeRunner(sheet, broken, who, rnd) {
  const v = { start: 'wait', h1: pick(['jump', 'jump', 'crawl'], rnd), h2: pick(['jump', 'crawl'], rnd), bell: 1, bridge: '', end: '' }, ruled = new Set(sheet.rules.map((r) => r.at));
  sheet.rules.forEach((r, k) => { v[r.at] = k === broken ? pick(r.bad, rnd) : pick(r.bait.length && rnd() < 0.6 ? r.bait : r.good, rnd); });
  const nap = sheet.nap && sheet.nap.at, odd = sheet.rules.some((r, k) => k !== broken && r.bait.includes(v[r.at])), places = ['h1', 'h2', 'bell', 'bridge'].filter((a) => !ruled.has(a) && a !== nap);
  // never a false start without the rule about it: every child knows that a race waits for the whistle, and would be right to call it
  if (places.length && (!odd || rnd() < 0.35)) { const a = pick(places, rnd); v[a] = { h1: 'touch', h2: 'touch', bell: pick([2, 3], rnd), bridge: 'stop' }[a]; }
  return { who, broken, v };
}
export const breaks = (sheet, run) => sheet.rules.findIndex((r) => r.bad.includes(run.v[r.at]));
/** A sheet of rules with its runs. ids: the rules in the order in which they are wanted; broken: true or false for each run; who: the runners. */
export function makeSheet(ids, { by = 'Bluebell', broken = [true, false], who = ['Ben', 'Lily'], one: single = '', rnd = Math.random } = {}) {
  for (let k = 0; k < 900; k++) {
    const hs = mixed(HURDLES, rnd).slice(0, 2), course = mixed(['h1', 'h2', 'bell', 'bridge'], rnd), rules = []; let nap = null; const order = single ? [single] : k < 40 ? ids : mixed(ids, rnd);
    for (const id of order) {
      const f = RULES.find((x) => x.id === id), at = f.on === 'h' ? (rules.some((r) => r.at === 'h1') ? 'h2' : 'h1') : f.on; if (rules.length === 3 || rules.some((r) => r.at === at || (f.free && r.free))) continue;
      const animal = f.nap && !nap && (f.nap === true || rnd() < 0.5) ? pick(SLEEPERS, rnd) : ''; if (f.nap === true && !animal) continue; if (animal) nap = { at, animal };
      const r = f.make(f.on === 'h' ? hs[at === 'h1' ? 0 : 1] : '', animal), all = VALUES[f.on === 'h' ? 'h' : f.on]; rules.push({ id, at, free: !!f.free, ...r, bad: r.bad || all.filter((x) => !r.good.includes(x)) });
    }
    if (rules.length < (single ? 1 : 3)) continue; const sheet = { by, hs, course, things: course.map((a) => (a[0] === 'h' ? hs[a === 'h1' ? 0 : 1] : a)), nap, rules: mixed(rules, rnd) }, can = mixed(sheet.rules.map((_, i) => i).filter((i) => sheet.rules[i].bad.length), rnd); if (can.length < broken.filter(Boolean).length || (by === 'Flora' && !sheet.rules.some((r) => r.bait.length))) continue;
    let n = 0; sheet.runs = broken.map((b, i) => makeRunner(sheet, b ? can[n++] : -1, who[i], rnd)); if (sheet.runs.every((r) => breaks(sheet, r) === r.broken) && new Set(sheet.runs.map((r) => JSON.stringify(r.v))).size === sheet.runs.length) return sheet;
  }
  throw new Error('no sheet');
}
/** The sheets of a visit: two of Bluebell, then the one of Flora with the child as the second runner. */
export function makeSheets(grade, rnd = Math.random, prefer = (ids) => ids) {
  const ids = prefer(mixed(ruleIds(grade), rnd)), used = [], who = mixed(RUNNERS, rnd), luck = mixed([true, true, true, false, false, rnd() < 0.5], rnd), out = [];
  // in the sheet of Flora at least one run breaks a rule: else both her questions are the same kind
  if (!luck[4] && !luck[5]) { const i = luck.lastIndexOf(true), j = 4 + Math.floor(rnd() * 2) % 2; [luck[i], luck[j]] = [luck[j], luck[i]]; }
  for (let i = 0; i < 3; i++) { const fresh = ids.filter((x) => !used.includes(x)), s = makeSheet([...fresh, ...ids.filter((x) => used.includes(x))], { by: i < 2 ? 'Bluebell' : 'Flora', broken: luck.slice(i * 2, i * 2 + 2), who: i < 2 ? who.slice(i * 2, i * 2 + 2) : [who[4], 'you'], rnd }); used.push(...s.rules.map((r) => r.id)); out.push(s); }
  return out;
}
/** What the runner does, step by step: { steps: [{ k, i: station or -1, d: seconds }], total, whistle: when it is blown }. */
export function runSteps(sheet, run) {
  const v = run.v, early = v.start === 'early', steps = [{ k: 'wait', i: -1, d: early ? 0.5 : 1.4 }], add = (k, i, d, n = 0) => steps.push({ k, i, d, n });
  sheet.course.forEach((at, i) => { add('go', i, i ? 0.42 : 0.5); const x = v[at]; if (at === 'bell') { if (x) add('ring', i, 0.35 + 0.5 * x, x); else add('pass', i, 0.35); } else if (at === 'bridge') { if (x === 'before') add('clap', i, 1); add(x === 'stop' ? 'halt' : 'cross', i, x === 'stop' ? 2.2 : 0.9); if (x === 'after') add('clap', i, 1); } else add(x, i, { jump: 0.85, crawl: 1.25, touch: 1.3 }[x]); });
  add('end', 4, 0.6); add(v.end === 'bow' ? 'bow' : 'rest', 4, 1.1); return { steps, total: steps.reduce((s, x) => s + x.d, 0), whistle: early ? 1.35 : 0.9 };
}
/** Where a place of the course can be seen again in slow motion: [from, to] in seconds. */
export function partOf(sheet, run, at) { const { steps, total } = runSteps(sheet, run), i = at === 'start' ? -1 : at === 'end' ? 4 : sheet.course.indexOf(at); let t = 0, a = -1, b = 0; for (const s of steps) { if (s.i === i || (at === 'start' && t < 1.6)) { if (a < 0) a = t; b = t + s.d; } t += s.d; } return [Math.max(0, a - 0.1), Math.min(total, b + 0.1)]; }
/** Is this call right? call: 0-2 = that rule was broken, 3 = the green flag. */
export const callRight = (run, call) => (run.broken < 0 ? call === 3 : call === run.broken);
/** Why a call was wrong: { line, k: the rule to read again, at: the place to watch again }. It names the rule and the place, not what happened there. */
export function callReason(sheet, run, call) {
  const k = run.broken >= 0 ? run.broken : call >= 0 && call < 3 ? call : 0, r = sheet.rules[k], place = r.at === 'start' ? 'the start' : r.at === 'end' ? 'the finish' : `the ${thingAt(sheet, r.at)}`;
  return { k, at: r.at, line: run.broken < 0 ? (call < 0 ? 'Time is up! This run was fair.' : `Rule ${k + 1} was not broken. Watch ${place} again!`) : `Rule ${k + 1} was broken. Watch ${place} again!` };
}
/** What Flora asks after a call in her sheet, and the three answers: { text, options, a, why: a line, half }. After a run with a mistake: the one thing that
 *  was against the rules (a lie about the same place, and a true thing that is allowed). After a fair run: the only true sentence.
 *  before: the place of her last question, so that she does not ask the same thing twice. */
export function makeWhy(sheet, run, grade, rnd = Math.random, before = '') {
  const who = run.who === 'you' ? 'I' : run.who, name = run.who === 'you' ? 'you' : run.who, of = (at) => claims(at, thingAt(sheet, at), who, grade), tru = (at) => of(at).filter((x) => x.vals.includes(run.v[at])), lies = (at) => of(at).filter((x) => !x.vals.includes(run.v[at]));
  if (run.broken >= 0) {
    const at = sheet.rules[run.broken].at, r = sheet.rules[run.broken], right = tru(at).filter((x) => !x.vals.some((v) => r.good.includes(v))), others = sheet.rules.filter((x) => x.at !== at).flatMap((x) => tru(x.at)), a = pick(right, rnd).s, list = [a, pick(lies(at), rnd).s, pick(others, rnd).s];
    const options = mixed(list, rnd); return { kind: 'broken', text: run.who === 'you' ? 'Be honest! What did you do wrong in this run?' : `Why isn't it fair? What did ${name} do wrong?`, options, at, a: options.indexOf(a), lie: options.indexOf(list[1]), why: (i) => (i === options.indexOf(list[2]) ? 'That is true, but it didn\'t break a rule!' : `That isn't true! The answer: "${a}"`) };
  }
  const ruleAt = (p) => sheet.rules.find((r) => r.at === p), ats = mixed(sheet.rules.map((r) => r.at), rnd).filter((p) => ruleAt(p).bad.length).sort((p, q) => Number(ruleAt(q).bait.includes(run.v[q])) - Number(ruleAt(p).bait.includes(run.v[p]))), at = ats.find((p) => p !== before) || ats[0], claim = pick(lies(at).filter((x) => !x.vals.some((v) => ruleAt(at).good.includes(v))), rnd).s, about = (x) => (/touch/.test(x) ? 1 : /clap/.test(x) ? 2 : /stop/.test(x) ? 3 : 0), near = tru(at).filter((x) => about(x.s) === about(claim)), a = pick(near.length ? near : tru(at), rnd).s, other = pick(lies(pick(sheet.rules.map((r) => r.at).filter((p) => p !== at), rnd)), rnd).s, options = mixed([a, claim, other], rnd), her = run.who === 'you' ? claim.replace(/^I /, 'You ') : claim;
  return { kind: 'fair', text: `Stop! It wasn't fair! ${her.replace(/\.$/, '!')}`, options, at, a: options.indexOf(a), lie: options.indexOf(claim), why: () => `That didn't happen! The truth: "${a}"` };
}

// ---------------------------------------------------------------- level 5: the captain's list
export const VERB = { toss: 'throw', hop: 'hop', dance: 'dance', hats: 'find things' };
const GERUND = { toss: 'throwing', hop: 'hopping', dance: 'dancing', hats: 'finding things' }, NAME = (e) => EVENT_NAME[e], notIn = (...x) => EVENTS.filter((e) => !x.includes(e)), LEGS = ['hop', 'dance'];
export const FRIENDS = ['frog', 'rabbit', 'cat', 'owl', 'dog', 'bird', 'sheep'];
const said = (text, can, mark, half, not = null) => ({ text, can, mark, half, ...(not ? { not } : {}) });
/** The words that speak against this event: "I don't want to hop" when she was sent to the hop, else the ones that always decide. */
export const markFor = (f, ev) => (f.not && f.not[ev]) || f.mark;
/** What a friend says about the events. make([a, b, c, d]: the four events mixed) → { text, can, mark, half: the events a hasty reader would choose } or null. */
export const CLUES = [
  { id: 'fa1', bands: 'A', make: ([a, b]) => LEGS.includes(a) && !LEGS.includes(b) && said(`I love ${GERUND[a]}, but my foot hurts. Today I can only ${VERB[b]}.`, [b], `I can only ${VERB[b]}`, [a]) },
  { id: 'fa2', bands: 'A', make: ([a, b, c, d]) => said(`I can't ${VERB[a]} or ${VERB[b]}, and I don't want to ${VERB[c]}.`, [d], `I can't ${VERB[a]} or ${VERB[b]}`, [a, b, c], { [c]: `I don't want to ${VERB[c]}` }) },
  { id: 'fa3', bands: 'A', make: ([a, b]) => said(`Please, not the ${NAME(a)}! I only want the ${NAME(b)}.`, [b], `I only want the ${NAME(b)}`, [a], { [a]: `not the ${NAME(a)}` }) },
  { id: 'fa4', bands: 'A', make: ([a, b]) => said(`I'm only good at ${GERUND[a]} and ${GERUND[b]}.`, [a, b], `only good at ${GERUND[a]} and ${GERUND[b]}`, [a, b]) },
  { id: 'fa5', bands: 'A', make: ([a, b]) => said(`I can't ${VERB[a]}, and I can't ${VERB[b]}. The other two are fine.`, notIn(a, b), `I can't ${VERB[a]}, and I can't ${VERB[b]}`, [a, b]) },
  { id: 'fa6', bands: 'A', make: ([a]) => said(`I can do everything except the ${NAME(a)}.`, notIn(a), `except the ${NAME(a)}`, [a]) },
  { id: 'fa7', bands: 'A', make: () => said('I\'m afraid of water, so I can\'t hop over the pond.', notIn('hop'), 'I can\'t hop', ['hop']) },
  { id: 'fb1', bands: 'B', make: ([a, b]) => said(`I used to be good at ${GERUND[a]}, but now I can only ${VERB[b]}.`, [b], `now I can only ${VERB[b]}`, [a]) },
  { id: 'fb2', bands: 'B', make: ([a, b]) => LEGS.includes(a) && !LEGS.includes(b) && said(`If my foot didn't hurt, I would ${VERB[a]}. Today I can only ${VERB[b]}.`, [b], `I can only ${VERB[b]}`, [a]) },
  { id: 'fb3', bands: 'B', make: ([a, b]) => said(`I can neither ${VERB[a]} nor ${VERB[b]}. The other two are fine.`, notIn(a, b), `neither ${VERB[a]} nor ${VERB[b]}`, [a, b]) },
  { id: 'fb4', bands: 'B', make: ([a]) => said(`I'll be happy in any event but the ${NAME(a)}.`, notIn(a), `any event but the ${NAME(a)}`, [a]) },
  { id: 'fb5', bands: 'B', make: ([a, b]) => said(`Give me either the ${NAME(a)} or the ${NAME(b)}, but nothing else.`, [a, b], `either the ${NAME(a)} or the ${NAME(b)}`, [a, b]) },
  { id: 'fb6', bands: 'B', make: () => said('The music is so loud that I can\'t dance. I don\'t mind the other events.', notIn('dance'), 'I can\'t dance', ['dance']) },
  { id: 'fb7', bands: 'B', make: ([a, b]) => said(`Everybody tells me to ${VERB[a]}, although I can only ${VERB[b]}.`, [b], `I can only ${VERB[b]}`, [a]) },
];
export const clueIds = (grade) => mine(CLUES, grade).map((f) => f.id);
/** All ways to give each event a different friend who can do it: [[friend of evs[0], friend of evs[1], …], …]. */
export function lineups(friends, evs) { const out = [], go = (i, used) => { if (i === evs.length) { out.push([...used]); return; } friends.forEach((f, k) => { if (!used.includes(k) && f.can.includes(evs[i])) go(i + 1, [...used, k]); }); }; go(0, []); return out; }
/** The captain's list: { evs: the events in the order of the day, friends: [{ animal, id, text, can, mark, half }], sol: the friend of each event }. Only one list works. */
export function makeTeam(ids, grade, rnd = Math.random, small = false) {
  const animals = mixed(FRIENDS, rnd); if (small) { const evs = mixed(['toss', 'dance'], rnd), [p, q] = mixed(evs, rnd); return { small, evs, friends: [{ animal: animals[0], id: 'f0', ...said(`I can only ${VERB[p]}.`, [p], `only ${VERB[p]}`, [p]) }, { animal: animals[1], id: 'f0', ...said(`I can't ${VERB[p]}, but I can ${VERB[q]}.`, [q], `can't ${VERB[p]}`, [p]) }], sol: null }; }
  for (let k = 0; k < 6000; k++) {
    const evs = mixed(EVENTS, rnd), want = k < 1200 ? [...ids.slice(0, 2), ...mixed(ids.slice(2), rnd).slice(0, 2)] : mixed(ids, rnd).slice(0, 4), friends = mixed(want, rnd).map((id, i) => { const f = CLUES.find((x) => x.id === id); for (let n = 0; n < 12; n++) { const q = f.make(mixed(EVENTS, rnd)); if (q) return { animal: animals[i], id, ...q }; } return null; });
    if (friends.includes(null)) continue; const ways = lineups(friends, evs), alone = friends.filter((f) => f.can.length === 1).length; if (ways.length !== 1 || alone > 2) continue; return { evs, friends, sol: ways[0] };
  }
  throw new Error('no team');
}
/** What a hasty captain does: each friend gets an event that is named, when it is still free. list: the friend of each event. */
export function hastyList(q, rnd) { const out = q.evs.map(() => -1); q.friends.forEach((f, i) => { const k = mixed(q.evs.map((_, e) => e), rnd).find((e) => out[e] < 0 && f.half.includes(q.evs[e])); if (k !== undefined) out[k] = i; }); const rest = q.friends.map((_, i) => i).filter((i) => !out.includes(i)); return out.map((x) => (x >= 0 ? x : rest.shift())); }
/** The news after two events: one of the two friends who are left has eaten too much cake (or not). make(a: the event she was to do, b: the other one). */
export const ILL = [
  { id: 'ia1', bands: 'A', make: (a, b) => said(`I have eaten too much cake. I can't ${VERB[a]} now, but I can ${VERB[b]}.`, [b], `I can't ${VERB[a]} now`, [a]) },
  { id: 'ia2', bands: 'A', make: (a, b) => said(`Oh no, my foot hurts! Now I can only ${VERB[b]}.`, [b], `I can only ${VERB[b]}`, [a]) },
  { id: 'ia3', bands: 'A', still: true, make: (a) => said(`I have eaten four cakes, but I can still ${VERB[a]}!`, [a], `I can still ${VERB[a]}`, []) },
  { id: 'ia4', bands: 'A', bed: true, make: () => said('I feel terrible. I have to stay in bed today.', [], 'I have to stay in bed', []) },
  { id: 'ia5', bands: 'A', bed: true, make: () => said('I\'m so sorry! I have to go home now.', [], 'I have to go home', []) },
  { id: 'ib1', bands: 'B', bed: true, make: () => said('I have eaten so much cake that I can\'t move at all!', [], 'I can\'t move at all', []) },
  { id: 'ib2', bands: 'B', make: (a, b) => said(`I can't ${VERB[a]} any more, but I don't mind ${GERUND[b]} instead.`, [b], `I can't ${VERB[a]} any more`, [a]) },
  { id: 'ib3', bands: 'B', still: true, make: (a) => said(`I'm a little tired, but I will ${VERB[a]}, as I promised.`, [a], `I will ${VERB[a]}`, []) },
  { id: 'ib4', bands: 'B', make: (a, b) => said(`My foot hurts, so somebody else must ${VERB[a]}. I'll ${VERB[b]}.`, [b], `somebody else must ${VERB[a]}`, [a]) },
  { id: 'ib5', bands: 'B', bed: true, make: () => said('I\'d love to help, but I\'ve got a headache and must go home.', [], 'must go home', []) },
];
/** Good news: only when her own list was so wrong that the two events could not be done at all. */
export const LATE = { A: (a) => said(`I have practised hard. Now I can ${VERB[a]}, too!`, [a], `Now I can ${VERB[a]}`, []), B: (a) => said(`I've been practising all day, so now I can even ${VERB[a]}!`, [a], `now I can even ${VERB[a]}`, []) };
/** Has this friend said that she cannot do it? ("I only want the Hat Game" is a wish: she may still help.) */
const denies = (q, e) => !q.can.includes(e) && !['fa3', 'fa4', 'fb5'].includes(q.id);
export const PIPS = [
  { id: 'pa1', bands: 'A', make: (a) => said(`I can ${VERB[a]}, but I can't do anything else.`, [a], `I can't do anything else`, [a]) }, { id: 'pa2', make: (a, b) => said(`I can ${VERB[a]} or ${VERB[b]}. You choose!`, [a, b], `${VERB[a]} or ${VERB[b]}`, [a, b]) }, { id: 'pb1', bands: 'B', make: (a, b) => said(`I'd be glad to ${VERB[a]}, but please don't ask me to ${VERB[b]}!`, [a], `don't ask me to ${VERB[b]}`, [a, b]) },
];
/** rest: the two friends who are left [the one of evs[0], the one of evs[1]], evs: the two events. Gives { evs, friends: the two and Pip, ill: who has news, list: [0, 1] as it was planned, ways: every list that works (one, when it can be done), still }. */
export function makeSwap(rest, evs, grade, rnd = Math.random) {
  const fits = (i) => rest[i].can.includes(evs[i]), calm = rnd() < 0.3 && (fits(0) || fits(1)), beds = rnd() < 0.25, ills = mine(ILL, grade).filter((f) => !!f.still === calm);
  for (let k = 0; k < 400; k++) {
    const x = Math.floor(rnd() * 2), f = pick(ills, rnd), p = pick(mine(PIPS, grade), rnd), pe = mixed(evs, rnd); if (/foot/.test(f.make(evs[x], evs[1 - x]).text) && (!LEGS.includes(evs[x]) || LEGS.includes(evs[1 - x]))) continue;
    // somebody in bed is the easiest news: it only comes when the two others do not fit, and now and then by itself
    if (f.bed && k < 120 && !beds) continue;
    // the news never says the opposite of what this friend has said before
    if (!f.bed && (!fits(x) || (!f.still && denies(rest[x], evs[1 - x])))) continue;
    const friends = [...rest.map((q, i) => (i === x ? { animal: q.animal, id: f.id, ...f.make(evs[x], evs[1 - x]), news: true } : q)), { animal: 'pip', id: p.id, ...p.make(pe[0], pe[1]) }], ways = lineups(friends, evs), q = { evs, friends, ill: x, list: [0, 1], ways, still: ways.some((w) => w[0] === 0 && w[1] === 1) };
    if (ways.length && ways.length <= (k < 200 ? 2 : 4) && q.still === calm) return q;
  }
  const x = fits(0) && !fits(1) ? 1 : 0, friends = [...rest.map((q, i) => (i === x ? { animal: q.animal, id: 'late', ...LATE[bandOf(grade)](evs[x]), news: true } : q)), { animal: 'pip', id: 'pa2', ...PIPS[1].make(evs[0], evs[1]) }], ways = lineups(friends, evs);
  return { evs, friends, ill: x, list: [0, 1], ways, still: ways.some((w) => w[0] === 0 && w[1] === 1) };
}
/** How a friend's event went: one line. */
const CHEER = { toss: (n) => `${n}'s ring landed on the peg!`, hop: (n) => `${n} hopped over the pond!`, dance: (n) => `Everybody loved ${n.replace('The', 'the')}'s dance!`, hats: (n) => `${n} found the ring!` };
export const animalName = (a) => (a === 'pip' ? 'Pip' : `the ${a}`);
export const mateLine = (f, ev, ok) => (ok ? CHEER[ev](f.animal === 'pip' ? 'Pip' : `The ${f.animal}`) : `Remember the words: "${markFor(f, ev)}"!`);

// ---------------------------------------------------------------- level 5: the medals
const SPORT = { run: { v: 'run', did: 'ran', adj: 'fast', er: 'faster' }, jump: { v: 'jump', did: 'jumped', adj: 'high', er: 'higher' }, throw: { v: 'throw', did: 'threw', adj: 'far', er: 'further' } };
export const SPORTS = Object.keys(SPORT), SPORT_NAME = { run: 'The Race', jump: 'The High Jump', throw: 'The Long Throw' };
const won = (text, seq, mark) => ({ text, seq, mark });
// make(a, b, c: three animals in mixed order, s: the sport) → { text, seq: gold, silver, bronze, mark }. The animals are named in another order than they won.
export const MEDALS = [
  { id: 'ma1', bands: 'A', make: (a, b, c, s) => won(`The ${a} ${s.did} ${s.er} than the ${b}, but not as ${s.adj} as the ${c}.`, [c, a, b], `not as ${s.adj} as the ${c}`) },
  { id: 'ma2', bands: 'A', make: (a, b, c) => won(`The ${a} wasn't first, and the ${b} was last. The ${c} did very well!`, [c, a, b], 'wasn\'t first') },
  { id: 'ma3', bands: 'A', make: (a, b, c, s) => won(`The ${a} won. The ${b} didn't ${s.v} as ${s.adj} as the ${c}.`, [a, c, b], `didn't ${s.v} as ${s.adj} as the ${c}`) },
  { id: 'ma4', bands: 'A', only: 'run', make: (a, b, c) => won(`The ${a} came after the ${b}, but before the ${c}.`, [b, a, c], `after the ${b}`) },
  { id: 'ma5', bands: 'A', make: (a, b, c, s) => won(`The ${a} didn't win, but it ${s.did} ${s.er} than the ${b}. Look at the ${c}!`, [c, a, b], 'didn\'t win') },
  { id: 'ma6', bands: 'A', make: (a, b, c, s) => won(`The ${a} was good and the ${b} was better, but the ${c} was the best.`, [c, b, a], `the ${c} was the best`) },
  { id: 'mb1', bands: 'B', make: (a, b, c, s) => won(`Nobody but the ${b} ${s.did} ${s.er} than the ${a}. The ${c} did its best.`, [b, a, c], `Nobody but the ${b}`) },
  { id: 'mb2', bands: 'B', make: (a, b, c) => won(`Neither the ${a} nor the ${b} won, and the ${a} was last. What a day for the ${c}!`, [c, b, a], `Neither the ${a} nor the ${b} won`) },
  { id: 'mb3', bands: 'B', make: (a, b, c) => won(`The ${a} was beaten only by the ${b}. The ${c} was tired today.`, [b, a, c], `was beaten only by the ${b}`) },
  { id: 'mb4', bands: 'B', make: (a, b, c, s) => won(`Although the ${a} ${s.did} well, the other two were better. The ${b} didn't win.`, [c, b, a], 'the other two were better') },
  { id: 'mb5', bands: 'B', only: 'run', make: (a, b, c) => won(`When the ${a} finished, the ${b} had already finished, but the ${c} hadn't.`, [b, a, c], 'had already finished') },
  { id: 'mb6', bands: 'B', make: (a, b, c, s) => won(`The ${a} didn't ${s.v} as ${s.adj} as the ${b}, but the ${c} was even worse.`, [b, a, c], 'even worse') },
];
export const medalIds = (grade) => mine(MEDALS, grade).map((f) => f.id);
/** One prize-giving: { kind, id, sport, all: the three as they stand in the row, text, seq (animals: gold, silver, bronze), mark, half }. */
export function makeMedals(id, sport, rnd = Math.random) { const f = MEDALS.find((x) => x.id === id), sp = f.only || sport, [a, b, c] = mixed(FRIENDS, rnd), q = f.make(a, b, c, SPORT[sp]); return { kind: 'medals', id, sport: sp, all: mixed([a, b, c], rnd), ...q, half: () => [a, b, c] }; }

// ---------------------------------------------------------------- the plan of a visit, as data
/** The stages of a level: [{ st: 'race' | 'event' | 'plan' | 'news' | 'report' | 'ref' | 'team' | 'swap' | 'medals', n: points, ev }]. In level 3 the events are filled in while she plays. */
export function stagesOf(level) {
  if (level === 1) return [{ st: 'race', n: RACE }, { st: 'event', ev: 'toss', n: 4 }, { st: 'event', ev: 'hop', n: 3 }, { st: 'report', n: REPORT }];
  if (level === 2) return [{ st: 'race', n: RACE, forks: true }, { st: 'event', ev: 'hats', n: 4 }, { st: 'event', ev: 'dance', n: 3 }, { st: 'report', n: REPORT }];
  if (level === 4) return [{ st: 'race', n: 3 }, { st: 'ref', n: CALLS }, { st: 'report', n: REPORT }];
  if (level === 5) { const e = (k) => ({ st: 'event', ev: '', n: 2, mate: k }); return [{ st: 'team', n: 0 }, e(0), e(1), { st: 'swap', n: 0 }, e(2), e(3), { st: 'race', n: 3, forks: true, final: true }, { st: 'medals', n: 3 }]; }
  return [{ st: 'race', n: RACE }, { st: 'plan', n: 1 }, { st: 'event', ev: '', n: 3 }, { st: 'news', n: 1 }, { st: 'event', ev: '', n: 2 }, { st: 'report', n: REPORT }];
}

// ---------------------------------------------------------------- for tests/deep_print.mjs
const seeGate = (g) => `${g.thing}${g.animal ? ` (a ${g.animal} sleeps on it)` : ''}${g.flag ? ` (${g.flag} flag)` : ''}${g.arrow ? ` (the arrow points ${g.arrow})` : ''}`;
export function sample(level, grade, rnd) {
  if (level === 4) return sample4(grade, rnd); if (level === 5) return sample5(grade, rnd);
  const out = [], run = (id) => { const q = makeRun([id], { rnd }); out.push({ id, ask: `${q.text}\n   gates: ${q.gates.map(seeGate).join(', then ')}`, answer: q.gates.map((g) => BASE[g.move]).join(', then ') }); };
  [...runIds(level, grade, 'warm'), ...runIds(level, grade), ...(level === 2 ? runIds(level, grade, 'pair') : [])].forEach(run);
  for (const ev of level === 1 ? ['toss', 'hop'] : level === 2 ? ['hats', 'dance'] : EVENTS) for (const id of eventIds(ev, grade)) { const q = makeTask(ev, id, rnd), see = q.pegs ? q.pegs.map((p, i) => `${i + 1} ${p.colour} height ${p.h}`).join(' | ') : q.hats ? q.hats.map((h, i) => `${i + 1} ${h.size} ${h.colour}${h.sign ? ' with a ' + h.sign : ' plain'}`).join(' | ') : q.colours ? q.colours.map((c, i) => `${i + 1} ${c}`).join(' | ') : `${q.frogs} frogs, Pip is ${q.asleep ? 'asleep' : 'awake'}`; out.push({ id, ask: `${see}\n   ${q.text}`, answer: q.colours ? q.seq.map((i) => i + 1).join(' ') : q.seq ? q.seq.join(' ') : String(q.a + 1) }); }
  if (level === 3) for (let i = 0; i < 4; i++) { const q = makePlan(grade, rnd); out.push({ id: q.id, ask: `Weather: ${q.weather}\n   ${q.rows.map((r) => `${EVENT_NAME[r.ev]} ${SLOT(r.at)}-${SLOT(r.at + r.len)}`).join(' | ')}\n   ${q.notes.map((n) => n.text).join('\n   ')}\n   Which two?`, answer: q.good.map((p) => p.map((k) => EVENT_NAME[q.rows[k].ev]).join(' + ')).join(' or ') }); }
  if (level === 3) for (const id of newsIds(grade)) { const [P, O, X] = mixed(EVENTS, rnd), q = makeNews({ P, O, X }, id, rnd); out.push({ id, ask: `Closed until now: ${EVENT_NAME[X]}. Left: ${q.all.map((e) => EVENT_NAME[e]).join(', ')}\n   ${q.text}`, answer: EVENT_NAME[q.a] }); }
  const evs = level === 1 ? ['toss', 'hop'] : level === 2 ? ['hats', 'dance'] : ['hop', 'hats']; for (let i = 0; i < 3; i++) { const c = (n) => { const ok = Math.floor(rnd() * (n + 1)); return { n, ok, wet: n - ok }; }, log = { race: ['rope', 'bell', 'log', 'bridge'].map((thing) => { const move = kindOf(thing) === 'turn' ? pick(SIDES, rnd) : pick(['jump', 'crawl'], rnd); return { thing, move, ok: true }; }), short: level === 2 ? 1 + Math.floor(rnd() * 4) : 0, events: evs, toss: c(4), hop: c(3), dance: c(3), hats: c(4), closed: level === 3 ? 'toss' : '' }, q = makeReport(log, grade, rnd);
    out.push({ id: 'report', ask: `What happened: ${log.race.map((g) => `${DID[g.move]}${kindOf(g.thing) === 'turn' ? ' at' : ''} the ${g.thing}`).join('; ')}${log.short ? `; ${log.short} short ways` : ''}; ${evs.map((e) => `${EVENT_NAME[e]}: ${log[e].ok} of ${log[e].n} right`).join('; ')}${log.closed ? '; Ring Toss closed' : ''}\n   ${q.gaps.map((g) => `${g.before} ___ ${g.after}`).join('\n   ')}\n   tiles: ${q.tiles.join(' / ')}`, answer: q.gaps.map((g) => g.right).join(' / ') }); }
  return out;
}
/** What the reader of the print sees of a run. */
const seeRun = (sheet, run) => [run.v.start === 'early' ? 'starts, then the whistle' : 'whistle, then starts', ...sheet.course.map((at) => { const x = run.v[at], th = thingAt(sheet, at); return at === 'bell' ? `bell: rings ${x} times` : at === 'bridge' ? `bridge: ${{ '': 'crosses', stop: 'crosses, stands still on it for a while', before: 'claps, then crosses', after: 'crosses, then claps' }[x]}` : `${th}${sheet.nap && sheet.nap.at === at ? ` (${an(sheet.nap.animal).toLowerCase()} sleeps on it)` : ''}: ${{ jump: 'jumps over', crawl: 'crawls under', touch: 'jumps over and hits it with a foot' }[x]}`; }), run.v.end ? 'finish, bows' : 'finish, stands'].join(' > ');
function sample4(grade, rnd) {
  const out = [], ids = ruleIds(grade), sheet = (s) => s.runs.forEach((r) => { out.push({ id: s.rules.map((x) => x.id).join(' '), ask: `Rules: ${s.rules.map((x, i) => `(${i + 1}) ${x.text}`).join(' ')}\n   ${r.who}: ${seeRun(s, r)}\n   Which rule was broken, or was it fair?`, answer: r.broken < 0 ? 'fair' : String(r.broken + 1) }); if (s.by === 'Flora') { const q = makeWhy(s, r, grade, rnd); out.push({ id: 'why', ask: `(the same run; it was ${r.broken < 0 ? 'fair' : `not fair, rule ${r.broken + 1}`}) Flora: "${q.text}"\n   ${q.options.map((o, i) => `(${i + 1}) ${o}`).join(' ')}`, answer: String(q.a + 1) }); } });
  for (const id of ids) sheet(makeSheet([id, ...mixed(ids.filter((x) => x !== id), rnd)], { broken: [rnd() < 0.5], who: [pick(RUNNERS, rnd)], rnd })); for (let i = 0; i < 4; i++) makeSheets(grade, rnd).forEach(sheet);
  for (let i = 0; i < 4; i++) { const n = 6, l = { race: ['rope', 'bell', 'log'].map((thing) => ({ thing, move: kindOf(thing) === 'turn' ? pick(SIDES, rnd) : pick(['jump', 'crawl'], rnd), ok: true })), short: 0, events: ['ref', 'why'], ref: { n, ok: 4, green: 1 + Math.floor(rnd() * 4), asked: 1, why: 1 }, closed: '' }, q = makeReport(l, grade, rnd); out.push({ id: 'report', ask: `What happened: ${l.race.map((g) => `${DID[g.move]}${kindOf(g.thing) === 'turn' ? ' at' : ''} the ${g.thing}`).join('; ')}; 6 runs, the green flag ${l.ref.green} times; Flora was not happy at first and asked why it wasn't fair\n   ${q.gaps.map((g) => `${g.before} ___ ${g.after}`).join('\n   ')}\n   tiles: ${q.tiles.join(' / ')}`, answer: q.gaps.map((g) => g.right).join(' / ') }); }
  return out;
}
function sample5(grade, rnd) {
  const out = [], ids = clueIds(grade), names = (q, w) => w.map((f, i) => `${EVENT_NAME[q.evs[i]]}: ${animalName(q.friends[f].animal)}`).join(', ');
  for (let i = 0; i < 10; i++) { const q = makeTeam(mixed(ids, rnd), grade, rnd); out.push({ id: q.friends.map((f) => f.id).join(' '), ask: `Events: ${q.evs.map(NAME).join(', ')}. One friend for each.\n   ${q.friends.map((f) => `${f.animal}: "${f.text}"`).join('\n   ')}`, answer: names(q, q.sol) });
    const w = makeSwap([q.friends[q.sol[2]], q.friends[q.sol[3]]], q.evs.slice(2), grade, rnd); out.push({ id: w.friends.map((f) => f.id).join(' '), ask: `News! Events left: ${w.evs.map(NAME).join(', ')}. Two of these three friends go.\n   ${w.friends.map((f) => `${f.animal}${f.news ? ' (NEW)' : ''}: "${f.text}"`).join('\n   ')}`, answer: w.ways.map((x) => names(w, x)).join(' or ') }); }
  for (const id of medalIds(grade)) for (const sp of SPORTS.slice(0, 2)) { const q = makeMedals(id, sp, rnd); out.push({ id, ask: `${SPORT_NAME[q.sport]}. ${q.all.join(', ')}.\n   ${q.text}\n   Gold, silver, bronze?`, answer: q.seq.join(', ') }); }
  for (let i = 0; i < 6; i++) { const q = makeRun(mixed(runIds(5, grade, 'pair'), rnd), { rnd }); out.push({ id: q.id, ask: `${q.text}\n   gates: ${q.gates.map(seeGate).join(', then ')}`, answer: q.gates.map((g) => BASE[g.move]).join(', then ') }); }
  for (const ev of EVENTS) { const q = makeTask(ev, pick(eventIds(ev, grade), rnd), rnd), see = q.pegs ? q.pegs.map((p, i) => `${i + 1} ${p.colour} height ${p.h}`).join(' | ') : q.hats ? q.hats.map((h, i) => `${i + 1} ${h.size} ${h.colour}${h.sign ? ' with a ' + h.sign : ' plain'}`).join(' | ') : q.colours ? q.colours.map((c, i) => `${i + 1} ${c}`).join(' | ') : `${q.frogs} frogs, Pip is ${q.asleep ? 'asleep' : 'awake'}`; out.push({ id: q.id, ask: `${see}\n   ${q.text}`, answer: q.colours ? q.seq.map((i) => i + 1).join(' ') : q.seq ? q.seq.join(' ') : String(q.a + 1) }); }
  return out;
}
