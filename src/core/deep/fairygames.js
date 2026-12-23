// (22/12, turn 141) Fairy Games, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.8), levels 1-3. Pure rules and sentences; the board is
// ui/deep/fairygames.js, the pictures ui/deep/fairygames_art.js.
//
// 14 points a visit, 10 for the prize: the race 4, two events 4 + 3, today's news 3.
//   RACE: every order is given one obstacle EARLY: the card on the board is about the NEXT gate, the gate in front must be done from memory.
//   LEVEL 2: at every fork a short way (one order with two parts, more record points) or a long way (one part). The order is folded away.
//   LEVEL 3: the programme: which events are open, which are at the same time? After the first event an announcement changes the plan.
//   EVENTS: ring toss, mushroom hop, fairy dance, hat game. Each task is a sentence with exactly one answer, and the words that a hasty
//   reader picks out (colours, "tallest", the first verb) lead to a wrong one.
//   TODAY'S NEWS: a report about THIS visit, filled from tiles; the log of the visit decides what is true.
// Later levels: add a row to LEVELS, a plan to stagesOf() and frames to the lists below; nothing else counts levels.
// Every task: { id, text, mark or tests (the words that decide), half(rnd): what somebody does who only picks out the key words }.

export const TITLE = 'Fairy Games', TOTAL = 14, NEED = 10, RACE = 4, REPORT = 3, SHORT_NEED = 3;
export const LEVELS = [
  { en: 'The next gate', vi: 'Nhớ trước một bước', goal: 'Đạt 10 trên 14 điểm', clean: 'Đạt từ 13 điểm trở lên', skill: 'Nhớ đúng cả 4 chặng chạy',
    idea: { en: 'The card tells you about the NEXT gate. Read it, and keep it in your head!', vi: 'Tấm thẻ nói về cổng KẾ TIẾP. Con đọc và nhớ, rồi mới làm cổng trước mặt.' } },
  { en: 'Two ways to go', vi: 'Hai ngả đường', goal: 'Đạt 10 trên 14 điểm', clean: 'Đạt từ 13 điểm trở lên', skill: 'Chạy đúng 3 đường ngắn',
    idea: { en: 'The short way has two gates, and the long way has one. You choose!', vi: 'Đường ngắn có hai cổng, được nhiều điểm hơn. Đường dài có một cổng. Con tự chọn!' } },
  { en: 'The programme', vi: 'Xem lịch, chọn trò', goal: 'Đạt 10 trên 14 điểm', clean: 'Đạt từ 13 điểm trở lên', skill: 'Cả hai lần chọn trò đều đúng',
    idea: { en: 'Choose two events. Read the notes: one is closed, and two are at the same time!', vi: 'Con chọn hai trò. Đọc kỹ ghi chú: có trò đóng cửa, có trò trùng giờ.' } },
];
export const HELPER = { en: 'I will hold up the last order for you, and underline the important words.', vi: 'Tiên Bluebell giơ lại lệnh vừa rồi cho con xem, gạch chân chữ quan trọng và cho thêm thời gian. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'mustn\'t:không được|mustn:không được (mustn\'t)|either:cũng (không); một trong hai|neither:không cái nào trong hai|nor:cũng không|clap:vỗ tay; cái vỗ tay|clapping:vỗ tay|bow:cúi chào|bowing:cúi chào|spin:xoay một vòng|spinning:xoay vòng|jumping:nhảy lên|except:trừ|programme:chương trình, lịch|event:trò thi, sự kiện|events:các trò thi, sự kiện|toss:trò ném|unless:trừ khi|otherwise:nếu không thì|asleep:đang ngủ|awake:đang thức|opposite:ngược lại|taller:cao hơn|shorter:thấp hơn, ngắn hơn|tallest:cao nhất|shortest:thấp nhất|peg:cái cọc|pegs:những cái cọc|landed:đã rơi trúng|announcement:thông báo|cancelled:đã bị huỷ|usual:thường lệ|threw:đã ném (throw)|softer:mềm hơn|loudly:thật to|crawled:đã bò|hopped:đã nhảy lò cò|hoped:đã hy vọng|gap:chỗ trống|gaps:những chỗ trống|gate:cổng|gates:những cổng|instead:thay vì|neighbour:hàng xóm|drum:cái trống|none:không cái nào|places:chỗ|full:đầy, hết chỗ|wake:đánh thức|branch:cành cây|rope:sợi dây|fountain:đài phun nước|arrow:mũi tên|blown:đã thổi (blow)|rang:đã rung chuông (ring)|thrown:đã ném (throw)|began:đã bắt đầu (begin)|begun:đã bắt đầu (begin)|spun:đã xoay (spin)';
export const NAMES = ['Bluebell', 'Pip'];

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
  return mine(RUNS, grade).filter((f) => !f.warm && (level === 1 ? !f.facts || f.id === 'r7' || f.id === 'c5' : level === 3 ? f.facts || f.only : true)).map((f) => f.id);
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
/** Gaps that never stand in one report: a tile of one could also be true in the other ("I didn't throw the rope: I jumped over it"). */
const APART = [['g3', 'g8'], ['g3', 'g21']], quarrel = (gaps) => APART.some(([a, b]) => gaps.some((g) => g.id === a) && gaps.some((g) => g.id === b));
/** Three gaps about this visit (the race, then the two events), and the tiles: { gaps, tiles }. At most one gap counts something. prefer(ids): the order to try them in. */
export function makeReport(log, grade, rnd = Math.random, prefer = (ids) => ids) {
  const about = ['race', ...log.events.slice(0, 2)];
  for (let k = 0; k < 200; k++) {
    let counted = false; const gaps = about.map((w) => {
      const all = mine(GAPS, grade).filter((f) => f.about === w && !(counted && f.count) && f.when(log)), main = all.filter((f) => !f.last), ids = prefer(mixed(main.length ? main : all, rnd).map((f) => f.id)), id = k < 3 || rnd() < 0.4 ? ids[0] : pick(ids, rnd), f = GAPS.find((x) => x.id === id); if (f.count) counted = true;
      return { id, ...f.make(log, rnd) };
    });
    if (quarrel(gaps)) continue; const rights = gaps.map((g) => g.right), rest = gaps.flatMap((g) => g.wrong.map(([s]) => s)); if (new Set([...rights, ...rest]).size !== rights.length + rest.length) continue;
    return { kind: 'report', gaps, tiles: mixed([...rights, ...rest], rnd), text: 'Tell the truth about today. Fill the three gaps!' };
  }
  throw new Error('no report');
}
/** Why a tile was wrong in a gap: its own line, or the plain one for a tile that belongs to another gap. */
export const gapReason = (g, tile) => (g.wrong.find(([s]) => s === tile) || ['', `The right words are "${g.right}".`])[1];

// ---------------------------------------------------------------- the plan of a visit, as data
/** The stages of a level: [{ st: 'race' | 'event' | 'plan' | 'news' | 'report', n: points, ev }]. In level 3 the events are filled in while she plays. */
export function stagesOf(level) {
  if (level === 1) return [{ st: 'race', n: RACE }, { st: 'event', ev: 'toss', n: 4 }, { st: 'event', ev: 'hop', n: 3 }, { st: 'report', n: REPORT }];
  if (level === 2) return [{ st: 'race', n: RACE, forks: true }, { st: 'event', ev: 'hats', n: 4 }, { st: 'event', ev: 'dance', n: 3 }, { st: 'report', n: REPORT }];
  return [{ st: 'race', n: RACE }, { st: 'plan', n: 1 }, { st: 'event', ev: '', n: 3 }, { st: 'news', n: 1 }, { st: 'event', ev: '', n: 2 }, { st: 'report', n: REPORT }];
}

// ---------------------------------------------------------------- for tests/deep_print.mjs
const seeGate = (g) => `${g.thing}${g.animal ? ` (a ${g.animal} sleeps on it)` : ''}${g.flag ? ` (${g.flag} flag)` : ''}${g.arrow ? ` (the arrow points ${g.arrow})` : ''}`;
export function sample(level, grade, rnd) {
  const out = [], run = (id) => { const q = makeRun([id], { rnd }); out.push({ id, ask: `${q.text}\n   gates: ${q.gates.map(seeGate).join(', then ')}`, answer: q.gates.map((g) => BASE[g.move]).join(', then ') }); };
  [...runIds(level, grade, 'warm'), ...runIds(level, grade), ...(level === 2 ? runIds(level, grade, 'pair') : [])].forEach(run);
  for (const ev of level === 1 ? ['toss', 'hop'] : level === 2 ? ['hats', 'dance'] : EVENTS) for (const id of eventIds(ev, grade)) { const q = makeTask(ev, id, rnd), see = q.pegs ? q.pegs.map((p, i) => `${i + 1} ${p.colour} height ${p.h}`).join(' | ') : q.hats ? q.hats.map((h, i) => `${i + 1} ${h.size} ${h.colour}${h.sign ? ' with a ' + h.sign : ' plain'}`).join(' | ') : q.colours ? q.colours.map((c, i) => `${i + 1} ${c}`).join(' | ') : `${q.frogs} frogs, Pip is ${q.asleep ? 'asleep' : 'awake'}`; out.push({ id, ask: `${see}\n   ${q.text}`, answer: q.colours ? q.seq.map((i) => i + 1).join(' ') : q.seq ? q.seq.join(' ') : String(q.a + 1) }); }
  if (level === 3) for (let i = 0; i < 4; i++) { const q = makePlan(grade, rnd); out.push({ id: q.id, ask: `Weather: ${q.weather}\n   ${q.rows.map((r) => `${EVENT_NAME[r.ev]} ${SLOT(r.at)}-${SLOT(r.at + r.len)}`).join(' | ')}\n   ${q.notes.map((n) => n.text).join('\n   ')}\n   Which two?`, answer: q.good.map((p) => p.map((k) => EVENT_NAME[q.rows[k].ev]).join(' + ')).join(' or ') }); }
  if (level === 3) for (const id of newsIds(grade)) { const [P, O, X] = mixed(EVENTS, rnd), q = makeNews({ P, O, X }, id, rnd); out.push({ id, ask: `Closed until now: ${EVENT_NAME[X]}. Left: ${q.all.map((e) => EVENT_NAME[e]).join(', ')}\n   ${q.text}`, answer: EVENT_NAME[q.a] }); }
  const evs = level === 1 ? ['toss', 'hop'] : level === 2 ? ['hats', 'dance'] : ['hop', 'hats']; for (let i = 0; i < 3; i++) { const c = (n) => { const ok = Math.floor(rnd() * (n + 1)); return { n, ok, wet: n - ok }; }, log = { race: ['rope', 'bell', 'log', 'bridge'].map((thing) => { const move = kindOf(thing) === 'turn' ? pick(SIDES, rnd) : pick(['jump', 'crawl'], rnd); return { thing, move, ok: true }; }), short: level === 2 ? 1 + Math.floor(rnd() * 4) : 0, events: evs, toss: c(4), hop: c(3), dance: c(3), hats: c(4), closed: level === 3 ? 'toss' : '' }, q = makeReport(log, grade, rnd);
    out.push({ id: 'report', ask: `What happened: ${log.race.map((g) => `${DID[g.move]}${kindOf(g.thing) === 'turn' ? ' at' : ''} the ${g.thing}`).join('; ')}${log.short ? `; ${log.short} short ways` : ''}; ${evs.map((e) => `${EVENT_NAME[e]}: ${log[e].ok} of ${log[e].n} right`).join('; ')}${log.closed ? '; Ring Toss closed' : ''}\n   ${q.gaps.map((g) => `${g.before} ___ ${g.after}`).join('\n   ')}\n   tiles: ${q.tiles.join(' / ')}`, answer: q.gaps.map((g) => g.right).join(' / ') }); }
  return out;
}
