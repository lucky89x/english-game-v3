// (22/12, turn 142) Hana's Harvest, the deeper apple game in the 3D orchard (docs/KE_HOACH_MINI_GAME_SAU.md, 2.2), levels 1-3. Pure rules and
// sentences, no DOM and no three.js: the cards and the strip are ui/deep/apple.js, the things in the orchard ui/deep/apple_art.js, and
// game/minigames.js (the apple branches) puts them together.
//
// A visit has 6 orders (three rounds of two): one warm-up, three with the idea of the level, two big ones. Hana says what she wants, fruit of
// several kinds falls, the hero catches it with the basket on her head (8 places) by standing under it, and carries it to Hana, on level 3 to
// one of five baskets. Fruit nobody asked for takes a place: at the compost heap the TOP fruit goes out first. A golden apple never spoils an
// order but needs a place too: 4 of them brought home in right baskets are the star of skill.
// Standing still in a ring does the thing of that place, so the game needs no key at all; E does it at once.
// THE LURE RULE: whoever only picks the numbers and the fruit words out of a sentence brings a wrong basket (tests/game_apple.test.mjs, 'half').
import { pickFresh } from '../levels.js';

export const TITLE = "Hana's Harvest", ORDERS = 6, NEED = 4, SLOTS = 8, GOLD_NEED = 4, POOL = 8, BAG_MAX = 26, BAG_GOLD = 4;
export const LEVELS = [
  { en: 'Count it out', vi: 'Loại quả và số lượng', goal: 'Đúng 4 trên 6 đơn của cô Hana', clean: 'Cả 6 đơn đúng ngay lần đầu', skill: 'Mang về 4 táo vàng trong giỏ đúng',
    idea: { en: 'Read to the end, then count. Bring me only what I ask for!', vi: 'Đọc hết câu rồi mới đếm. Cô Hana chỉ nhận đúng những quả cô cần, không thừa không thiếu.' } },
  { en: 'Anything but…', vi: 'Quả nào cũng được, trừ…', goal: 'Đúng 4 trên 6 đơn của cô Hana', clean: 'Cả 6 đơn đúng ngay lần đầu', skill: 'Mang về 4 táo vàng trong giỏ đúng',
    idea: { en: 'Now you can choose, but some fruit is not allowed. And never bring me a rotten apple!', vi: 'Giờ con được tự chọn quả, nhưng có loại cô không lấy. Táo thối thì đừng bao giờ mang về nhé!' } },
  { en: 'Which basket?', vi: 'Để vào giỏ nào?', goal: 'Đúng 4 trên 6 đơn của cô Hana', clean: 'Cả 6 đơn đúng ngay lần đầu', skill: 'Mang về 4 táo vàng trong giỏ đúng',
    idea: { en: 'Find the right basket: on the table, under it or between two things? The sheep eats the rest!', vi: 'Tìm đúng giỏ: trên bàn, dưới gầm bàn hay ở giữa hai thứ? Để nhầm giỏ là cừu ăn mất đấy!' } },
];
export const HELPER = { en: 'I will underline the important words for you.', vi: 'Cô Hana gạch chân những chữ quan trọng và cho thêm thời gian. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'rotten:bị thối, hỏng|compost:phân ủ từ lá và quả hỏng|heap:đống|golden:bằng vàng, màu vàng óng|plum:quả mận|plums:những quả mận|pear:quả lê|pears:những quả lê|altogether:tổng cộng|dozen:tá, mười hai cái|half:một nửa|twice:gấp đôi, hai lần|barrel:cái thùng gỗ tròn|barrels:những cái thùng gỗ tròn|ladder:cái thang|neither:không cái nào (trong hai)|nor:cũng không|either:một trong hai|unless:trừ khi|except:ngoại trừ|replace:thay, bù lại|mix:trộn lẫn|allowed:được phép|pieces:miếng, quả, cái|piece:miếng, quả, cái|least:ít nhất|most:phần lớn|neighbours:những người hàng xóm|sons:những người con trai|sheep:con cừu|hole:cái lỗ thủng|others:những cái còn lại|rest:phần còn lại; nghỉ|ripe:chín|harvest:mùa thu hoạch|practice:tập thử|eaten:đã ăn|ate:đã ăn|each:mỗi, mỗi người|basket:cái giỏ|baskets:những cái giỏ|empty:trống|exactly:chính xác|they\'ll:họ sẽ|spare:còn trống, dư';
export const NAMES = ['Hana'];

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
};
export const BASKETS = ['on', 'under', 'gap', 'ladder', 'barrels'];
/** Where the child can do something on a level. */
export const zonesOf = (level) => (level === 3 ? [...BASKETS, 'compost'] : ['hana', 'compost']);

