// (22/12, turn 141) Mushroom Says, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.1), levels 1-3. Pure rules and sentences; the board is
// ui/deep/shroom.js. The pilot: the other games copy its shape (LEVELS, WORDS, NAMES, HELPER, tasks with an id, a reason for every mistake).
//
// A visit has 8 tasks: 3 warm-up orders, 3 orders with the idea of the level (short, or long for more record points), and 2 where the child
// gives the order herself with word tiles. Two of the six heard orders are traps: Mushroom did not say them.
// THE LURE RULE: a row is used only when the words for colour, size and animals alone do NOT find the mushroom, so the small words (next to,
// without, isn't, from the right, still open) decide. Every way of naming a mushroom is a FRAME: all(row) lists every sentence of its kind
// that is true of exactly one mushroom of this row, so a row that stays (level 3) can always be asked about again.
import { SHROOM_COLOURS, SHROOM_ANIMALS, SHROOM_N, shroomRow } from '../landgames.js';

export const TITLE = 'Mushroom Says', ROUNDS = 8, HEARD = 6, WARM = 3, NEED = 6, TRAPS = 2, LONG_NEED = 2;
/** The seven things a mushroom can be doing (level 2). */
export const POSES = ['sleeping', 'singing', 'dancing', 'reading', 'eating', 'crying', 'waving'];
export const VERBS = ['touch', 'jump on'];
export const LEVELS = [
  { en: 'Listen to the end', vi: 'Nghe hết câu', goal: 'Đúng 6 trên 8 lệnh', clean: 'Đúng cả 8, lệnh của con nói một lần là rõ', skill: 'Làm đúng 2 lệnh dài',
    idea: { en: 'Two mushrooms are red. The last words tell you which one!', vi: 'Có hai cây đỏ: những chữ ở cuối câu mới cho biết là cây nào.' } },
  { en: 'What are they doing?', vi: 'Nấm đang làm gì?', goal: 'Đúng 6 trên 8 lệnh', clean: 'Đúng cả 8, lệnh của con nói một lần là rõ', skill: 'Làm đúng 2 lệnh dài',
    idea: { en: "Look at what they are doing. Is it singing, or isn't it?", vi: 'Nhìn xem nấm đang làm gì: có câu nói "is singing", có câu nói "isn\'t".' } },
  { en: 'The row moves', vi: 'Hàng nấm đổi chỗ', goal: 'Đúng 6 trên 8 lệnh', clean: 'Đúng cả 8, lệnh của con nói một lần là rõ', skill: 'Làm đúng 2 lệnh dài',
    idea: { en: 'Touch a mushroom and it closes. Jump on it and it moves to the end!', vi: 'Chạm vào: nấm khép lại. Nhảy lên: nấm chạy xuống cuối hàng.' } },
];
export const HELPER = { en: 'I will underline the important words for you.', vi: 'Cô Clover gạch chân những chữ quan trọng và cho thêm thời gian. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'touched:đã chạm vào|closes:khép lại, đóng lại|closed:đang khép lại; đã đóng|neighbour:hàng xóm; cây bên cạnh|nearest:gần nhất|tricked:đã lừa|trick:mẹo; lừa|isn\'t:không phải là, không đang|hasn\'t:chưa|clover:cỏ ba lá; cô Clover|frog:con ếch|snail:con ốc sên|butterfly:con bướm|ladybird:con bọ rùa|mushroom:cây nấm|mushrooms:những cây nấm|underline:gạch chân|crying:đang khóc|waving:đang vẫy tay|row:hàng';
export const NAMES = ['Mushroom'];

// ---------------------------------------------------------------- small helpers
const ORD = ['first', 'second', 'third'], SIZES = ['big', 'small'], SIDES = ['left', 'right'], ALL = Array.from({ length: SHROOM_N }, (_, i) => i);
const pick = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length];
const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const up = (s) => s[0].toUpperCase() + s.slice(1);
const where = (row, a) => row.findIndex((m) => m.animal === a), here = (row) => row.map((m) => m.animal).filter(Boolean);
/** The n-th (from 0) of the places in `list`, counted from a side; -1 when there are not so many. */
const nth = (list, n, side) => (side === 'right' ? [...list].reverse() : list)[n] ?? -1;
const isC = (row, c) => [c, (i) => row[i].colour === c], isS = (row, s) => [s, (i) => row[i].size === s], isP = (row, p, w = p) => [w, (i) => row[i].pose === p], notP = (row, p) => [`isn't ${p}`, (i) => row[i].pose !== p];
const beside = (row, a) => { const at = where(row, a); return [`next to the ${a}`, (i) => Math.abs(i - at) === 1]; };
/** A sentence about one mushroom. tests: [the words, is it true of mushroom i]: the first test a wrong mushroom fails gives the reason. keys:
 *  the colour, size and animal words in it. */
