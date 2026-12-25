// (22/12, turn 142) Hana's Harvest, the deeper apple game in the 3D orchard (docs/KE_HOACH_MINI_GAME_SAU.md, 2.2). Pure rules and
// sentences, no DOM and no three.js: the cards and the strip are ui/deep/apple.js, the things in the orchard ui/deep/apple_art.js, and
// game/minigames.js (the apple branches) puts them together.
//
// A visit has 6 orders (three rounds of two): one warm-up, three with the idea of the level, two big ones. Hana says what she wants, fruit of
// several kinds falls, the hero catches it with the basket on her head (8 places) by standing under it, and carries it to Hana, on level 3 to
// one of five baskets. Fruit nobody asked for takes a place: at the compost heap the TOP fruit goes out first. A golden apple never spoils an
// order but needs a place too: 4 of them brought home in right baskets are the star of skill.
// Standing still in a ring does the thing of that place, so the game needs no key at all; E does it at once.
// THE LURE RULE: whoever only picks the numbers and the fruit words out of a sentence brings a wrong basket (tests/game_apple.test.mjs, 'half').
// (23/12, turn 145) Level 4: six trees of the real orchard, each with something on it (a ribbon, a ladder, a swing, a kite, a scarecrow), the same two or
// three times, so that one noun is never enough. Who stands still under the right tree makes it shake; the wrong tree ends the order. A cheeky bird
// comes for the fruit: walk up to it and it drops a golden apple. In the middle it has hidden Hana's key. Level 5: the harvest fair: five guests at a
// long table; the sentence says who (hats, glasses, a beard, between whom), a sheep eats something in the middle, two guests share one basket, the
// last basket is for the whole table, and then everybody eats (phase 'feast'). What stands where in a visit is `scene`.
import { pickFresh } from '../levels.js';

export const TITLE = "Hana's Harvest", ORDERS = 6, NEED = 4, SLOTS = 8, GOLD_NEED = 4, POOL = 8, BAG_MAX = 26, BAG_GOLD = 4;
export const LEVELS = [
  { en: 'Count it out', vi: 'Loại quả và số lượng', goal: 'Đúng 4 trên 6 đơn của cô Hana', clean: 'Cả 6 đơn đúng ngay lần đầu', skill: 'Mang về 4 táo vàng trong giỏ đúng',
    idea: { en: 'Read to the end, then count. Bring me only what I ask for!', vi: 'Đọc hết câu rồi mới đếm. Cô Hana chỉ nhận đúng những quả cô cần, không thừa không thiếu.' } },
  { en: 'Anything but…', vi: 'Quả nào cũng được, trừ…', goal: 'Đúng 4 trên 6 đơn của cô Hana', clean: 'Cả 6 đơn đúng ngay lần đầu', skill: 'Mang về 4 táo vàng trong giỏ đúng',
    idea: { en: 'Now you can choose, but some fruit is not allowed. And never bring me a rotten apple!', vi: 'Giờ con được tự chọn quả, nhưng có loại cô không lấy. Táo thối thì đừng bao giờ mang về nhé!' } },
  { en: 'Which basket?', vi: 'Để vào giỏ nào?', goal: 'Đúng 4 trên 6 đơn của cô Hana', clean: 'Cả 6 đơn đúng ngay lần đầu', skill: 'Mang về 4 táo vàng trong giỏ đúng',
    idea: { en: 'Find the right basket: on the table, under it or between two things? The sheep eats the rest!', vi: 'Tìm đúng giỏ: trên bàn, dưới gầm bàn hay ở giữa hai thứ? Để nhầm giỏ là cừu ăn mất đấy!' } },
  { en: 'Which tree?', vi: 'Cây nào sắp rung?', goal: 'Đúng 4 trên 6 đơn của cô Hana', clean: 'Cả 6 đơn đúng ngay lần đầu', skill: 'Mang về 4 táo vàng trong giỏ đúng',
    idea: { en: 'One tree is going to shake. Stand under the right one, and chase the cheeky bird away!', vi: 'Tìm đúng cây cô tả rồi đứng yên dưới gốc: cây sẽ rung. Chim tới ăn quả thì bước lại gần đuổi nó đi!' } },
  { en: 'The harvest fair', vi: 'Hội mùa ở vườn cô Hana', goal: 'Đúng 4 trên 6 đơn của cô Hana', clean: 'Cả 6 đơn đúng ngay lần đầu', skill: 'Mang về 4 táo vàng trong giỏ đúng',
    idea: { en: 'Welcome to the fair! Find the right guest. Two of them even share one basket.', vi: 'Hội mùa đây! Đọc xem cô tả vị khách nào rồi mang giỏ tới đúng người. Có hai người còn dùng chung một giỏ!' } },
];
export const HELPER = { en: 'I will underline the important words for you.', vi: 'Cô Hana gạch chân những chữ quan trọng và cho thêm thời gian. Con có muốn được giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'rotten:bị thối, hỏng|compost:phân ủ từ lá và quả hỏng|heap:đống|golden:bằng vàng, màu vàng óng|plum:quả mận|plums:những quả mận|pear:quả lê|pears:những quả lê|altogether:tổng cộng|dozen:tá, mười hai cái|half:một nửa|twice:gấp đôi, hai lần|barrel:cái thùng gỗ tròn|barrels:những cái thùng gỗ tròn|ladder:cái thang|neither:không cái nào (trong hai)|nor:cũng không|either:một trong hai|unless:trừ khi|except:ngoại trừ|replace:thay, bù lại|mix:trộn lẫn|allowed:được phép|pieces:miếng, quả, cái|piece:miếng, quả, cái|least:ít nhất|most:phần lớn|neighbours:những người hàng xóm|sons:những người con trai|sheep:con cừu|hole:cái lỗ thủng|others:những cái còn lại|rest:phần còn lại; nghỉ|ripe:chín|harvest:mùa thu hoạch|practice:tập thử|eaten:đã ăn|ate:đã ăn|each:mỗi, mỗi người|basket:cái giỏ|baskets:những cái giỏ|empty:trống|exactly:chính xác|they\'ll:họ sẽ|spare:còn trống, dư|ribbon:dải ruy băng|swing:cái xích đu|kite:cái diều|scarecrow:con bù nhìn|shake:rung, lắc|shakes:rung, lắc|cheeky:láu cá, tinh nghịch|chase:đuổi|hidden:đã giấu|nearer:gần hơn|taller:cao hơn|shorter:thấp hơn|tallest:cao nhất|guest:vị khách|guests:những vị khách|fair:hội chợ, ngày hội|beard:bộ râu|sharing:đang dùng chung|share:dùng chung, chia sẻ|instead:thay vào đó|rather:thích hơn|myself:chính tôi|fence:hàng rào|stuck:bị mắc kẹt|ready:sẵn sàng|leave:để lại; rời đi|key:chìa khoá|missing:bị thiếu, bị mất|hungry:đói|wearing:đang đội, đang mặc|whose:của người mà|neighbour:người hàng xóm|orange:quả cam; màu cam|lemon:quả chanh vàng|peach:quả đào|herself:chính cô ấy|everybody:mọi người|sorry:hối lỗi, xin lỗi|himself:chính ông ấy';
export const NAMES = ['Hana', 'Tom', 'Sam', 'Finn', 'Rose', 'Anna'];

// ---------------------------------------------------------------- the orchard: metres of the village map
/** The three trees by Hana (the first three of ORCHARD_TREES in core/regions/village.js: a test keeps them the same). */
export const TREES = [[45.2, 0], [51.2, 3], [55.2, 9]], CROWN = 5.32, FALL = 1.7, REACH = 1.35, HEAD = 2.0;
export const CENTRE = [(45.2 + 51.2 + 55.2) / 3, 4];
/** The places where something happens: at: where the thing is, stand: the middle of the ring on the ground, r: its size. */
export const PLACES = {
  hana: { at: [42.1, 6.4], stand: [43.7, 5.9], r: 1.6 },
  compost: { at: [51.6, 12.2], stand: [51.4, 10.7], r: 1.35 },
  on: { at: [47.9, -3.7], stand: [47.9, -2.5], r: 1.25, words: 'on the table', nouns: ['table'] },
  under: { at: [50.9, -3.7], stand: [50.9, -2.5], r: 1.25, words: 'under the table', nouns: ['table'] },
  gap: { at: [53.9, -3.7], stand: [53.9, -2.5], r: 1.25, words: 'between the table and the ladder', nouns: ['table', 'ladder'] },
  ladder: { at: [56.9, -3.7], stand: [56.9, -2.5], r: 1.25, words: 'under the ladder', nouns: ['ladder'] },
  barrels: { at: [47.2, 11.0], stand: [47.4, 9.7], r: 1.25, words: 'between the barrels', nouns: ['barrel'] },
  // the five places at the long table of the fair (level 5), from the west to the east
  s0: { at: [47.4, -3.9], stand: [47.4, -2.5], r: 1.25 }, s1: { at: [50, -3.9], stand: [50, -2.5], r: 1.25 }, s2: { at: [52.6, -3.9], stand: [52.6, -2.5], r: 1.25 }, s3: { at: [55.2, -3.9], stand: [55.2, -2.5], r: 1.25 }, s4: { at: [57.8, -3.9], stand: [57.8, -2.5], r: 1.25 },
};
export const BASKETS = ['on', 'under', 'gap', 'ladder', 'barrels'];
/** Where the child can do something on a level. */
export const zonesOf = (level) => (level === 3 ? [...BASKETS, 'compost'] : level === 5 ? [...SEATS, 'hana', 'compost'] : ['hana', 'compost']);
export const SEATS = ['s0', 's1', 's2', 's3', 's4'];

// ---------------------------------------------------------------- level 4: the six trees and what is on them
/** All trees of the orchard (ORCHARD_TREES) and the fruit on their name boards. UNDER: who stands so near to a trunk is under that tree. */
export const ALL_TREES = [[45.2, 0], [51.2, 3], [55.2, 9], [47.2, 20], [54.2, 18], [43.2, 13]], BOARD = ['apple', 'orange', 'pear', 'lemon', 'peach', 'plum'], FENCE = { x0: 39.2, x1: 62.2, z0: -5, z1: 25 }, UNDER = 2.5, NEARER = 3;
export const fenceGap = (i) => { const [x, z] = ALL_TREES[i]; return Math.min(x - FENCE.x0, FENCE.x1 - x, z - FENCE.z0, FENCE.z1 - z); };
/** Two trees where a child sees at once which one is nearer to the fence. */
const PAIRS = ALL_TREES.flatMap((_, i) => ALL_TREES.map((__, j) => [i, j])).filter(([i, j]) => i !== j && Math.abs(fenceGap(i) - fenceGap(j)) >= NEARER);
/** A tree that stands between two others, in a row along the path: [the tree, the name boards of its neighbours]. */
export const ROWS = [[1, 'apple', 'pear'], [5, 'apple', 'lemon']];

// ---------------------------------------------------------------- level 5: the guests at the table
/** What a child sees of them (the people of the village: ui/deep/apple_art.js gives them the same hats, glasses and hair). */
export const GUESTS = {
  tom: { name: 'Tom', man: true, glasses: true, beard: true, hat: '' }, sam: { name: 'Sam', man: true, glasses: false, beard: false, hat: 'yellow' }, finn: { name: 'Finn', man: true, glasses: true, beard: false, hat: '' },
  rose: { name: 'Rose', man: false, glasses: false, beard: false, hat: 'white' }, anna: { name: 'Anna', man: false, glasses: false, beard: false, hat: '' },
};
/** What stands where in one visit. Level 4: the trees (numbers in ALL_TREES) with a ribbon and a ladder (both), only a ribbon, only a ladder, the swing,
 *  the kite, the scarecrow beside it; tall: one of the two with a ribbon is much taller than all others; red: the one whose ribbon is red (the other
 *  is blue). Level 5: seats: the guests from the west to the east. */
export function makeScene(level, rnd = Math.random) {
  if (level === 5) return { seats: mixed(Object.keys(GUESTS), rnd) }; if (level !== 4) return null;
  const [both, ribbon] = pick(PAIRS, rnd), rest = mixed([0, 1, 2, 3, 4, 5].filter((i) => i !== both && i !== ribbon), rnd);
  return { both, ribbon, ladder: rest[0], swing: rest[1], kite: rest[2], scarecrow: rest[3], tall: pick([both, ribbon], rnd), red: pick([both, ribbon], rnd) };
}

// ---------------------------------------------------------------- fruit and words
export const KINDS = ['red', 'green', 'pear', 'plum'];
export const FRUIT = { red: ['red apple', 'red apples', 'táo đỏ'], green: ['green apple', 'green apples', 'táo xanh'], pear: ['pear', 'pears', 'lê'], plum: ['plum', 'plums', 'mận'], gold: ['golden apple', 'golden apples', 'táo vàng'], rotten: ['rotten apple', 'rotten apples', 'táo thối'] };
export const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const sg = (k) => FRUIT[k][0], pl = (k) => FRUIT[k][1], one = (k) => `a ${sg(k)}`, q = (n, k) => (n === 1 ? one(k) : `${NUM[n]} ${pl(k)}`), Up = (s) => s[0].toUpperCase() + s.slice(1), pieces = (n) => `${NUM[n]} pieces of fruit`;
const pick = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length], mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const none = () => ({ red: 0, green: 0, pear: 0, plum: 0 });
/** What is in a basket: { red, green, pear, plum, gold, rotten }. */
export const countOf = (basket) => { const c = { ...none(), gold: 0, rotten: 0, key: 0 }; for (const k of basket) c[k] += 1; return c; };
const sum = (c) => c.red + c.green + c.pear + c.plum;
/** A golden apple may be counted as a piece of fruit (and as an apple) or not: both ways of counting are right. */
const total = (c, f) => { for (let g = 0; g <= (c.gold || 0); g++) if (f(sum(c) + g)) return true; return false; };

