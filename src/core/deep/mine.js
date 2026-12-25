// (22/12, turn 142) Gem Mine, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.16), levels 1-3 (4 and 5: at the end of this file). Pure rules and sentences; the board is
// ui/deep/mine.js, the pictures ui/deep/mine_art.js.
//
// A visit goes down through three caves. Each cave is a wall of 5 x 5 rocks; five of them are things in plain sight (a lamp, a cart, …). In
// the others hide: a BIG STONE worth 3 (two in the last cave), two small gems worth 1 and one lock worth 2 (a sentence with a gap). The big
// stone does not show in the numbers on the wall: only the NOTE of the old miner tells where it is. Three strokes in a cave; up to three that
// are left over go down with the lift. Ten gems win.
// THE WALL SHAKES: a stroke on an empty rock while a big stone is still hidden knocks a piece off that stone (3, then 2, then 1). Reading first is
// the better plan; measured: who reads half of every note wins 26-43% of the visits with this rule, 53-71% without it.
// A NOTE is a list of groups: { any: [clue, …] } = one of these places, { none: [clue, …] } = none of these. The groups together fit exactly
// one rock of the wall; each group alone fits three or more, so somebody who reads half of the note has to guess.
import { exampleOf, gapChoices } from '../examples.js';
import { MINE_SIDE, mineHint } from '../landgames.js';

export const TITLE = 'Gem Mine', N = MINE_SIDE, CELLS = N * N, CAVES = 3, STONES = 4, STROKES = 3, CARRY = 3, NEED = 10, RICH = 15, BIG = 3, LOCK = 2, HELP_STROKES = 1;
export const LEVELS = [
  { en: 'One clue', vi: 'Một mẩu giấy, một chỗ', goal: 'Đào được 10 viên', clean: 'Đủ 4 viên lớn, không đào hụt trước đó', skill: 'Được 15 viên nhờ đọc số lấp lánh',
    idea: { en: 'The note says exactly where the big stone is. Read every little word!', vi: 'Giấy chỉ đúng một tảng. Đọc kỹ chữ nhỏ: just below = ngay dưới, row = hàng ngang, column = cột dọc.' } },
  { en: 'Two clues', vi: 'Hai manh mối', goal: 'Đào được 10 viên', clean: 'Đủ 4 viên lớn, không đào hụt trước đó', skill: 'Được 15 viên nhờ đọc số lấp lánh',
    idea: { en: 'One clue is not enough. Find the rock that fits both of them!', vi: 'Mỗi manh mối đúng với vài tảng, chỉ một tảng đúng CẢ HAI. "Next to" là chung một cạnh.' } },
  { en: "Might and won't", vi: "Có thể (might), không (won't)", goal: 'Đào được 10 viên', clean: 'Đủ 4 viên lớn, không đào hụt trước đó', skill: 'Được 15 viên nhờ đọc số lấp lánh',
    idea: { en: "Look at every place where it might be. Then cross out where it won't be!", vi: "Tìm mọi chỗ có thể (might), rồi lấy phấn gạch những chỗ không thể (won't)." } },
  { en: 'One is a joke', vi: 'Hai tờ giấy, một tờ là trò đùa', goal: 'Đào được 10 viên', clean: 'Đủ 4 viên lớn, không đào hụt trước đó', skill: 'Được 14 viên nhờ đọc số lấp lánh',
    idea: { en: 'Two notes, but one is a joke. Everything in the joke is wrong! Find the mistake.', vi: 'Một tờ là đùa, câu nào cũng sai. Nhìn tường tìm chỗ sai, đừng đoán!' } },
  { en: 'The crystal door', vi: 'Đèn của ai? mine, his, hers, theirs', goal: 'Đủ 10 viên để mở cửa pha lê', clean: 'Đủ 9 viên pha lê, không đào hụt trước đó', skill: 'Hai hang đào đúng thứ tự vẽ trên cửa',
    idea: { en: 'Who wrote the note? Then you know whose lamp is "mine". Go from lamp to crystal!', vi: 'Ai viết giấy? mine là đèn của người đó, hers: của cô ấy, theirs: của họ.' } },
];
export const HELPER = { en: 'I will underline the important words and give you one more pickaxe in every cave.', vi: 'Bác Garnet gạch chân những chữ quan trọng và cho thêm một cái cuốc mỗi hang. Con có muốn được giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'cart:xe goòng, xe đẩy|shovel:cái xẻng|ruby:hồng ngọc|emerald:ngọc lục bảo|sapphire:ngọc xanh (sa-phia)|diamond:kim cương|column:cột dọc|pickaxe:cuốc chim|barrel:cái thùng gỗ|drum:cái trống|mole:con chuột chũi|dug:đã đào (quá khứ của dig)|joke:trò đùa, chuyện cười|jokes:trò đùa, chuyện cười|crystal:pha lê, viên pha lê|crystals:các viên pha lê|boing:bô-ing (tiếng lò xo bật)|comb:cái lược|clap:vỗ tay';
export const NAMES = ['Flint', 'Button', 'Opal'];

/** The things that can stand in the wall, five in each cave. */
export const THINGS = ['lamp', 'ladder', 'cart', 'bucket', 'drum', 'barrel', 'shovel', 'helmet'];
export const JEWELS = ['ruby', 'emerald', 'sapphire', 'diamond'];
/** What sits in an empty rock: { id: a picture of ui/deep/mine_art.js, en }. */
export const FINDS = [{ id: 'boot', en: 'An old boot!' }, { id: 'mole', en: 'A sleepy mole!' }, { id: 'sandwich', en: 'Half a sandwich!' }, { id: 'snail', en: 'A little snail!' }, { id: 'clock', en: 'A noisy clock!' }, { id: 'teapot', en: 'A teapot!' }, { id: 'umbrella', en: 'An umbrella!' }, { id: 'frog', en: 'A surprised frog!' }];
/** The diary of the old miner: one page lies under every big stone. Twelve pages, three good visits. */
export const DIARY = [
  'Day 1. It is dark down here, and I only have one sandwich.',
  "Day 2. A bat ate half of my sandwich. He didn't even say sorry.",
  'Day 3. The bat came back, so I gave him a name: Button.',
  "Day 5. Button likes music. He can't sing, but he tries very hard.",
  'Day 8. I found a ruby! Button sat on it and fell asleep.',
  "Day 12. My wife says I talk to a bat too much. Button doesn't agree.",
  'Day 20. The lift stopped, so we sang songs for three hours.',
  'Day 21. The lift works again, but I miss the songs.',
  'Day 40. My bag is too heavy. I am hiding my stones in the walls.',
  'Day 41. I forget everything! I must write down where the stones are.',
  'Day 60. I am going home to grow tomatoes. Button is coming with me.',
  "Last day. My stones are for somebody who reads every word. That's you!",
];
/** How many pages a save says the child has read. */
export const pagesOf = (st) => { const n = st && st.diary; return typeof n === 'number' && n > 0 ? Math.min(DIARY.length, Math.floor(n)) : 0; };

// ---------------------------------------------------------------- the wall and the clues
export const rowOf = (i) => Math.floor(i / N), colOf = (i) => i % N;
const near = (i, j) => Math.abs(rowOf(i) - rowOf(j)) + Math.abs(colOf(i) - colOf(j)) === 1;
const isCorner = (i) => [0, N - 1].includes(rowOf(i)) && [0, N - 1].includes(colOf(i)), isEdge = (i) => [0, N - 1].includes(rowOf(i)) || [0, N - 1].includes(colOf(i));
const CORNERS = [0, N - 1, CELLS - N, CELLS - 1], MID = (N - 1) / 2;
const LINES = { top: ['in the top row', (i) => rowOf(i) === 0], bottom: ['in the bottom row', (i) => rowOf(i) === N - 1], midrow: ['in the middle row', (i) => rowOf(i) === MID], left: ['in the left column', (i) => colOf(i) === 0], right: ['in the right column', (i) => colOf(i) === N - 1], midcol: ['in the middle column', (i) => colOf(i) === MID] };
const ROWS = ['top', 'midrow', 'bottom'], COLS = ['left', 'midcol', 'right'], STEP = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }, DIRS = Object.keys(STEP);
const BESIDE = { up: 'just above', down: 'just below', left: 'just to the left of', right: 'just to the right of' }, WAY = { up: 'up', down: 'down', left: 'to the left', right: 'to the right' };
/** The rock n steps from rock i, or -1 outside the wall. */
export const stepFrom = (i, dir, n = 1) => { const r = rowOf(i) + STEP[dir][0] * n, c = colOf(i) + STEP[dir][1] * n; return r >= 0 && c >= 0 && r < N && c < N ? r * N + c : -1; };
/** The corner nearest to rock i, or -1 when two are about as near (then the words would not be clear). */
export function nearCorner(i) { const d = CORNERS.map((c) => [Math.hypot(rowOf(c) - rowOf(i), colOf(c) - colOf(i)), c]).sort((a, b) => a[0] - b[0]); return d[0][0] > 0 && d[1][0] - d[0][0] > 0.9 ? d[0][1] : -1; }