const say = (np, tests, keys = {}) => ({ np, tests, keys });
/** 'the second … from the right' among the places in `list`: where it is, and the tests for it. */
const counted = (list, n, side) => { const at = nth(list, n, side), other = nth(list, n, side === 'left' ? 'right' : 'left'); return at < 0 || other === at ? null : { at, tests: [[`from the ${side}`, (i) => i !== other], [ORD[n], (i) => i === at]] }; };
const places = (row, f) => ALL.filter((i) => f(row[i], i)), cross = (...sets) => sets.reduce((a, b) => a.flatMap((x) => b.map((y) => [...x, y])), [[]]);

// ---------------------------------------------------------------- the frames
// grades: A = 6 and 7, B = 8 and 9. level: the level whose idea it is (1 also serves the warm-up of all levels). long: the order has two parts.
// loose: only the last part has to be needed. all(row) → sentences; those that do not point at exactly one mushroom are thrown away afterwards. prep(row, rnd): makes a new row fit.
export const FRAMES = [
  { id: 'a1', level: 1, all: (row) => cross(SHROOM_COLOURS, [0, 1, 2], SIDES).map(([c, n, s]) => { const k = counted(places(row, (m) => m.colour === c), n, s); return k && say(`the ${ORD[n]} ${c} mushroom from the ${s}`, [isC(row, c), ...k.tests], { colour: c }); }) },
  { id: 'a2', level: 1, bands: 'A', all: (row) => cross(SHROOM_COLOURS, here(row)).map(([c, a]) => say(`the ${c} mushroom next to the ${a}`, [isC(row, c), beside(row, a)], { colour: c, animal: a })) },
  { id: 'a3', level: 1, bands: 'A', all: (row) => cross(SIZES, here(row)).map(([s, a]) => say(`the ${s} mushroom next to the ${a}`, [isS(row, s), beside(row, a)], { size: s, animal: a })) },
  { id: 'a4', level: 1, bands: 'A', all: (row) => SHROOM_COLOURS.map((c) => say(`the ${c} mushroom without an animal`, [isC(row, c), ['without an animal', (i) => !row[i].animal]], { colour: c })) },
  { id: 'a5', level: 1, all: (row) => cross(SIZES, SHROOM_COLOURS).map(([s, c]) => say(`the ${s} mushroom that isn't ${c}`, [isS(row, s), [`isn't ${c}`, (i) => row[i].colour !== c]], { size: s, colour: c })) },
  { id: 'a6', level: 1, all: (row) => cross(SIDES, here(row)).map(([s, a]) => { const at = where(row, a), d = s === 'left' ? -1 : 1; return say(`the mushroom just to the ${s} of the ${a}`, [[`to the ${s}`, (i) => i !== at - d], [`just to the ${s} of the ${a}`, (i) => i === at + d]], { animal: a }); }) },
  { id: 'a7', level: 1, all: (row) => { const [a, b] = here(row), p = where(row, a), q = where(row, b); return Math.abs(p - q) === 2 ? [say(`the mushroom between the ${a} and the ${b}`, [['between', (i) => i === (p + q) / 2]], { animal: a, animal2: b })] : []; } },
  { id: 'a8', level: 1, all: (row) => cross([1, 2], SIDES, here(row)).map(([n, s, a]) => { const at = where(row, a), d = (s === 'left' ? -1 : 1) * (n + 1); return say(`the ${ORD[n]} mushroom to the ${s} of the ${a}`, [[`to the ${s}`, (i) => (i - at) * d > 0], [ORD[n], (i) => i === at + d]], { animal: a }); }) },
  { id: 'b1', level: 1, bands: 'B', all: (row) => cross(SIZES, here(row)).map(([s, a]) => { const at = where(row, a), list = places(row, (m) => m.size === s), d = Math.min(...list.map((i) => Math.abs(i - at))); return row[at].size === s ? null : say(`the ${s} mushroom that is nearest to the ${a}`, [isS(row, s), [`nearest to the ${a}`, (i) => Math.abs(i - at) === d]], { size: s, animal: a }); }) },
  { id: 'b2', level: 1, bands: 'B', all: (row) => cross(SIZES, here(row)).map(([s, a]) => { const at = where(row, a); return row[at].size === s ? null : say(`the ${s} mushroom that isn't next to the ${a}`, [isS(row, s), [`isn't next to the ${a}`, (i) => Math.abs(i - at) !== 1]], { size: s, animal: a }); }) },
  { id: 'b3', level: 1, bands: 'B', all: (row) => cross(SHROOM_COLOURS, SIZES, SIDES).map(([c, z, s]) => { const d = s === 'left' ? -1 : 1, has = (i, e) => !!row[i + e] && row[i + e].size === z; return say(`the ${c} mushroom with a ${z} one on its ${s}`, [isC(row, c), [`a ${z} one on its ${s}`, (i) => has(i, d)]], { colour: c, size: z }); }) },
  // two parts
  { id: 'l1', level: 1, long: true, loose: true, all: (row) => cross(SHROOM_COLOURS, here(row), SIZES).map(([c, a, s]) => { const at = where(row, a), l = row[at - 1], r = row[at + 1]; return l && r && l.colour === c && r.colour === c && l.size !== r.size ? say(`the ${c} mushroom next to the ${a}, but not the ${s} one`, [isC(row, c), beside(row, a), [`not the ${s} one`, (i) => row[i].size !== s]], { colour: c, size: s, animal: a }) : null; }) },
  { id: 'l2', level: 1, long: true, all: (row) => cross(SIZES, SHROOM_COLOURS, here(row)).map(([s, c, a]) => { const at = where(row, a); return row[at].size === s ? null : say(`the ${s} mushroom that isn't ${c} and isn't next to the ${a}`, [isS(row, s), [`isn't ${c}`, (i) => row[i].colour !== c], [`isn't next to the ${a}`, (i) => Math.abs(i - at) !== 1]], { size: s, colour: c, animal: a }); }) },
  { id: 'l3', level: 1, long: true, loose: true, bands: 'A', all: (row) => cross(SIZES, SHROOM_COLOURS, here(row)).map(([s, c, a]) => say(`the ${s} ${c} mushroom next to the ${a}`, [isS(row, s), isC(row, c), beside(row, a)], { size: s, colour: c, animal: a })) },
  { id: 'l4', level: 1, long: true, bands: 'B', all: (row) => cross(SHROOM_COLOURS, SIZES).map(([c, s]) => say(`the ${c} mushroom that has no animal and stands next to a ${s} one`, [isC(row, c), ['no animal', (i) => !row[i].animal], [`next to a ${s} one`, (i) => [row[i - 1], row[i + 1]].some((m) => m && m.size === s)]], { colour: c, size: s })) },
  // level 2: what are they doing?
  { id: 'p1', level: 2, all: (row) => cross(SHROOM_COLOURS, POSES).map(([c, p]) => say(`the ${c} mushroom that is ${p}`, [isC(row, c), isP(row, p, `is ${p}`)], { colour: c })) },
  { id: 'p2', level: 2, all: (row) => cross(SHROOM_COLOURS, POSES).map(([c, p]) => say(`the ${c} mushroom that isn't ${p}`, [isC(row, c), notP(row, p)], { colour: c })) },
  { id: 'p3', level: 2, all: (row) => cross(SIZES, POSES).map(([s, p]) => say(`the ${s} mushroom that is ${p}`, [isS(row, s), isP(row, p, `is ${p}`)], { size: s })) },
  { id: 'p4', level: 2, all: (row) => POSES.map((p) => say(`the only mushroom that isn't ${p}`, [notP(row, p)])), prep: (row, rnd) => { const [p, q] = mixed(POSES, rnd), odd = Math.floor(rnd() * SHROOM_N); row.forEach((m, i) => { m.pose = i === odd ? q : p; }); } },
  { id: 'p5', level: 2, bands: 'A', all: (row) => cross(POSES, here(row)).map(([p, a]) => say(`the ${p} mushroom next to the ${a}`, [isP(row, p), beside(row, a)], { animal: a })) },
  { id: 'p6', level: 2, all: (row) => cross(SHROOM_COLOURS, POSES).map(([c, p]) => { const list = places(row, (m) => m.pose === p); return list.length === 1 ? say(`the ${c} mushroom next to the one that is ${p}`, [isC(row, c), [`next to the one that is ${p}`, (i) => Math.abs(i - list[0]) === 1]], { colour: c }) : null; }) },
  { id: 'q1', level: 2, bands: 'B', all: (row) => cross(SIDES, POSES).map(([s, p]) => { const list = places(row, (m) => m.pose === p), d = s === 'left' ? -1 : 1; return list.length === 1 ? say(`the mushroom just to the ${s} of the one that is ${p}`, [[`to the ${s}`, (i) => i !== list[0] - d], [`just to the ${s} of the one that is ${p}`, (i) => i === list[0] + d]]) : null; }) },
  { id: 'q2', level: 2, bands: 'B', all: (row) => cross(POSES, SHROOM_COLOURS, SIDES).map(([p, c, s]) => { const d = s === 'left' ? -1 : 1; return say(`the ${p} mushroom with a ${c} one on its ${s}`, [isP(row, p), [`a ${c} one on its ${s}`, (i) => !!row[i + d] && row[i + d].colour === c]], { colour: c }); }) },
  { id: 'q3', level: 2, bands: 'B', all: (row) => cross([0, 1, 2], POSES, SIDES).map(([n, p, s]) => { const k = counted(places(row, (m) => m.pose === p), n, s); return k && say(`the ${ORD[n]} ${p} mushroom from the ${s}`, [isP(row, p), ...k.tests]); }) },
  { id: 'r1', level: 2, long: true, all: (row) => cross(SIZES, POSES, SHROOM_COLOURS).map(([s, p, c]) => say(`the ${s} mushroom that is ${p}, but not the ${c} one`, [isS(row, s), isP(row, p, `is ${p}`), [`not the ${c} one`, (i) => row[i].colour !== c]], { size: s, colour: c })) },
  { id: 'r2', level: 2, long: true, all: (row) => cross(SHROOM_COLOURS, POSES).map(([c, p]) => say(`the ${c} mushroom that isn't ${p} and has no animal`, [isC(row, c), notP(row, p), ['no animal', (i) => !row[i].animal]], { colour: c })) },
  { id: 'r3', level: 2, long: true, all: (row) => cross(SIZES, POSES, here(row)).map(([s, p, a]) => { const at = where(row, a); return row[at].size === s && row[at].pose === p ? null : say(`the ${s} mushroom that is ${p} and isn't next to the ${a}`, [isS(row, s), isP(row, p, `is ${p}`), [`isn't next to the ${a}`, (i) => Math.abs(i - at) !== 1]], { size: s, animal: a }); }) },
  // level 3: the row moves. A touched mushroom is closed, one that was jumped on has moved to the right end.
  { id: 'm1', level: 3, all: (row) => (row.some((m) => m.closed) ? cross([0, 1, 2], SIDES).map(([n, s]) => { const k = counted(places(row, (m) => !m.closed), n, s), plain = nth(ALL, n, s); return k && k.at !== plain ? say(`the ${ORD[n]} open mushroom from the ${s}`, [['open', (i) => !row[i].closed && i !== plain], ...k.tests]) : null; }) : []) },
  { id: 'm2', level: 3, all: (row) => cross([...SHROOM_COLOURS, ...SIZES]).map(([w]) => say(`the ${w} mushroom that is still open`, [SIZES.includes(w) ? isS(row, w) : isC(row, w), ['still open', (i) => !row[i].closed]], SIZES.includes(w) ? { size: w } : { colour: w })) },
  { id: 'm3', level: 3, bands: 'A', all: (row) => { const list = places(row, (m) => m.closed); return list.length === 1 ? [...SHROOM_COLOURS, ...SIZES].map((w) => say(`the ${w} mushroom next to the closed one`, [SIZES.includes(w) ? isS(row, w) : isC(row, w), ['next to the closed one', (i) => Math.abs(i - list[0]) === 1]], SIZES.includes(w) ? { size: w } : { colour: w })) : []; } },
  { id: 'm4', level: 3, bands: 'A', all: (row) => (places(row, (m) => m.moved).length === 1 ? [say('the mushroom that moved to the end', [['moved to the end', (i) => row[i].moved]])] : []) },
  { id: 'm5', level: 3, all: (row) => (row.some((m) => m.moved) ? cross(SIZES, [0, 1, 2], SIDES).map(([z, n, s]) => { const k = counted(places(row, (m) => m.size === z), n, s); return k && say(`the ${ORD[n]} ${z} mushroom from the ${s}`, [isS(row, z), ...k.tests], { size: z }); }) : []) },
  { id: 'n1', level: 3, bands: 'B', all: (row) => [...SHROOM_COLOURS, ...SIZES].map((w) => say(`the ${w} mushroom that hasn't moved to the end yet`, [SIZES.includes(w) ? isS(row, w) : isC(row, w), ["hasn't moved to the end yet", (i) => !row[i].moved]], SIZES.includes(w) ? { size: w } : { colour: w })) },
  { id: 'n2', level: 3, bands: 'B', all: (row) => [...SHROOM_COLOURS, ...SIZES].map((w) => say(`the ${w} mushroom that hasn't been touched yet`, [SIZES.includes(w) ? isS(row, w) : isC(row, w), ["hasn't been touched yet", (i) => !row[i].closed]], SIZES.includes(w) ? { size: w } : { colour: w })).filter((d) => !row.some((m, i) => m.moved && d.tests[0][1](i))) },
  // (n2: a mushroom that was jumped on was touched too, some would say: it must not match the first word)
  { id: 'n3', level: 3, bands: 'B', all: (row) => { const list = places(row, (m) => m.closed); return list.length === 1 ? SIDES.map((s) => { const d = s === 'left' ? -1 : 1; return say(`the mushroom just to the ${s} of the closed one`, [[`to the ${s}`, (i) => i !== list[0] - d], [`just to the ${s} of the closed one`, (i) => i === list[0] + d]]); }) : []; } },
  { id: 's1', level: 3, long: true, all: (row) => cross(SIZES, SHROOM_COLOURS).map(([s, c]) => say(`the ${s} mushroom that is still open, but not the ${c} one`, [isS(row, s), ['still open', (i) => !row[i].closed], [`not the ${c} one`, (i) => row[i].colour !== c]], { size: s, colour: c })) },
  { id: 's2', level: 3, long: true, all: (row) => cross([...SHROOM_COLOURS, ...SIZES], here(row)).map(([w, a]) => { const at = where(row, a), [, own] = SIZES.includes(w) ? isS(row, w) : isC(row, w); return own(at) && !row[at].closed ? null : say(`the ${w} mushroom that is still open and isn't next to the ${a}`, [[w, own], ['still open', (i) => !row[i].closed], [`isn't next to the ${a}`, (i) => Math.abs(i - at) !== 1]], { ...(SIZES.includes(w) ? { size: w } : { colour: w }), animal: a }); }) },
];
export const frame = (id) => FRAMES.find((f) => f.id === id);
/** The frames of a level for a grade: long or short ones. */
export const framesOf = (level, grade, long = false) => FRAMES.filter((f) => f.level === level && !!f.long === long && (!f.bands || f.bands === (grade >= 8 ? 'B' : 'A')));