/** An order with one exact basket. need: { kind: how many }. */
const exact = (text, need, marks, why, more = {}) => { const goal = { ...none(), ...need }; return { text, goal, marks, why, closed: true, ok: (c) => KINDS.every((k) => c[k] === goal[k]), ...more }; };
/** An order with a choice. goal: one basket that is right, ok(c): is this one? no: the kinds that must not be in it. */
const open = (text, goal, ok, marks, why, no = [], more = {}) => ({ text, goal: { ...none(), ...goal }, marks, why, no, closed: false, ok, ...more });
/** n pieces of the kinds in ks, one after the other, at least `least` of the first. */
const spread = (n, ks, first = 0) => { const g = none(); for (let i = 0; i < n; i++) g[i < first ? ks[0] : ks[(i - first) % ks.length]] += 1; return g; };
const without = (...ks) => KINDS.filter((k) => !ks.includes(k)), more = (n, k) => (n === 1 ? `one more ${sg(k)}` : `${NUM[n]} more ${pl(k)}`);
const FAMILY = [['sisters', 2], ['cousins', 3], ['brothers', 2]];

// ---------------------------------------------------------------- the frames
// level: whose idea it is. part: 'warm', 'twist' or 'final'. bands: A = grades 6 and 7, B = 8 and 9 (none: both). make(rnd, [k, l, m]): three kinds in a
// chance order. marks: the words that decide (shown after a mistake), why: ONE line that says it all (after the second mistake or when the time is over).
export const FRAMES = [
  // level 1: kinds and numbers
  { id: 'a1', level: 1, part: 'warm', make: (rnd, [k, l]) => { const n = pick([2, 3, 4], rnd); return exact(`Catch ${q(n, k)} and ${one(l)}, please.`, { [k]: n, [l]: 1 }, [q(n, k), one(l)], `I wanted ${q(n, k)} and ${one(l)}.`); } },
  { id: 'a2', level: 1, part: 'warm', make: (rnd, [k, l]) => { const n = pick([2, 3], rnd), m = 5 - n; return exact(`I need ${q(n, k)} and ${q(m, l)} for a cake.`, { [k]: n, [l]: m }, [q(n, k), q(m, l)], `I wanted ${q(n, k)} and ${q(m, l)}.`); } },
  { id: 'a3', level: 1, part: 'warm', bands: 'B', make: (rnd, [k, l]) => { const n = pick([2, 3], rnd); return exact(`Could you bring me ${q(n, k)} and ${q(2, l)}, please?`, { [k]: n, [l]: 2 }, [q(n, k), q(2, l)], `I wanted ${q(n, k)} and ${q(2, l)}.`); } },
  { id: 'b1', level: 1, part: 'twist', bands: 'A', make: (rnd, [k]) => { const h = pick([1, 2], rnd), n = h + pick([2, 3, 4], rnd); return exact(`I have ${q(h, k)}, but I need ${NUM[n]}. Bring me the rest.`, { [k]: n - h }, [`I have ${q(h, k)}`, 'the rest'], `I have ${NUM[h]} and I need ${NUM[n]}, so bring ${NUM[n - h]}.`); } },
  { id: 'b2', level: 1, part: 'twist', bands: 'A', make: (rnd, [k, l]) => { const n = pick([2, 3], rnd); return exact(`Catch ${q(n, k)} and the same number of ${pl(l)}.`, { [k]: n, [l]: n }, ['the same number of'], `The same number: ${q(n, k)} and ${q(n, l)}.`); } },
  { id: 'b3', level: 1, part: 'twist', bands: 'A', make: (rnd, [k]) => { const n = pick([3, 4, 5], rnd); return exact(`There are ${NUM[n]} of us, and everyone wants ${one(k)}.`, { [k]: n }, [`${NUM[n]} of us`, 'everyone'], `${Up(NUM[n])} people want one each: ${q(n, k)}.`); } },
  { id: 'b4', level: 1, part: 'twist', bands: 'A', make: (rnd, [k]) => { const [who, w] = pick(FAMILY, rnd), n = w === 3 ? 2 : pick([2, 3], rnd); return exact(`My ${NUM[w]} ${who} want ${q(n, k)} each.`, { [k]: w * n }, [`${NUM[w]} ${who}`, 'each'], `${Up(NUM[n])} for each of my ${NUM[w]} ${who}: that makes ${NUM[w * n]}.`); } },
  { id: 'b5', level: 1, part: 'twist', bands: 'A', make: (rnd) => { const r = pick([2, 3], rnd), t = r + pick([2, 3], rnd); return exact(`I need ${NUM[t]} apples: ${NUM[r]} red ones, and the rest green.`, { red: r, green: t - r }, [`${NUM[t]} apples`, 'the rest green'], `${Up(NUM[r])} red ones and ${NUM[t - r]} green ones make ${NUM[t]}.`); } },
  { id: 'b6', level: 1, part: 'twist', bands: 'A', make: (rnd, [k, l]) => { const n = pick([2, 3], rnd); return exact(`Catch ${q(n, k)}. I want one more ${sg(l)} than ${pl(k)}.`, { [k]: n, [l]: n + 1 }, [`one more ${sg(l)} than ${pl(k)}`], `One more than ${NUM[n]} is ${NUM[n + 1]}: ${q(n, k)} and ${q(n + 1, l)}.`); } },
  { id: 'c1', level: 1, part: 'twist', bands: 'B', make: (rnd, [k]) => { const h = pick([2, 3], rnd), n = h + pick([2, 3], rnd); return exact(`I've already got ${NUM[h]} of the ${NUM[n]} ${pl(k)} I need. Can you find the others?`, { [k]: n - h }, [`${NUM[h]} of the ${NUM[n]}`, 'the others'], `I had ${NUM[h]} of the ${NUM[n]}, so ${NUM[n - h]} were missing.`); } },
  { id: 'c2', level: 1, part: 'twist', bands: 'B', make: (rnd, [k, l]) => (rnd() < 0.5 ? exact(`I'd like two ${pl(k)} and twice as many ${pl(l)}.`, { [k]: 2, [l]: 4 }, ['twice as many'], `Twice as many as two is four: ${q(4, l)}.`) : exact(`I'd like four ${pl(k)} and half as many ${pl(l)}.`, { [k]: 4, [l]: 2 }, ['half as many'], `Half as many as four is two: ${q(2, l)}.`)) },
  { id: 'c3', level: 1, part: 'twist', bands: 'B', make: (rnd, [k, l]) => { const n = pick([2, 3], rnd); return exact(`Bring me as many ${pl(k)} as ${pl(l)}. I need ${pieces(2 * n)} altogether.`, { [k]: n, [l]: n }, [`as many ${pl(k)} as ${pl(l)}`, 'altogether'], `${Up(NUM[2 * n])} altogether: ${NUM[n]} of each.`); } },
  { id: 'c4', level: 1, part: 'twist', bands: 'B', make: (rnd, [k]) => { const n = pick([2, 3], rnd); return exact(`Both of my neighbours want ${q(n, k)} each, and I only want one.`, { [k]: 2 * n + 1 }, ['Both of my neighbours', 'each'], `${Up(NUM[n])} for each of the two neighbours and one for me: ${NUM[2 * n + 1]}.`); } },
  { id: 'c5', level: 1, part: 'twist', bands: 'B', make: (rnd) => { const r = pick([2, 4], rnd); return exact(`I need half a dozen apples. Only ${NUM[r]} should be red. The others must be green.`, { red: r, green: 6 - r }, ['half a dozen', 'The others'], `Half a dozen is six: ${NUM[r]} red ones and ${NUM[6 - r]} green ones.`); } },
  { id: 'c6', level: 1, part: 'twist', bands: 'B', make: (rnd, [k]) => { const h = pick([2, 3, 4], rnd), n = h + pick([1, 2], rnd); return exact(`A bird has eaten ${NUM[h]} of my ${NUM[n]} ${pl(k)}. Please replace the ones it ate.`, { [k]: h }, ['replace the ones it ate'], `The bird ate ${NUM[h]}, so I wanted ${NUM[h]} new ones.`); } },
  { id: 'd1', level: 1, part: 'final', bands: 'A', make: (rnd, [k, l]) => { const n = pick([3, 4, 5], rnd); return exact(`There are ${NUM[n]} of us. Everyone wants ${one(k)}, and I also want two ${pl(l)}.`, { [k]: n, [l]: 2 }, [`${NUM[n]} of us`, 'Everyone', `two ${pl(l)}`], `One each for ${NUM[n]} people, and two ${pl(l)} for me.`); } },
  { id: 'd2', level: 1, part: 'final', bands: 'A', make: (rnd, [k, l]) => { const n = pick([4, 5], rnd), m = pick([2, 3], rnd); return exact(`I have ${one(k)} and no ${pl(l)}. I need ${q(n, k)} and ${q(m, l)}.`, { [k]: n - 1, [l]: m }, [`I have ${one(k)}`, q(n, k)], `I already have ${one(k)}, so bring ${q(n - 1, k)} and ${q(m, l)}.`); } },
  { id: 'd3', level: 1, part: 'final', bands: 'A', make: (rnd, [k, l]) => { const m = pick([2, 3], rnd); return exact(`My two sisters want two ${pl(k)} each, and my brother wants ${q(m, l)}.`, { [k]: 4, [l]: m }, ['two sisters', 'each'], `Two for each sister makes four ${pl(k)}, and ${q(m, l)} for my brother.`); } },
  { id: 'e1', level: 1, part: 'final', bands: 'B', make: (rnd, [k, l]) => { const n = pick([4, 5], rnd); return exact(`I've got ${one(k)} and two ${pl(l)}, but I need ${NUM[n]} of each.`, { [k]: n - 1, [l]: n - 2 }, ["I've got", `${NUM[n]} of each`], `${Up(NUM[n])} of each: I still needed ${q(n - 1, k)} and ${q(n - 2, l)}.`); } },
  { id: 'e2', level: 1, part: 'final', bands: 'B', make: (rnd, [k, l]) => { const w = pick([2, 3], rnd), m = w === 2 ? 2 : 1; return exact(`Each of my ${NUM[w]} sons wants ${one(k)} and ${q(m, l)}.`, { [k]: w, [l]: w * m }, [`Each of my ${NUM[w]} sons`], `For ${NUM[w]} sons that makes ${q(w, k)} and ${q(w * m, l)}.`); } },
  { id: 'e3', level: 1, part: 'final', bands: 'B', make: (rnd, [k, l, m]) => exact(`Bring me two ${pl(k)}, twice as many ${pl(l)}, and ${one(m)}.`, { [k]: 2, [l]: 4, [m]: 1 }, ['twice as many', one(m)], `Twice as many as two is four: four ${pl(l)}.`) },
  // level 2: a choice, with something that is not allowed
  { id: 'f1', level: 2, part: 'warm', make: (rnd, [k]) => { const n = pick([3, 4, 5], rnd); return open(`Catch ${pieces(n)}, but no ${pl(k)}, please.`, spread(n, without(k)), (c) => !c[k] && total(c, (t) => t === n), [NUM[n], `no ${pl(k)}`], `${Up(NUM[n])} pieces of any fruit, but no ${pl(k)}.`, [k]); } },
  { id: 'f2', level: 2, part: 'warm', make: (rnd, [k]) => { const n = pick([3, 4], rnd); return open(`I'd like ${pieces(n)}. Any kind is fine except ${pl(k)}.`, spread(n, without(k)), (c) => !c[k] && total(c, (t) => t === n), [NUM[n], `except ${pl(k)}`], `Except ${pl(k)}: everything else was fine.`, [k]); } },
  { id: 'g1', level: 2, part: 'twist', bands: 'A', make: (rnd) => { const n = pick([3, 4], rnd), k = pick(['red', 'green'], rnd); return open(`Catch ${NUM[n]} apples of the same colour, and nothing else.`, { [k]: n }, (c) => !c.pear && !c.plum && (c.red === n) !== (c.green === n) && c.red + c.green === n, ['the same colour'], `The same colour: ${NUM[n]} red ones or ${NUM[n]} green ones.`, ['pear', 'plum'], { lure: ['red', 'green'] }); } },
  { id: 'g2', level: 2, part: 'twist', bands: 'A', make: (rnd, [k]) => { const n = pick([4, 5], rnd); return open(`I don't like ${pl(k)}, but I like everything else. Catch ${pieces(n)}.`, spread(n, without(k)), (c) => !c[k] && total(c, (t) => t === n), [`I don't like ${pl(k)}`, NUM[n]], `I don't like ${pl(k)}, so leave them out. ${Up(NUM[n])} others, please.`, [k]); } },
  { id: 'g3', level: 2, part: 'twist', bands: 'A', make: (rnd, [k, l]) => { const n = pick([3, 4], rnd), a = pick([k, l], rnd); return open(`Bring me ${pl(k)} or ${pl(l)}, but don't mix them. I need ${NUM[n]}.`, { [a]: n }, (c) => [k, l].some((x) => c[x] === n && sum(c) === n), ["don't mix them", NUM[n]], `Don't mix them: ${NUM[n]} ${pl(k)}, or ${NUM[n]} ${pl(l)}.`, without(k, l), { lure: [k, l] }); } },
  { id: 'g4', level: 2, part: 'twist', bands: 'A', make: (rnd, [k, l]) => { const n = pick([4, 5], rnd); return open(`Catch at least two ${pl(k)}, but only ${pieces(n)} altogether.`, spread(n, [k, l], 2), (c) => c[k] >= 2 && total(c, (t) => t === n), ['at least two', `${NUM[n]} pieces`], `${Up(NUM[n])} pieces altogether, and two or more of them ${pl(k)}.`, []); } },
  { id: 'g5', level: 2, part: 'twist', bands: 'A', make: (rnd, [k, l]) => { const n = pick([3, 4], rnd); return open(`Catch ${NUM[n]} or ${NUM[n + 1]} ${pl(k)}. You can add one ${sg(l)}, but not two.`, { [k]: n, [l]: 1 }, (c) => (c[k] === n || c[k] === n + 1) && c[l] <= 1 && sum(c) === c[k] + c[l], [`${NUM[n]} or ${NUM[n + 1]}`, 'but not two'], `${Up(NUM[n])} or ${NUM[n + 1]} ${pl(k)}, and not more than one ${sg(l)}.`, without(k, l), { lure: [l] }); } },
  { id: 'h1', level: 2, part: 'twist', bands: 'B', make: (rnd, [k, l]) => { const n = pick([3, 4], rnd), a = pick([k, l], rnd); return open(`I'd like either ${q(n, k)} or ${q(n, l)}, but not both.`, { [a]: n }, (c) => [k, l].some((x) => c[x] === n && sum(c) === n), ['either', 'but not both'], `Either ${q(n, k)} or ${q(n, l)}: only one kind.`, without(k, l), { lure: [k, l] }); } },
  { id: 'h2', level: 2, part: 'twist', bands: 'B', make: (rnd, [k, l]) => { const n = pick([3, 4, 5], rnd); return open(`Neither ${pl(k)} nor ${pl(l)} are allowed today. Catch ${pieces(n)}.`, spread(n, without(k, l)), (c) => !c[k] && !c[l] && total(c, (t) => t === n), ['Neither', 'nor', NUM[n]], `Neither ${pl(k)} nor ${pl(l)}: only the other two kinds.`, [k, l]); } },
  { id: 'h3', level: 2, part: 'twist', bands: 'B', make: (rnd, [k]) => { const n = pick([4, 5], rnd); return open(`Anything but ${pl(k)}, please! I need ${pieces(n)}.`, spread(n, without(k)), (c) => !c[k] && total(c, (t) => t === n), [`Anything but ${pl(k)}`, NUM[n]], `"Anything but ${pl(k)}" means: no ${pl(k)} at all.`, [k]); } },
  { id: 'h4', level: 2, part: 'twist', bands: 'B', make: (rnd) => { const n = pick([4, 5], rnd); return open(`Unless it is an apple, I don't want it. Catch ${NUM[n]}.`, spread(n, ['red', 'green']), (c) => !c.pear && !c.plum && total(c, (t) => t === n), ['Unless it is an apple', NUM[n]], `Only apples: ${NUM[n]} of them, red or green.`, ['pear', 'plum']); } },
  { id: 'h5', level: 2, part: 'twist', bands: 'B', make: (rnd, [k, l]) => { const n = pick([3, 4], rnd); return open(`Bring me at least ${q(n, k)}, no more than one ${sg(l)}, and nothing else.`, { [k]: n, [l]: 1 }, (c) => c[k] >= n && c[l] <= 1 && sum(c) === c[k] + c[l], ['at least', 'no more than one'], `${Up(NUM[n])} or more ${pl(k)}, and one ${sg(l)} or none.`, without(k, l), { lure: [l] }); } },
  { id: 'i1', level: 2, part: 'final', bands: 'A', make: (rnd, [k, l]) => { const n = pick([5, 6], rnd); return open(`Catch ${pieces(n)}, but no ${pl(k)}. At least three must be ${pl(l)}.`, spread(n, [l, ...without(k, l)], 3), (c) => !c[k] && c[l] >= 3 && total(c, (t) => t === n), [`no ${pl(k)}`, 'At least three'], `${Up(NUM[n])} pieces: three or more ${pl(l)}, and no ${pl(k)}.`, [k]); } },
  { id: 'i2', level: 2, part: 'final', bands: 'A', make: (rnd, [k, l]) => { const n = pick([4, 6], rnd); return open(`I need ${pieces(n)}. Half of them must be ${pl(k)}, and I don't want any ${pl(l)}.`, spread(n, without(k, l), 0), (c) => c[k] === n / 2 && !c[l] && total(c, (t) => t === n), ['Half of them', "I don't want any"], `Half of ${NUM[n]} is ${NUM[n / 2]}: ${q(n / 2, k)}, and no ${pl(l)}.`, [l], { half: [k, n / 2] }); } },
  { id: 'i3', level: 2, part: 'final', bands: 'A', make: (rnd, [k]) => open(`Fill the whole basket with fruit, but leave the ${pl(k)} on the ground.`, spread(SLOTS, without(k)), (c) => !c[k] && sum(c) + (c.gold || 0) === SLOTS, ['Fill the whole basket', `leave the ${pl(k)} on the ground`], `A full basket has eight pieces, and no ${pl(k)}.`, [k]) },
  { id: 'j1', level: 2, part: 'final', bands: 'B', make: (rnd, [k, l]) => { const n = pick([5, 6], rnd); return open(`Catch ${pieces(n)}. No more than two can be ${pl(k)}, and none can be ${pl(l)}.`, spread(n, without(k, l)), (c) => c[k] <= 2 && !c[l] && total(c, (t) => t === n), ['No more than two', 'none'], `Two ${pl(k)} at most, and no ${pl(l)} at all.`, [l], { lure: [k] }); } },
  { id: 'j2', level: 2, part: 'final', bands: 'B', make: (rnd, [k, l]) => { const n = pick([5, 7], rnd), m = (n + 1) / 2; return open(`I need ${pieces(n)}. Most of them should be ${pl(k)}, but don't bring any ${pl(l)}.`, spread(n, [k, ...without(k, l)], m), (c) => c[k] >= m && !c[l] && total(c, (t) => t === n), ['Most of them', "don't bring any"], `Most of ${NUM[n]} means ${NUM[m]} or more: ${NUM[m]} ${pl(k)} at least.`, [l]); } },
  { id: 'j3', level: 2, part: 'final', bands: 'B', make: (rnd, [k, l]) => { const n = pick([5, 6], rnd); return open(`You can bring anything except ${pl(k)}, as long as at least three are ${pl(l)}. I need ${NUM[n]}.`, spread(n, [l, ...without(k, l)], 3), (c) => !c[k] && c[l] >= 3 && total(c, (t) => t === n), [`except ${pl(k)}`, 'at least three', NUM[n]], `${Up(NUM[n])} pieces: at least three ${pl(l)}, and no ${pl(k)}.`, [k]); } },
  // level 3: which basket? place(rnd): the right one, and one that shares a noun with it
  { id: 'k1', level: 3, part: 'warm', make: (rnd, [k]) => { const n = pick([2, 3], rnd), [p] = spots(rnd); return exact(`Put ${q(n, k)} in the basket ${P(p)}.`, { [k]: n }, [q(n, k), P(p)], `I wanted ${q(n, k)}, in the basket ${P(p)}.`, { place: p }); } },
  { id: 'k2', level: 3, part: 'warm', bands: 'A', make: (rnd, [k, l]) => { const [p] = spots(rnd); return exact(`Put ${one(k)} and two ${pl(l)} in the basket ${P(p)}.`, { [k]: 1, [l]: 2 }, [one(k), `two ${pl(l)}`, P(p)], `I wanted ${one(k)} and two ${pl(l)}, in the basket ${P(p)}.`, { place: p }); } },
  { id: 'k3', level: 3, part: 'warm', bands: 'B', make: (rnd, [k, l]) => { const [p] = spots(rnd); return exact(`Put two ${pl(k)} and ${one(l)} in the basket that is ${P(p)}.`, { [k]: 2, [l]: 1 }, [`two ${pl(k)}`, one(l), P(p)], `I wanted two ${pl(k)} and ${one(l)}, in the basket ${P(p)}.`, { place: p }); } },
  { id: 'l1', level: 3, part: 'twist', bands: 'A', make: (rnd, [k]) => { const n = pick([3, 4], rnd), [p, o] = spots(rnd); return exact(`Don't use the basket ${P(o)}. Put ${q(n, k)} in the one ${P(p)}.`, { [k]: n }, ["Don't use", q(n, k), `the one ${P(p)}`], `Not ${P(o)}: ${q(n, k)} go in the one ${P(p)}.`, { place: p, not: o }); } },
  { id: 'l2', level: 3, part: 'twist', bands: 'A', make: (rnd, [k]) => { const h = pick([1, 2], rnd), n = h + pick([2, 3], rnd), [p] = spots(rnd); return exact(`I have ${q(h, k)}, but I need ${NUM[n]}. Put the rest in the basket ${P(p)}.`, { [k]: n - h }, [`I have ${q(h, k)}`, 'the rest', P(p)], `I have ${NUM[h]} and need ${NUM[n]}: put ${NUM[n - h]} in the basket ${P(p)}.`, { place: p }); } },
  { id: 'l3', level: 3, part: 'twist', bands: 'A', make: (rnd, [k]) => { const n = pick([3, 4], rnd), [p] = spots(rnd); return open(`Catch ${pieces(n)}, but no ${pl(k)}. Put them in the basket ${P(p)}.`, spread(n, without(k)), (c) => !c[k] && total(c, (t) => t === n), [pieces(n), `no ${pl(k)}`, P(p)], `${Up(NUM[n])} pieces without ${pl(k)}, in the basket ${P(p)}.`, [k], { place: p }); } },
  { id: 'l4', level: 3, part: 'twist', bands: 'A', make: (rnd, [k]) => { const n = pick([2, 3], rnd), [p] = spots(rnd); return exact(`My two sisters want ${q(n, k)} each. They will look in the basket ${P(p)}.`, { [k]: 2 * n }, ['two sisters', 'each', P(p)], `${Up(NUM[2 * n])} ${pl(k)} for two sisters, in the basket ${P(p)}.`, { place: p }); } },
  { id: 'm1', level: 3, part: 'twist', bands: 'B', make: (rnd, [k]) => { const n = pick([3, 4], rnd), [p, o] = spots(rnd); return exact(`The basket ${P(o)} has a hole, so put ${q(n, k)} in the one ${P(p)}.`, { [k]: n }, ['has a hole', q(n, k), `the one ${P(p)}`], `That one has a hole: ${q(n, k)} go in the one ${P(p)}.`, { place: p, not: o }); } },
  { id: 'm2', level: 3, part: 'twist', bands: 'B', make: (rnd, [k]) => { const h = pick([2, 3], rnd), n = h + pick([2, 3], rnd), [p] = spots(rnd); return exact(`I've got ${NUM[h]} of the ${NUM[n]} ${pl(k)} I need. Leave the others in the basket ${P(p)}.`, { [k]: n - h }, [`${NUM[h]} of the ${NUM[n]}`, 'the others', P(p)], `The others: ${NUM[n - h]} ${pl(k)}, in the basket ${P(p)}.`, { place: p }); } },
  { id: 'm3', level: 3, part: 'twist', bands: 'B', make: (rnd, [k, l]) => { const n = pick([3, 4], rnd), [p] = spots(rnd), a = pick([k, l], rnd); return open(`Put either ${q(n, k)} or ${q(n, l)} in the basket ${P(p)}, but not both.`, { [a]: n }, (c) => [k, l].some((x) => c[x] === n && sum(c) === n), ['either', P(p), 'but not both'], `${Up(q(n, k))} or ${q(n, l)}, not both, in the basket ${P(p)}.`, without(k, l), { place: p, lure: [k, l] }); } },
  { id: 'm4', level: 3, part: 'twist', bands: 'B', make: (rnd, [k]) => { const n = pick([3, 4, 5], rnd), [p, o] = spots(rnd); return exact(`Everyone will look ${P(o)} first, so hide ${q(n, k)} in the basket ${P(p)}.`, { [k]: n }, [`hide ${q(n, k)}`, `in the basket ${P(p)}`], `They look ${P(o)}: hide ${q(n, k)} ${P(p)}.`, { place: p, not: o }); } },
  { id: 'n1', level: 3, part: 'final', bands: 'A', make: (rnd, [k, l]) => { const [p] = spots(rnd); return exact(`There are three of us. Everyone wants ${one(k)} and ${one(l)}. Use the basket ${P(p)}.`, { [k]: 3, [l]: 3 }, ['three of us', 'Everyone', P(p)], `Three people want one of each: three ${pl(k)} and three ${pl(l)}.`, { place: p }); } },
  { id: 'n2', level: 3, part: 'final', bands: 'A', make: (rnd, [k]) => { const n = pick([4, 6], rnd), [p] = spots(rnd); return open(`Catch ${pieces(n)}. Half of them must be ${pl(k)}. Use the basket ${P(p)}.`, spread(n, without(k)), (c) => c[k] === n / 2 && total(c, (t) => t === n), [pieces(n), 'Half of them', P(p)], `Half of ${NUM[n]} is ${NUM[n / 2]}: ${q(n / 2, k)} and ${NUM[n / 2]} others.`, [], { place: p, half: [k, n / 2] }); } },
  { id: 'o1', level: 3, part: 'final', bands: 'B', make: (rnd, [k, l]) => { const [p] = spots(rnd); return exact(`Each of my two sons wants ${one(k)} and two ${pl(l)}. They'll look in the basket ${P(p)}.`, { [k]: 2, [l]: 4 }, ['Each of my two sons', P(p)], `For two sons that makes two ${pl(k)} and four ${pl(l)}.`, { place: p }); } },
  { id: 'o2', level: 3, part: 'final', bands: 'B', make: (rnd, [k, l]) => { const n = pick([5, 6], rnd), [p] = spots(rnd); return open(`I need ${pieces(n)}, and at least three must be ${pl(k)}. Use the basket ${P(p)}.`, spread(n, [k, l], 3), (c) => c[k] >= 3 && total(c, (t) => t === n), [pieces(n), 'at least three', `the basket ${P(p)}`], `${Up(NUM[n])} pieces, and three or more of them ${pl(k)}.`, [], { place: p }); } },
];
const P = (id) => PLACES[id].words;
/** The right basket, and another one that shares a noun with it (the barrels share none: any other). */
function spots(rnd) { const p = pick(BASKETS, rnd), near = BASKETS.filter((o) => o !== p && PLACES[o].nouns.some((n) => PLACES[p].nouns.includes(n))); return [p, pick(near.length ? near : BASKETS.filter((o) => o !== p), rnd)]; }
// ---------------------------------------------------------------- the frames of levels 4 and 5: make(rnd, kinds, scene)
// tree: the right tree of an order (trees: two of them), wrong: the tree a careless reader takes. bird: the tree it sits in while the order is read.
/** The words for a tree: { i, with: 'the tree …', rel: 'the tree that …' }. easy: one thing on one tree. hard: two trees have it, a second word decides. */
const EASY = { swing: ['with the swing', 'the swing is hanging from'], kite: ['with the kite', 'the kite is stuck in'], scarecrow: ['next to the scarecrow', 'the scarecrow is looking after'] };
const easy = (s, rnd, not = -1) => { const id = pick(Object.keys(EASY).filter((k) => s[k] !== not), rnd); return { i: s[id], with: EASY[id][0], rel: EASY[id][1] }; };
const hard = (s, rnd) => { const id = pick(['both', 'ladder', 'ribbon'], rnd); return { i: s[id], with: { both: 'with a ladder and a ribbon', ladder: 'with a ladder, but no ribbon', ribbon: 'with a ribbon, but no ladder' }[id], rel: { both: 'that has a ladder and a ribbon', ladder: 'that has a ladder, but no ribbon', ribbon: 'that has a ribbon, but no ladder' }[id] }; };
const other = (s, i) => (i === s.both ? s.ribbon : s.both);
/** The taller or the shorter one of the two with a ribbon. */
const sized = (s, rnd) => { const up = rnd() < 0.5; return { i: up ? s.tall : other(s, s.tall), size: up ? 'taller' : 'shorter' }; };
const at4 = (tree, more4 = {}) => ({ trees: [tree], ...more4 });
const row = (rnd) => { const [i, a, b] = pick(ROWS, rnd); return { i, words: `between the ${a} tree and the ${b} tree` }; };
FRAMES.push(
  { id: 'p1', level: 4, part: 'warm', make: (rnd, [k], s) => { const n = pick([2, 3], rnd), e = easy(s, rnd); return exact(`The tree ${e.with} is going to shake. Catch ${q(n, k)} there.`, { [k]: n }, [`The tree ${e.with}`, q(n, k)], `It was the tree ${e.with}, and I wanted ${q(n, k)}.`, at4(e.i)); } },
  { id: 'p2', level: 4, part: 'warm', make: (rnd, [k, l], s) => { const w = pick(['tallest', 'red', 'blue'], rnd), i = w === 'tallest' ? s.tall : w === 'red' ? s.red : other(s, s.red), t = w === 'tallest' ? 'The tallest tree' : `The tree with the ${w} ribbon`; return exact(`${t} is going to shake. Catch two ${pl(k)} and ${one(l)} there.`, { [k]: 2, [l]: 1 }, [t, `two ${pl(k)}`, one(l)], `${t} was the right one: two ${pl(k)} and ${one(l)}.`, at4(i)); } },
  { id: 'q1', level: 4, part: 'twist', bands: 'A', make: (rnd, [k], s) => { const n = pick([2, 3], rnd), a = easy(s, rnd), b = easy(s, rnd, a.i); return exact(`Don't go to the tree ${a.with}. Catch ${q(n, k)} under the one ${b.with}.`, { [k]: n }, ["Don't go", `the one ${b.with}`, q(n, k)], `Not the tree ${a.with}: ${q(n, k)} from the one ${b.with}.`, at4(b.i, { wrong: a.i })); } },
  { id: 'q2', level: 4, part: 'twist', bands: 'A', make: (rnd, [k], s) => { const n = pick([2, 3], rnd), t = sized(s, rnd); return exact(`Two trees have a ribbon. Go to the ${t.size} one and catch ${q(n, k)}.`, { [k]: n }, [`the ${t.size} one`, q(n, k)], `It was the ${t.size} tree with a ribbon, and I wanted ${q(n, k)}.`, at4(t.i, { wrong: other(s, t.i) })); } },
  { id: 'q3', level: 4, part: 'twist', bands: 'A', make: (rnd, [k], s) => { const n = pick([2, 3], rnd), yes = rnd() < 0.5, w = yes ? 'that also has a ribbon' : 'without a ribbon'; return exact(`Two trees have a ladder. Go to the one ${w} and catch ${q(n, k)}.`, { [k]: n }, [`the one ${w}`, q(n, k)], `It was the tree with a ladder${yes ? ' and a' : ', but no'} ribbon, and I wanted ${q(n, k)}.`, at4(yes ? s.both : s.ladder, { wrong: yes ? s.ladder : s.both })); } },
  { id: 'q4', level: 4, part: 'twist', bands: 'A', make: (rnd, [k]) => { const n = pick([2, 3], rnd), r = row(rnd); return exact(`The tree ${r.words} is going to shake. Catch ${q(n, k)} there.`, { [k]: n }, [r.words, q(n, k)], `It was the tree ${r.words}: ${q(n, k)}.`, at4(r.i)); } },
  { id: 'q5', level: 4, part: 'twist', bands: 'A', make: (rnd, [k], s) => { const n = pick([2, 3], rnd), i = pick([s.both, s.ladder], rnd), b = i === s.both ? s.ladder : s.both; return exact(`Two trees have a ladder. The bird is sitting in the wrong one! Catch ${q(n, k)} under the other one.`, { [k]: n }, ['The bird is sitting in the wrong one', 'the other one', q(n, k)], `The bird sat in the wrong one: ${q(n, k)} from the other tree with a ladder.`, at4(i, { wrong: b, bird: b })); } },
  { id: 'r1', level: 4, part: 'twist', bands: 'B', make: (rnd, [k], s) => { const n = pick([2, 3], rnd), b = fenceGap(s.both) < fenceGap(s.ribbon) ? s.both : s.ribbon; return exact(`Take ${q(n, k)} from a tree with a ribbon, but not from the one that is nearer to the fence.`, { [k]: n }, [q(n, k), 'with a ribbon', 'not from the one', 'nearer to the fence'], `Not the one near the fence: ${q(n, k)} from the other tree with a ribbon.`, at4(other(s, b), { wrong: b })); } },
  { id: 'r2', level: 4, part: 'twist', bands: 'B', make: (rnd, [k], s) => { const n = pick([2, 3], rnd), yes = rnd() < 0.5, w = yes ? 'that also has a ribbon' : 'that has no ribbon'; return exact(`Of the two trees with a ladder, only the one ${w} is ready. I need ${q(n, k)}.`, { [k]: n }, [`only the one ${w}`, q(n, k)], `It was the tree with a ladder${yes ? ' and a' : ', but no'} ribbon, and I wanted ${q(n, k)}.`, at4(yes ? s.both : s.ladder, { wrong: yes ? s.ladder : s.both })); } },
  { id: 'r3', level: 4, part: 'twist', bands: 'B', make: (rnd, [k], s) => { const n = pick([2, 3], rnd); return exact(`Unless a tree has a ribbon, leave it alone. The tallest tree isn't ready yet. I need ${q(n, k)}.`, { [k]: n }, ['Unless a tree has a ribbon', "The tallest tree isn't ready", q(n, k)], `Only the shorter tree with a ribbon was ready, and I needed ${q(n, k)}.`, at4(other(s, s.tall), { wrong: s.tall })); } },
  { id: 'r4', level: 4, part: 'twist', bands: 'B', make: (rnd, [k], s) => { const n = pick([2, 3], rnd), i = pick([s.both, s.ladder], rnd), b = i === s.both ? s.ladder : s.both; return exact(`The bird is sitting in one of the trees with a ladder. Go to the other one and catch ${q(n, k)}.`, { [k]: n }, ['one of the trees with a ladder', 'the other one', q(n, k)], `The other tree with a ladder was right, the one without the bird: ${q(n, k)}.`, at4(i, { wrong: b, bird: b })); } },
  { id: 'r5', level: 4, part: 'twist', bands: 'B', make: (rnd, [k], s) => { const n = pick([2, 3], rnd), a = easy(s, rnd), b = easy(s, rnd, a.i); return exact(`Forget the tree ${a.rel}. Catch ${q(n, k)} under the one ${b.rel}.`, { [k]: n }, ['Forget', `the one ${b.rel}`, q(n, k)], `It was the tree ${b.with}, and I wanted ${q(n, k)}.`, at4(b.i, { wrong: a.i })); } },
  { id: 'r6', level: 4, part: 'twist', bands: 'B', make: (rnd, [k, l]) => { const r = row(rnd); return exact(`The tree ${r.words} is about to shake. Catch two ${pl(k)} and ${one(l)} there.`, { [k]: 2, [l]: 1 }, [r.words, `two ${pl(k)}`, one(l)], `It was the tree ${r.words}: two ${pl(k)} and ${one(l)}.`, at4(r.i)); } },
  { id: 'x1', level: 4, part: 'key', bands: 'A', make: (rnd, [k], s) => { const h = hard(s, rnd); return exact(`Oh no! The bird has hidden my key in the tree ${h.with}. Bring me the key and ${one(k)}.`, { [k]: 1 }, [`the tree ${h.with}`, 'the key', one(k)], `My key was in the tree ${h.with}, and I wanted ${one(k)}.`, at4(h.i, { key: true })); } },
  { id: 'x2', level: 4, part: 'key', bands: 'A', make: (rnd, [k], s) => { const t = sized(s, rnd); return exact(`The bird has taken my key! It is in the ${t.size} tree with a ribbon. Bring me the key and two ${pl(k)}.`, { [k]: 2 }, [`the ${t.size} tree with a ribbon`, 'the key', `two ${pl(k)}`], `My key was in the ${t.size} tree with a ribbon, and I wanted two ${pl(k)}.`, at4(t.i, { key: true, wrong: other(s, t.i) })); } },
  { id: 'x3', level: 4, part: 'key', bands: 'B', make: (rnd, [k], s) => { const h = hard(s, rnd); return exact(`That cheeky bird has hidden my key in the tree ${h.rel}. I need the key and ${one(k)}.`, { [k]: 1 }, [`the tree ${h.rel}`, 'the key', one(k)], `My key was in the tree ${h.with}, and I needed ${one(k)}.`, at4(h.i, { key: true })); } },
  { id: 'x4', level: 4, part: 'key', bands: 'B', make: (rnd, [k], s) => exact(`The bird has hidden my key in a tree with a ribbon, but not in the tallest. I need the key and two ${pl(k)}.`, { [k]: 2 }, ['a tree with a ribbon', 'not in the tallest', `two ${pl(k)}`], `My key was in the shorter tree with a ribbon, and I needed two ${pl(k)}.`, at4(other(s, s.tall), { key: true, wrong: s.tall })) },
  { id: 'y1', level: 4, part: 'final', bands: 'A', make: (rnd, [k, l], s) => { const t = sized(s, rnd), e = easy(s, rnd); return exact(`Catch two ${pl(k)} under the ${t.size} tree with a ribbon and ${q(2, l)} under the tree ${e.with}.`, { [k]: 2, [l]: 2 }, [`the ${t.size} tree with a ribbon`, `the tree ${e.with}`], `Two trees: two ${pl(k)} at the ${t.size} one with a ribbon, two ${pl(l)} at the other.`, { trees: [t.i, e.i], from: { [t.i]: k, [e.i]: l }, wrong: other(s, t.i) }); } },
  { id: 'y2', level: 4, part: 'final', bands: 'A', make: (rnd, [k], s) => { const w = pick(['ladder', 'ribbon'], rnd); return exact(`Take two ${pl(k)} from each tree with a ${w}.`, { [k]: 4 }, ['each tree', `with a ${w}`, `two ${pl(k)}`], `Two trees have a ${w}. Two from each tree: that makes four ${pl(k)}.`, { trees: [s.both, s[w]], per: 2 }); } },
  { id: 'y3', level: 4, part: 'final', bands: 'A', make: (rnd, [k], s) => { const yes = rnd() < 0.5, w = yes ? 'that also has a ribbon' : 'without a ribbon'; return exact(`Two trees have a ladder. Go to the one ${w}. My two sisters want two ${pl(k)} each.`, { [k]: 4 }, [`the one ${w}`, 'two sisters', 'each'], `The tree with a ladder${yes ? ' and a' : ', but no'} ribbon, and two ${pl(k)} for each sister: four.`, at4(yes ? s.both : s.ladder, { wrong: yes ? s.ladder : s.both })); } },
  { id: 'y4', level: 4, part: 'final', bands: 'A', make: (rnd, [k], s) => { const n = pick([4, 5], rnd), h = hard(s, rnd); return exact(`I have ${one(k)}, but I need ${NUM[n]}. You can find the rest in the tree ${h.with}.`, { [k]: n - 1 }, [`I have ${one(k)}`, 'the rest', `the tree ${h.with}`], `${Up(NUM[n - 1])} more were missing, and they were in the tree ${h.with}.`, at4(h.i)); } },
  { id: 'z1', level: 4, part: 'final', bands: 'B', make: (rnd, [k], s) => { const l = pick(['pear', 'plum'].filter((x) => x !== k), rnd), t = sized(s, rnd), e = easy(s, rnd); return exact(`Get two ${pl(k)} from the tree ${e.with} and twice as many ${pl(l)} from the ${t.size} tree with a ribbon.`, { [k]: 2, [l]: 4 }, ['twice as many', `the tree ${e.with}`, `the ${t.size} tree with a ribbon`], `Two ${pl(k)} at one tree, and four ${pl(l)} at the ${t.size} tree with a ribbon.`, { trees: [e.i, t.i], from: { [e.i]: k, [t.i]: l }, wrong: other(s, t.i) }); } },
  { id: 'z2', level: 4, part: 'final', bands: 'B', make: (rnd, [k], s) => { const w = pick(['ladder', 'ribbon'], rnd); return exact(`Take two ${pl(k)} from each of the trees that have a ${w}, and nothing from any other tree.`, { [k]: 4 }, ['each of the trees', `have a ${w}`, `two ${pl(k)}`], `Two trees have a ${w}. Two from each of them: that makes four ${pl(k)}.`, { trees: [s.both, s[w]], per: 2 }); } },
  { id: 'z3', level: 4, part: 'final', bands: 'B', make: (rnd, [k], s) => { const i = fenceGap(s.both) < fenceGap(s.ribbon) ? s.both : s.ribbon; return exact(`Of the two trees with a ribbon, go to the one nearer to the fence. Both of my neighbours want two ${pl(k)} each.`, { [k]: 4 }, ['nearer to the fence', 'Both of my neighbours', 'each'], `The tree with a ribbon near the fence, and two ${pl(k)} for each neighbour: four.`, at4(i, { wrong: other(s, i) })); } },
  { id: 'z4', level: 4, part: 'final', bands: 'B', make: (rnd, [k], s) => { const g = pick([1, 2], rnd), n = g + pick([3, 4], rnd), h = hard(s, rnd); return exact(`I've got ${NUM[g]} of the ${NUM[n]} ${pl(k)} I need. The others are in the tree ${h.rel}.`, { [k]: n - g }, [`${NUM[g]} of the ${NUM[n]}`, 'The others', `the tree ${h.rel}`], `${Up(NUM[n - g])} were missing, and they were in the tree ${h.with}.`, at4(h.i)); } },
);
const APPLE = (k) => k === 'red' || k === 'green', LOOK = { sam: 'the man in the yellow hat', rose: 'the woman in the white hat', tom: 'the man with the white beard', anna: 'the woman with red hair' }, G5 = GUESTS, nameOf = (g) => G5[g].name, he = (g) => (G5[g].man ? 'he' : 'she'), him = (g) => (G5[g].man ? 'him' : 'her'), his = (g) => (G5[g].man ? 'his' : 'her');
const seat = (s, g) => 's' + s.seats.indexOf(g), anyone = (s, rnd) => pick(s.seats, rnd), to = (s, g, more5 = {}) => ({ place: seat(s, g), who: [g], ...more5 });
/** Somebody who stands between two others: [who, one neighbour, the other]. */
const inner = (s, rnd) => { const i = pick([1, 2, 3], rnd), [a, b] = mixed([s.seats[i - 1], s.seats[i + 1]], rnd); return [s.seats[i], a, b]; };
/** A man and a woman who share a basket; it can be given to either of them. */
const couple = (s, rnd) => { const m = pick(['tom', 'sam', 'finn'], rnd), w = pick(['rose', 'anna'], rnd), [a, b] = mixed([m, w], rnd); return { m, w, both: `${nameOf(a)} and ${nameOf(b)} are sharing a basket.`, pair: `${nameOf(a)} and ${nameOf(b)} share a basket.`, names: `${nameOf(a)} and ${nameOf(b)}`, to: { place: [seat(s, m), seat(s, w)], who: [m, w] } }; };
FRAMES.push(
  { id: 'aa', level: 5, part: 'warm', make: (rnd, [k, l], s) => { const n = pick([2, 3], rnd), g = anyone(s, rnd); return exact(`Take ${q(n, k)} and ${one(l)} to ${nameOf(g)}, please.`, { [k]: n, [l]: 1 }, [q(n, k), one(l), nameOf(g)], `${nameOf(g)} wanted ${q(n, k)} and ${one(l)}.`, to(s, g)); } },
  { id: 'ab', level: 5, part: 'warm', make: (rnd, [k], s) => { const n = pick([3, 4], rnd), g = pick(Object.keys(LOOK), rnd); return exact(`${Up(LOOK[g])} would like ${q(n, k)}.`, { [k]: n }, [Up(LOOK[g]), q(n, k)], `That was ${nameOf(g)}: ${q(n, k)}.`, to(s, g)); } },
  { id: 'ba', level: 5, part: 'twist', bands: 'A', make: (rnd, [k, l], s) => { const n = pick([2, 3], rnd); return exact(`The woman who isn't wearing a hat wants ${q(n, k)} and ${one(l)}.`, { [k]: n, [l]: 1 }, ["isn't wearing a hat", q(n, k), one(l)], `Anna has no hat: she wanted ${q(n, k)} and ${one(l)}.`, to(s, 'anna', { lookalike: 'rose' })); } },
  { id: 'bb', level: 5, part: 'twist', bands: 'A', make: (rnd, [k], s) => { const n = pick([3, 4], rnd); return exact(`The man with glasses, but no beard, wants ${q(n, k)}.`, { [k]: n }, ['with glasses, but no beard', q(n, k)], `Finn has glasses, but no beard: he wanted ${q(n, k)}.`, to(s, 'finn', { lookalike: 'tom' })); } },
  { id: 'bc', level: 5, part: 'twist', bands: 'A', make: (rnd, [k], s) => { const n = pick([3, 4], rnd), [g, a, b] = inner(s, rnd); return open(`The person between ${nameOf(a)} and ${nameOf(b)} wants ${pieces(n)}, but no ${pl(k)}.`, spread(n, without(k)), (c) => !c[k] && total(c, (t) => t === n), [`between ${nameOf(a)} and ${nameOf(b)}`, NUM[n], `no ${pl(k)}`], `${nameOf(g)} stands between them: ${NUM[n]} pieces, but no ${pl(k)}.`, [k], to(s, g, { lookalike: a })); } },
  { id: 'bd', level: 5, part: 'twist', bands: 'A', make: (rnd, [k, l], s) => { const n = pick([2, 3], rnd); return exact(`The woman with a hat wants ${q(n, k)} and the same number of ${pl(l)}.`, { [k]: n, [l]: n }, ['The woman with a hat', 'the same number'], `Rose is the woman with a hat: ${q(n, k)} and ${q(n, l)}.`, to(s, 'rose', { lookalike: 'sam' })); } },
  { id: 'be', level: 5, part: 'twist', bands: 'A', make: (rnd, [k, l], s) => { const n = pick([2, 3], rnd); return exact(`Only one man isn't wearing glasses. Take him ${q(n, k)} and ${one(l)}.`, { [k]: n, [l]: 1 }, ["isn't wearing glasses", q(n, k), one(l)], `Sam is the man without glasses: ${q(n, k)} and ${one(l)}.`, to(s, 'sam', { lookalike: 'finn' })); } },
  { id: 'ca', level: 5, part: 'twist', bands: 'B', make: (rnd, [k, l], s) => { const n = pick([2, 3], rnd); return exact(`The man who is wearing glasses but hasn't got a beard would like ${q(n, k)} and ${one(l)}.`, { [k]: n, [l]: 1 }, ["glasses but hasn't got a beard", q(n, k), one(l)], `Finn has glasses, but no beard: ${q(n, k)} and ${one(l)}.`, to(s, 'finn', { lookalike: 'tom' })); } },
  { id: 'cb', level: 5, part: 'twist', bands: 'B', make: (rnd, [k], s) => { const n = pick([3, 4], rnd), [g, a, b] = inner(s, rnd); return exact(`${nameOf(a)} isn't hungry, but the person standing between ${nameOf(a)} and ${nameOf(b)} would like ${q(n, k)}.`, { [k]: n }, [`standing between ${nameOf(a)} and ${nameOf(b)}`, q(n, k)], `${nameOf(g)} stands between ${nameOf(a)} and ${nameOf(b)}: ${q(n, k)}.`, to(s, g, { lookalike: a })); } },
  { id: 'cc', level: 5, part: 'twist', bands: 'B', make: (rnd, [k, l], s) => { const n = pick([2, 3], rnd); return exact(`Everybody is wearing a hat or glasses, except for one person. Take her ${q(n, k)} and ${one(l)}.`, { [k]: n, [l]: 1 }, ['except for one person', q(n, k), one(l)], `Anna has no hat and no glasses: ${q(n, k)} and ${one(l)}.`, to(s, 'anna', { lookalike: 'rose' })); } },
  { id: 'cd', level: 5, part: 'twist', bands: 'B', make: (rnd, ks, s) => { const n = pick([3, 4], rnd); return open(`The woman whose hat is white can't eat apples. Take her ${pieces(n)}.`, spread(n, ['pear', 'plum']), (c) => !c.red && !c.green && total(c, (t) => t === n), ["can't eat apples", 'whose hat is white', NUM[n]], `Rose has the white hat. No apples: ${NUM[n]} pears or plums.`, ['red', 'green'], to(s, 'rose', { lookalike: 'sam' })); } },
  { id: 'ce', level: 5, part: 'twist', bands: 'B', make: (rnd, [k], s) => { const n = pick([3, 4], rnd); return open(`The only man without glasses would like ${pieces(n)}, as long as there are no ${pl(k)}.`, spread(n, without(k)), (c) => !c[k] && total(c, (t) => t === n), ['The only man without glasses', NUM[n], `no ${pl(k)}`], `Sam is the man without glasses: ${NUM[n]} pieces, but no ${pl(k)}.`, [k], to(s, 'sam', { lookalike: 'finn' })); } },
  { id: 'da', level: 5, part: 'sheep', bands: 'A', make: (rnd, [k], s) => { const g = anyone(s, rnd), n = pick([5, 6], rnd), e = pick([2, 3], rnd); return exact(`A sheep has eaten ${NUM[e]} of ${nameOf(g)}'s ${NUM[n]} ${pl(k)}! Please replace the ones it ate.`, { [k]: e }, [`eaten ${NUM[e]}`, 'replace the ones it ate', `${nameOf(g)}'s`], `The sheep ate ${NUM[e]}, so ${nameOf(g)} needed ${NUM[e]} new ones.`, to(s, g, { sheep: g, left: Array(n - e).fill(k) })); } },
  { id: 'db', level: 5, part: 'sheep', bands: 'A', make: (rnd, [k], s) => { const g = anyone(s, rnd), n = pick([4, 5], rnd), r = pick([1, 2], rnd); return exact(`Look, a sheep! ${nameOf(g)} had ${NUM[n]} ${pl(k)}, but now ${he(g)} has only ${NUM[r]}. Bring ${him(g)} the missing ones.`, { [k]: n - r }, [`had ${NUM[n]}`, `has only ${NUM[r]}`, 'the missing ones'], `${nameOf(g)} had ${NUM[n]} and has ${NUM[r]} now, so ${NUM[n - r]} were missing.`, to(s, g, { sheep: g, left: Array(r).fill(k) })); } },
  { id: 'dc', level: 5, part: 'sheep', bands: 'B', make: (rnd, [k], s) => { const g = anyone(s, rnd), n = pick([5, 6], rnd), r = pick([1, 2], rnd); return exact(`A sheep has left ${nameOf(g)} only ${NUM[r]} of ${his(g)} ${NUM[n]} ${pl(k)}. Please replace the ones it ate.`, { [k]: n - r }, [`left ${nameOf(g)} only ${NUM[r]}`, `${NUM[n]} ${pl(k)}`, 'replace the ones it ate'], `${Up(NUM[r])} of ${NUM[n]} were left, so the sheep ate ${NUM[n - r]}: ${nameOf(g)} needs those.`, to(s, g, { sheep: g, left: Array(r).fill(k) })); } },
  { id: 'dd', level: 5, part: 'sheep', bands: 'B', make: (rnd, [k, l], s) => { const g = anyone(s, rnd), n = pick([4, 6], rnd); return exact(`A sheep has eaten half of ${nameOf(g)}'s ${NUM[n]} ${pl(k)}. Replace them, and add ${one(l)} because ${he(g)} is sad.`, { [k]: n / 2, [l]: 1 }, ['half', 'Replace them', `add ${one(l)}`], `Half of ${NUM[n]} is ${NUM[n / 2]}: ${q(n / 2, k)} and ${one(l)} for ${nameOf(g)}.`, to(s, g, { sheep: g, left: Array(n / 2).fill(k) })); } },
  { id: 'ea', level: 5, part: 'share', bands: 'A', make: (rnd, [k], s) => { const n = pick([3, 4], rnd), l = pick(KINDS.filter((x) => x !== k && !(APPLE(x) && APPLE(k))), rnd), p = couple(s, rnd); return open(`${p.pair} He doesn't like ${pl(k)}, and she doesn't like ${pl(l)}. They want ${NUM[n]} pieces that they both like.`, spread(n, without(k, l)), (c) => !c[k] && !c[l] && total(c, (t) => t === n), [`He doesn't like ${pl(k)}`, `she doesn't like ${pl(l)}`, NUM[n], 'they both like'], `One basket for both: no ${pl(k)} and no ${pl(l)}, only the other two kinds.`, [k, l], p.to); } },
  { id: 'eb', level: 5, part: 'share', bands: 'A', make: (rnd, [k], s) => { const n = pick([2, 3], rnd), p = couple(s, rnd); return exact(`${p.both} She wants ${q(n, k)}, and he wants one more than she does.`, { [k]: 2 * n + 1 }, [`She wants ${NUM[n]}`, 'one more than she does'], `${Up(NUM[n])} for her and ${NUM[n + 1]} for him: that makes ${NUM[2 * n + 1]} ${pl(k)}.`, p.to); } },
  { id: 'ec', level: 5, part: 'share', make: (rnd, ks, s) => { const n = pick([3, 4], rnd), p = couple(s, rnd), a = rnd() < 0.5; return exact(`${p.pair} ${a ? 'He' : 'She'} only eats apples, and ${a ? 'she' : 'he'} doesn't like anything red. They want ${NUM[n]} pieces that they both like.`, { green: n }, ['only eats apples', "doesn't like anything red", NUM[n]], `Only apples, but nothing red: ${NUM[n]} green apples for both of them.`, { ...p.to, lure: ['red'] }); } },
  { id: 'ed', level: 5, part: 'share', bands: 'B', make: (rnd, ks, s) => { const n = pick([3, 4], rnd), f = pick(['pear', 'plum'], rnd), p = couple(s, rnd), a = rnd() < 0.5; return exact(`${p.pair} ${a ? 'He' : 'She'} only eats apples and ${pl(f)}. ${a ? 'She' : 'He'} can't eat apples. They want ${NUM[n]} pieces that they can both eat.`, { [f]: n }, [`only eats apples and ${pl(f)}`, "can't eat apples", NUM[n]], `${a ? 'She' : 'He'} can't eat apples, so only ${pl(f)} are good for both of them: ${NUM[n]}.`, { ...p.to, lure: ['red', 'green'] }); } },
  { id: 'ee', level: 5, part: 'share', bands: 'B', make: (rnd, ks, s) => { const n = pick([4, 5], rnd), [k, x] = mixed(['pear', 'plum'], rnd), l = pick([x, 'red', 'green'], rnd), p = couple(s, rnd); return open(`${p.pair} Neither likes ${pl(k)}, and she can't eat ${pl(l)}. They want ${NUM[n]} pieces that they can both eat.`, spread(n, without(k, l)), (c) => !c[k] && !c[l] && total(c, (t) => t === n), [`Neither likes ${pl(k)}`, `she can't eat ${pl(l)}`, NUM[n]], `No ${pl(k)} for both, and no ${pl(l)} for her: only the other two kinds.`, [k, l], p.to); } },
  { id: 'ef', level: 5, part: 'share', bands: 'B', make: (rnd, [k, l], s) => { const p = couple(s, rnd); return exact(`${p.both} She wants two ${pl(k)}, and he wants twice as many. Add ${one(l)}, too.`, { [k]: 6, [l]: 1 }, ['two', 'he wants twice as many', one(l)], `Two for her and four for him: six ${pl(k)}, and ${one(l)}.`, p.to); } },
  { id: 'fa', level: 5, part: 'feast', bands: 'A', make: (rnd, [k, l]) => exact(`Bring me ${one(k)} for each of my five guests, and two ${pl(l)} for myself.`, { [k]: 5, [l]: 2 }, [`${one(k)} for each`, 'five guests', `two ${pl(l)}`], `One each for five guests: five ${pl(k)}, and two ${pl(l)} for me.`, { who: ['hana'] }) },
  { id: 'fb', level: 5, part: 'feast', bands: 'A', make: (rnd, [k, l], s) => { const g = anyone(s, rnd); return exact(`My five guests want ${one(k)} each, but ${nameOf(g)} wants ${one(l)} instead. Bring everything to me.`, { [k]: 4, [l]: 1 }, ['five guests', 'each', `${nameOf(g)} wants ${one(l)} instead`], `Four guests want ${one(k)}, and ${nameOf(g)} wants ${one(l)}.`, { who: ['hana'] }); } },
  { id: 'fc', level: 5, part: 'feast', bands: 'B', make: (rnd, [k, l], s) => { const [a, b] = mixed(s.seats, rnd); return exact(`My five guests want ${one(k)} each, except for ${nameOf(a)} and ${nameOf(b)}, who would rather have ${one(l)}. Bring them to me.`, { [k]: 3, [l]: 2 }, ['five guests', `except for ${nameOf(a)} and ${nameOf(b)}`, `rather have ${one(l)}`], `Three guests want ${one(k)}, and two would rather have ${one(l)}.`, { who: ['hana'] }); } },
  { id: 'fd', level: 5, part: 'feast', bands: 'B', make: (rnd, [k, l]) => exact(`Each of my five guests wants ${one(k)}, and so do I. Bring them to me with ${one(l)} for the sheep.`, { [k]: 6, [l]: 1 }, ['Each of my five guests', 'so do I', one(l)], `Five guests and I want one each: six ${pl(k)}, and ${one(l)} for the sheep.`, { who: ['hana'] }) },
);
export const frame = (id) => FRAMES.find((f) => f.id === id);
const PARTS = ['warm', 'twist', 'twist', 'twist', 'final', 'final'], PARTS_4 = ['warm', 'twist', 'twist', 'key', 'final', 'final'], PARTS_5 = ['warm', 'twist', 'twist', 'sheep', 'share', 'feast'];
/** The parts of a visit, one for each order. */
export const partsOf = (level) => (level === 4 ? PARTS_4 : level === 5 ? PARTS_5 : PARTS);
export const framesOf = (level, grade, part) => FRAMES.filter((f) => f.level === level && f.part === part && (!f.bands || f.bands === (grade >= 8 ? 'B' : 'A')));
/** One order of a frame. Returns { id, part, text, goal, marks, why, closed, ok(count), no, lure, place }. scene: what stands where (levels 4 and 5).
 *  Level 4 adds trees (the right ones), wrong, bird, key, from ({ tree: kind }), per (so many from each tree); level 5: who (the guests), sheep (whose fruit it ate), left (what is still on that plate). */