/** A clue: { k, a, b, v }: k the kind, a and b names of things, v a direction or a line. at: { lamp: 7, … } where the things stand. */
export function fits(at, q, i) {
  const a = at[q.a], b = at[q.b];
  switch (q.k) {
    case 'next': return near(i, a); case 'both': return near(i, a) && near(i, b); case 'row': return rowOf(i) === rowOf(a); case 'col': return colOf(i) === colOf(a);
    case 'by': return stepFrom(a, q.v) === i; case 'two': return stepFrom(a, q.v, 2) === i; case 'cross': return rowOf(i) === rowOf(a) && colOf(i) === colOf(b);
    case 'mid': return stepFrom(a, q.v) === i && stepFrom(i, q.v) === b; case 'cnear': return nearCorner(a) === i; case 'line': return LINES[q.v][1](i); case 'mline': return LINES[q.v][1](i) && (ROWS.includes(q.v) ? colOf(i) : rowOf(i)) === MID;
    case 'corner': return isCorner(i); case 'edge': return isEdge(i); default: return false;
  }
}
/** The words of a clue, as they stand after "is" or "won't be". */
export function phrase(q) {
  const a = `the ${q.a}`, b = `the ${q.b}`;
  return { next: () => `next to ${a}`, both: () => `next to both ${a} and ${b}`, row: () => `in the same row as ${a}`, col: () => `in the same column as ${a}`, by: () => `${BESIDE[q.v]} ${a}`, two: () => `two rocks ${WAY[q.v]}`, cross: () => `in the same row as ${a} and in the same column as ${b}`,
    mid: () => `between ${a} and ${b}`, cnear: () => `in the corner nearest to ${a}`, line: () => LINES[q.v][0], mline: () => `in the middle of ${LINES[q.v][0].slice(3)}`, corner: () => 'in a corner', edge: () => 'at the edge of the wall' }[q.k]();
}
export const groupFits = (at, g, i) => (g.any ? g.any.some((q) => fits(at, q, i)) : !g.none.some((q) => fits(at, q, i)));
/** The rocks a note (or some of its groups) can mean: every rock of the wall that is not a thing. */
export function placesOf(at, groups) { const taken = Object.values(at); return Array.from({ length: CELLS }, (_, i) => i).filter((i) => !taken.includes(i) && groups.every((g) => groupFits(at, g, i))); }

// ---------------------------------------------------------------- the notes
const pick = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length];
const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const yes = (...q) => ({ any: q }), no = (...q) => ({ none: q });
const cap = (s) => s[0].toUpperCase() + s.slice(1);
/** The rocks somebody looks at who catches only the easy half of a single clue (the thing, not the little words). */
export function halfOf(at, q) {
  const all = placesOf(at, []), arm = (t) => all.filter((i) => DIRS.some((d) => stepFrom(t, d) === i || stepFrom(t, d, 2) === i));
  return ['by', 'two'].includes(q.k) ? arm(at[q.a]) : q.k === 'cross' ? all.filter((i) => rowOf(i) === rowOf(at[q.a])) : ['mid', 'both'].includes(q.k) ? all.filter((i) => near(i, at[q.a]) || near(i, at[q.b])) : q.k === 'cnear' ? all.filter(isCorner) : q.k === 'mline' ? all.filter(LINES[q.v][1]) : all.filter((i) => fits(at, q, i));
}
const oneOf = (make) => (T, rnd) => [yes(make(T, rnd))];
/** Level 1: one clue that names one rock. */
const ONE = {
  over: oneOf((T, rnd) => ({ k: 'by', a: T[0], v: pick(['up', 'down'], rnd) })), side: oneOf((T, rnd) => ({ k: 'by', a: T[0], v: pick(['left', 'right'], rnd) })), two: oneOf((T, rnd) => ({ k: 'two', a: T[0], v: pick(DIRS, rnd) })),
  cross: oneOf((T) => ({ k: 'cross', a: T[0], b: T[1] })), mid: oneOf((T, rnd) => ({ k: 'mid', a: T[0], b: T[1], v: pick(DIRS, rnd) })), both: oneOf((T) => ({ k: 'both', a: T[0], b: T[1] })), cnear: oneOf((T) => ({ k: 'cnear', a: T[0] })), mline: oneOf((T, rnd) => ({ k: 'mline', v: pick(['top', 'bottom', 'left', 'right'], rnd) })),
};
const line = (rnd, of = [...ROWS, ...COLS]) => ({ k: 'line', v: pick(of, rnd) });
/** Level 2: two clues, each fits three rocks or more, both together one. */
const TWO = {
  nr: (T) => [yes({ k: 'next', a: T[0] }), yes({ k: 'row', a: T[1] })], nc: (T) => [yes({ k: 'next', a: T[0] }), yes({ k: 'col', a: T[1] })], nk: (T, rnd) => [yes({ k: 'next', a: T[0] }), yes(line(rnd))],
  nn: (T) => [yes({ k: 'next', a: T[0] }), yes({ k: 'next', a: T[1] })], rk: (T, rnd) => (rnd() < 0.5 ? [yes({ k: 'row', a: T[0] }), yes(line(rnd, COLS))] : [yes({ k: 'col', a: T[0] }), yes(line(rnd, ROWS))]),
  cn: (T) => [yes({ k: 'corner' }), yes({ k: 'next', a: T[0] })], en: (T) => [yes({ k: 'edge' }), yes({ k: 'next', a: T[0] })],
};
const TWO_B = { nz: (T, rnd) => { const v = mixed([...ROWS, ...COLS], rnd); return [yes({ k: 'next', a: T[0] }), no({ k: 'line', v: v[0] }, { k: 'line', v: v[1] })]; }, rx: (T, rnd) => [yes({ k: pick(['row', 'col'], rnd), a: T[0] }), no({ k: 'next', a: T[0] }), no({ k: 'edge' })] };
/** Level 3: places where it might be; what it won't be is chosen in makeNote, so that one rock is left. */
const MIGHT = {
  mnn: (T) => [yes({ k: 'next', a: T[0] }, { k: 'next', a: T[1] })], mcn: () => [yes({ k: 'corner' })], mnc: (T) => [yes({ k: 'next', a: T[0] }, { k: 'corner' })], mr: (T, rnd) => [yes({ k: pick(['row', 'col'], rnd), a: T[0] })], mln: (T, rnd) => [yes(line(rnd))], mx: (T, rnd) => [yes({ k: 'next', a: T[0] }, line(rnd))],
};
const MIGHT_B = { mif: MIGHT.mnn };
const FRAMES = [ONE, TWO, MIGHT], MORE_B = [{}, TWO_B, MIGHT_B];
/** The ids of a level for a grade: the ways a note can be made. They never change their meaning. */
export const framesOf = (level, grade = 6) => [...Object.keys(FRAMES[level - 1]), ...(grade >= 8 ? Object.keys(MORE_B[level - 1]) : [])];
const makerOf = (id) => Object.assign({}, ...FRAMES, ...MORE_B)[id];