// ---------------------------------------------------------------- fruit and words
export const KINDS = ['red', 'green', 'pear', 'plum'];
export const FRUIT = { red: ['red apple', 'red apples', 'táo đỏ'], green: ['green apple', 'green apples', 'táo xanh'], pear: ['pear', 'pears', 'lê'], plum: ['plum', 'plums', 'mận'], gold: ['golden apple', 'golden apples', 'táo vàng'], rotten: ['rotten apple', 'rotten apples', 'táo thối'] };
export const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const sg = (k) => FRUIT[k][0], pl = (k) => FRUIT[k][1], one = (k) => `a ${sg(k)}`, q = (n, k) => (n === 1 ? one(k) : `${NUM[n]} ${pl(k)}`), Up = (s) => s[0].toUpperCase() + s.slice(1), pieces = (n) => `${NUM[n]} pieces of fruit`;
const pick = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length], mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const none = () => ({ red: 0, green: 0, pear: 0, plum: 0 });
/** What is in a basket: { red, green, pear, plum, gold, rotten }. */
export const countOf = (basket) => { const c = { ...none(), gold: 0, rotten: 0 }; for (const k of basket) c[k] += 1; return c; };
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
export const frame = (id) => FRAMES.find((f) => f.id === id);
const PARTS = ['warm', 'twist', 'twist', 'twist', 'final', 'final'];
export const framesOf = (level, grade, part) => FRAMES.filter((f) => f.level === level && f.part === part && (!f.bands || f.bands === (grade >= 8 ? 'B' : 'A')));
/** One order of a frame. Returns { id, part, text, goal, marks, why, closed, ok(count), no, lure, place }. */
export function makeOrder(id, rnd = Math.random) {
  const f = frame(id), ks = mixed(KINDS, rnd), o = f.make(rnd, ks), no = o.no || [];
  if (o.half) { const [k, n] = o.half, g = spread(n, without(k, ...no)); g[k] = n; o.goal = g; }      // half of them one kind, the other half what is left
  return { no, lure: [], place: 'hana', ...o, id: f.id, part: f.part };
}
/** The six orders of a visit: every one of another frame; what the child missed or has not seen for the longest time comes first. */
export function makeVisit(level, grade, st, rnd = Math.random) {
  const left = {}; for (const p of ['warm', 'twist', 'final']) left[p] = mixed(pickFresh(framesOf(level, grade, p), PARTS.filter((x) => x === p).length, st || {}, rnd), rnd);
  return PARTS.map((p) => makeOrder(left[p].shift().id, rnd));
}
/** The first try of a level, which does not count: really easy. */
export function practice(level) {
  const more = { id: 'try', part: 'try', place: 'hana', lure: [], no: [] };
  if (level === 1) return { ...more, ...exact('Catch one red apple. Then bring it to me.', { red: 1 }, ['one red apple'], 'One red apple is enough.') };
  if (level === 2) return { ...more, ...open('Catch two pieces of fruit, but no pears.', { red: 1, plum: 1 }, (c) => !c.pear && total(c, (t) => t === 2), ['two', 'no pears'], 'Any two pieces, but no pears.', ['pear']) };
  return { ...more, ...exact('Put one plum in the basket under the table.', { plum: 1 }, ['one plum', 'under the table'], 'One plum, and the basket is under the table.'), place: 'under' };
}