/** What somebody would tap who only knows the words for colour, size and animals: the mushrooms that match most of them. */
export function keyFits(row, keys) {
  const score = row.map((m) => (keys.colour === m.colour ? 1 : 0) + (keys.size === m.size ? 1 : 0) + (m.animal && (keys.animal === m.animal || keys.animal2 === m.animal) ? 1 : 0)), best = Math.max(...score);
  return ALL.filter((i) => score[i] === best);
}
const fits = (d, i) => d.tests.every(([, f]) => f(i));
/** Every sentence of a frame that is fair on this row: true of exactly one mushroom, each part of it needed, and the lure rule. */
export function fair(f, row) {
  const out = [];
  for (const d of f.all(row)) {
    if (!d) continue; const hits = ALL.filter((i) => fits(d, i)); if (hits.length !== 1) continue; const a = hits[0], key = keyFits(row, d.keys); if (key.length === 1 && key[0] === a) continue;
    if (d.tests.some((_, k) => (f.loose ? k === d.tests.length - 1 : d.tests.length > 1 && !/^(first|second|third|just)/.test(d.tests[d.tests.length - 1][0])) && ALL.filter((i) => d.tests.every(([, t], j) => j === k || t(i))).length < 2)) continue;      // a part that is not needed
    if (row[a].closed && a === SHROOM_N - 1) continue;      // nothing would happen to it
    out.push({ ...d, a, id: f.id });
  }
  return out;
}
/** Six new mushrooms. level 2: three things to do, two or so of each. */
export function newRow(level, rnd = Math.random) {
  const row = shroomRow(rnd), poses = mixed(POSES, rnd).slice(0, 3), bag = mixed([poses[0], poses[0], poses[0], poses[1], poses[1], rnd() < 0.5 ? poses[2] : poses[1]], rnd);
  return row.map((m, i) => ({ ...m, pose: level === 2 ? bag[i] : '', closed: false, moved: false }));
}