/** Is this note fair on this wall? Exactly one rock for the whole note, three or more for each part of it. "Count two rocks": no ladder or other
 *  thing may stand between them, because it is not a rock and a careful child would not count it. */
export function fair(at, groups) {
  const all = placesOf(at, groups), q0 = groups[0].any && groups[0].any[0]; if (all.length !== 1) return false; if (q0 && q0.k === 'two' && Object.values(at).includes(stepFrom(at[q0.a], q0.v))) return false; if (groups.length === 1) { const h = halfOf(at, groups[0].any[0]); return h.length >= 3 && h.includes(all[0]); }
  if (groups.some((g) => g.any && g.any.some((q) => !placesOf(at, [yes(q)]).length))) return false;
  const sizes = groups.map((g) => placesOf(at, [g]).length); if (sizes.some((n) => n < 3) || sizes[0] + sizes[1] < (groups.some((g) => g.any && g.any[0].k === 'corner') ? 7 : 8)) return false;      // a corner has four rocks, and three at most lie next to a thing beside it
  for (let k = 0; k < groups.length; k++) if (placesOf(at, groups.filter((_, i) => i !== k)).length < 2) return false;      // no part is useless
  return true;
}
/** What the big stone won't be next to, in, …: one clue or two, both needed, that leave one rock of the places where it might be. */
function wontOf(at, might, T, rnd) {
  const here = placesOf(at, [might]); if (here.length < 3) return null; const used = might.any.map((q) => JSON.stringify(q));
  const list = mixed([...Object.keys(LINES).map((v) => ({ k: 'line', v })), { k: 'corner' }, { k: 'edge' }, ...T.flatMap((a) => ['next', 'row', 'col'].map((k) => ({ k, a })))].filter((q) => !used.includes(JSON.stringify(q))), rnd), cut = (q) => here.filter((i) => fits(at, q, i)).length;
  const good = list.filter((q) => cut(q) > 0 && cut(q) < here.length), left = (...q) => placesOf(at, [might, no(...q)]).length; const one = good.filter((q) => left(q) === 1);
  if (one.length && rnd() < 0.45) return no(one[0]); for (const a of good) for (const b of good) if (a !== b && a.k !== b.k && left(a) > 1 && left(b) > 1 && left(a, b) === 1) return no(a, b); return one.length ? no(one[0]) : null;
}
/** The groups of a note of this kind on this wall, or null. T: the names of the things, mixed. */
export function makeGroups(at, id, T, rnd) {
  let groups = makerOf(id)(T, rnd); if (id[0] === 'm' && MIGHT[id] || id === 'mif') { const w = wontOf(at, groups[0], mixed(T, rnd), rnd); if (!w) return null; groups = [groups[0], w]; }
  return fair(at, groups) ? groups : null;
}

/** The sentences of a note: { text, marks: [[the words of each clue], …] } with one list for each group. */
export function sayNote(id, groups, stone, { grade = 6, rnd = Math.random } = {}) {
  const B = grade >= 8, R = `the ${stone}`, q = groups[0].any[0], p = phrase(q), marks = groups.map((g) => (g.any || g.none).map(phrase)); let text;
  if (ONE[id]) {
    if (id === 'two') { marks[0] = [`two rocks ${WAY[q.v]}`]; text = pick(B ? [`If you start at the ${q.a} and go two rocks ${WAY[q.v]}, you will find ${R}.`, `Start at the ${q.a} and count two rocks ${WAY[q.v]}. The second one is hiding ${R}.`] : [`Start at the ${q.a}. Go two rocks ${WAY[q.v]} and dig there for ${R}!`, `Start at the ${q.a} and count two rocks ${WAY[q.v]}. ${cap(R)} is in the second one!`], rnd); }
    else text = pick(B ? [`If you dig ${p}, you will find ${R}.`, `I have hidden ${R} ${p}.`, `The rock ${p} looks boring, but ${R} is in it.`] : [`${cap(R)} is ${p}.`, `You will find ${R} ${p}.`, `Dig ${p}. ${cap(R)} is there!`], rnd);
  } else if (id === 'rx') { marks[1] = ["isn't next to it"]; text = `${cap(R)} is ${p}, but it isn't next to it. It isn't ${phrase(groups[2].none[0])} either.`; }
  else if (id === 'nz') { const [a, b] = groups[1].none.map(phrase); text = pick([`${cap(R)} is ${p}. It is ${a.replace('in ', 'in neither ')} nor ${b.replace('in ', '')}.`, `I hid ${R} ${p}, but it isn't ${a} or ${b}.`], rnd); marks[1] = [a.replace('in ', ''), b.replace('in ', '')]; }
  else if (TWO[id]) { const s = phrase(groups[1].any[0]); text = pick(B ? [`I have hidden ${R} ${p}. The same rock is also ${s}.`, `If a rock is ${p} and also ${s}, dig there for ${R}!`, `${cap(R)} is ${p}, and it is ${s}, too.`] : [`${cap(R)} is ${p}. It is also ${s}.`, `You will find ${R} ${p}. It is ${s}, too.`, `Look ${p}. ${cap(R)} is there, and it is ${s}.`], rnd); }
  else {
    const r = groups[0].any[1] && phrase(groups[0].any[1]), [c, d] = groups[1].none.map(phrase);
    const one = id === 'mif' ? `If ${R} isn't ${p}, it will be ${r}.` : r ? pick(B ? [`${cap(R)} could be ${p} or ${r}.`, d ? `${cap(R)} might be ${p} or ${r}.` : `I am not sure, but ${R} might be ${p} or ${r}.`] : [`${cap(R)} might be ${p} or ${r}.`, `${cap(R)} might be ${p}, or it might be ${r}.`], rnd) : pick(B ? [`I am not sure, but ${R} might be ${p}.`, `${cap(R)} could be ${p}.`] : [`${cap(R)} might be ${p}.`, `I think ${R} might be ${p}.`], rnd);
    const two = d ? pick(B && id !== 'mif' ? [`It can't be ${c}, and it won't be ${d} either.`, `It won't be ${c}, and it can't be ${d}.`] : [`It won't be ${c} or ${d}.`, `It won't be ${c}, and it won't be ${d}.`], rnd) : pick(B ? [`However, it can't be ${c}.`, `It won't be ${c}, though.`] : [`But it won't be ${c}.`, `It won't be ${c}.`], rnd); text = `${one} ${two}`;
  }
  return { text, marks };
}

/** One cave: { things: { lamp: 7, … }, wall: ['none' | 'gem' | 'lock' | 'big' | 'thing', …], notes: [{ id, stone, cell, groups, text, marks }], start, ps, no }.
 *  lists: for each big stone the ids to try, the best first. trial: the cave of the first try (no small gems). */
