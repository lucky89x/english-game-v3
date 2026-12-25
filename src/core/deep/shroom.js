// (22/12, turn 141) Mushroom Says, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.1), levels 1-6. Pure rules and sentences; the board is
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
  // (23/12, turn 144) the last three: their rules are at the end of this file
  { en: 'Two jobs', vi: 'Một lệnh, hai việc', goal: 'Đúng 6 trên 8 lệnh', clean: 'Đúng cả 8, lệnh của con nói một lần là rõ', skill: 'Làm đúng 2 lệnh dài',
    idea: { en: 'Two jobs in one order! Listen to "then" and "before": which one comes first?', vi: 'Một lệnh hai việc: nghe then, before để biết việc nào trước.' } },
  { en: 'How many?', vi: 'Mấy cây nấm?', goal: 'Đúng 6 trên 8 lệnh', clean: 'Đúng cả 8, lệnh của con nói một lần là rõ', skill: 'Làm đúng 2 lệnh dài',
    idea: { en: 'None, one, or more? Choose all the right mushrooms, then press "Go!"', vi: 'Bấm đủ các cây đúng rồi bấm Go! Có khi không cần cây nào.' } },
  { en: 'King Mushroom', vi: 'Vua Nấm', goal: 'Tìm lại 6 trên 8 viên ngọc', clean: 'Đủ cả 8 viên, lệnh của con một lần là rõ', skill: 'Làm đúng lệnh ba việc của Vua Nấm',
    idea: { en: 'The king has lost his jewels! Follow his orders, win them back and wear the crown.', vi: 'Mỗi lệnh đúng được một viên ngọc. Đủ 6 viên: đội vương miện!' } },
];
export const HELPER = { en: 'I will underline the important words for you.', vi: 'Cô Clover gạch chân những chữ quan trọng và cho thêm thời gian. Con có muốn được giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'touched:đã chạm vào|closes:khép lại, đóng lại|closed:đang khép lại; đã đóng|neighbour:hàng xóm; cây bên cạnh|nearest:gần nhất|tricked:đã lừa|trick:mẹo; lừa|isn\'t:không phải là, không đang|hasn\'t:chưa|clover:cỏ ba lá; cô Clover|frog:con ếch|snail:con ốc sên|butterfly:con bướm|ladybird:con bọ rùa|mushroom:cây nấm|mushrooms:những cây nấm|underline:gạch chân|crying:đang khóc|waving:đang vẫy tay|row:hàng|jewel:viên ngọc|jewels:những viên ngọc|atishoo:hắt xì!|sneezed:đã hắt hơi|unless:trừ khi, nếu không|otherwise:nếu không thì|neither:không (cây này cũng không cây kia)|nor:cũng không|either:hoặc (một trong hai)|except:trừ, ngoại trừ|crown:vương miện|king:nhà vua|everyone:mọi người';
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
  if (level >= HARD_FROM) return sampleBig(level, grade, rnd, show);
  return [...framesOf(level, grade), ...framesOf(level, grade, true)].map((f) => { const says = rnd() < 0.75, q = makeOrder({ level, ids: [f.id], says, rnd }); return { id: f.id, ask: `${show(q.row)}\n   ${q.text}`, answer: q.says ? `mushroom ${q.a + 1}` : 'stay still' }; }).concat([false, level >= 3].map((trick) => { const c = makeCall({ level, trick, rnd }); return { id: 'call', ask: `${show(c.row)}\n   star: ${c.a + 1}. ${c.ask}\n   tiles: ${c.tiles.join(' / ')}`, answer: c.model }; }));
}

// ================================================================ levels 4-6 (23/12, turn 144)
// Now an answer is more than one mushroom. Level 4: two jobs in one order, and the order of the WORDS is not always the order of the jobs. Level 5: a
// SET of mushrooms (none, one or more) and the button "Go!". Level 6: all kinds, the king's order with three jobs, and a ring of friends who obey.
// An order: { kind: 'steps' | 'set', id, row, text, says, who, verb, long, … }. steps: path (the mushrooms in the order of the jobs), parts (the same with
// their words), word (what decides the order). set: good (EVERY right set, each sorted; [[]] = stay still), tests, count ('every', 'one of'), cond.
// THE LURE RULE again: somebody who knows only colours, sizes and animals, and takes them as they come, never has the right answer.
// Once in a visit something happens in the middle: the animal hops to another mushroom between the two jobs (level 4), an animal comes or goes just when
// the child has answered (level 5: she looks again), the king sneezes and big and small change places (level 6).
export const SETSIZE = 4, HARD_FROM = 4;
const ING = { touch: 'touching', 'jump on': 'jumping on' }, ED = { touch: 'touched', 'jump on': 'jumped on' }, bandOf = (grade) => (grade >= 8 ? 'B' : 'A');
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), sorted = (a) => [...a].sort((x, y) => x - y);
/** Six mushrooms for levels 4-6; poses: they are doing things (two or three kinds). */
export function wideRow(rnd = Math.random, poses = true) { return newRow(poses ? 2 : 1, rnd); }
/** Short plain names for one mushroom; most of them can be found by key words: only the ORDER of the jobs is hard then. */
export function plainNames(row) {
  const out = here(row).map((a) => { const at = where(row, a); return { ...say(`the ${a}'s mushroom`, [[`the ${a}'s mushroom`, (i) => i === at]], { animal: a }), a: at }; });
  for (const [s, c] of cross(SIZES, SHROOM_COLOURS)) { const l = places(row, (m) => m.size === s && m.colour === c); if (l.length === 1) out.push({ ...say(`the ${s} ${c} mushroom`, [isS(row, s), isC(row, c)], { size: s, colour: c }), a: l[0] }); }
  for (const [n, s] of cross([0, 1, 2], SIDES)) { const k = counted(ALL, n, s); out.push({ ...say(`the ${ORD[n]} mushroom from the ${s}`, k.tests), a: k.at }); }
  for (const p of POSES) { const l = places(row, (m) => m.pose === p); if (l.length === 1) out.push({ ...say(`the mushroom that is ${p}`, [isP(row, p, `is ${p}`)]), a: l[0] }); }
  return out;
}
/** One name that key words do not find: a sentence of level 1 or 2, every way of saying it as often as the others. */
const HARD = { A: null, B: null };
function hardName(row, grade, rnd, ok) {
  const b = bandOf(grade), list = HARD[b] || (HARD[b] = [...framesOf(1, grade), ...framesOf(2, grade)].filter((f) => !f.prep)); for (let k = 0; k < 5; k++) { const l = fair(pick(list, rnd), row).filter(ok); if (l.length) return pick(l, rnd); } return {};
}