export function makeOrder(id, rnd = Math.random, scene = null) {
  const f = frame(id), ks = mixed(KINDS, rnd), s = scene || makeScene(f.level, rnd), o = f.make(rnd, ks, s), no = o.no || [];
  if (o.half) { const [k, n] = o.half, g = spread(n, without(k, ...no)); g[k] = n; o.goal = g; }      // half of them one kind, the other half what is left
  if (o.key) { const fruit = o.ok; o.ok = (c) => fruit(c) && c.key === 1; }
  return { no, lure: [], place: 'hana', ...o, id: f.id, part: f.part, scene: s };
}
/** The six orders of a visit: every one of another frame; what the child missed or has not seen for the longest time comes first. In one orchard the
 *  tree or the guest changes from order to order. */
export function makeVisit(level, grade, st, rnd = Math.random, scene = null) {
  const parts = partsOf(level), left = {}, was = []; for (const p of [...new Set(parts)]) left[p] = mixed(pickFresh(framesOf(level, grade, p), parts.filter((x) => x === p).length, st || {}, rnd), rnd);
  const s = scene || makeScene(level, rnd); if (!s) return parts.map((p) => makeOrder(left[p].shift().id, rnd));
  return parts.map((p) => { const { id } = left[p].shift(); let o; for (let i = 0; i < 14; i++) { o = makeOrder(id, rnd, s); if (!(o.trees || o.who).some((x) => was.includes(x))) break; } was.push(...(o.trees || o.who)); if (was.length > 2) was.splice(0, was.length - 2); return o; });
}
/** The first try of a level, which does not count: really easy. */
export function practice(level, scene = null) {
  const more = { id: 'try', part: 'try', place: 'hana', lure: [], no: [], scene };
  if (level === 1) return { ...more, ...exact('Catch one red apple. Then bring it to me.', { red: 1 }, ['one red apple'], 'One red apple is enough.') };
  if (level === 2) return { ...more, ...open('Catch two pieces of fruit, but no pears.', { red: 1, plum: 1 }, (c) => !c.pear && total(c, (t) => t === 2), ['two', 'no pears'], 'Any two pieces, but no pears.', ['pear']) };
  if (level === 4) return { ...more, ...exact('Stand still under the tree with the swing. Catch one plum there.', { plum: 1 }, ['the tree with the swing', 'one plum'], 'Look for the swing, and catch one plum there.'), trees: [scene.swing] };
  if (level === 5) return { ...more, ...exact('Catch one plum and take it to Tom.', { plum: 1 }, ['one plum', 'Tom'], 'One plum for Tom: look for his name.'), place: seat(scene, 'tom'), who: ['tom'] };
  return { ...more, ...exact('Put one plum in the basket under the table.', { plum: 1 }, ['one plum', 'under the table'], 'One plum, and the basket is under the table.'), place: 'under' };
}