export function makeCave({ level = 1, grade = 6, no: num = 0, lists = [framesOf(level, grade)], stones = null, trial = false, rnd = Math.random } = {}) {
  const names = stones || mixed(JEWELS, rnd);
  for (let round = 0; ; round++) {
    const cells = mixed(Array.from({ length: CELLS }, (_, i) => i), rnd), T = mixed(THINGS, rnd).slice(0, 5), at = Object.fromEntries(T.map((s, k) => [s, cells[k]])), notes = [];
    for (let n = 0; n < lists.length; n++) {
      const ids = round < 600 ? lists[n].slice(0, 1 + Math.floor(round / 60)) : mixed(framesOf(level, grade), rnd); let got = null;      // the asked kind first; another one only when sixty walls did not bring it, any kind after six hundred: a wall always comes
      for (const id of ids) { for (let k = 0; k < 24 && !got; k++) { const g = makeGroups(at, id, mixed(T, rnd), rnd); if (!g || (trial && g.some((x) => x.none && x.none.length > 1))) continue; const cell = placesOf(at, g)[0]; if (!notes.some((x) => x.cell === cell)) got = { id, groups: g, cell }; } if (got) break; }
      if (!got) break; notes.push({ ...got, stone: names[n], ...sayNote(got.id, got.groups, names[n], { grade, rnd }) });
    }
    if (notes.length < lists.length) continue;
    const wall = Array.from({ length: CELLS }, () => 'none'); for (const i of Object.values(at)) wall[i] = 'thing'; for (const x of notes) wall[x.cell] = 'big';
    let free = wall.map((k, i) => (k === 'none' ? i : -1)).filter((i) => i >= 0), ps = null;
    if (level >= 3 && !trial) { const v = pick(Object.keys(LINES).filter((s) => free.filter(LINES[s][1]).length >= 3), rnd); if (!v) continue; ps = { k: 'line', v }; free = free.filter((i) => !fits(at, ps, i)); if (free.length < 7) continue; }
    if (!trial) mixed(free, rnd).slice(0, 3).forEach((i, k) => { wall[i] = k ? 'gem' : 'lock'; });
    const open = wall.map((k, i) => (k === 'none' && sparkles(wall, i) ? i : -1)).filter((i) => i >= 0), start = trial ? -1 : open.length ? pick(open, rnd) : -2; if (start < -1) continue;      // one empty rock is open: a number to begin with
    return { no: num, things: at, wall, notes, start, ps, psText: ps ? `P.S. ${pick(grade >= 8 ? [`You won't find small gems ${phrase(ps)}.`, `There can't be small gems ${phrase(ps)}.`] : [`There won't be small gems ${phrase(ps)}.`, `You won't find small gems ${phrase(ps)}.`], rnd)}` : '' };
  }
}
/** What a big stone is still worth after so many empty strokes in its cave. */
export const worth = (shakes) => Math.max(1, BIG - shakes);
/** The number on an open rock: how many of the eight rocks around it hide small gems (the lock is one of them). A big stone and a thing do not count. */
export const sparkles = (wall, i) => (i < 0 ? 0 : mineHint(wall.map((k) => (k === 'gem' || k === 'lock' ? k : 'none')), i));

// ---------------------------------------------------------------- what is said about a stroke
/** Why this rock is not the one of the note: { line, mark: the words of the note that decide it, g: the number of the group }. */
export function reason(at, note, i) {
  const k = note.groups.findIndex((g) => !groupFits(at, g, i)); if (k < 0) return null; const g = note.groups[k], m = note.marks[k], this_ = (s) => `This rock isn't ${s}.`;
  if (g.none) { const j = g.none.findIndex((q) => fits(at, q, i)), p = phrase(g.none[j]); return { line: `This rock is ${p}, but the ${note.stone} ${note.id[0] === 'm' ? "won't be" : "isn't"} there.`, mark: m[j], g: k }; }
  const [q, r] = g.any, touch = g.any.some((x) => ['next', 'both'].includes(x.k) && [x.a, x.b].some((n) => at[n] >= 0 && !near(i, at[n]) && Math.abs(rowOf(i) - rowOf(at[n])) === 1 && Math.abs(colOf(i) - colOf(at[n])) === 1));
  if (touch) return { line: '"Next to" means side by side, so not this rock.', mark: r ? m : m[0], g: k };      // it only touches the thing at a corner
  if (r) return { line: this_(`${phrase(q)} or ${phrase(r)}`), mark: m, g: k };
  if (q.k === 'cross') { const bad = rowOf(i) !== rowOf(at[q.a]) ? { k: 'row', a: q.a } : { k: 'col', a: q.b }; return { line: this_(phrase(bad)), mark: phrase(bad), g: k }; }
  if (q.k === 'both') { const a = near(i, at[q.a]) ? q.b : q.a; return { line: this_(`next to the ${a}`), mark: m[0], g: k }; }
  if (q.k === 'two') return { line: `Start at the ${q.a} again and count two rocks ${WAY[q.v]}.`, mark: m[0], g: k };
  return { line: this_(phrase(q)), mark: m[0], g: k };
}
/** All the deciding words of a note, for the helper and for the answer when a cave is left. */
export const marksOf = (note) => note.marks.flat();
export const HELLO = ['The number tells you how many rocks around it are hiding small gems.', 'A pickaxe you save now goes down with you.', 'This is the last cave. Two big stones are hiding here!'];
export const LINES_OF = {
  trial: 'Just a try. My grandfather Flint wrote this note. Where should we dig?', extra: 'Once more! Another note from my grandfather.',
  gem: 'A small gem! Well dug!', gemStill: (s) => `A small gem! But the ${s} is still hiding.`, none: (n) => (n ? `No gem here, but ${n === 1 ? '1 rock around it has' : `${n} rocks around it have`} small gems.` : 'No gem here, and no small gems around it.'),
  thing: (s) => `That is ${/^[aeiou]/.test(s) ? 'an' : 'a'} ${s}, not a rock. It hides nothing.`, all: 'We found everything here. Take the lift down!', allLast: 'We found everything here. Up we go!', sure: (s) => `The ${s} is still hiding here. Do you really want to go?`, lose: 'You can only carry three pickaxes. Do you really want to go?',
  stay: (n) => `You still have ${n === 1 ? 'one pickaxe' : `${n} pickaxes`}, and there are small gems here. Do you really want to go?`, tried: 'You found it! Now the real mine begins.', again: 'You found it! My grandfather would be proud of you.', one: (s) => `Well read! Now find the ${s}, too.`, big: 'Well read! Now use the numbers to find small gems, or take the lift.', bigLast: (up) => `Well read! There are no pickaxes left, so ${up ? 'up' : 'down'} we go.`,
  was: (s) => `The ${s} was here. Look at the words again.`, wereTwo: 'The two big stones were here. Look at the words again.', lock: 'A lock! Which word opens it?', open: 'Click! The lock is open: two gems for you.', shut: 'That word does not fit, so the lock stays shut.', rusty: 'The lock is so old that it falls off. Here is a gem!',
};

/** The sentence on a lock: { card, text, opts: three cards, a }, or null when the unit has too few examples. asked: ids that are used up. */
export function makeLock(cards, asked = [], rnd = Math.random) {
  const unit = (id) => String(id).split(':')[0], word = (id) => String(id).slice(String(id).indexOf(':') + 1), pool = (cards || []).filter((c) => c && c.word && c.id && exampleOf(c.id));
  for (const card of mixed(pool.filter((c) => !asked.includes(c.id)), rnd)) { const ok = new Set(gapChoices(card.id)), other = mixed(pool.filter((c) => c.id !== card.id && unit(c.id) === unit(card.id) && ok.has(word(c.id)) && c.word.length < 19 && c.word.toLowerCase() !== card.word.toLowerCase()), rnd).slice(0, 2); if (other.length < 2 || card.word.length > 18) continue; const opts = mixed([card, ...other], rnd); return { card, text: exampleOf(card.id), opts, a: opts.indexOf(card) }; }
  return null;
}
/** Tasks for a second reader (tests/deep_print.mjs): a wall in letters and its notes. */
export function sample(level, grade, rnd) {
  if (level > 3) return sampleLate(level, grade, rnd);
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXY', cut = (i) => `${abc[i]}`; return framesOf(level, grade).map((id) => { const c = makeCave({ level, grade, lists: [[id]], rnd }), name = (i) => Object.keys(c.things).find((s) => c.things[s] === i); const pic = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, k) => (name(r * N + k) || cut(r * N + k)).padEnd(8)).join(' ')).join('\n');
    return { id, ask: `${pic}\n   "${c.notes[0].text}" Which rock?`, answer: cut(c.notes[0].cell) }; });
}