// ---------------------------------------------------------------- orders with two jobs, and the king's with three
// p, q: the jobs in the order of the WORDS; rev: the second one is done first. word: the words that decide it.
export const TWO = [
  { id: 't1', text: (p, q) => `${p.verb} ${p.np}, then ${q.verb} ${q.np}`, word: 'then' },
  { id: 't2', next: true, text: (p, q) => `${p.verb} ${p.np}, and then ${q.verb} ${q.np}`, word: 'then' },
  { id: 't3', bands: 'A', rev: true, text: (p, q) => `${p.verb} ${p.np}, but first ${q.verb} ${q.np}`, word: 'but first' },
  { id: 't4', bands: 'B', rev: true, text: (p, q) => `${p.verb} ${p.np} after you have ${ED[q.verb]} ${q.np}`, word: 'after you have' },
  { id: 't5', bands: 'A', long: true, rev: true, text: (p, q) => `before you ${p.verb} ${p.np}, ${q.verb} ${q.np}`, word: 'before you' },
  { id: 't6', bands: 'A', long: true, text: (p, q) => `after you ${p.verb} ${p.np}, ${q.verb} ${q.np}`, word: 'after you' },
  { id: 't7', bands: 'B', long: true, rev: true, text: (p, q) => `before ${ING[p.verb]} ${p.np}, ${q.verb} ${q.np}`, word: 'before' },
  { id: 't8', bands: 'B', long: true, text: (p, q) => `as soon as you have ${ED[p.verb]} ${p.np}, ${q.verb} ${q.np}`, word: 'as soon as' },
  { id: 't9', bands: 'B', long: true, rev: true, text: (p, q) => `${p.verb} ${p.np}, but not until you have ${ED[q.verb]} ${q.np}`, word: 'not until' },
];
/** The animal leaves its mushroom after the first job. now: the second job is where it sits now, else where it sat before. */
export const HOPS = [
  { id: 'h1', bands: 'A', now: true, tail: () => 'its new mushroom', mark: 'new' }, { id: 'h2', bands: 'A', now: false, tail: () => 'its old mushroom', mark: 'old' },
  { id: 'h3', bands: 'B', now: true, tail: () => 'the mushroom it has landed on', mark: 'has landed on' }, { id: 'h4', bands: 'B', now: false, tail: () => 'the mushroom it has just left', mark: 'has just left' },
];
const MOVERS = ['frog', 'butterfly', 'ladybird'];
/** Three jobs: x, y, z in the order of the words, turn: which of them is done first, second, third. */
export const KING = [
  { id: 'k1', bands: 'A', turn: [2, 0, 1], text: (x, y, z) => `${x.verb} ${x.np} and then ${y.verb} ${y.np}, but first ${z.verb} ${z.np}`, word: 'but first' },
  { id: 'k2', bands: 'A', turn: [1, 2, 0], text: (x, y, z) => `before you ${x.verb} ${x.np}, do two jobs: ${y.verb} ${y.np} and then ${z.verb} ${z.np}`, word: 'before you' },
  { id: 'k3', bands: 'A', turn: [1, 2, 0], text: (x, y, z) => `finish with ${x.np}! Before that, ${y.verb} ${y.np} and then ${z.verb} ${z.np}`, word: 'finish with' },
  { id: 'k4', bands: 'B', turn: [2, 1, 0], text: (x, y, z) => `before ${ING[x.verb]} ${x.np}, ${y.verb} ${y.np}, but start with ${z.np}`, word: 'before' },
  { id: 'k5', bands: 'B', turn: [1, 0, 2], text: (x, y, z) => `${x.verb} ${x.np} after ${ING[y.verb]} ${y.np}, and finish with ${z.np}`, word: 'after' },
  { id: 'k6', bands: 'B', turn: [2, 0, 1], text: (x, y, z) => `once you have ${ED[x.verb]} ${x.np}, ${y.verb} ${y.np}, but start with ${z.np}`, word: 'start with' },
];
const LONGEST = 98, KING_LONGEST = 118, TIGHT = 82;      // TIGHT (25/12, turn 157): level 4 in grades 6 and 7, two jobs in one breath
/** What the key words alone say about jobs in the order of the words: a list of mushrooms, or null when they do not say it clearly. */
export function keyPath(row, jobs) { const out = []; for (const j of jobs) { const k = Object.keys(j.keys).length ? keyFits(row, j.keys) : ALL; if (k.length !== 1) return null; out.push(k[0]); } return out; }
const two = (rnd) => (rnd() < 0.5 ? ['touch', 'jump on'] : ['jump on', 'touch']);
function makeSteps(id, row, grade, rnd, easy = false, most = LONGEST) {
  const t = TWO.find((x) => x.id === id), h = HOPS.find((x) => x.id === id), k = KING.find((x) => x.id === id), [v, w] = two(rnd), plain = plainNames(row), done = (jobs, time, body, o) => (body.length > (o.king ? KING_LONGEST : most) || new Set(time.map((j) => j.a)).size < time.length && !o.hop || !easy && same(keyPath(row, jobs) || [], time.map((j) => j.a)) ? null : { kind: 'steps', id, row, body, path: time.map((j) => j.a), parts: time, jobs, verb: time[0].verb, ...o });
  if (h) {
    const movers = here(row).filter((a) => MOVERS.includes(a)); if (!movers.length) return null; const a = pick(movers, rnd), at = where(row, a), to = pick(ALL.filter((i) => i !== at && !row[i].animal && Math.abs(i - at) > 1), rnd); if (to === undefined) return null;
    const p = { verb: v, np: `the ${a}'s mushroom`, a: at, tests: [[`the ${a}'s mushroom`, (i) => i === at]], keys: { animal: a } }, q = { verb: w, np: h.tail(), a: h.now ? to : at, tests: [[h.mark, (i) => i === (h.now ? to : at)]], keys: {} };
    return done([p, q], [p, q], `${v} ${p.np}, then ${w} ${q.np}`, { hop: { animal: a, from: at, to }, word: h.mark });
  }
  if (k) { const l = mixed(plain.filter((n) => !/ (left|right)$/.test(n.np)), rnd).slice(0, 3).map((n, i) => ({ ...n, verb: [v, w, v][i] })); if (l.length < 3) return null; return done(l, k.turn.map((i) => l[i]), k.text(...l), { word: k.word, king: true }); }
  if (!t) { const list = fair(frame(id), row); if (!list.length) return null; const p = { ...pick(list, rnd), verb: v }; return done([p], [p], `${v} ${p.np}`, { word: p.tests[p.tests.length - 1][0] }); }      // one job, as in levels 1 and 2
  const fine = (n) => t.word !== 'but first' || !/^the (first|second|third)/.test(n.np), name = (share) => (easy || rnd() < share ? pick(plain.filter(fine), rnd) || {} : hardName(row, grade, rnd, fine));      // "but first jump on the second …" is only confusing
  const p = { ...name(t.next ? 1 : 0.6), verb: v }; let q; if (p.a === undefined) return null;
  if (t.next) { const s = pick(SIDES, rnd), d = s === 'left' ? -1 : 1; if (!row[p.a + d]) return null; q = { verb: w, np: `the next one to the ${s}`, a: p.a + d, tests: [['the next one', (i) => Math.abs(i - p.a) === 1], [`to the ${s}`, (i) => i === p.a + d]], keys: {} }; }
  else q = { ...name(t.rev ? 0.4 : 0), verb: w }; if (q.a === undefined || q.a === p.a) return null;
  return done([p, q], t.rev ? [q, p] : [p, q], t.text(p, q), { word: t.word, long: !!t.long, rev: !!t.rev });
}

