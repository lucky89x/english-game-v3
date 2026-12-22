// (22/12, turn 142) Gem Mine, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.16), levels 1-3. Pure rules and sentences; the board is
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
];
export const HELPER = { en: 'I will underline the important words and give you one more pickaxe in every cave.', vi: 'Bác Garnet gạch chân những chữ quan trọng và cho thêm một cái cuốc mỗi hang. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'cart:xe goòng, xe đẩy|shovel:cái xẻng|ruby:hồng ngọc|emerald:ngọc lục bảo|sapphire:ngọc xanh (sa-phia)|diamond:kim cương|column:cột dọc|pickaxe:cuốc chim|barrel:cái thùng gỗ|drum:cái trống|mole:con chuột chũi|dug:đã đào (quá khứ của dig)';
export const NAMES = ['Flint', 'Button'];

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
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXY', cut = (i) => `${abc[i]}`; return framesOf(level, grade).map((id) => { const c = makeCave({ level, grade, lists: [[id]], rnd }), name = (i) => Object.keys(c.things).find((s) => c.things[s] === i); const pic = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, k) => (name(r * N + k) || cut(r * N + k)).padEnd(8)).join(' ')).join('\n');
    return { id, ask: `${pic}\n   "${c.notes[0].text}" Which rock?`, answer: cut(c.notes[0].cell) }; });
}