// ================================================================ level 4: one of the two notes is a joke
// (23/12) Two notes lie in every cave. Each says something about the WALL (a fact: about the things, or about the numbers on the open rocks) and where the big
// stone is. One note is a joke of Opal, the little sister of Flint: everything in a joke is wrong. The fact of the joke can be proved wrong, and the fact
// of the other note right, with what the child sees; so nobody has to guess. In the last cave a P.S. says that a rock is empty: in the joke this is wrong, too,
// so the second big stone is there. A stroke into the place of the joke opens a box with a spring: the bang breaks the stone (3 becomes 1).
/** How many big stones a visit has, how many pickaxes a cave gives, what a big stone is worth after n empty strokes (in level 5 a crystal gives one gem, the last one
 *  of a cave two when no stroke was empty), and the gems of the skill star. */
export const stonesOf = (level) => (level === 5 ? 9 : STONES), strokesOf = (level) => (level === 5 ? 4 : STROKES), worthIn = (level, n, left = 1) => (level === 5 ? (left > 1 || n ? 1 : 2) : worth(n)), RICH_JOKE = 14, BOING = 2;
/** What the numbers of the open rocks tell: rocks that cannot hide a small gem (they touch a 0), and rocks one of which must hide one. open: { rock: number }. */
export function seenOf(at, open) {
  const things = Object.values(at), closed = Array.from({ length: CELLS }, (_, i) => i).filter((i) => !things.includes(i) && open[i] === undefined), touch = (i, j) => i !== j && Math.abs(rowOf(i) - rowOf(j)) < 2 && Math.abs(colOf(i) - colOf(j)) < 2;
  const nums = Object.keys(open).map(Number), dead = new Set(closed.filter((i) => nums.some((j) => open[j] === 0 && touch(i, j)))), must = nums.filter((j) => open[j] > 0).map((j) => closed.filter((i) => touch(i, j) && !dead.has(i)));
  return { closed, dead, must };
}
/** A fact: { f: 'thing', s, q } the thing s stands in the place q · { f: 'num', q, i, n } the open rock i (in the place q) has n small gems around it ·
 *  { f: 'some' | 'none', q } there is a / there is no small gem in the place q · { f: 'more' | 'same', q, r, i, j } two open rocks.
 *  proofOf: true or false when the child can see it, null when she cannot. */
export function proofOf(at, open, x) {
  if (x.f === 'thing') return fits(at, x.q, at[x.s]); if (x.f === 'num') return open[x.i] === x.n; if (x.f === 'more') return open[x.i] > open[x.j]; if (x.f === 'same') return open[x.i] === open[x.j];
  const { closed, dead, must } = seenOf(at, open), here = closed.filter((i) => fits(at, x.q, i)), empty = here.every((i) => dead.has(i)), full = must.some((m) => m.length && m.every((i) => here.includes(i))); if (here.length < 2 || (!empty && !full)) return null; return (x.f === 'some') === full;
}
const NUMBER = ['no small gems', 'one small gem', 'two small gems', 'three small gems'];
/** The words of a fact, and what is said when it was the joke: { text, mark, why }. */
export function sayFact(at, open, x, { grade = 6, rnd = Math.random } = {}) {
  const p = phrase(x.q), B = grade >= 8; if (x.f === 'thing') return { text: `The ${x.s} is ${p}.`, mark: p, why: `Look: the ${x.s} isn't ${p}.` };
  if (x.f === 'num') return { text: pick(B ? [`The open rock ${p} has ${NUMBER[x.n]} around it.`, `If you look at the open rock ${p}, you will see that it has ${NUMBER[x.n]} around it.`] : [`The open rock ${p} has ${NUMBER[x.n]} around it.`, `There ${x.n === 1 ? 'is' : 'are'} ${NUMBER[x.n]} around the open rock ${p}.`], rnd), mark: NUMBER[x.n], why: `The number on the open rock ${p} is ${open[x.i]}, not ${x.n}.` };
  if (x.f === 'more') return { text: `The open rock ${p} has more small gems around it than the open rock ${phrase(x.r)}.`, mark: 'more small gems', why: `Look at the two numbers: ${open[x.i]} isn't more than ${open[x.j]}.` };
  if (x.f === 'same') return { text: `The open rock ${p} has as many small gems around it as the open rock ${phrase(x.r)}.`, mark: 'as many small gems', why: `Look at the two numbers: ${open[x.i]} and ${open[x.j]} aren't the same.` };
  if (x.f === 'some') return { text: pick(B ? [`At least one small gem is hiding ${p}.`, `There must be a small gem ${p}.`] : [`There is a small gem ${p}.`, `You can find a small gem ${p}.`], rnd), mark: 'small gem', why: `The 0 tells us that there are no small gems ${p}.` };
  return { text: pick(B ? [`There can't be any small gems ${p}.`, `None of the rocks ${p} are hiding small gems.`] : [`There aren't any small gems ${p}.`, `There are no small gems ${p}.`], rnd), mark: 'small gems', why: `Look at the numbers: there must be a small gem ${p}.` };
}
/** The kinds of jokes, by the cave they can stand in: about the things, about the number of one open rock, about what the numbers mean. */
const JOKE_KINDS = [['jl', 'je'], ['jr', 'jb', 'jn', 'jl'], ['jo', 'jp'], ['js', 'jm']], JOKE_B = [[], [], ['jq', 'ju'], []];
export const jokesOf = (cave, grade = 6) => [...JOKE_KINDS[cave], ...(grade >= 8 ? JOKE_B[cave] : [])], jokeStage = (id) => JOKE_KINDS.findIndex((a, k) => k && (a.includes(id) || JOKE_B[k].includes(id)));
const lineQ = Object.keys(LINES).map((v) => ({ k: 'line', v }));
/** Every fact of one kind that this wall allows. */
function factsOf(at, open, id) {
  const T = Object.keys(at), two = T.flatMap((a) => T.filter((b) => b !== a).map((b) => [a, b])), nums = Object.keys(open).map(Number);
  /** The words that name one open rock and no other. */
  const names = (list) => list.map((q) => [q, nums.filter((i) => fits(at, q, i))]).filter(([, a]) => a.length === 1).map(([q, a]) => ({ q, i: a[0] })), next = T.map((a) => ({ k: 'next', a }));
  switch (id) {
    case 'jr': return two.flatMap(([s, a]) => ['row', 'col'].map((k) => ({ f: 'thing', s, q: { k, a } }))); case 'jb': return two.flatMap(([s, a]) => DIRS.map((v) => ({ f: 'thing', s, q: { k: 'by', a, v } }))); case 'jn': return two.map(([s, a]) => ({ f: 'thing', s, q: { k: 'next', a } }));
    case 'jl': return T.flatMap((s) => lineQ.map((q) => ({ f: 'thing', s, q }))); case 'je': return T.flatMap((s) => ['corner', 'edge'].map((k) => ({ f: 'thing', s, q: { k } })));
    case 'jo': case 'jp': return names(id === 'jo' ? next : lineQ).flatMap((x) => [0, 1, 2, 3].filter((n) => Math.abs(n - open[x.i]) < 2).map((n) => ({ f: 'num', ...x, n })));
    case 'jq': case 'ju': { const a = names([...next, ...lineQ]); return a.flatMap((x) => a.filter((y) => y.i !== x.i && y.q.k === x.q.k).map((y) => ({ f: id === 'jq' ? 'more' : 'same', q: x.q, r: y.q, i: x.i, j: y.i }))); }
    default: return [...next, ...lineQ].map((q) => ({ f: id === 'js' ? 'some' : 'none', q }));
  }
}
/** Is a wrong fact half right, so that a quick reader takes it for true? */
const nearly = (at, x) => { const q = x.q; if (x.f !== 'thing') return true; const i = at[x.s]; return q.k === 'row' ? colOf(i) === colOf(at[q.a]) : q.k === 'col' ? rowOf(i) === rowOf(at[q.a]) : q.k === 'by' ? near(i, at[q.a]) : q.k === 'line' ? isEdge(i) : q.k === 'next' ? rowOf(i) === rowOf(at[q.a]) || colOf(i) === colOf(at[q.a]) : isEdge(i); };
const PLACE_IDS = ['over', 'side', 'two', 'mid', 'both', 'cross', 'cnear', 'mline'], EMPTY_IDS = ['over', 'side', 'mid', 'both', 'mline'], sameQ = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** A cave with two notes. no: 0 the first try, 1-3 the caves (3: two big stones and a P.S.); id: the kind of the joke. Returns
 *  { no, things, wall, notes: [{ joke, stone, cell, text, ps, psCell, marks, fact, why }], big: [{ stone, cell, id }], open: [rocks], start }. */