// ---------------------------------------------------------------- orders for a set of mushrooms
const setOf = (np, count, good, tests, keys = {}) => ({ np, count, good, tests, keys });
const kindOf = (row, w) => (SIZES.includes(w) ? isS(row, w) : isC(row, w)), wordKey = (w) => (SIZES.includes(w) ? { size: [w] } : { colour: [w] }), WORDS2 = [...SHROOM_COLOURS, ...SIZES];
const hits = (tests) => ALL.filter((i) => tests.every(([, f]) => f(i))), every = (np, tests, keys, count = 'every') => setOf(np, count, [hits(tests)], tests, keys);
const some = (l, n) => (n === 0 ? [[]] : l.flatMap((x, i) => some(l.slice(i + 1), n - 1).map((r) => [x, ...r])));      // every choice of n out of a list
const only = (row, tests, c) => hits([...tests, isC(row, c)]).length === 1;
export const SETS = [
  { id: 'e0', easy: true, all: (row) => SHROOM_COLOURS.map((c) => every(`every ${c} mushroom`, [isC(row, c)], { colour: [c] })).filter((d) => d.good[0].length > 1) },
  { id: 'e1', bands: 'A', all: (row) => SHROOM_COLOURS.map((c) => every(`every mushroom that isn't ${c}`, [[`isn't ${c}`, (i) => row[i].colour !== c]], { colour: [c] })) },
  { id: 'e2', all: (row) => POSES.filter((p) => row.some((m) => m.pose === p)).map((p) => every(`every mushroom that isn't ${p}`, [notP(row, p)])) },
  { id: 'e3', all: (row) => WORDS2.map((w) => every(`every ${w} mushroom without an animal`, [kindOf(row, w), ['without an animal', (i) => !row[i].animal]], wordKey(w))) },
  { id: 'e4', bands: 'A', all: (row) => cross(SIZES, SHROOM_COLOURS).filter(([s, c]) => only(row, [isS(row, s)], c)).map(([s, c]) => every(`all the ${s} mushrooms, but not the ${c} one`, [isS(row, s), [`not the ${c} one`, (i) => row[i].colour !== c]], { size: [s], colour: [c] }, 'all the')) },
  { id: 'e5', bands: 'A', all: (row) => { const l = SHROOM_COLOURS.filter((c) => only(row, [], c)); return cross(l, l).filter(([a, b]) => a !== b).map(([a, b]) => { const g = [a, b].map((c) => hits([isC(row, c)])); return setOf(`the ${a} mushroom or the ${b} one, but not both`, 'not both', g, [[a, (i) => row[i].colour === a || row[i].colour === b]], { colour: [a, b] }); }); } },
  { id: 'e6', bands: 'A', all: (row) => WORDS2.map((w) => { const l = hits([kindOf(row, w)]); return l.length > 1 ? setOf(`one of the ${w} mushrooms`, 'one of', some(l, 1), [kindOf(row, w)], wordKey(w)) : null; }) },
  { id: 'e7', bands: 'A', all: (row) => WORDS2.map((w) => { const l = hits([kindOf(row, w)]); return l.length > 2 ? setOf(`just two of the ${w} mushrooms`, 'just two', some(l, 2), [kindOf(row, w)], wordKey(w)) : null; }) },
  { id: 'e8', bands: 'A', all: (row) => here(row).map((a) => { const at = where(row, a); return at > 0 && at < 5 ? every(`the two mushrooms next to the ${a}`, [beside(row, a)], { animal: [a] }, 'two') : null; }) },
  { id: 'e9', bands: 'A', all: (row) => { const l = here(row), [p, q] = sorted(l.slice(0, 2).map((a) => where(row, a))); return l.length === 2 ? [every(`every mushroom between the ${l[0]} and the ${l[1]}`, [['between', (i) => i > p && i < q]], { animal: l })] : []; } },
  { id: 'f1', bands: 'B', all: (row) => [...cross(SIZES, SHROOM_COLOURS).filter(([s, c]) => only(row, [isS(row, s)], c)).map(([s, c]) => every(`every ${s} mushroom except the ${c} one`, [isS(row, s), [`except the ${c} one`, (i) => row[i].colour !== c]], { size: [s], colour: [c] })), ...cross(WORDS2, here(row)).filter(([w, a]) => kindOf(row, w)[1](where(row, a))).map(([w, a]) => every(`every ${w} mushroom except the one with the ${a}`, [kindOf(row, w), [`except the one with the ${a}`, (i) => row[i].animal !== a]], { ...wordKey(w), animal: [a] }))] },
  { id: 'f2', bands: 'B', all: (row) => [...cross(SIZES, SHROOM_COLOURS), ...cross(SHROOM_COLOURS, SHROOM_COLOURS).filter(([a, b]) => a !== b)].filter((l) => l.every((w) => row.some((_, i) => kindOf(row, w)[1](i)))).map(([a, b]) => every(`every mushroom that is neither ${a} nor ${b}`, [[`neither ${a}`, (i) => !kindOf(row, a)[1](i)], [`nor ${b}`, (i) => !kindOf(row, b)[1](i)]], SIZES.includes(a) ? { size: [a], colour: [b] } : { colour: [a, b] })) },
  { id: 'f3', bands: 'B', all: (row) => { const l = SHROOM_COLOURS.filter((c) => only(row, [], c)); return cross(l, l).filter(([a, b]) => a !== b).map(([a, b]) => setOf(`either the ${a} mushroom or the ${b} one`, 'either', [a, b].map((c) => hits([isC(row, c)])), [[a, (i) => row[i].colour === a || row[i].colour === b]], { colour: [a, b] })); } },
  { id: 'f4', bands: 'B', all: (row) => WORDS2.map((w) => { const l = hits([kindOf(row, w)]); return l.length > 2 ? setOf(`all but one of the ${w} mushrooms`, 'all but one', some(l, l.length - 1), [kindOf(row, w)], wordKey(w)) : null; }) },
  { id: 'f5', bands: 'B', all: (row) => WORDS2.map((w) => { const [, f] = kindOf(row, w); return hits([[w, f]]).length > 1 ? every(`none of the ${w} mushrooms, but all of the others`, [[`none of the ${w} mushrooms`, (i) => !f(i)]], wordKey(w), 'all of the others') : null; }) },
  { id: 'f6', long: true, all: (row) => cross(SIZES, SHROOM_COLOURS).map(([s, c]) => every(`every ${s} mushroom that isn't ${c} and has no animal`, [isS(row, s), [`isn't ${c}`, (i) => row[i].colour !== c], ['has no animal', (i) => !row[i].animal]], { size: [s], colour: [c] })) },
  { id: 'f7', bands: 'B', long: true, all: (row) => cross(SIZES, SHROOM_COLOURS, here(row)).filter(([s, c, a]) => { const at = where(row, a); return only(row, [isS(row, s)], c) && row[at].size === s && row[at].colour !== c; }).map(([s, c, a]) => every(`every ${s} mushroom except the ${c} one and the one with the ${a}`, [isS(row, s), [`except the ${c} one`, (i) => row[i].colour !== c], [`the one with the ${a}`, (i) => row[i].animal !== a]], { size: [s], colour: [c], animal: [a] })) },
  { id: 'f8', bands: 'A', long: true, all: (row) => cross(SIZES, here(row)).filter(([s, a]) => row[where(row, a)].size !== s).map(([s, a]) => { const at = where(row, a); return { ...every(`every ${s} mushroom and the ${a}'s mushroom too, but no others`, [[s, (i) => row[i].size === s || i === at]], { size: [s] }), also: [at, `the ${a}'s mushroom too`] }; }) },
];
/** Orders with a condition. test(row, a): is it true? go: what must be done then ('X' = a set, 'stay'), or: what else. */
export const IFS = [
  { id: 'i1', bands: 'A', animal: true, words: (a) => `If there is a ${a}`, text: (a, v, x) => `if there is a ${a} in the row, ${v} ${x}`, yes: true },
  { id: 'i2', bands: 'A', animal: true, long: true, words: (a) => `If there is a ${a}`, text: (a, v, x) => `if there is a ${a} in the row, stay still! If not, ${v} ${x}`, yes: false },
  { id: 'i3', bands: 'A', long: true, words: () => 'more big mushrooms than small ones', text: (a, v, x) => `if there are more big mushrooms than small ones, ${v} ${x}`, yes: true, test: (row) => places(row, (m) => m.size === 'big').length > 3 },
  { id: 'j1', bands: 'B', animal: true, words: (a) => `Unless there is a ${a}`, text: (a, v, x) => `unless there is a ${a} in the row, ${v} ${x}`, yes: false },
  { id: 'j2', bands: 'B', animal: true, long: true, words: (a) => `If there is a ${a}`, text: (a, v, x) => `if there is a ${a} in the row, ${v} ${x}! Otherwise, stay still`, yes: true },
  { id: 'j3', bands: 'B', long: true, words: () => 'fewer big mushrooms than small ones', text: (a, v, x) => `if there are fewer big mushrooms than small ones, ${v} ${x}`, yes: true, test: (row) => places(row, (m) => m.size === 'big').length < 3 },
];
/** The mushrooms the key words alone would give: those that fit most of them, and all that fit any. */
export function keySets(row, keys) {
  const n = row.map((m) => ((keys.colour || []).includes(m.colour) ? 1 : 0) + ((keys.size || []).includes(m.size) ? 1 : 0) + ((keys.animal || []).includes(m.animal) ? 1 : 0)), top = Math.max(...n); return top ? [ALL.filter((i) => n[i] === top), ALL.filter((i) => n[i] > 0)] : [];
}
/** The sentences of one frame that are fair on this row: one to four mushrooms, every part needed, and key words alone never give a right set. */
export function fairSets(f, row, lure = true) {
  return f.all(row).filter((d) => d && d.good.length && d.good.every((g) => g.length > 0 && g.length <= SETSIZE) && !(d.good.length === 1 && d.good[0].length === 1 && /every|all/.test(d.count))
    && (d.also || d.tests.length < 2 || d.tests.every((_, k) => hits(d.tests.filter((x, j) => j !== k)).length > d.good[0].length)) && (!lure || f.easy || !keySets(row, d.keys).some((k) => d.good.some((g) => same(g, k)))));
}
const swapSize = (row) => row.map((m) => ({ ...m, size: m.size === 'big' ? 'small' : 'big' }));
/** want: 'go' | 'stay' | '' (a condition may be false). twist: 'visit' (an animal comes or goes) | 'sneeze' | ''. */
function makeSet(id, row, grade, rnd, { want = 'go', twist = '' } = {}) {
  const c = IFS.find((x) => x.id === id), verb = pick(VERBS, rnd), base = (r, d, body, o = {}) => ({ kind: 'set', id, row: r, body, verb, good: d.good, np: d.np, tests: d.tests, count: d.count, keys: d.keys, also: d.also || null, long: !!o.long, cond: o.cond || null });
  if (!c) {
    const f = SETS.find((x) => x.id === id); let list = fairSets(f, row); if (twist === 'sneeze') list = list.filter((d) => /big|small/.test(d.np)); if (!list.length) return null; const d = pick(list, rnd), q = base(row, d, `${verb} ${d.np}`, { long: f.long });
    if (twist === 'sneeze') { const r = swapSize(row), n = fairSets(f, r).find((x) => x.np === d.np); if (!n || n.good.some((g) => d.good.some((x) => same(g, x)))) return null; q.turn = { type: 'sneeze', next: base(r, n, q.body, { long: f.long }) }; } return q;
  }
  const f = pick(SETS.filter((x) => !x.easy && !x.long && x.id !== 'f5' && (!x.bands || x.bands === bandOf(grade)) && (!twist || !/^(e8|e9)$/.test(x.id))), rnd), a = c.animal ? pick(SHROOM_ANIMALS, rnd) : '', list = /^(e6|e7|f4)$/.test(f.id) && rnd() < 0.7 ? [] : fairSets(f, row).filter((d) => !a || !d.np.includes(a)); if (!list.length) return null; const d = pick(list, rnd), text = c.text(a, verb, d.np); if (text.length > LONGEST) return null;
  const on = (r) => (c.animal ? where(r, a) >= 0 : c.test(r)) === c.yes, big = places(row, (m) => m.size === 'big').length; if (!c.animal && big === 3) return null;      // three and three: a child may count again and again
  const order = (r, x) => { const go = on(r); return { ...base(r, x, text, { long: c.long, cond: { words: c.words(a), go } }), good: go ? x.good : [[]] }; }, q = order(row, d), stay = !on(row); if (want === 'go' && stay || want === 'stay' && !stay) return null;
  if (twist === 'visit') {
    const at = where(row, a), r = row.map((m) => ({ ...m })); if (at >= 0) r[at].animal = ''; else { const free = places(row, (m) => !m.animal); r[pick(free, rnd)].animal = a; } const n = fairSets(f, r, false).find((x) => x.np === d.np); if (!n) return null;
    q.turn = { type: at >= 0 ? 'go' : 'come', animal: a, at: at >= 0 ? at : where(r, a), next: order(r, n) };
  } return q;
}
/** The frames of level 4, 5 or 6 for a grade: { short, long, twist, single, king }: lists of ids. */
export function bigFrames(level, grade) {
  const b = bandOf(grade), of = (l, long) => l.filter((f) => !f.easy && !!f.long === long && (!f.bands || f.bands === b)).map((f) => f.id), steps = { short: of(TWO, false), long: of(TWO, true) }, sets = { short: [...of(SETS, false), ...of(IFS, false)], long: [...of(SETS, true), ...of(IFS, true)] };
  const hops = of(HOPS, false), visits = IFS.filter((f) => f.animal && f.bands === b).map((f) => f.id), sized = of(SETS, false).filter((id) => /^(e3|e4|e6|e7|f1|f2|f4)$/.test(id)), king = of(KING, false), single = framesOf(2, grade).filter((f) => !f.prep).map((f) => f.id);
  return { steps, sets, hops, visits, sized, king, single, short: level === 4 ? steps.short : level === 5 ? sets.short : [...steps.short, ...sets.short], long: level === 4 ? steps.long : level === 5 ? sets.long : [...steps.long, ...sets.long] };
}
/** One order of levels 4-6. o: { grade, ids: to try in this order, says, want, twist, easy (the first try: plain names, the lure rule does not count),
 *  level (4: shorter sentences for grades 6 and 7), rnd }. text: the whole sentence. */