// ---------------------------------------------------------------- what Hana says
export const LINES = {
  hello: { en: 'Welcome to my orchard! The wind is shaking all the trees, and the fruit is falling everywhere.', vi: 'Chào mừng tới vườn của cô Hana! Gió đang lay cây, quả rụng khắp nơi.' },
  how: { en: 'Stand under the fruit and catch it in your basket. Then stand still in a ring to give it to me.', vi: 'Đứng dưới quả rơi để hứng vào giỏ trên đầu. Rồi đứng yên trong vòng tròn để đưa giỏ cho cô (hoặc nhấn E).' },
  how3: { en: 'Stand under the fruit and catch it. Then stand still in front of the right basket.', vi: 'Hứng quả vào giỏ trên đầu, rồi đứng yên trước đúng cái giỏ cô nói (hoặc nhấn E).' },
  heap: { en: 'Too much fruit? Stand by the compost heap, and the top one goes out. A golden apple is always welcome!', vi: 'Lỡ hứng quả thừa? Đứng cạnh đống ủ, quả trên cùng sẽ được bỏ ra. Táo vàng thì lúc nào cô cũng nhận, nhưng nó chiếm một chỗ trong giỏ.' },
  how4: { en: 'The wind is playing a game today: every tree can drop every kind of fruit! Look at all six trees first.', vi: 'Hôm nay gió nghịch lắm: cây nào cũng có thể rụng đủ loại quả. Con ngó cả sáu cây trước đã: ruy băng, thang, xích đu, diều, bù nhìn.' },
  bird4: { en: 'Watch out for the bird! Walk up to it, and it will drop a golden apple.', vi: 'Coi chừng con chim ăn vụng! Cứ bước lại gần là nó bay mất và đánh rơi một quả táo vàng.' },
  how5: { en: 'My guests are at the long table by the fence. Give each basket to the right person.', vi: 'Khách đứng sau bàn dài cạnh hàng rào, trên đầu có tên. Con đứng yên trước mặt đúng người để đưa giỏ (hoặc nhấn E).' },
};
export const PRAISE = ['Perfect! That is just what I need.', 'Wonderful! You read every word.', 'Exactly right! Thank you.', 'Great work! My basket looks lovely.', 'Yes! You are a real farmer.'];
export const SAY = { again: 'Not quite. Read the yellow words again!', rotten: 'Oh no, there is a rotten apple in the basket!', sheep: 'Wrong basket! The sheep has eaten everything.', time: 'Time is up!', tried: 'Now you know how it works. Let us begin!', gust: 'Listen! The wind is getting stronger.',
  tree: 'Wrong tree! Only rotten apples are falling.', guest: 'Oh dear, that basket was for somebody else!', gift: 'The bird is sorry. It has brought you a golden apple!', eat: 'The fair can begin! Thank you for all the fruit.', key: 'Thank you! Now I can open my picnic box.' };