export function makeJokeCave({ grade = 6, no: num = 0, id = '', stage = num, stones = null, rnd = Math.random } = {}) {
  const names = stones || mixed(JEWELS, rnd), trial = !num && !stage, last = num === CAVES, kinds = jokesOf(stage, grade);
  for (let round = 0; ; round++) {
    const cells = mixed(Array.from({ length: CELLS }, (_, i) => i), rnd), T = mixed(THINGS, rnd).slice(0, 5), at = Object.fromEntries(T.map((s, k) => [s, cells[k]])), taken = new Set(Object.values(at)), places = [], wanted = last ? 4 : 2;
    for (let k = 0; k < 60 && places.length < wanted; k++) {
      const empty = places.length >= 2, from = trial ? ['over', 'side'] : empty ? EMPTY_IDS : PLACE_IDS, pid = pick(from, rnd), groups = makeGroups(at, pid, mixed(T, rnd), rnd); if (!groups) continue;
      const cell = placesOf(at, groups)[0]; if (taken.has(cell) || places.some((x) => sameQ(x.groups, groups) || (x.pid === 'two' && pid === 'two'))) continue; taken.add(cell); places.push({ pid, groups, cell });
    }
    if (places.length < wanted) continue;
    const [real, false_, hidden, empty] = places, wall = Array.from({ length: CELLS }, () => 'none'), rest = mixed(wall.map((_, i) => i).filter((i) => !taken.has(i)), rnd), gems = trial ? [] : rest.slice(0, stage === 2 ? 3 : 2); for (const i of Object.values(at)) wall[i] = 'thing'; wall[real.cell] = 'big'; wall[false_.cell] = 'joke'; if (last) wall[hidden.cell] = 'big'; for (const i of gems) wall[i] = 'gem';
    const open = {}; if (!trial) for (const i of rest.slice(3, 6)) open[i] = sparkles(wall, i); const nums = Object.values(open); if (!trial && (Math.max(...nums) < 1 || new Set(nums).size < 2)) continue;
    const want = round < 400 && kinds.includes(id) ? id : pick(kinds, rnd), other = pick(kinds, rnd), wrong = factsOf(at, open, want).filter((x) => proofOf(at, open, x) === false && !(x.q.k === 'edge' && trial)), right = factsOf(at, open, other).filter((x) => proofOf(at, open, x) === true); if (!wrong.length || !right.length) continue;
    const half = wrong.filter((x) => nearly(at, x)), lie = pick(!trial && half.length && rnd() < 0.75 ? half : wrong, rnd), truth = pick(right, rnd); if (lie.f === truth.f && lie.s === truth.s && sameQ(lie.q, truth.q)) continue;
    const first = rnd() < 0.5, note = (fact, place, hole, joke) => { const a = sayFact(at, open, fact, { grade, rnd }), b = sayNote(place.pid, place.groups, names[0], { grade, rnd }), h = hole && phrase(hole.groups[0].any[0]); return { joke, stone: names[0], cell: place.cell, id: want, fact, text: first ? `${a.text} ${b.text}` : `${b.text} ${a.text}`, why: a.why, marks: [b.marks[0], [a.mark]], factMark: a.mark, factPhrase: phrase(fact.q), psCell: hole ? hole.cell : -1, ps: hole ? `P.S. ${pick(grade >= 8 ? [`There is nothing in the rock ${h}.`, `Don't dig ${h}. That rock is empty.`] : [`The rock ${h} is empty.`, `The rock ${h} is empty. Don't dig there!`], rnd)}` : '' }; };
    const notes = [note(truth, real, empty, false), note(lie, false_, hidden, true)]; if (notes.some((n) => n.text.length > (last ? 140 : 175))) continue; if (rnd() < 0.5) notes.reverse();
    return { no: num, joke: notes.findIndex((n) => n.joke), things: at, wall, notes, big: [{ stone: names[0], cell: real.cell, id: want }, ...(last ? [{ stone: names[1], cell: hidden.cell, id: want, hidden: true }] : [])], open: Object.keys(open).map(Number), start: trial ? -1 : +Object.keys(open)[0], trial, ps: null, psText: '' };
  }
}
/** What Garnet says about an empty stroke in level 4: { line, note, mark }. */
export function jokeReason(cave, i) {
  const j = cave.notes[cave.joke], t = cave.notes[1 - cave.joke]; if (i === j.cell) return { boing: true, line: `Boing! It was the joke! ${j.why}`, note: cave.joke, mark: j.factMark };
  if (i === t.psCell) return { line: 'So that P.S. is true, and the other note is the joke.', note: 1 - cave.joke, mark: 'P.S.' }; return { line: 'Neither note sends you to this rock. Read them again.', note: -1, mark: null };
}
/** Opal opens a box in the lift before the last cave. */
export const OPAL_SAYS = "Ha ha! I'm Opal, Flint's little sister. I write the jokes. If my joke says a rock is empty, dig there!";
/** Under the second stone of the last cave lies a joke of Opal instead of a page of the diary. Eight jokes; the save counts them (key jokes). */
export const RIDDLES = ['What gets bigger when you take more away from it? A hole!', 'What has two hands but can never clap? A clock!', 'Why did the bat bring a ladder? He wanted to go to high school!', 'What goes up when the rain comes down? An umbrella!', 'Why did the lamp go to school? It wanted to be brighter!', 'What has a lot of teeth but never eats? A comb!', 'What did one gem say to the other gem? You rock!', 'What can you catch but never throw? A cold!'];
/** 1 gem, 2 gems. */
export const gemsOf = (n) => `${n} gem${n === 1 ? '' : 's'}`;
export const countOf = (st, key, max) => { const n = st && st[key]; return typeof n === 'number' && n > 0 ? Math.min(max, Math.floor(n)) : 0; };