export function makeBig({ grade = 6, ids, says = true, want = 'go', twist = '', easy = false, level = 0, rnd = Math.random }) {
  const calm = level === 4 && bandOf(grade) === 'A', real = calm ? REAL.filter((x) => !/please/.test(x)) : REAL, trap = calm ? FALSE.filter((x) => !/please/i.test(x)) : FALSE;      // no "please" in either: it would tell a trap from an order
  for (let k = 0; k < 9000; k++) {
    const id = ids[Math.floor(k / 450) % ids.length], set = SETS.some((f) => f.id === id) || IFS.some((f) => f.id === id), row = wideRow(rnd, id === 'e2' || !set && rnd() < 0.7 || rnd() < 0.3), q = set ? makeSet(id, row, grade, rnd, { want, twist }) : makeSteps(id, row, grade, rnd, easy, calm ? TIGHT : LONGEST); if (!q || easy && q.body.length > 66) continue;
    let lead = pick(says ? (q.king ? REAL.slice(0, 1) : real) : trap, rnd), who = ''; if (/please /i.test(lead) && !/^(touch|jump on)/.test(q.body)) lead = says ? REAL[0] : ''; if (lead.includes('{a}')) { who = pick(here(row), rnd); lead = lead.replace('{a}', who); } else if (lead.startsWith('Clover')) who = 'Clover'; const text = (lead + (/(^|! )$/.test(lead) ? up(q.body) : q.body)) + '!', whole = { ...q, text, says, who };
    if (q.turn) whole.turn = { ...q.turn, next: { ...q.turn.next, text, says, who } }; return whole;
  } throw new Error('no order for ' + ids);
}
/** The words of a trap when Mushroom says them after all. */
export const saidNow = (q) => `Now Mushroom says: ${q.body}!`;
/** Is this answer right? list: the mushrooms in the order they were chosen; [] = stay still. */
export const bigRight = (q, list) => (!q.says ? !list.length : q.kind === 'steps' ? same(list, q.path) : q.good.some((g) => same(g, sorted(list))));
/** The first mushroom of an answer that is wrong (its place in the list), or -1: there he is thrown off. */
export function firstWrong(q, list) { if (!q.says) return list.length ? 0 : -1; if (q.kind === 'steps') return list.findIndex((x, i) => x !== q.path[i]); return list.findIndex((x) => !q.good.some((g) => g.includes(x))); }
/** Why an answer of levels 4-6 was wrong: { line, mark }. */
export function bigReason(q, list) {
  const look = (w) => ({ line: `Look again: "${w}".`, mark: w }); if (!q.says) return reason(q, 0);
  if (q.kind === 'steps') {
    if (!list.length) return reason(q, -1); const k = firstWrong(q, list); if (k < 0) return { line: `There are ${['', '', 'two', 'three'][q.path.length]} jobs in this order!`, mark: q.word };
    if (q.path.includes(list[k]) && q.path.length > 1 && !q.hop) return { line: `Which one comes ${k ? 'next' : 'first'}? Look again: "${q.word}".`, mark: q.word }; const t = q.parts[k] && (q.parts[k].tests.find(([, f]) => !f(list[k])) || q.parts[k].tests[0]); return t ? look(t[0]) : { line: 'That was one job too many!', mark: q.word };
  }
  if (q.cond && (!q.cond.go || !list.length)) return look(q.cond.words); if (!list.length) return reason(q, -1);
  const k = firstWrong(q, list); if (k >= 0) { const t = q.tests.find(([, f]) => !f(list[k])); return look(t ? t[0] : q.count); }
  const most = Math.max(...q.good.map((g) => g.length)); if (list.length > most) return { line: `That is too many! Look again: "${q.count}".`, mark: q.count }; if (q.also && !list.includes(q.also[0])) return look(q.also[1]); return { line: `There must be more! Look again: "${q.count}".`, mark: q.count };
}
/** The words the helper underlines in levels 4-6. */
export const bigMarks = (q) => { const i = q.text.indexOf(' says'), small = (w) => w && !SHROOM_COLOURS.includes(w) && !SIZES.includes(w); return [i > 0 ? q.text.slice(q.text.startsWith('Quick! ') ? 7 : 0, i + 5) : '', ...(q.kind === 'steps' ? [q.word, ...q.parts.flatMap((p) => p.tests.map(([w]) => w))] : [q.cond && q.cond.words, q.count, ...q.tests.map(([w]) => w), q.also && q.also[1]])].filter(small); };
/** What happens in the middle: a line for the bubble. */
export const TURNS = { come: (a) => `Wait! A ${a} has come to the row!`, go: (a) => `Wait! The ${a} has gone home!`, sneeze: () => 'Atishoo! Oh no, the king has sneezed!' };
/** The eight tasks of a visit, and one bonus order that has no mark. */
export function bigPlan(level, grade, fresh = (l) => l, rnd = Math.random) {
  const F = bigFrames(level, grade), hear = (ids, says, o = {}) => ({ kind: 'hear', says, ids, ...o }), choose = (s, l, says) => ({ kind: 'pick', says, ids: s, longIds: l }), trick = Math.floor(rnd() * 2), calls = [0, 1].map((k) => ({ kind: 'call', trick: k === trick, nth: k }));
  if (level === 6) {
    const t = pick([[1, 2], [1, 3], [2, 3]], rnd), ok = (k) => !t.includes(k), kinds = mixed([F.steps, F.sets], rnd);
    return [hear(fresh(F.single), true), hear(fresh(kinds[0].short), ok(1)), choose(fresh(kinds[1].short), fresh(kinds[1].long), ok(2)), hear(fresh(F.visits), true, { twist: 'visit', extra: true, bonus: true }), choose(fresh(kinds[0].short), fresh(kinds[0].long), ok(3)), hear(fresh(F.sized), true, { twist: 'sneeze' }), hear(fresh(F.king), true, { king: true }), ...calls];
  }
  // the bonus order (points only, no mark): the surprise a second time, told the other way (new mushroom, old mushroom; comes, goes)
  const t1 = 1 + Math.floor(rnd() * 2), t2 = pick([3, 5], rnd), ok = (k) => k !== t1 && k !== t2, s = fresh(F.short), l = fresh(F.long), roll = (a, k) => [...a.slice(k % a.length), ...a.slice(0, k % a.length)], mid = fresh(level === 4 ? F.hops : F.visits), twist = level === 5 ? 'visit' : 'hop';
  return [hear(level === 5 ? s.filter((id) => /^[ef]/.test(id)) : s, true), hear(roll(s, 1), ok(1)), choose(roll(s, 2), l, ok(2)), choose(roll(s, 3), roll(l, 1), ok(3)), hear(mid, true, { twist }), choose(roll(s, 4), roll(l, 2), ok(5)), hear(roll(mid, 1), true, { twist, extra: true, bonus: true }), ...calls];
}
/** The very first try of a level, without points: [ids, easy]. */
export const FIRST = { 4: ['t1'], 5: ['e0'], 6: ['t1'] };