// ---------------------------------------------------------------- orders to listen to
const REAL = ['Mushroom says: ', 'Mushroom says: ', 'Mushroom says: please ', 'Quick! Mushroom says: '], FALSE = ['', 'Please ', 'Quick! ', 'Clover says: ', 'The {a} says: '];
/** Which of the six heard orders Mushroom really says: two traps, never the first, never both side by side in the warm-up. */
export function heardPlan(rnd = Math.random) { const a = 1 + Math.floor(rnd() * 2), b = WARM + Math.floor(rnd() * (HEARD - WARM)); return Array.from({ length: HEARD }, (_, k) => k !== a && k !== b); }
/** One order. o: { level, grade, ids: the frames to try, in this order, says, row: keep this row (level 3) when it can be asked about, rnd }.
 *  Returns { id, row, fresh (a new row), text, says, who (who said it on a trap: '', 'Clover', 'frog'…), verb, np, a, tests, keys, long }. */
export function makeOrder({ level, ids, says = true, row = null, rnd = Math.random }) {
  const make = (d, r, fresh) => {
    const m = r[d.a], end = d.a === SHROOM_N - 1, verb = level < 3 ? pick(VERBS, rnd) : m.closed ? 'jump on' : end ? 'touch' : r.some((x) => x.closed) && !r.some((x) => x.moved) ? 'jump on' : !r.some((x) => x.closed) && r.some((x) => x.moved) ? 'touch' : pick(VERBS, rnd);
    let lead = pick(says ? REAL : FALSE, rnd), who = ''; if (lead.includes('{a}')) { who = pick(here(r), rnd); lead = lead.replace('{a}', who); } else if (lead.startsWith('Clover')) who = 'Clover';
    const body = `${verb} ${d.np}!`; return { id: d.id, row: r, fresh, says, who, verb, np: d.np, a: d.a, tests: d.tests, keys: d.keys, long: !!frame(d.id).long, text: lead + (/(^|! )$/.test(lead) ? up(body) : body) };
  };
  if (row) for (const id of ids) { const list = fair(frame(id), row); if (list.length) return make(pick(list, rnd), row, false); }
  for (let k = 0; k < 4000; k++) { const f = frame(ids[Math.floor(k / 200) % ids.length]), r = newRow(level, rnd); if (level === 3) aged(r, rnd); if (f.prep) f.prep(r, rnd); const list = fair(f, r); if (list.length) return make(pick(list, rnd), r, true); }
  throw new Error('no order for ' + ids);
}
/** A new row in the middle of level 3 has a past: one mushroom is closed, one has moved to the end. */
function aged(row, rnd) { const [i] = mixed(ALL.slice(0, 5), rnd); row[i].closed = true; row[SHROOM_N - 1].moved = true; }
/** Is the answer right? at: a mushroom, or -1 for "stay still" (also when the time is over). */
export const orderRight = (q, at) => (q.says ? at === q.a : at === -1);
/** What the order does to the row (level 3): touched, it closes; jumped on, it goes to the right end. The mushrooms stay the same objects. */
export function after(q) { const row = [...q.row], m = row[q.a]; if (!q.says) return row; if (q.verb === 'touch') m.closed = true; else { row.splice(q.a, 1); row.push(m); row.forEach((x) => { x.moved = x.moved && x !== m; }); m.moved = true; } return row; }
/** Why an answer was wrong: { line, mark: the words of the order that decided it }. */
export function reason(q, at) {
  if (!q.says) return { line: q.who ? `That was ${q.who === 'Clover' ? 'Clover' : 'the ' + q.who}, not Mushroom!` : 'Mushroom did not say it!', mark: q.who ? q.text.slice(0, q.text.indexOf(' says') + 5) : q.text.split(' ')[0] };
  if (at < 0) return { line: 'Mushroom said it, so you must move!', mark: 'Mushroom says' };
  const t = q.tests.find(([, f]) => !f(at)) || q.tests[0]; return { line: `Look again: "${t[0]}".`, mark: t[0] };
}
/** The words the helper underlines: the first ones (who says it) and the small words, never the answer. */
export const helpMarks = (q) => { const i = q.text.indexOf(' says'); return [i > 0 ? q.text.slice(q.text.startsWith('Quick! ') ? 7 : 0, i + 5) : '', ...q.tests.map(([w]) => w).filter((w) => !SHROOM_COLOURS.includes(w) && !SIZES.includes(w))]; };