// ================================================================ level 5: the crystal door
// Long ago Flint, Opal and their parents hid three crystals in every cave. Each of the family has a lamp in the wall, with a face: Flint's lamp, Opal's lamp, and one
// lamp that Mum and Dad share. ONE note says where the crystals are, as a chain: some are seen from a lamp ("just below hers"), some from the crystal before
// ("two rocks above the ruby"), some from both. Who wrote the note is new in every cave (Flint, Opal, their parents), so "mine" is another lamp every time; and
// from the second cave on the chain does not begin with the first sentence. The P.S. gives a lock with two gems. The door shows the three crystals in an order:
// who digs them in this order gets the skill star, and for that the whole chain has to be thought through before the first stroke. Every gem lights a lamp of
// the door; ten of them open it.
export const OWNERS = ['flint', 'opal', 'folks'], CRYSTALS = ['ruby', 'emerald', 'sapphire'], WHO = { flint: 'Flint', opal: 'Opal', folks: 'Mum and Dad' }, WRITERS = ['flint', 'flint', 'opal', 'folks'], ORDERS_NEED = 2;
const OF = { flint: ['his', 'his', 'He'], opal: ['hers', 'her', 'She'], folks: ['theirs', 'their', 'They'] };
/** mine, his, …: the lamp of o, in a note that w wrote. my, his, …: before a noun. */
export const whose = (o, w) => (o === w ? (o === 'folks' ? 'ours' : 'mine') : OF[o][0]), whoseA = (o, w) => (o === w ? (o === 'folks' ? 'our' : 'my') : OF[o][1]);
/** The words of a clue in such a note. noun: the first lamp of the note is "my lamp", the next ones are "hers", "theirs", … */
export function phraseIn(q, w, noun = false) {
  let first = noun; const n = (a) => { if (!OWNERS.includes(a)) return `the ${a}`; const s = first ? `${whoseA(a, w)} lamp` : whose(a, w); first = false; return s; }, a = n(q.a), b = q.b && n(q.b);
  return { by: () => `${BESIDE[q.v]} ${a}`, two: () => `two rocks ${{ up: 'above', down: 'below', left: 'to the left of', right: 'to the right of' }[q.v]} ${a}`, mid: () => `between ${a} and ${b}`, both: () => `next to both ${a} and ${b}`, cross: () => `in the same row as ${a} and in the same column as ${b}` }[q.k]();
}
/** The shapes of a chain: what each crystal is seen from (L a lamp, 1 the first crystal, 2 the second, both letters: from both), and say: the order of the sentences. */
const CHAINS = { da: { from: ['L', '1', 'L'], say: [0, 1, 2] }, db: { from: ['L', 'L', '2'], say: [0, 1, 2] }, dc: { from: ['L', '1', 'L'], say: [1, 0, 2] }, dd: { from: ['L', '1', 'L'], say: [2, 1, 0] }, de: { from: ['L', 'L', '2'], say: [2, 1, 0] }, df: { from: ['L', '1L', 'L'], say: [1, 2, 0] }, dg: { from: ['L', 'L', '1L'], say: [2, 0, 1] }, dh: { from: ['L', '1', '2L'], say: [2, 1, 0] } }, CHAIN_KINDS = [[], ['da', 'db'], ['dc', 'dd', 'de'], ['df', 'dg', 'dh']];
export const chainsOf = (cave) => CHAIN_KINDS[cave], chainStage = (id) => CHAIN_KINDS.findIndex((a) => a.includes(id));
/** One cave of level 5: { no, writer, things (the lamps are there as flint, opal, folks), wall, notes: [one note], big: [{ stone, cell, id, q, phrase, said }] in the order of the
 *  chain, order: the crystals of the door, lock: { cell, q } }. */
export function makeDoorCave({ grade = 6, no: num = 0, id = '', stage = num, rnd = Math.random } = {}) {
  const trial = !num && !stage, writer = WRITERS[stage] || 'flint', kinds = chainsOf(stage), shape = trial ? 'try' : kinds.includes(id) ? id : pick(kinds, rnd), S = trial ? { from: ['L', 'L'], say: [0, 1] } : CHAINS[shape], B = grade >= 8;
  for (;;) {
    const cells = mixed(Array.from({ length: CELLS }, (_, i) => i), rnd), T = mixed(THINGS.filter((s) => s !== 'lamp'), rnd).slice(0, 2), at = Object.fromEntries([...OWNERS, ...T].map((s, k) => [s, cells[k]])), names = mixed(CRYSTALS, rnd).slice(0, S.from.length), all = { ...at }, chain = [];
    const free = (i) => i >= 0 && !Object.values(all).includes(i), /* no crystal found before may fit the words, too */ clue = (list) => { for (const q of mixed(list, rnd)) { const hit = placesOf(all, [yes(q)]); if (hit.length === 1 && !names.some((x) => all[x] !== undefined && fits(all, q, all[x])) && !(q.k === 'two' && !free(stepFrom(all[q.a], q.v)))) return { q, cell: hit[0] }; } return null; };
    const one = (a) => { const k = trial ? 'by' : pick(['by', 'two', 'two'], rnd); return DIRS.map((v) => ({ k, a, v })); }, two = (a, b) => [...DIRS.map((v) => ({ k: 'mid', a, b, v })), { k: 'both', a, b }, { k: 'cross', a, b }, { k: 'cross', a: b, b: a }]; let lamps = mixed(OWNERS, rnd), bad = false; if (trial) lamps = ['flint', 'opal'];
    for (let n = 0; n < names.length && !bad; n++) {      // every lamp stands in the note at most once, so that each of them has to be understood
      const from = S.from[n], stone = /\d/.test(from) ? names[+from[0] - 1] : '', lamp = from.includes('L') ? lamps.shift() : ''; const x = clue(stone && lamp ? two(stone, lamp) : stone ? one(stone) : !trial && B && n && lamps.length && rnd() < 0.4 ? two(lamp, lamps.shift()) : !trial && n && rnd() < 0.2 ? two(lamp, pick(T, rnd)) : one(lamp)); if (!x) bad = true; else { chain.push(x); all[names[n]] = x.cell; }
    }
    if (bad || (!trial && new Set(chain.map((x) => x.q.k)).size < 2)) continue; let lock = null; if (!trial) { lock = clue([...OWNERS, ...names].flatMap((a) => DIRS.map((v) => ({ k: 'by', a, v })))); if (!lock || chain.some((x) => x.q.k === 'two' && stepFrom(all[x.q.a], x.q.v) === lock.cell)) continue; }
    // no wrong lamp may lead to the right rock: "hers" has to be read
    const swaps = (q) => OWNERS.flatMap((o) => ['a', 'b'].filter((k) => OWNERS.includes(q[k]) && q[k] !== o).map((k) => ({ ...q, [k]: o }))); if (chain.some((x) => swaps(x.q).some((q) => q.a !== q.b && fits(all, q, x.cell)))) continue;
    // … and in the caves every wrong lamp leads to a closed rock too, so that nobody can leave the others out
    const closedAt = (q) => { const l = Array.from({ length: CELLS }, (_, i) => i).filter((i) => fits(all, q, i)); return l.length === 1 && !Object.values(at).includes(l[0]); }; if (!trial && chain.some((x) => (OWNERS.includes(x.q.a) || OWNERS.includes(x.q.b)) && swaps(x.q).filter((v) => v.a !== v.b && closedAt(v)).length < (x.q.k === 'mid' || x.q.k === 'both' ? 1 : 2))) continue;
    if (lock && chain.some((x) => swaps(x.q).some((v) => v.a !== v.b && fits(all, v, lock.cell)))) continue;
    const wall = Array.from({ length: CELLS }, () => 'none'); for (const i of Object.values(at)) wall[i] = 'thing'; for (const x of chain) wall[x.cell] = 'big'; if (lock) wall[lock.cell] = 'lock';
    // Opal's boxes with a spring lie where a wrong lamp leads to
    if (!trial) for (const x of chain) for (const v of swaps(x.q)) if (v.a !== v.b && closedAt(v)) { const i = wall.findIndex((k, j) => fits(all, v, j)); if (wall[i] === 'none') wall[i] = 'joke'; }
    let noun = true; const say = S.say, words = [], me = writer === 'folks' ? 'We' : 'I', said = say.map((k) => { const s = names[k], q = chain[k].q, p = phraseIn(q, writer, noun); if ([q.a, q.b].some((a) => OWNERS.includes(a))) noun = false; words[k] = p; return pick(B ? [`The ${s} is ${p}.`, `${me} hid the ${s} ${p}.`, `You will find the ${s} ${p}.`, `Look for the ${s} ${p}.`] : [`The ${s} is ${p}.`, `The ${s} is ${p}.`, `${me} hid the ${s} ${p}.`], rnd); });
    const text = said.join(' '); if (text.length > 175) continue; let order = [...names]; while (num > 1 && order.join() === names.join()) order = mixed(names, rnd);
    const big = chain.map((x, k) => ({ stone: names[k], cell: x.cell, id: shape, q: x.q, phrase: words[k], said: said[say.indexOf(k)] })), psText = lock ? `P.S. ${pick(['There is', 'Look for'], rnd)} a lock ${phraseIn(lock.q, writer)}.` : '';
    return { no: num, writer, things: at, wall, big, order, lock, start: -1, trial, open: [], ps: null, psText, notes: [{ id: shape, stone: '', cell: -1, text, ps: psText, marks: big.map((b) => [b.phrase]) }] };
  }
}
/** What Garnet says about an empty stroke in level 5: { line, note, mark }. found(cell): is this rock open? A rock that would be right from another lamp gets the
 *  reason that helps most: whose lamp it was. */