// ---------------------------------------------------------------- the rules of play
export const CHOOSE = 2.3;
/** Seconds of standing still in front of a guest before the basket is given (level 5). */
export const GIVE = 1.8;
const ROUND = 60, SECOND = 40, BIG = 50, STILL = 0.8, HOLD = 0.9, TIP = 0.5, STAY = 2.4, SHOO = 1.5, BITE = 1.6, FEAST = 8, GIFT = 5.5;
/** The clocks of a level: the first order of a round, the least for the second one, the same for the big orders. */
const clockOf = (level) => (level === 4 ? [75, 56, 70] : level === 5 ? [68, 54, 72] : [ROUND, SECOND, BIG]);
/** Seconds a slow reader needs for a line. */
export const readSecs = (s) => 2.4 + String(s).length * 0.085;
/** One visit. o: { level, grade, st, helper, first, rnd, pool: the 8 falling things ({ live, x, y, z, kind, gold }: the owner draws them), free(x, z): may
 *  fruit land there? }. on(name, data) tells the owner: 'order', 'start', 'catch', 'full', 'splash', 'tip', 'check', 'next', 'time', 'over';
 *  from level 4 on also 'shake' (a tree), 'bird' (it lands), 'peck', 'shoo', 'fed', 'feast'. Every frame:
 *  update(dt, { x, z }); act() = the key E, close() = a card is read. phases: 'read' (nothing moves), 'play', 'check' (a card), 'feast' (the end of levels 4 and 5), 'over'. */