// ---------------------------------------------------------------- what Hana says
export const LINES = {
  hello: { en: 'Welcome to my orchard! The wind is shaking all the trees, and the fruit is falling everywhere.', vi: 'Chào mừng tới vườn của cô Hana! Gió đang lay cây, quả rụng khắp nơi.' },
  how: { en: 'Stand under the fruit and catch it in your basket. Then stand still in a ring to give it to me.', vi: 'Đứng dưới quả rơi để hứng vào giỏ trên đầu. Rồi đứng yên trong vòng tròn để đưa giỏ cho cô (hoặc nhấn E).' },
  how3: { en: 'Stand under the fruit and catch it. Then stand still in front of the right basket.', vi: 'Hứng quả vào giỏ trên đầu, rồi đứng yên trước đúng cái giỏ cô nói (hoặc nhấn E).' },
  heap: { en: 'Too much fruit? Stand by the compost heap, and the top one goes out. A golden apple is always welcome!', vi: 'Lỡ hứng quả thừa? Đứng cạnh đống ủ, quả trên cùng sẽ được bỏ ra. Táo vàng thì lúc nào cô cũng nhận, nhưng nó chiếm một chỗ trong giỏ.' },
};
export const PRAISE = ['Perfect! That is just what I need.', 'Wonderful! You read every word.', 'Exactly right! Thank you.', 'Great work! My basket looks lovely.', 'Yes! You are a real farmer.'];
export const SAY = { again: 'Not quite. Read the yellow words again!', rotten: 'Oh no, there is a rotten apple in the basket!', sheep: 'Wrong basket! The sheep has eaten everything.', time: 'Time is up!', tried: 'Now you know how it works. Let us begin!', gust: 'Listen! The wind is getting stronger.' };

// ---------------------------------------------------------------- the rules of play
const ROUND = 60, SECOND = 40, BIG = 50, STILL = 0.8, HOLD = 0.9, TIP = 0.5;
/** Seconds a slow reader needs for a line. */
export const readSecs = (s) => 2.4 + String(s).length * 0.085;
/** One visit. o: { level, grade, st, helper, first, rnd, pool: the 8 falling things ({ live, x, y, z, kind, gold }: the owner draws them), free(x, z): may
 *  fruit land there? }. on(name, data) tells the owner: 'order', 'start', 'catch', 'full', 'splash', 'tip', 'check', 'next', 'time', 'over'. Every frame:
 *  update(dt, { x, z }); act() = the key E, close() = a card is read. phases: 'read' (nothing moves), 'play', 'check' (a card), 'over'. */