export function chainReason(cave, i, found, took = false) {
  const at = { ...cave.things, ...Object.fromEntries(cave.big.map((b) => [b.stone, b.cell])) }, known = (a) => !a || cave.things[a] !== undefined || found(at[a]), hid = cave.big.filter((x) => !found(x.cell)), w = cave.writer; if (!hid.length) return { line: 'The lock is somewhere else. Read the P.S. again.', note: 0, mark: phraseIn(cave.lock.q, w) };
  for (const b of hid) if (known(b.q.a) && known(b.q.b)) for (const k of ['a', 'b']) if (OWNERS.includes(b.q[k])) for (const o of OWNERS) if (o !== b.q[k] && o !== b.q[k === 'a' ? 'b' : 'a'] && fits(at, { ...b.q, [k]: o }, i)) return { boing: cave.wall[i] === 'joke', line: `${cave.wall[i] === 'joke' ? (took ? 'Boing! A pickaxe is gone. ' : 'Boing! ') : ''}You started from ${o === 'folks' ? "Mum and Dad's" : `${WHO[o]}'s`} lamp. Whose lamp is "${b.phrase.includes(' lamp') && b.phrase.includes(whoseA(b.q[k], w) + ' lamp') ? `${whoseA(b.q[k], w)} lamp` : whose(b.q[k], w)}"?`, note: 0, mark: b.phrase };
  const b = hid.find((x) => known(x.q.a) && known(x.q.b)) || hid[0]; return { line: `${cave.wall[i] === 'joke' && took ? 'A pickaxe is gone. ' : ''}The ${b.stone} isn't here. The note says "${b.phrase}".`, note: 0, mark: b.phrase };
}
/** The letters of the family: one comes when all three crystals of a cave are found (Flint, Opal, their parents). Two sets, for two good visits. */
export const LETTERS = [
  'I was ten and Opal was eight when we found a crystal door. We pushed and pulled, but it was shut!', 'We sang to the door, and one lamp went on. Then Flint sang alone, and it went off again!', 'The children think that nobody knows about their door. We made it for them! Please keep our secret.',
  'Opal says that the door only likes gems. I gave it half of my sandwich, and it is still hungry.', 'I told Flint that a dragon lives behind the door. He ran home without his boots!', 'Every evening two small lamps go down into the mine. We count them when they come back up.',
];
/** Which letters were read: one bit for each of them (key letters). letterFor: the letter of this cave (1-3), a new one first. */
export const lettersRead = (bits) => LETTERS.filter((_, k) => bits & (1 << k)).length, letterFor = (bits, no) => (bits & (1 << (no - 1)) && !(bits & (1 << (no + 2))) ? no + 2 : no - 1);
export const SECRET = 'You did it! This cave was mine, hers and theirs. Now it is yours, so come in and sing with us!';
/** Garnet's lines of the two last levels. */
export const LATE = {
  4: { trial: 'Just a try. One of these two notes is a joke. Which one is wrong about the wall?', extra: 'Once more! Two notes, and one of them is a joke.', hello: ['Two notes, but one is a joke. Look at the things in the wall!', 'Now look at the numbers. One note is wrong about them!', 'Two big stones! Everything in the joke is wrong, even the P.S.'], tried: 'You found the mistake! Now the real mine begins.', again: 'You found the mistake this time. Well done!' },
  5: { trial: 'Just a try. Flint wrote this when he was ten, so "my lamp" is the one with his face.', extra: 'Once more! Another old note from the family.', hello: ['Everybody has a lamp here. Mum and Dad share theirs.', 'Look, Opal wrote this one! So which lamp is "mine" now?', 'This note is from Mum and Dad. So which lamp is "ours"?'], tried: 'You found both of them! Now the real mine begins.', again: 'You found them all this time. Well done!' },
  lamp: (o) => `That is ${o === 'folks' ? "Mum and Dad's" : `${WHO[o]}'s`} lamp. The crystals are behind the rocks.`,
  crystal: (s, n) => `The ${s}! ${n === 1 ? 'One crystal is' : 'Two crystals are'} still hiding.`, inOrder: (s, k) => `The ${s} ${k ? 'comes next' : 'comes first'}, just as the door wants it!`, all3: 'All three, in the order of the door!', stillC: (n) => `${['', 'One crystal is', 'Two crystals are', 'Three crystals are'][n]} still hiding here. Do you really want to go?`, wasC: (n) => (n === 1 ? 'The last crystal was here. Look at the words again.' : 'The crystals were here. Look at the words again.'), lockLeft: 'All three! There is still a lock: read the P.S. of the note.', noLeft: (up) => `All three! There are no pickaxes left, so ${up ? 'up' : 'down'} we go.`,
  shut: (n) => `The door needs ten lamps, but ${n ? `only ${n} ${n === 1 ? 'is' : 'are'} on` : 'none of them is on'}. Come back and try again!`, open: 'Ten lamps are on! The crystal door is opening!',
};
/** Tasks of the last levels for a second reader: a wall in letters with the numbers of the open rocks, and the notes. */
export function sampleLate(level, grade, rnd, n = 8) {
  return Array.from({ length: n }, (_, k) => { const no = 1 + k % 3, c = level === 4 ? makeJokeCave({ grade, no, rnd }) : makeDoorCave({ grade, no, rnd }), L = (i) => String.fromCharCode(65 + i), name = (i) => Object.keys(c.things).find((s) => c.things[s] === i), cellOf = (i) => ({ flint: 'FLINT', opal: 'OPAL', folks: 'MUM+DAD' }[name(i)]) || name(i) || (c.open.includes(i) ? `(${sparkles(c.wall, i)})` : L(i));
    const pic = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, q) => cellOf(r * N + q).padEnd(8)).join(' ')).join('\n');
    return level === 4 ? { id: c.big[0].id, ask: `${pic}\n${c.notes.map((x, j) => `   Note ${j + 1}: "${x.text} ${x.ps}"`).join('\n')}\n   Which note is the joke, and why? Which rock${no === 3 ? 's have the two big stones (one is where the joke says a rock is empty)' : ' has the big stone'}?`, answer: `joke: note ${c.joke + 1} (${c.notes[c.joke].why}) rocks ${c.big.map((b) => L(b.cell)).join(', ')}` }
      : { id: c.big[0].id, ask: `${pic}\n   ${WHO[c.writer]} wrote: "${c.notes[0].text} ${c.psText}"\n   (FLINT, OPAL, MUM+DAD: their lamps.) Where are the three crystals? Where is the lock?`, answer: `${c.big.map((b) => `${b.stone} ${L(b.cell)}`).join(', ')}; lock ${L(c.lock.cell)}` }; });
}