export class Harvest {
  constructor({ level = 1, grade = 6, st = {}, helper = false, first = false, rnd = Math.random, pool = null, free = () => true, on = () => {} } = {}) {
    Object.assign(this, { level, grade, helper, rnd, free, on }); this.pool = pool || Array.from({ length: POOL }, () => ({ live: false })); for (const f of this.pool) f.live = false;
    this.scene = makeScene(level, rnd); this.orders = makeVisit(level, grade, st, rnd, this.scene); this.all = 0; this.bird = this.scene ? { state: 'away', next: 6, x: 0, z: 0, ate: 0, tree: -1 } : null; this.basket = []; this.score = 0; this.right = 0; this.clean = 0; this.golds = 0; this.pts = 0; this.reds = 0; this.goldCaught = 0; this.miss = []; this.log = [];
    this.left = ROUND + (helper ? 15 : 0); this.n = first ? -1 : 0; this.t = 0; this.ask(first ? practice(level, this.scene) : this.orders[0]);
  }
  get trying() { return this.n < 0; }
  /** Where the child can do something now: at the fair the guests, and Hana only for the last basket. */
  get zones() { return this.level !== 5 ? zonesOf(this.level) : this.o && this.o.place === 'hana' ? ['hana', 'compost'] : [...SEATS, 'compost']; }
  /** Two orders share a round; the second one always gets a fair share of the time. */
  ask(o) {
    this.o = o; this.phase = 'read'; this.at = 0; this.from = null; this.fixed = false; this.marks = null; this.check = null; this.hold = 0; this.zone = null; this.old = ''; this.basket = []; this.drop = 0.3; this.dry = {}; this.tipped = 0; this.src = []; this.open = []; this.under = -1; this.stay = 0; this.keyT = -1; this.shaking = -1; this.spent = null; const extra = this.helper ? 15 : 0, [first, second, big] = clockOf(this.level);
    if (this.bird) Object.assign(this.bird, { state: o.bird === undefined ? 'away' : 'perch', tree: o.bird === undefined ? -1 : o.bird, next: 5 + this.rnd() * 3, ate: 0 });
    if (!this.trying) this.left = this.n % 2 ? Math.max(this.left, (this.n > 3 ? big : second) + extra) : first + (this.n > 3 ? 10 : 0) + extra; this.all = Math.max(first + (this.n > 3 ? 10 : 0) + extra, this.left); for (const f of this.pool) f.live = false; this.on('order', o);
  }
  start() { if (this.phase !== 'read') return; this.phase = 'play'; this.at = 0; this.on('start'); if (this.n === 4 && this.level !== 4) this.on('gust'); }
  /** Which fruit falls next: half of it is useful, a third is what a careless reader would take. */
  kind(tree = -1) {
    const { o, rnd } = this, c = countOf(this.basket), r = rnd(), here = (k) => tree < 0 || !((o.from && KINDS.some((x) => x === k && Object.keys(o.from).some((i) => +i !== tree && o.from[i] === x))) || (o.per && o.goal[k] && this.src.filter((x, i) => x === tree && this.basket[i] === k).length >= o.per)), want = KINDS.filter((k) => (o.goal[k] || (!o.closed && !o.no.includes(k))) && here(k)), short = want.filter((k) => o.goal[k] > c[k]), named = [...new Set([...o.no, ...o.lure])];
    if (this.trying) return r < 0.6 ? (this.level === 2 ? pick(want, rnd) : want[0]) : pick(KINDS, rnd); const any = KINDS.filter(here);
    const starved = short.find((k) => (this.dry[k] || 0) >= (tree < 0 ? 5 : 3)); if (starved) return starved;
    if (r < (this.bird ? 0.05 : 0.09)) return 'gold'; if (this.level > 1 && r < (this.bird ? 0.14 : 0.18)) return 'rotten';
    if (r < (tree < 0 ? 0.62 : 0.72) && short.length) return pick(short, rnd); if (r < 0.8 && named.length) return pick(named, rnd); return pick(any, rnd);
  }
  spawn() {
    const f = this.pool.find((x) => !x.live), { rnd } = this; if (!f) return; const tr = pick(TREES, rnd), k = 0.3 + rnd() * 0.45; f.x = tr[0] + (CENTRE[0] - tr[0]) * k + (rnd() - 0.5) * 2.6; f.z = tr[1] + (CENTRE[1] - tr[1]) * k + (rnd() - 0.5) * 2.6; if (!this.free(f.x, f.z)) return;
    f.kind = this.kind(); f.gold = f.kind === 'gold'; f.y = CROWN; f.live = true; f.v = FALL * (f.gold ? 1.12 : 1); for (const q2 of KINDS) this.dry[q2] = q2 === f.kind ? 0 : (this.dry[q2] || 0) + 1; f.from = -1; this.on('spawn', f);
  }
  /** Fruit out of tree i, all round its trunk (level 4). kind: the key, or a golden apple that the bird lets go at (x, z). */
  shed(i, kind = '', x = 0, z = 0) {
    const { rnd } = this; let f = this.pool.find((q3) => !q3.live); if (!f) { if (!kind) return false; f = this.pool.find((q3) => q3.kind !== 'key'); }
    if (kind !== 'gold') { const [tx, tz] = ALL_TREES[i]; for (let n = 0; n < 6; n++) { const a = rnd() * Math.PI * 2, r = 1.2 + rnd() * 2.2; x = tx + Math.cos(a) * r; z = tz + Math.sin(a) * r; if (this.free(x, z)) break; if (n === 5) return false; } }
    f.x = x; f.z = z; f.kind = kind || this.kind(i); f.gold = f.kind === 'gold'; f.y = kind === 'gold' ? 3.6 : CROWN; f.live = true; f.v = kind === 'gold' ? 2.4 : FALL * (f.gold ? 1.12 : 1); f.from = i; if (!kind) for (const q2 of KINDS) this.dry[q2] = q2 === f.kind ? 0 : (this.dry[q2] || 0) + 1; this.on('spawn', f); return true;
  }
  catchIt(f) {
    if (this.basket.length >= SLOTS) { this.on('full', f); return; } this.basket.push(f.kind); this.src.push(f.from === undefined ? -1 : f.from); if (f.kind === 'key') { this.on('catch', f); return; } this.score += f.gold ? 3 : f.kind === 'rotten' ? 0 : 1; if (f.gold) this.goldCaught += 1; else if (f.kind === 'red' || f.kind === 'green') this.reds += 1; this.on('catch', f);
  }
  update(dt, pos) {
    this.t += dt; this.at += dt; if (this.phase === 'over' || this.phase === 'check') return; if (this.phase === 'feast') { if (this.at > (this.level === 5 ? FEAST : GIFT)) this.finish(); return; }
    if (!this.last) this.last = { x: pos.x, z: pos.z }; const v = dt > 0 ? Math.hypot(pos.x - this.last.x, pos.z - this.last.z) / dt : 0; this.last = { x: pos.x, z: pos.z };
    if (this.phase === 'read') { if (!this.from) this.from = { x: pos.x, z: pos.z }; if (this.at > (this.trying && this.level < 4 ? 1.2 : readSecs(this.o.text) * 1.6 + 2) || (this.at > 0.8 && Math.hypot(pos.x - this.from.x, pos.z - this.from.z) > 1.2)) this.start(); return; }
    if (!this.trying) { this.left -= dt; if (this.left <= 0) { this.left = 0; this.judge('time'); return; } }
    this.drop -= dt; if (this.level === 4) this.trees(dt, pos, v); else if (this.drop <= 0) { this.drop = (this.n > 3 ? 0.62 : 0.8) + this.rnd() * 0.45; this.spawn(); } if (this.bird && !this.trying) this.fly(dt, pos);
    for (const f of this.pool) if (f.live) { f.y -= dt * f.v; if (f.kind === 'key') { f.y = Math.max(0.4, f.y); if (f.y < HEAD && this.basket.length < SLOTS && Math.hypot(pos.x - f.x, pos.z - f.z) < REACH) { f.live = false; this.catchIt(f); } } else if (f.y < HEAD && Math.hypot(pos.x - f.x, pos.z - f.z) < REACH) { f.live = false; this.catchIt(f); } else if (f.y <= 0.2) { f.live = false; this.on('splash', f); } }
    const z = this.zoneAt(pos); if (z !== this.zone) { this.zone = z; this.hold = 0; this.tipped = 0; }
    if (z && this.ready(z) && v < STILL) { this.hold += dt; if (this.hold >= this.need(z)) this.act(); } else this.hold = 0;
  }
  // ---------------------------------------------------------------- level 4: the trees
  treeAt(pos, r = UNDER) { return ALL_TREES.findIndex(([x, z]) => Math.hypot(pos.x - x, pos.z - z) < r); }
  /** Stand still under a tree: the right one shakes for as long as the child stays near, the wrong one ends the order. spent: the tree where the child stood
   *  when the order began, or where it was wrong in the first try: standing there means nothing until it has walked away (the key E always counts). */
  trees(dt, pos, v) {
    const i = this.treeAt(pos); if (this.spent === null) this.spent = i; if (i !== this.under) { this.under = i; this.stay = 0; } if (i !== this.spent) this.spent = -1; if (i >= 0 && i !== this.spent && !this.open.includes(i) && !this.found) { this.stay = v < STILL ? this.stay + dt : 0; if (this.stay >= CHOOSE) { this.choose(i); return; } }
    const on = this.open.find((k) => Math.hypot(pos.x - ALL_TREES[k][0], pos.z - ALL_TREES[k][1]) < UNDER + STAY); this.shaking = on === undefined ? -1 : on; if (on === undefined) return;
    if (this.keyT > 0) { this.keyT -= dt; if (this.keyT <= 0) this.keyT = this.shed(on, 'key') ? -1 : 0.2; } if (this.drop <= 0) { this.drop = 0.72 + this.rnd() * 0.4; this.shed(on); }
  }
  /** All the right trees of the order shake: from now on standing still under another one means nothing (the plum tree stands on the way back to Hana). */
  get found() { return this.open.length >= this.o.trees.length; }
  choose(i) {
    this.stay = 0; const { o } = this; if (o.trees.includes(i)) { this.open.push(i); this.drop = 0.5; if (o.key) this.keyT = 2; if (this.bird) { this.bird.state = 'away'; this.bird.next = 4 + this.rnd() * 3; } this.on('shake', i); return; }
    this.spent = i; this.judge('tree', i);
  }
  // ---------------------------------------------------------------- the cheeky bird (levels 4 and 5)
  fly(dt, pos) {
    const b = this.bird, { rnd } = this; if (b.state === 'perch') return;
    if (b.state === 'away') {
      b.next -= dt; if (b.next > 0 || (this.level === 4 ? this.shaking < 0 : this.n < 1)) return; const i = this.shaking, mid = this.level === 4 ? ALL_TREES[i] : CENTRE, a = this.level === 4 ? Math.atan2(mid[1] - pos.z, mid[0] - pos.x) + (rnd() - 0.5) * 1.4 : rnd() * Math.PI * 2, r = this.level === 4 ? 2.2 : 2 + rnd() * 2.5, x = mid[0] + Math.cos(a) * r, z = mid[1] + Math.sin(a) * r;
      if (Math.hypot(pos.x - x, pos.z - z) < 2.6 || !this.free(x, z)) { b.next = 0.3; return; } Object.assign(b, { state: 'down', x, z, ate: 0, bite: BITE + 0.6 }); this.on('bird', b); return;
    }
    if (Math.hypot(pos.x - b.x, pos.z - b.z) < SHOO) { b.state = 'away'; b.next = (this.level === 5 ? 26 : 12) + rnd() * 6; this.shed(-1, 'gold', b.x, b.z); this.on('shoo', b); return; }
    if (this.level === 4 && this.shaking < 0) { b.state = 'away'; b.next = 5; this.on('fed', b); return; }
    b.bite -= dt; if (b.bite > 0) return; let f = null, d0 = 2.7; for (const p of this.pool) if (p.live && p.y < 3 && p.kind !== 'rotten' && p.kind !== 'key') { const d = Math.hypot(p.x - b.x, p.z - b.z); if (d < d0) { d0 = d; f = p; } } if (!f) { b.bite = 0.25; return; }
    f.live = false; b.ate += 1; b.bite = BITE; this.on('peck', f); if (b.ate >= 4) { b.state = 'away'; b.next = 9; this.on('fed', b); }
  }
  zoneAt(pos) { let best = null, d0 = Infinity; for (const id of this.zones) { const p = PLACES[id], d = Math.hypot(pos.x - p.stand[0], pos.z - p.stand[1]); if (d < p.r && d < d0) { best = id; d0 = d; } } return best; }
  /** Is there something to do in this ring? The same wrong basket is not looked at twice. */
  ready(z) { return this.phase === 'play' && this.basket.length > 0 && (z === 'compost' || this.sign() !== this.old); }
  /** How long to stand still in ring z. A guest takes longer: a wrong guest ends the order, and a child stops there to look at the faces. */
  need(z = this.zone) { return z === 'compost' && this.tipped ? TIP : PLACES[z] && SEATS.includes(z) ? GIVE : HOLD; }
  sign() { return this.zone + [...this.basket].sort().join(); }
  /** The key E, or the ring is full. True when something happened. */
  act() {
    if (this.phase === 'feast') { if (this.at < 1.5) return false; this.finish(); return true; } const z = this.zone; if (this.phase === 'play' && this.level === 4 && this.under >= 0 && !this.open.includes(this.under) && !(z && this.ready(z))) { this.choose(this.under); return true; }
    if (!z || !this.ready(z)) return false; this.hold = 0; if (z !== 'compost') { this.judge(z); return true; }
    let i = this.basket.length - 1; if (this.basket[i] === 'key') i -= 1; if (i < 0) return false; const [k] = this.basket.splice(i, 1); this.src.splice(i, 1); this.tipped += 1; this.on('tip', k); return true;      // Hana's key never goes into the heap
  }
  /** Hana looks into the basket (z: where it stands, or 'time'). check: { ok, done (the order is over), kind: 'right' | 'again' | 'rotten' | 'sheep' | 'lost' |
   *  'time' | 'tree' | 'guest', line, marks, why, basket, counts }. z 'tree': the wrong tree (number i) was chosen. */
  judge(z, i = -1) {
    const { o } = this, c = countOf(this.basket), place = [o.place].flat().includes(z), ok = z !== 'time' && place && !c.rotten && o.ok(c), chk = { ok, z, tree: i, basket: [...this.basket], counts: c, marks: o.marks, why: o.why, done: true };
    if (!ok && place && this.level === 3) { const rest = o.marks.filter((m) => !m.includes(PLACES[o.place].words)); if (rest.length) chk.marks = rest; }      // the place was right: only the words about the fruit
    if (ok) { chk.kind = 'right'; chk.line = pick(PRAISE, this.rnd); if (o.key) chk.line = SAY.key; chk.gold = c.gold; } else if (z === 'time') { chk.kind = 'time'; chk.line = SAY.time; } else if (this.level === 3 && !place && !this.trying) { chk.kind = 'sheep'; chk.line = SAY.sheep; chk.marks = o.marks.filter((m) => m.includes(PLACES[o.place].words)); }
    else if (z === 'tree' && !this.trying) { chk.kind = 'tree'; chk.line = SAY.tree; } else if (this.level === 5 && !place && !this.trying) { chk.kind = 'guest'; chk.line = SAY.guest; }
    else if (!this.fixed || this.trying) { chk.kind = place && c.rotten ? 'rotten' : 'again'; chk.line = chk.kind === 'rotten' ? SAY.rotten : SAY.again; if (chk.kind === 'rotten') chk.marks = []; chk.done = false; } else { chk.kind = 'lost'; chk.line = c.rotten ? SAY.rotten : o.why; }
    if (chk.done && !this.trying) {
      chk.pts = ok ? (this.fixed ? 10 : 20) + 5 * c.gold + Math.min(10, Math.floor(this.left / 4)) : 0; this.pts += chk.pts; if (ok) { this.right += 1; this.golds += c.gold; if (!this.fixed) this.clean += 1; } else this.miss.push(o.id); this.log.push({ id: o.id, ok, fixed: this.fixed, kind: chk.kind });
    }
    if (!chk.done) { this.marks = chk.marks; this.fixed = true; this.old = this.sign(); } this.check = chk; this.phase = 'check'; this.at = 0; this.on('check', chk);
  }
  /** The card is read: play on, the next order, or the end. */
  close() {
    if (this.phase === 'feast') return this.act(); if (this.phase === 'read') { this.start(); return true; } if (this.phase !== 'check') return false; const chk = this.check; this.check = null; this.hold = 0;
    if (!chk.done) { this.phase = 'play'; this.at = 0; return true; } this.n += 1; if (this.n >= ORDERS) this.end(); else this.ask(this.orders[this.n]); return true;
  }
  /** After the last order: at the fair everybody eats; on level 4 the bird says sorry with a golden apple when the visit went well. */
  end() { if (this.level < 4 || (this.level === 4 && this.right < NEED)) { this.finish(); return; } this.phase = 'feast'; this.at = 0; this.basket = []; for (const f of this.pool) f.live = false; if (this.level === 4) this.goldCaught += 1; this.on('feast'); }
  finish() { if (this.phase === 'over') return; this.phase = 'over'; this.at = 0; for (const f of this.pool) f.live = false; this.on('over'); }
  /** For core/levels.js finish. At most 26 fruits go into the bag (what a visit of the old game brought), the rest is for Hana's customers. */
  result() {
    const golds = Math.min(BAG_GOLD, this.goldCaught), goal = this.right >= NEED;
    return { id: 'apple', score: this.score, right: this.right, asked: this.log.length, goal, clean: this.clean === ORDERS, skill: this.golds >= GOLD_NEED, helper: this.helper, pts: this.pts, seen: this.orders.slice(0, this.log.length).map((o) => o.id), miss: this.miss, study: 'reading', reds: Math.min(BAG_MAX - golds, this.reds), golds, text: `Hana was happy with ${this.right} of my ${ORDERS} baskets.` };
  }
}
/** What stands in the orchard, in words (for a second reader and for the tests). */
export function tellScene(level, s) {
  if (level === 4) return ALL_TREES.map((_, i) => `${BOARD[i]} tree: ${[i === s.both || i === s.ribbon ? `${s.red === i ? 'red' : 'blue'} ribbon` : '', i === s.both || i === s.ladder ? 'ladder' : '', i === s.swing ? 'swing' : '', i === s.kite ? 'kite' : '', i === s.scarecrow ? 'scarecrow beside it' : '', i === s.tall ? 'the tallest' : '', `${fenceGap(i)} m from the fence`].filter(Boolean).join(', ')}`).join('; ');
  return level === 5 ? 'at the table, in a row: ' + s.seats.map((g) => `${G5[g].name} (${[G5[g].man ? 'man' : 'woman', G5[g].hat ? `${G5[g].hat} hat` : '', G5[g].glasses ? 'glasses' : '', G5[g].beard ? 'white beard' : '', g === 'anna' ? 'red hair' : ''].filter(Boolean).join(', ')})`).join(', ') : '';
}
/** Orders to read without the answers (tests/deep_print.mjs). */
export function sample(level, grade, rnd) {
  const say = (g) => KINDS.filter((k) => g[k]).map((k) => q(g[k], k)).join(' + ');
  const where = (o) => (o.trees ? ' -> ' + o.trees.map((i) => `${BOARD[i]} tree${o.from ? ` (${pl(o.from[i])})` : ''}`).join(' and ') + (o.key ? ' + key' : '') : o.who ? ' -> ' + o.who.map((g) => (g === 'hana' ? 'Hana' : G5[g].name)).join(' or ') : o.place === 'hana' ? '' : ' -> ' + PLACES[o.place].words);
  return [...new Set(partsOf(level))].flatMap((p) => framesOf(level, grade, p)).flatMap((f) => [0, 1].map(() => { const o = makeOrder(f.id, rnd), t = o.scene ? `\n   [${tellScene(level, o.scene)}${o.bird === undefined ? '' : `; the bird sits in the ${BOARD[o.bird]} tree`}]` : ''; return { id: o.id, ask: o.text + t, answer: `${o.closed ? '' : 'for example '}${say(o.goal)}${where(o)}   (${o.why})` }; }));
}