export class Harvest {
  constructor({ level = 1, grade = 6, st = {}, helper = false, first = false, rnd = Math.random, pool = null, free = () => true, on = () => {} } = {}) {
    Object.assign(this, { level, grade, helper, rnd, free, on }); this.pool = pool || Array.from({ length: POOL }, () => ({ live: false })); for (const f of this.pool) f.live = false;
    this.orders = makeVisit(level, grade, st, rnd); this.zones = zonesOf(level); this.basket = []; this.score = 0; this.right = 0; this.clean = 0; this.golds = 0; this.pts = 0; this.reds = 0; this.goldCaught = 0; this.miss = []; this.log = [];
    this.left = ROUND + (helper ? 15 : 0); this.n = first ? -1 : 0; this.t = 0; this.ask(first ? practice(level) : this.orders[0]);
  }
  get trying() { return this.n < 0; }
  /** Two orders share a round; the second one always gets a fair share of the time. */
  ask(o) {
    this.o = o; this.phase = 'read'; this.at = 0; this.from = null; this.fixed = false; this.marks = null; this.check = null; this.hold = 0; this.zone = null; this.old = ''; this.basket = []; this.drop = 0.3; this.dry = {}; this.tipped = 0; const extra = this.helper ? 15 : 0;
    if (!this.trying) this.left = this.n % 2 ? Math.max(this.left, (this.n > 3 ? BIG : SECOND) + extra) : ROUND + (this.n > 3 ? 10 : 0) + extra; for (const f of this.pool) f.live = false; this.on('order', o);
  }
  start() { if (this.phase !== 'read') return; this.phase = 'play'; this.at = 0; this.on('start'); if (this.n === 4) this.on('gust'); }
  /** Which fruit falls next: half of it is useful, a third is what a careless reader would take. */
  kind() {
    const { o, rnd } = this, c = countOf(this.basket), r = rnd(), want = KINDS.filter((k) => o.goal[k] || (!o.closed && !o.no.includes(k))), short = want.filter((k) => o.goal[k] > c[k]), named = [...new Set([...o.no, ...o.lure])];
    if (this.trying) return r < 0.6 ? (this.level === 2 ? pick(want, rnd) : want[0]) : pick(KINDS, rnd);
    const starved = short.find((k) => (this.dry[k] || 0) >= 5); if (starved) return starved;
    if (r < 0.09) return 'gold'; if (this.level > 1 && r < 0.18) return 'rotten';
    if (r < 0.62 && short.length) return pick(short, rnd); if (r < 0.8 && named.length) return pick(named, rnd); return pick(KINDS, rnd);
  }
  spawn() {
    const f = this.pool.find((x) => !x.live), { rnd } = this; if (!f) return; const tr = pick(TREES, rnd), k = 0.3 + rnd() * 0.45; f.x = tr[0] + (CENTRE[0] - tr[0]) * k + (rnd() - 0.5) * 2.6; f.z = tr[1] + (CENTRE[1] - tr[1]) * k + (rnd() - 0.5) * 2.6; if (!this.free(f.x, f.z)) return;
    f.kind = this.kind(); f.gold = f.kind === 'gold'; f.y = CROWN; f.live = true; f.v = FALL * (f.gold ? 1.12 : 1); for (const q2 of KINDS) this.dry[q2] = q2 === f.kind ? 0 : (this.dry[q2] || 0) + 1; this.on('spawn', f);
  }
  catchIt(f) {
    if (this.basket.length >= SLOTS) { this.on('full', f); return; } this.basket.push(f.kind); this.score += f.gold ? 3 : f.kind === 'rotten' ? 0 : 1; if (f.gold) this.goldCaught += 1; else if (f.kind === 'red' || f.kind === 'green') this.reds += 1; this.on('catch', f);
  }
  update(dt, pos) {
    this.t += dt; this.at += dt; if (this.phase === 'over' || this.phase === 'check') return;
    if (!this.last) this.last = { x: pos.x, z: pos.z }; const v = dt > 0 ? Math.hypot(pos.x - this.last.x, pos.z - this.last.z) / dt : 0; this.last = { x: pos.x, z: pos.z };
    if (this.phase === 'read') { if (!this.from) this.from = { x: pos.x, z: pos.z }; if (this.at > (this.trying ? 1.2 : readSecs(this.o.text) * 1.6 + 2) || (this.at > 0.8 && Math.hypot(pos.x - this.from.x, pos.z - this.from.z) > 1.2)) this.start(); return; }
    if (!this.trying) { this.left -= dt; if (this.left <= 0) { this.left = 0; this.judge('time'); return; } }
    this.drop -= dt; if (this.drop <= 0) { this.drop = (this.n > 3 ? 0.62 : 0.8) + this.rnd() * 0.45; this.spawn(); }
    for (const f of this.pool) if (f.live) { f.y -= dt * f.v; if (f.y < HEAD && Math.hypot(pos.x - f.x, pos.z - f.z) < REACH) { f.live = false; this.catchIt(f); } else if (f.y <= 0.2) { f.live = false; this.on('splash', f); } }
    const z = this.zoneAt(pos); if (z !== this.zone) { this.zone = z; this.hold = 0; this.tipped = 0; }
    if (z && this.ready(z) && v < STILL) { this.hold += dt; if (this.hold >= (z === 'compost' && this.tipped ? TIP : HOLD)) this.act(); } else this.hold = 0;
  }
  zoneAt(pos) { let best = null, d0 = Infinity; for (const id of this.zones) { const p = PLACES[id], d = Math.hypot(pos.x - p.stand[0], pos.z - p.stand[1]); if (d < p.r && d < d0) { best = id; d0 = d; } } return best; }
  /** Is there something to do in this ring? The same wrong basket is not looked at twice. */
  ready(z) { return this.phase === 'play' && this.basket.length > 0 && (z === 'compost' || this.sign() !== this.old); }
  sign() { return this.zone + [...this.basket].sort().join(); }
  /** The key E, or the ring is full. True when something happened. */
  act() { const z = this.zone; if (!z || !this.ready(z)) return false; this.hold = 0; if (z === 'compost') { this.tipped += 1; this.on('tip', this.basket.pop()); } else this.judge(z); return true; }
  /** Hana looks into the basket (z: where it stands, or 'time'). check: { ok, done (the order is over), kind: 'right' | 'again' | 'rotten' | 'sheep' | 'lost' |
   *  'time', line, marks, why, basket, counts }. */
  judge(z) {
    const { o } = this, c = countOf(this.basket), place = z === o.place, ok = z !== 'time' && place && !c.rotten && o.ok(c), chk = { ok, z, basket: [...this.basket], counts: c, marks: o.marks, why: o.why, done: true };
    if (!ok && place && o.place !== 'hana') { const rest = o.marks.filter((m) => !m.includes(PLACES[o.place].words)); if (rest.length) chk.marks = rest; }      // the place was right: only the words about the fruit
    if (ok) { chk.kind = 'right'; chk.line = pick(PRAISE, this.rnd); chk.gold = c.gold; } else if (z === 'time') { chk.kind = 'time'; chk.line = SAY.time; } else if (!place && !this.trying) { chk.kind = 'sheep'; chk.line = SAY.sheep; chk.marks = o.marks.filter((m) => m.includes(PLACES[o.place].words)); }
    else if (!this.fixed || this.trying) { chk.kind = place && c.rotten ? 'rotten' : 'again'; chk.line = chk.kind === 'rotten' ? SAY.rotten : SAY.again; if (chk.kind === 'rotten') chk.marks = []; chk.done = false; } else { chk.kind = 'lost'; chk.line = c.rotten ? SAY.rotten : o.why; }
    if (chk.done && !this.trying) {
      chk.pts = ok ? (this.fixed ? 10 : 20) + 5 * c.gold + Math.min(10, Math.floor(this.left / 4)) : 0; this.pts += chk.pts; if (ok) { this.right += 1; this.golds += c.gold; if (!this.fixed) this.clean += 1; } else this.miss.push(o.id); this.log.push({ id: o.id, ok, fixed: this.fixed, kind: chk.kind });
    }
    if (!chk.done) { this.marks = chk.marks; this.fixed = true; this.old = this.sign(); } this.check = chk; this.phase = 'check'; this.at = 0; this.on('check', chk);
  }
  /** The card is read: play on, the next order, or the end. */
  close() {
    if (this.phase === 'read') { this.start(); return true; } if (this.phase !== 'check') return false; const chk = this.check; this.check = null; this.hold = 0;
    if (!chk.done) { this.phase = 'play'; this.at = 0; return true; } this.n += 1; if (this.n >= ORDERS) this.finish(); else this.ask(this.orders[this.n]); return true;
  }
  finish() { if (this.phase === 'over') return; this.phase = 'over'; this.at = 0; for (const f of this.pool) f.live = false; this.on('over'); }
  /** For core/levels.js finish. At most 26 fruits go into the bag (what a visit of the old game brought), the rest is for Hana's customers. */
  result() {
    const golds = Math.min(BAG_GOLD, this.goldCaught), goal = this.right >= NEED;
    return { id: 'apple', score: this.score, right: this.right, asked: this.log.length, goal, clean: this.clean === ORDERS, skill: this.golds >= GOLD_NEED, helper: this.helper, pts: this.pts, seen: this.orders.slice(0, this.log.length).map((o) => o.id), miss: this.miss, study: 'reading', reds: Math.min(BAG_MAX - golds, this.reds), golds, text: `Hana was happy with ${this.right} of my ${ORDERS} baskets.` };
  }
}
/** Orders to read without the answers (tests/deep_print.mjs). */
export function sample(level, grade, rnd) {
  const say = (g) => KINDS.filter((k) => g[k]).map((k) => q(g[k], k)).join(' + ');
  return ['warm', 'twist', 'final'].flatMap((p) => framesOf(level, grade, p)).flatMap((f) => [0, 1].map(() => { const o = makeOrder(f.id, rnd); return { id: o.id, ask: o.text, answer: `${o.closed ? '' : 'for example '}${say(o.goal)}${o.place === 'hana' ? '' : ' -> ' + PLACES[o.place].words}   (${o.why})` }; }));
}