// ---------------------------------------------------------------- the child gives the orders
/** One call: a star that only the child sees marks a mushroom; she builds an order from tiles. trick: somebody must do it although Mushroom did
 *  not say so. Returns { row, a, verb, trick, who, ask, tiles, model (one order that works) }. No single word is enough: two are needed. */
export function makeCall({ level, trick = false, rnd = Math.random }) {
  for (let k = 0; k < 6000; k++) {
    const row = newRow(level, rnd); if (level === 3) aged(row, rnd); const a = Math.floor(rnd() * SHROOM_N), m = row[a], verb = pick(VERBS, rnd), others = mixed(SHROOM_COLOURS.filter((c) => c !== m.colour && row.some((x) => x.colour === c)), rnd); if (m.closed || !others.length) continue;
    const n = Math.floor(rnd() * 3), animal = m.animal || (row[a - 1] || {}).animal || (row[a + 1] || {}).animal || '', tail = m.animal ? `with the ${animal}` : animal ? `next to the ${animal}` : '';
    const extra = level === 2 ? [`that is ${m.pose}`, `that isn't ${pick(row.filter((x) => x.pose !== m.pose), rnd).pose}`] : level === 3 ? ['open'] : [], tiles = ['Mushroom says:', ...VERBS, 'the', ...mixed([ORD[n], ORD[(n + 1) % 3]], rnd), 'big', 'small', ...(level === 3 ? extra : []), ...mixed([m.colour, others[0]], rnd), 'mushroom', 'from the left', 'from the right', ...(level === 2 ? mixed(extra, rnd) : []), ...(tail && level !== 2 ? [tail] : [])];
    const good = solutions(row, tiles).filter((s) => s.hits.length === 1 && s.hits[0] === a); if (good.length < 2 || good.some((s) => s.n < 2)) continue;
    const best = good.filter((s) => s.n === Math.min(...good.map((x) => x.n))), who = trick ? 'Pip' : 'Clover', act = trick ? 'he' : 'she';
    return { row, a, verb, trick, who, tiles, ask: trick ? `Trick Pip! Make him ${verb} the star mushroom, but Mushroom must not say it.` : `Make Clover ${verb} the mushroom with the star. Tell her clearly!`, act, model: `${trick ? up(verb) : 'Mushroom says: ' + verb} ${pick(best, rnd).np}!` };
  }
  throw new Error('no call');
}
/** Every noun phrase the tiles can build, with the mushrooms it fits: { np, hits, n: how many words choose }. */
export function solutions(row, tiles) {
  const has = (w) => tiles.includes(w), out = [], none = [''], tails = tiles.filter((x) => /^(with|next|that)/.test(x)), counts = ORD.filter(has).flatMap((o) => SIDES.map((s) => [o, `from the ${s}`]));
  for (const [o, side] of [['', ''], ...counts]) for (const s of [...none, ...SIZES]) for (const z of has('open') ? ['', 'open'] : none) for (const c of [...none, ...SHROOM_COLOURS.filter(has)]) for (const t of side ? none : [...none, ...tails]) {
    const np = ['the', o, s, z, c, 'mushroom', side || t].filter(Boolean).join(' '), p = { ord: o, size: s, open: !!z, colour: c, side: side.replace('from the ', ''), tail: t }; out.push({ np, hits: meant(row, p), n: [o, s, z, c, t].filter(Boolean).length });
  }
  return out;
}
/** The mushrooms a built phrase means. */
function meant(row, p) {
  let list = ALL.filter((i) => (!p.size || row[i].size === p.size) && (!p.colour || row[i].colour === p.colour) && (!p.open || !row[i].closed));
  const t = p.tail || '', a = SHROOM_ANIMALS.find((x) => t.endsWith(x)); if (/^with/.test(t)) list = list.filter((i) => row[i].animal === a); else if (/^next/.test(t)) list = list.filter((i) => Math.abs(i - where(row, a)) === 1); else if (/^that is /.test(t)) list = list.filter((i) => row[i].pose === t.slice(8)); else if (/^that isn't /.test(t)) list = list.filter((i) => row[i].pose !== t.slice(11));
  if (p.ord) { const at = nth(list, ORD.indexOf(p.ord), p.side); list = at < 0 ? [] : [at]; }
  return list;
}
const bad = (err, line, mark = '') => ({ ok: false, err, line, mark, hits: [] });
/** What Clover (or Pip) makes of the tiles the child has put down: { ok, err, line (what she answers), hits (where she goes) }. err: '' | 'verb' |
 *  'the' | 'noun' | 'order' | 'mixed' | 'side' | 'count' | 'says' | 'none' | 'many' | 'wrong' | 'act' | 'real'. */
export function judge(call, words) {
  const w = [...words], says = w[0] === 'Mushroom says:'; if (says) w.shift();
  if (w.includes('Mushroom says:')) return bad('mixed', '"Mushroom says" comes first!');
  if (!VERBS.includes(w[0])) return VERBS.some((v) => w.includes(v)) ? bad('mixed', 'Start with what I must do: "touch" or "jump on".') : bad('verb', 'What must I do? Touch it, or jump on it?');
  const verb = w.shift(); if (VERBS.some((v) => w.includes(v))) return bad('mixed', 'Touch it, or jump on it? I can only do one!');
  if (!w.includes('mushroom')) return bad('noun', 'The word "mushroom" is missing.'); if (w[0] !== 'the') return bad('the', w.includes('the') ? `Say "${verb} the …".` : 'The word "the" is missing.');
  const at = w.indexOf('mushroom'), pre = w.slice(1, at), post = w.slice(at + 1), p = { ord: '', size: '', open: false, colour: '', side: '', tail: '' };
  for (const x of pre) { const slot = ORD.includes(x) ? 'ord' : SIZES.includes(x) ? 'size' : x === 'open' ? 'open' : SHROOM_COLOURS.includes(x) ? 'colour' : ''; if (!slot) return bad('mixed', `"${up(x)}" comes after "mushroom".`); if (p[slot]) return bad('mixed', `"${up(p[slot])}" or "${x}"? Take one of them.`); p[slot] = slot === 'open' ? true : x; }
  const rank = pre.map((x) => (ORD.includes(x) ? 0 : SIZES.includes(x) ? 1 : x === 'open' ? 2 : 3)); if (rank.some((r, i) => i && r < rank[i - 1])) { const right = [...pre].sort((x, y) => rank[pre.indexOf(x)] - rank[pre.indexOf(y)]).join(' '); return bad('order', `We say "the ${right} mushroom".`, right); }
  for (const x of post) { if (ORD.includes(x) || SIZES.includes(x) || SHROOM_COLOURS.includes(x) || x === 'open' || x === 'the') return bad('mixed', `"${up(x)}" comes before "mushroom".`); if (/^from/.test(x)) { if (p.side) return bad('side', 'From the left or from the right? Take one of them.'); p.side = x.slice(9); } else if (p.tail) return bad('mixed', 'That is too much for me! Take one ending.'); else p.tail = x; }
  if (p.ord && !p.side) return bad('side', `"${up(p.ord)}": from the left, or from the right?`); if (p.side && !p.ord) return bad('count', `"From the ${p.side}": the first one, or the second?`); if (p.side && p.tail) return bad('mixed', 'That is too much for me! Take one ending.');
  if (!says && !call.trick) return bad('says', 'I can\'t move: Mushroom did not say it!');
  const hits = meant(call.row, p); if (!hits.length) return bad('none', 'I can\'t see a mushroom like that!'); if (hits.length > 1) return { ...bad('many', `Which one? I can see ${['', '', 'two', 'three', 'four', 'five', 'six'][hits.length]} of them!`), hits };
  if (hits[0] !== call.a) return { ...bad('wrong', 'Here I am! But where is the star?'), hits }; if (verb !== call.verb) return { ...bad('act', `Look at your task: "${call.verb}", not "${verb}".`), hits };
  if (says && call.trick) return { ...bad('real', 'You said "Mushroom says", so it was no trick!'), hits };
  return { ok: true, err: '', line: call.trick ? 'Oh no! Mushroom did not say it. You tricked me!' : 'A clear order! Well done!', mark: '', hits };
}
/** For tests/deep_print.mjs: some tasks of a level as a person would solve them, and the answer apart. */
export function sample(level, grade, rnd) {
  const show = (row) => row.map((m, i) => `${i + 1} ${m.size} ${m.colour}${m.animal ? ' + ' + m.animal : ''}${m.pose ? ' ' + m.pose : ''}${m.closed ? ' CLOSED' : ''}${m.moved ? ' MOVED' : ''}`).join(' | ');
  return [...framesOf(level, grade), ...framesOf(level, grade, true)].map((f) => { const says = rnd() < 0.75, q = makeOrder({ level, ids: [f.id], says, rnd }); return { id: f.id, ask: `${show(q.row)}\n   ${q.text}`, answer: q.says ? `mushroom ${q.a + 1}` : 'stay still' }; }).concat([false, level >= 3].map((trick) => { const c = makeCall({ level, trick, rnd }); return { id: 'call', ask: `${show(c.row)}\n   star: ${c.a + 1}. ${c.ask}\n   tiles: ${c.tiles.join(' / ')}`, answer: c.model }; }));
}