// ---------------------------------------------------------------- the child gives the orders (levels 4-6)
// { kind: 'two' | 'many' | 'ring', row, verb, trick, who, ask, tiles, model, … }: two: path (star 1, star 2), verbs, use (the word she has to use). many, ring:
// stars (the mushrooms, or the friends on them, that must be in the order), least: at least two words choose. judgeBig reads what she built.
export const FRIENDS = ['Ben', 'Lily', 'Tom', 'Zoe', 'Mia', 'Clover'], ACTS = ['dance', 'jump', 'sit down'];
const OPEN = ['before you', 'after you'], LINK = ['then', 'but first'], NOUN = ['mushroom', 'mushrooms'];
const lead = (trick) => (trick ? [] : ['Mushroom says:']);
/** The words of a built order as a sentence with its commas. */
export function write(call, words) {
  let s = ''; words.forEach((w, i) => { const before = words[i - 1], comma = i && ((call.kind === 'two' && (LINK.includes(w) || VERBS.includes(w) && call.names.includes(before))) || (call.kind === 'ring' && ACTS.includes(w) && !!before && before !== 'Mushroom says:') || (call.kind === 'ring' && w === 'everyone' && ACTS.includes(before))); s += (i ? (comma ? ', ' : ' ') : '') + w; }); return s;
}
const model = (call, words) => { const s = write(call, words); return up(s) + '!'; };
function makeTwo(grade, trick, nth, rnd) {
  const row = wideRow(rnd, rnd() < 0.5), names = mixed(plainNames(row), rnd), [v, w] = two(rnd), p = names[0], q = names.find((x) => x.a !== p.a), use = nth ? pick(['after', grade >= 8 ? 'before' : 'but first'], rnd) : 'before'; if (!q) return null;
  const lure = mixed(row.map((m) => `the ${m.colour} mushroom`), rnd).filter((n) => places(row, (m) => n === `the ${m.colour} mushroom`).length > 1)[0], third = names.find((x) => x.a !== p.a && x.a !== q.a); if (!lure || !third) return null;
  const list = [p.np, q.np, lure, third.np], call = { kind: 'two', row, path: [p.a, q.a], verbs: [v, w], verb: v, use, trick, who: trick ? 'Pip' : 'Clover', names: list, where: { [p.np]: [p.a], [q.np]: [q.a], [third.np]: [third.a], [lure]: places(row, (m) => lure === `the ${m.colour} mushroom`) } };
  if (list.reduce((a, b) => a + b.length, 0) > 112 || new Set(list).size < 4) return null; call.tiles = ['Mushroom says:', ...OPEN, ...VERBS, ...LINK, ...mixed(list, rnd)];
  call.ask = trick ? `Trick Pip! He must ${v} star 1, then ${w} star 2, but Mushroom must not say it. Use "${use}".` : `Clover must ${v} star 1, then ${w} star 2. Tell her, and use the word "${use}"!`;
  const right = use === 'before' ? ['before you', w, q.np, v, p.np] : use === 'after' ? ['after you', v, p.np, w, q.np] : [w, q.np, 'but first', v, p.np]; call.model = model(call, [...lead(trick), ...right]); call.right = [...lead(trick), ...right]; return call;
}
/** What the tiles of a 'many' order can say: every noun phrase with the mushrooms it means. n: how many words choose. */
export function manyWays(row, tiles) {
  const tails = tiles.filter((x) => /^(except|with|that)/.test(x)), cols = SHROOM_COLOURS.filter((c) => tiles.includes(c)), out = [];
  for (const s of ['', ...SIZES]) for (const c of ['', ...cols]) for (const t of ['', ...tails]) { const l = manyHits(row, s, c, t); if (l) for (const d of ['every', ...(l.length === 2 && !/^except/.test(t) ? ['both'] : [])]) out.push({ words: [d, s, c, d === 'every' ? 'mushroom' : 'mushrooms', t].filter(Boolean), hits: l, n: [s, c, t].filter(Boolean).length }); }
  return out;
}
/** null: the words after "except" do not fit. */
function manyHits(row, s, c, t) {
  const l = ALL.filter((i) => (!s || row[i].size === s) && (!c || row[i].colour === c)), a = SHROOM_ANIMALS.find((x) => t.endsWith(x)), x = /^except the (\w+) one$/.exec(t), n = /^that isn't (\w+)$/.exec(t); if (!t) return l;
  if (/^without/.test(t)) return l.filter((i) => !row[i].animal); if (t === 'with an animal') return l.filter((i) => row[i].animal); if (n) return l.filter((i) => row[i].colour !== n[1]); const off = l.filter((i) => (x ? row[i].colour === x[1] : row[i].animal === a)); return off.length === 1 ? l.filter((i) => i !== off[0]) : null;
}
function makeMany(grade, trick, rnd) {
  const row = wideRow(rnd, false), verb = pick(VERBS, rnd), cols = mixed([...new Set(row.map((m) => m.colour))], rnd).slice(0, 2), a = pick(here(row), rnd), tiles = ['Mushroom says:', ...VERBS, 'every', 'both', ...SIZES, ...cols, ...NOUN, `except the ${cols[0]} one`, `except the one with the ${a}`, 'with an animal'], ways = manyWays(row, tiles).filter((w) => w.hits.length > 1 && w.hits.length <= SETSIZE), good = ways.filter((w) => w.n > 1);
  if (!good.length) return null; const kindly = pick([/^except/, /^except/, /^with an/, /^mushrooms?$/], rnd), one = pick(good.filter((w) => kindly.test(w.words[w.words.length - 1])), rnd), stars = one && one.hits,  easy = !one || ways.some((w) => w.n < 2 && same(w.hits, stars)); if (easy || cols.length < 2) return null;
  const call = { kind: 'many', row, stars, verb, trick, who: trick ? 'Pip' : 'Clover', tiles, ask: trick ? `Trick Pip! Make him ${verb} all the mushrooms with a star, but Mushroom must not say it.` : `Make Clover ${verb} all the mushrooms with a star, and no others. Give one clear order!` }; call.right = [...lead(trick), verb, ...one.words]; call.model = model(call, call.right); return call;
}
/** Every group of friends that the tiles can name. */
export function ringWays(call) {
  const cols = SHROOM_COLOURS.filter((c) => call.tiles.includes(c)), out = []; for (const s of ['', ...SIZES]) for (const c of ['', ...cols]) for (const x of ['', ...call.but]) { const l = ringHits(call, s, c, x); if (l) out.push({ words: ['everyone', ...(s || c ? ['on a', s, c, 'mushroom'] : []), ...(x ? [`except ${x}`] : [])].filter(Boolean), hits: l, n: [s, c, x].filter(Boolean).length }); } return out;
}
function ringHits(call, s, c, x) { const l = ALL.filter((i) => (!s || call.row[i].size === s) && (!c || call.row[i].colour === c)), at = call.friends.indexOf(x); return !x ? l : l.includes(at) ? l.filter((i) => i !== at) : null; }
function makeRing(grade, trick, rnd) {
  const row = wideRow(rnd, false).map((m) => ({ ...m, animal: '' })), friends = mixed(FRIENDS, rnd), verb = pick(ACTS, rnd), cols = mixed([...new Set(row.map((m) => m.colour))], rnd).slice(0, 2), but = mixed(friends, rnd).slice(0, 2); if (cols.length < 2) return null;
  const call = { kind: 'ring', row, friends, but, verb, trick, who: 'the friends', tiles: ['Mushroom says:', 'everyone', 'on a', ...SIZES, ...cols, 'mushroom', ...but.map((x) => `except ${x}`), ...ACTS] }, ways = ringWays(call).filter((w) => w.hits.length > 1 && w.hits.length < 6), good = ways.filter((w) => w.n > 1 && (!trick || w.words.includes('mushroom'))); if (!good.length) return null;
  const one = pick(good, rnd); if (ways.some((w) => w.n < 2 && same(w.hits, one.hits))) return null; call.stars = one.hits; call.ask = trick ? `Trick your friends! All those with a star must ${verb}, but Mushroom must not say it.` : `You wear the crown now! All the friends with a star must ${verb}, and nobody else.`; call.right = [...lead(trick), ...one.words, verb]; call.model = model(call, call.right); return call;
}
/** One call of levels 4-6. nth: 0 or 1, the first or the second of the visit. */
export function makeBigCall({ level, grade = 6, trick = false, nth = 0, rnd = Math.random }) {
  for (let k = 0; k < 9000; k++) { const c = level === 4 ? makeTwo(grade, trick, nth, rnd) : level === 5 ? makeMany(grade, trick, rnd) : makeRing(grade, trick, rnd); if (c) return c; } throw new Error('no call for level ' + level);
}
const num = (n) => ['no', 'one', 'two', 'three', 'four', 'five', 'six'][n];
/** What the others make of it: { ok, err, line, mark, hits (where they go, for 'two' in this order; for 'ring' who acts), acts: the verb they do }. */
export function judgeBig(call, words) {
  const w = [...words], says = w[0] === 'Mushroom says:'; if (says) w.shift(); if (w.includes('Mushroom says:')) return bad('mixed', '"Mushroom says" comes first!');
  const res = call.kind === 'two' ? judgeTwo(call, w) : call.kind === 'many' ? judgeMany(call, w) : judgeRing(call, w); if (res.err && !res.after) return res;
  if (!says && !call.trick) return bad('says', call.kind === 'ring' ? 'We can\'t move: Mushroom did not say it!' : 'I can\'t move: Mushroom did not say it!'); if (res.err) return res;
  if (says && call.trick) return { ...res, ...bad('real', 'You said "Mushroom says", so it was no trick!'), hits: res.hits };
  return { ...res, ok: true, err: '', mark: '', line: call.trick ? (call.kind === 'ring' ? 'Oh no! Mushroom did not say it. You tricked us!' : 'Oh no! Mushroom did not say it. You tricked me!') : 'A clear order! Well done!' };
}
/** A mistake that everybody can SEE: they do what she said, and it is not what the stars want. */
const seen = (err, line, o) => ({ ...bad(err, line), after: true, ...o });
function judgeTwo(call, w) {
  // "before you" and "after you" may stand at the beginning or between the jobs: "touch A before you jump on B" is as good as "before you jump on B, touch A"
  const open = OPEN.includes(w[0]) ? w.shift() : '', jobs = [], links = [], JOIN = [...LINK, ...OPEN];
  while (w.length) {
    if (jobs.length && JOIN.includes(w[0])) { if (links.length) return bad('mixed', 'One joining word is enough!'); links.push(w.shift()); if (!w.length) break; } if (jobs.length > 1) return bad('mixed', 'I can only do two jobs!');
    if (!VERBS.includes(w[0])) return call.names.includes(w[0]) ? bad('verb', `What must I do with ${w[0]}?`) : bad('mixed', 'Start with a job: "touch" or "jump on".'); const verb = w.shift(); if (!w.length || !call.names.includes(w[0])) return bad('noun', `${up(verb)} what? I need a mushroom.`); jobs.push([verb, w.shift()]);
  }
  if (jobs.length < 2) return bad('jobs', jobs.length ? 'That is only one job. I need two!' : 'What must I do?'); if (!open && !links.length) return bad('link', 'Two jobs: which one comes first?'); if (open && links.length) return bad('mixed', `"${up(open)}" and "${links[0]}"? One of them is enough.`);
  const wide = jobs.find(([, n]) => call.where[n].length > 1); if (wide) return { ...bad('many', `Which one? I can see ${num(call.where[wide[1]].length)} of them!`), hits: call.where[wide[1]] };
  const rev = open === 'before you' || links[0] === 'but first' || links[0] === 'after you', time = rev ? [jobs[1], jobs[0]] : jobs, hits = time.map(([, n]) => call.where[n][0]), o = { hits, acts: time.map(([v]) => v) };
  if (same(hits, [...call.path].reverse())) return seen('turned', 'Done, but star 2 came before star 1!', o); if (!same(hits, call.path)) return seen('wrong', 'Here I am! But this one has no star.', { ...o, hits: hits.slice(0, hits[0] === call.path[0] ? 2 : 1) });
  if (!same(time.map(([v]) => v), call.verbs)) return seen('act', `Look at the task: "${call.verbs[0]}", then "${call.verbs[1]}".`, o); const used = open || links[0]; if (!used.startsWith(call.use)) return seen('use', `That works! But your task says: use "${call.use}".`, o); return { ok: true, err: '', ...o };
}
function judgeMany(call, w) {
  if (!VERBS.includes(w[0])) return bad(VERBS.some((v) => w.includes(v)) ? 'mixed' : 'verb', VERBS.some((v) => w.includes(v)) ? 'Start with a job: "touch" or "jump on".' : 'What must I do? Touch them, or jump on them?'); const verb = w.shift(); if (VERBS.some((v) => w.includes(v))) return bad('mixed', 'Touch them, or jump on them? I can only do one!');
  const nouns = w.filter((x) => NOUN.includes(x)); if (!nouns.length) return bad('noun', 'The word "mushroom" is missing.'); if (nouns.length > 1) return bad('mixed', '"Mushroom" or "mushrooms"? Take one of them.'); const det = w.shift(); if (!['every', 'both'].includes(det)) return bad('det', w.some((x) => ['every', 'both'].includes(x)) ? 'Say "every" or "both" before the other words.' : 'How many? Say "every" or "both".'); if (w.some((x) => ['every', 'both'].includes(x))) return bad('mixed', '"Every" or "both"? Take one of them.');
  const at = w.findIndex((x) => NOUN.includes(x)), pre = w.slice(0, at), post = w.slice(at + 1), noun = w[at], late = pre.find((x) => !SIZES.includes(x) && !SHROOM_COLOURS.includes(x)); if (late) return bad('mixed', `"${up(late)}" goes after "${noun}".`); const early = post.find((x) => SIZES.includes(x) || SHROOM_COLOURS.includes(x)); if (early) return bad('mixed', `"${up(early)}" comes before "${noun}".`); if (post.length > 1) return bad('mixed', 'That is too much for me! Take one ending.');
  const s = pre.filter((x) => SIZES.includes(x)), c = pre.filter((x) => SHROOM_COLOURS.includes(x)); for (const l of [s, c]) if (l.length > 1) return bad('mixed', `"${up(l[0])}" or "${l[1]}"? Take one of them.`); if (s.length && c.length && pre[0] !== s[0]) return bad('order', `We say "${s[0]} ${c[0]}", not "${c[0]} ${s[0]}".`);
  if (det === 'every' && noun === 'mushrooms') return bad('number', 'After "every": "mushroom", not "mushrooms".'); if (det === 'both' && noun === 'mushroom') return bad('number', 'After "both": "mushrooms", not "mushroom".');
  if (det === 'both' && /^except/.test(post[0] || '')) return bad('both', '"Both" means two, and you take one away? Say "every".');
  const hits0 = manyHits(call.row, s[0] || '', c[0] || '', post[0] || ''); if (!hits0) return bad('except', `"${up(post[0])}"? There must be exactly one like that.`); if (!hits0.length) return bad('none', 'I can\'t see a mushroom like that!'); if (det === 'both' && hits0.length !== 2) return { ...bad('both', `"Both" means two, but I can see ${hits0.length === 1 ? 'only one' : num(hits0.length)}!`), hits: hits0 };
  return group(call, hits0, verb, 'mushroom');
}
function judgeRing(call, w) {
  const acts = w.filter((x) => ACTS.includes(x)); if (!acts.length) return bad('verb', 'What must we do? Dance, jump, or sit down?'); if (acts.length > 1) return bad('mixed', `"${up(acts[0])}" or "${acts[1]}"? Take one of them.`); const verb = acts[0], first = w[0] === verb, last = w[w.length - 1] === verb; if (!first && !last) return bad('mixed', `Say who first, and then "${verb}".`); w.splice(w.indexOf(verb), 1);
  if (!w.includes('everyone')) return bad('who', 'Who must do it? Say "everyone".'); if (w[0] !== 'everyone') return bad('mixed', 'Say "everyone" before the other words.'); w.shift(); let x = ''; const out = w.filter((y) => /^except/.test(y)); if (out.length > 1) return bad('mixed', 'That is too much for us! Take one "except".'); if (out.length) { if (w[w.length - 1] !== out[0]) return bad('mixed', `"${up(out[0])}" goes after "mushroom".`); x = out[0].slice(7); w.pop(); }
  let s = '', c = ''; if (w.length) { if (w[0] !== 'on a') return bad('on', w.includes('on a') ? 'Say "on a" before the other words.' : 'Where are they? Say "on a … mushroom".'); if (w[w.length - 1] !== 'mushroom') return bad('noun', w.includes('mushroom') ? '"Mushroom" comes after its size and colour.' : 'On a what? The word "mushroom" is missing.'); const pre = w.slice(1, -1); if (pre.filter((y) => SIZES.includes(y)).length > 1 || pre.filter((y) => SHROOM_COLOURS.includes(y)).length > 1) return bad('mixed', `"${up(pre[0])}" or "${pre[1]}"? Take one of them.`); s = pre.find((y) => SIZES.includes(y)) || ''; c = pre.find((y) => SHROOM_COLOURS.includes(y)) || ''; if (s && c && pre[0] !== s) return bad('order', `We say "${s} ${c}", not "${c} ${s}".`); }
  const l = ringHits(call, s, c, x); if (!l) return bad('except', `${x} is not one of them anyway!`); if (!l.length) return bad('none', 'Nobody is on a mushroom like that!'); return group(call, l, verb, 'friend');
}
/** They all do it: is it the group with the stars? */
function group(call, hits0, verb, what) {
  const o = { hits: hits0, acts: verb }, more = hits0.filter((i) => !call.stars.includes(i)), less = call.stars.filter((i) => !hits0.includes(i)), me = what === 'friend'; if (more.length) return seen('more', `Too many! ${up(num(more.length))} of ${me ? 'us' : 'them'} ${more.length > 1 ? 'have' : 'has'} no star.`, o); if (less.length) return seen('less', `${up(num(less.length))} ${less.length > 1 ? 'stars are' : 'star is'} still waiting!`, o);
  if (verb !== call.verb) return seen('act', `Look at your task: "${call.verb}", not "${verb}".`, o); return { ok: true, err: '', ...o };
}
/** The tasks of levels 4-6 for a second reader: one of each frame, and four calls. */
function sampleBig(level, grade, rnd, show) {
  const F = bigFrames(level, grade), names = (l) => (l.length ? l.map((i) => i + 1).join(' ') : 'stay still'), told = (q) => (!q.says ? 'stay still' : q.kind === 'steps' ? 'in this order: ' + names(q.path) : q.good.map(names).join('  OR  '));
  const list = level === 4 ? [...F.short, ...F.long, ...F.hops] : level === 5 ? [...F.short, ...F.long, ...F.visits.map((id) => [id, 'visit'])] : [...F.king, ...F.single, ...F.sized.map((id) => [id, 'sneeze'])];
  return list.map((x) => { const [id, twist] = Array.isArray(x) ? x : [x, ''], q = makeBig({ level, grade, ids: [id], says: !!twist || rnd() < 0.85, want: twist || rnd() < 0.3 ? '' : 'go', twist, rnd }), h = q.hop; return { id, ask: `${show(q.row)}\n   ${q.text}${h ? `\n   (after the first job the ${h.animal} hops to number ${h.to + 1})` : ''}${q.turn ? `\n   (then the row becomes: ${show(q.turn.next.row)})` : ''}`, answer: told(q) + (q.turn ? `   then: ${told(q.turn.next)}` : '') }; })
    .concat([0, 1, 2, 3].map((k) => { const c = makeBigCall({ level, grade, trick: k % 2 > 0, nth: k >> 1, rnd }); return { id: 'call', ask: `${show(c.row)}${c.friends ? `\n   on them: ${c.friends.map((f, i) => `${i + 1} ${f}`).join(', ')}` : ''}\n   ${c.path ? 'star 1, star 2' : 'stars'}: ${names(c.path || c.stars)}. ${c.ask}\n   tiles: ${c.tiles.join(' / ')}`, answer: c.model }; }));
}
