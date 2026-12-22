// (22/12, turn 141) Mimi's Sweet Shop, the deeper Candy Match (docs/KE_HOACH_MINI_GAME_SAU.md, 2.3), levels 1-3. Pure rules and sentences; the
// board is ui/deep/candy.js. A visit has 4 jars. For each one the child first SETS THE JAR from what the customer says (how many of each colour,
// which one never; no clock, no moves), then fills it by swapping sweets as in the old game (core/match3.js, which is not changed).
//
// THE SENTENCES: every way of ordering is a FRAME: make(r) draws the colours and numbers and gives the text, the recipe, and for every colour in
// it the words that decide and one line that explains them. LURES: most sentences name a colour or a number that does not belong into the jar
// ("my two green birds"), or one that must be worked out ("ten sweets, six of them red"): pairing each colour with the number next to it is not enough.
// THE TRAY: { b: 49 colours, s: 49 specials }. '' is a plain sweet, 'row' and 'col' are striped, 'wrap' is wrapped. A special never stands in b,
// so everything in match3.js keeps working. Later levels: more rows in LEVELS, more FRAMES, a new word in TOOLS.
import { N, KINDS, newBoard, groups, hasMove, adjacent, matches } from '../match3.js';

export const TITLE = 'Candy Match', JARS = 4, NEED_RIGHT = 3, NEED_FULL = 3, SPARE = [10, 0, 6], MOST = 12;
export const COLOURS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
export const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen'];
/** Moves for each jar; what is left goes on to the next one. */
export const MOVES = [12, 10, 11];
/** Record points beside those of the tray: an order right the first time, right at the second try or on the phone, a full jar, no crack where one was possible, each move that is left. */
export const PAY = { right: 500, mended: 200, full: 500, whole: 300, spare: 50 };
const GOAL = 'Đúng 3 đơn ngay lần đầu và đầy 3 hũ', CLEAN = 'Đúng cả 4 đơn ngay lần đầu';
export const LEVELS = [
  { en: 'Read the order', vi: 'Đọc kỹ đơn hàng', goal: GOAL, clean: CLEAN, skill: `Đầy cả 4 hũ, còn dư ${SPARE[0]} lượt`,
    idea: { en: 'First set the jar: how many of each colour? Then match sweets to fill it!', vi: 'Đọc câu của khách, chọn số viên mỗi màu, đậy nắp. Rồi đổi chỗ kẹo để đổ đầy hũ!' } },
  { en: 'But no green ones!', vi: 'Có màu không được lấy', goal: GOAL, clean: CLEAN, skill: 'Không làm nứt hũ nào',
    idea: { en: 'Some customers say "no" to one colour. Match four sweets to make a striped one!', vi: 'Màu khách không muốn thì bấm NO, đừng nổ màu đó. Xếp 4 viên thành kẹo sọc.' } },
  { en: 'Two sweets each', vi: 'Mỗi người mấy viên?', goal: GOAL, clean: CLEAN, skill: `Không hũ nào nứt, còn dư ${SPARE[2]} lượt`,
    idea: { en: 'Four children, two sweets each. How many? Match five in a corner for a wrapped sweet!', vi: '"Each" là mỗi người: phải nhân lên. Nổ 5 viên hình chữ L được kẹo gói, nổ 9 ô.' } },
];
export const HELPER = { en: 'I will underline the important words and give you more moves.', vi: 'Chủ tiệm gạch chân chữ quan trọng và cho thêm 3 lượt mỗi hũ. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'haven\'t:chưa có, không có|rather:thích hơn; hơn là|daughter:con gái|set:đặt, chỉnh|jar:cái hũ|jars:những cái hũ|lid:cái nắp|sweets:kẹo|striped:có sọc|wrapped:được gói lại|swap:đổi chỗ|crack:vết nứt; làm nứt|cracked:bị nứt|cracks:vết nứt; bị nứt|altogether:tổng cộng|rest:phần còn lại|twins:cặp sinh đôi|nephews:các cháu trai|except:trừ, ngoại trừ|sour:chua|allergic:dị ứng|dentist:nha sĩ|usually:thường thường|instead:thay vào đó|journey:chuyến đi|driver:người lái xe|drummer:người chơi trống|singer:ca sĩ|band:ban nhạc|stand:chịu được; đứng|mind:phiền, ngại|shake:lắc|tray:cái khay|others:những người khác, những cái khác|everyone:mọi người|daughters:các con gái|presents:những món quà|share:chia nhau|add:thêm vào|customer:khách hàng|label:nhãn|phone:điện thoại|himself:chính anh ấy|birds:những con chim|these:những cái này|those:những cái đó|none:không cái nào, không ai|nothing:không gì cả|yesterday:hôm qua|we\'ve:chúng tôi đã|aren\'t:không phải là|there\'s:có|let\'s:chúng ta hãy|he\'d:anh ấy muốn; anh ấy sẽ|she\'d:cô ấy muốn; cô ấy sẽ|we\'d:chúng tôi muốn|i\'d:tôi muốn; tôi sẽ|i\'ll:tôi sẽ|weren\'t:đã không phải là|times:lần; nhân với|together:cùng nhau';
export const NAMES = ['Mimi', 'Skye', 'Sandy'];

// ---------------------------------------------------------------- the orders
const up = (s) => s[0].toUpperCase() + s.slice(1), num = (n) => NUMBERS[n] || String(n);
const pickOf = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length];
const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
/** What a frame may use: c = six colours in a new order, n(a, b) = a number from a to b, other(a, b, x) = one that is not x. */
const chanceOf = (rnd) => { const n = (a, b) => a + Math.floor(rnd() * (b - a + 1)) % (b - a + 1); return { c: mixed(COLOURS, rnd), n, pick: (a) => pickOf(a, rnd), other: (a, b, x) => { let v = n(a, b); if (v === x) v = v < b ? v + 1 : a; return v; } }; };
/** One colour of an order. n: how many (0: none are wanted, but the colour is named; -1: never). mark: the words in the text that decide. */
const of = (colour, n, mark, line = '') => ({ k: COLOURS.indexOf(colour), n, mark, line: line || (n < 0 ? `"${up(mark)}": press NO under the ${colour} ones.` : `The order says "${mark}".`) });
const sw = (n, c, w = 'sweets') => `${num(n)} ${c} ${w}`, ones = (n, c) => sw(n, c, 'ones');
/** Two plain colours of an order, as most sentences have them: 'six red sweets and four blue ones'. */
const two = (r, a = [4, 7], b = [3, 5]) => { const [c, d] = r.c, n = r.n(...a), m = r.other(...b, n); return { c, d, n, m, say: `${sw(n, c)} and ${ones(m, d)}`, tail: `${ones(n, c)} and ${ones(m, d)}`, parts: [of(c, n, `${num(n)} ${c}`), of(d, m, `${num(m)} ${d}`)] }; };
const birds = ['red', 'yellow', 'green', 'blue'];

// level: the level whose idea it is. part: warm (easy), twist, final. bands: A = grades 6 and 7, B = 8 and 9 (left out: both). who: kid, grown or
// left out (both). easy: the numbers stand beside their colours; the others cannot be done by pairing key words. Which level plays what: see plan().
export const FRAMES = [
  { id: 'w1', level: 1, part: 'warm', make: (r) => { const p = two(r); return { text: `Hello! Can I have ${p.say}, please?`, parts: p.parts }; } },
  { id: 'w2', level: 1, part: 'warm', make: (r) => { const p = two(r, [4, 6], [3, 4]), e = r.c[2], k = r.n(2, 3); return { text: `I'd like ${sw(p.n, p.c)}, ${ones(p.m, p.d)} and ${ones(k, e)}, please.`, parts: [...p.parts, of(e, k, `${num(k)} ${e}`)] }; } },
  { id: 'w3', level: 1, part: 'warm', bands: 'A', make: (r) => { const p = two(r); return { text: `${up(p.say)}, please. Thank you!`, parts: p.parts }; } },
  { id: 'w4', level: 1, part: 'warm', bands: 'B', make: (r) => { const p = two(r); return { text: `Could you put ${p.say} in a jar for me, please?`, parts: p.parts }; } },
  { id: 'w5', level: 1, part: 'warm', bands: 'B', make: (r) => { const p = two(r); return { text: `I'll have ${sw(p.n, p.c)}, and I'd also like ${ones(p.m, p.d)}.`, parts: p.parts }; } },
  // level 1: a colour or a number that is not for the jar
  { id: 'a1', level: 1, part: 'twist', bands: 'A', make: (r) => { const p = two(r), e = r.c.slice(2).find((x) => birds.includes(x)), k = r.n(2, 3); return { text: `My ${num(k)} ${e} birds are waiting at home. I'd like ${p.say}, please.`, parts: [...p.parts, of(e, 0, `${num(k)} ${e} birds`, `Those are ${e} birds, not ${e} sweets!`)] }; } },
  { id: 'a2', level: 1, part: 'twist', bands: 'A', make: (r) => { const p = two(r), e = r.c[2], k = r.n(2, 5); return { text: `Yesterday I had ${sw(k, e)}. Today I'd like ${p.tail}, please.`, parts: [...p.parts, of(e, 0, 'Yesterday', `The ${e} ones were yesterday. Look at "Today".`)] }; } },
  { id: 'a3', level: 1, part: 'twist', bands: 'A', make: (r) => { const p = two(r), e = r.c[2], k = r.n(2, 5), s = r.pick(['sister', 'brother', 'friend']); return { text: `My ${s} has ${sw(k, e)}. I'd like ${p.tail}, please.`, parts: [...p.parts, of(e, 0, `My ${s} has`, `The ${e} ones are not for this jar. Look at "I'd like".`)] }; } },
  { id: 'a4', level: 1, part: 'twist', easy: true, make: (r) => { const p = two(r), e = r.c[2]; return { text: `The ${e} ones look nice, but I'd like ${p.say} today.`, parts: [...p.parts, of(e, 0, 'look nice, but', `The ${e} ones only "look nice". Nobody asked for them.`)] }; } },
  { id: 'a5', level: 1, part: 'twist', bands: 'A', make: (r) => { const [c, d] = r.c, n = r.n(4, 6); return { text: `Can I have ${sw(n, c)} and the same number of ${d} ones, please?`, parts: [of(c, n, `${num(n)} ${c}`), of(d, n, 'the same number', `"The same number" means ${num(n)} again, for the ${d} ones.`)] }; } },
  { id: 'b1', level: 1, part: 'twist', bands: 'B', make: (r) => { const p = two(r), e = r.c[2], k = r.n(2, 5); return { text: `I usually buy ${sw(k, e)}, but today I'd like ${p.tail} instead.`, parts: [...p.parts, of(e, 0, 'usually', `"Usually" is not today. No ${e} ones in this jar.`)] }; } },
  { id: 'b2', level: 1, part: 'twist', bands: 'B', easy: true, make: (r) => { const p = two(r), e = r.c[2]; return { text: `I used to love ${e} sweets. These days I'd rather have ${p.tail}.`, parts: [...p.parts, of(e, 0, 'used to love', `"Used to" means before, not now. No ${e} ones in this jar.`)] }; } },
  { id: 'b3', level: 1, part: 'twist', bands: 'B', make: (r) => { const [c, d] = r.c, n = r.n(4, 6), m = r.n(3, 5); return { text: `If you still have some ${c} sweets, I'll take ${num(n)}. I'd also like ${ones(m, d)}.`, parts: [of(c, n, `I'll take ${num(n)}`, `"I'll take ${num(n)}": that is for the ${c} ones.`), of(d, m, `${num(m)} ${d}`)] }; } },
  { id: 'b4', level: 1, part: 'twist', bands: 'B', make: (r) => { const p = two(r), e = r.c[2], k = r.n(2, 5); return { text: `My friend bought ${sw(k, e)} yesterday. I'll have ${ones(p.n, p.c)}, and ${ones(p.m, p.d)} as well.`, parts: [...p.parts, of(e, 0, 'My friend bought', `The friend has the ${e} ones already. Look at "I'll have".`)] }; } },
  // level 1, the last jar: a number to work out
  { id: 'a6', level: 1, part: 'final', bands: 'A', make: (r) => { const [c, d] = r.c, n = r.n(4, 7), m = r.other(3, 5, n); return { text: `I'd like ${num(n + m)} sweets: ${ones(n, c)}, and the rest ${d}, please.`, parts: [of(c, n, `${num(n)} ${c}`), of(d, m, 'the rest', `${up(num(n + m))} sweets, and ${num(n)} are ${c}. The rest is ${num(m)}!`)] }; } },
  { id: 'a7', level: 1, part: 'final', bands: 'A', make: (r) => { const [c, d] = r.c, n = r.n(3, 5), m = r.n(3, 5), k = r.other(2, 3, n); return { text: `First put ${sw(n, c)} in the jar. Then add ${ones(m, d)}, and ${num(k)} more ${c} ones.`, parts: [of(c, n + k, `${num(k)} more ${c}`, `${up(num(n))} ${c} ones and ${num(k)} more make ${num(n + k)}.`), of(d, m, `${num(m)} ${d}`)] }; } },
  { id: 'a8', level: 1, part: 'final', bands: 'A', who: 'kid', make: (r) => { const [c, d] = r.c, n = r.n(3, 4), m = r.n(2, 3), k = r.n(3, 4); return { text: `${up(sw(n, c))} for me and ${num(m)} for my brother, please. We both like ${c}! And ${ones(k, d)} for Mum.`, parts: [of(c, n + m, `${num(m)} for my brother`, `${up(num(n))} for me and ${num(m)} for my brother: that is ${num(n + m)} ${c} ones.`), of(d, k, `${num(k)} ${d}`)] }; } },
  { id: 'b5', level: 1, part: 'final', bands: 'B', make: (r) => { const [c, d] = r.c, n = r.n(4, 7), m = r.other(3, 5, n); return { text: `I need ${num(n + m)} sweets altogether. ${up(num(n))} of them should be ${c}, and the others should be ${d}.`, parts: [of(c, n, `${up(num(n))} of them`, `"${up(num(n))} of them should be ${c}."`), of(d, m, 'the others', `${up(num(n + m))} altogether, and ${num(n)} are ${c}. The others are ${num(m)}.`)] }; } },
  { id: 'b6', level: 1, part: 'final', bands: 'B', who: 'grown', make: (r) => { const [c, d] = r.c, n = r.n(4, 5), m = r.n(2, 3), k = r.n(3, 4); return { text: `Could I have ${sw(n, c)} now and ${num(m)} more for the journey? And ${ones(k, d)} for the driver, please.`, parts: [of(c, n + m, `${num(m)} more`, `${up(num(n))} now and ${num(m)} more: that is ${num(n + m)} ${c} ones.`), of(d, k, `${num(k)} ${d}`)] }; } },
  { id: 'b7', level: 1, part: 'final', bands: 'B', make: (r) => { const [c, d, e] = r.c, n = r.n(3, 4), k = r.n(2, 3), m = r.n(2, 3); return { text: `I'd like ${sw(n, c)}, ${num(k)} more ${d} ones than ${c} ones, and only ${ones(m, e)}.`, parts: [of(c, n, `${num(n)} ${c}`), of(d, n + k, `${num(k)} more ${d} ones than ${c}`, `${up(num(k))} more than ${num(n)}: that is ${num(n + k)} ${d} ones.`), of(e, m, `${num(m)} ${e}`)] }; } },
  // level 2: a colour that must never come into the jar
  { id: 'c1', level: 2, part: 'twist', bands: 'A', easy: true, make: (r) => { const p = two(r), e = r.c[2]; return { text: `I'd like ${p.say}, but no ${e} ones, please.`, parts: [...p.parts, of(e, -1, `no ${e} ones`)] }; } },
  { id: 'c2', level: 2, part: 'twist', bands: 'A', easy: true, make: (r) => { const p = two(r), e = r.c[2]; return { text: `Please don't put any ${e} sweets in my jar. I'd like ${p.tail}.`, parts: [...p.parts, of(e, -1, `don't put any ${e}`)] }; } },
  { id: 'c3', level: 2, part: 'twist', bands: 'A', easy: true, make: (r) => { const p = two(r), e = r.c[2]; return { text: `This jar is for my little brother. He'd like ${p.say}, and he hates ${e} ones!`, parts: [...p.parts, of(e, -1, `hates ${e} ones`)] }; } },
  { id: 'c4', level: 2, part: 'twist', bands: 'A', easy: true, make: (r) => { const p = two(r), e = r.c[2]; return { text: `${up(e)} sweets are too sour for me, so leave them out. I'd like ${p.tail}, please.`, parts: [...p.parts, of(e, -1, 'leave them out', `"Leave them out" means no ${e} ones. Press NO!`)] }; } },
  { id: 'c5', level: 2, part: 'twist', bands: 'A', make: (r) => { const p = two(r), [, , e, f] = r.c, k = r.n(2, 4); return { text: `I ate ${sw(k, f)} this morning! Now I'd like ${p.tail}, but nothing ${e}.`, parts: [...p.parts, of(e, -1, `nothing ${e}`), of(f, 0, 'this morning', `The ${f} ones were this morning. Look at "Now".`)] }; } },
  { id: 'c9', level: 2, part: 'twist', bands: 'A', make: (r) => { const p = two(r), [, , e, f] = r.c; return { text: `My sister loves ${f} sweets, but this jar is for me: ${p.say}, and no ${e} ones!`, parts: [...p.parts, of(e, -1, `no ${e} ones`), of(f, 0, 'My sister loves', `The sister loves ${f} ones, but this jar is not for her.`)] }; } },
  { id: 'c10', level: 2, part: 'twist', bands: 'A', make: (r) => { const p = two(r), f = r.c[2], k = r.n(2, 4); return { text: `We had ${sw(k, f)} on the bus. No more ${f} ones, please! Now we'd like ${p.tail}.`, parts: [...p.parts, of(f, -1, `No more ${f} ones`)] }; } },
  { id: 'c11', level: 2, part: 'twist', bands: 'A', make: (r) => { const p = two(r), [, , e, f] = r.c; return { text: `Do you like my ${f} hat? I'd like ${p.say}, but please don't add any ${e} ones.`, parts: [...p.parts, of(e, -1, `don't add any ${e}`), of(f, 0, `my ${f} hat`, `The hat is ${f}. Nobody asked for ${f} sweets.`)] }; } },
  { id: 'd1', level: 2, part: 'twist', bands: 'B', easy: true, make: (r) => { const p = two(r), e = r.c[2]; return { text: `I'd like ${p.say}, as long as there aren't any ${e} ones in the jar.`, parts: [...p.parts, of(e, -1, `aren't any ${e} ones`)] }; } },
  { id: 'd2', level: 2, part: 'twist', bands: 'B', easy: true, make: (r) => { const p = two(r), e = r.c[2]; return { text: `I like every colour except ${e}, so none of those. ${up(p.say)}, please.`, parts: [...p.parts, of(e, -1, `except ${e}`)] }; } },
  { id: 'd3', level: 2, part: 'twist', bands: 'B', easy: true, who: 'grown', make: (r) => { const p = two(r), e = r.c[2]; return { text: `My daughter is allergic to ${e} sweets, so please leave them out. She'd like ${p.tail}.`, parts: [...p.parts, of(e, -1, `allergic to ${e}`, `"Leave them out" means no ${e} ones. Press NO!`)] }; } },
  { id: 'd4', level: 2, part: 'twist', bands: 'B', make: (r) => { const p = two(r), [, , e, f] = r.c; return { text: `I don't mind ${f} sweets, but I can't stand ${e} ones! I'd like ${p.tail}.`, parts: [...p.parts, of(e, -1, `can't stand ${e} ones`, `"I can't stand them" means "I hate them". Press NO for ${e}!`), of(f, 0, `don't mind ${f}`, `"I don't mind" means "they are all right". It is not NO, and not an order.`)] }; } },
  { id: 'd5', level: 2, part: 'twist', bands: 'B', easy: true, make: (r) => { const p = two(r), e = r.c[2]; return { text: `My dentist told me to stop eating ${e} sweets, so none of those. I'll have ${p.tail} instead.`, parts: [...p.parts, of(e, -1, 'none of those', `"None of those" means no ${e} ones. Press NO!`)] }; } },
  { id: 'd9', level: 2, part: 'twist', bands: 'B', make: (r) => { const p = two(r), f = r.c[2], k = r.n(2, 4); return { text: `We've already had ${sw(k, f)} today, so no more of those! I'd like ${p.tail}.`, parts: [...p.parts, of(f, -1, 'no more of those', `"Those" are the ${f} ones. Press NO!`)] }; } },
  { id: 'd10', level: 2, part: 'twist', bands: 'B', make: (r) => { const p = two(r), [, , e, f] = r.c; return { text: `My brother can't get enough of ${f} sweets, but this jar is mine: ${p.say}, and nothing ${e}.`, parts: [...p.parts, of(e, -1, `nothing ${e}`), of(f, 0, 'My brother', `The brother loves ${f} ones, but this jar is not for him.`)] }; } },
  { id: 'd11', level: 2, part: 'twist', bands: 'B', make: (r) => { const [c, d, e] = r.c, n = r.n(4, 6), m = r.other(3, 5, n); return { text: `If you haven't got many ${c} sweets, ${num(n)} will be enough. I'd also like ${ones(m, d)}, but nothing ${e}.`, parts: [of(c, n, `${num(n)} will be enough`, `"${up(num(n))} will be enough": that is for the ${c} ones.`), of(d, m, `${num(m)} ${d}`), of(e, -1, `nothing ${e}`)] }; } },
  // level 2, the last jar: a "no" that is not for the jar, two colours that are
  { id: 'c6', level: 2, part: 'final', bands: 'A', make: (r) => { const [c, d, e] = r.c, n = r.n(5, 7), m = r.other(3, 5, n); return { text: `We have no ${c} sweets at home, so I'd like ${num(n)} of those and ${ones(m, d)}. But no ${e} ones, please!`, parts: [of(c, n, `${num(n)} of those`, `There are no ${c} ones at home, so ${num(n)} of those are for the jar!`), of(d, m, `${num(m)} ${d}`), of(e, -1, `But no ${e} ones`)] }; } },
  { id: 'c7', level: 2, part: 'final', bands: 'A', make: (r) => { const p = two(r), [, , e, f] = r.c; return { text: `No ${e} sweets, please, and no ${f} ones! Just ${p.tail}. No, I don't need a bag.`, parts: [...p.parts, of(e, -1, `No ${e} sweets`), of(f, -1, `no ${f} ones`)] }; } },
  { id: 'c8', level: 2, part: 'final', bands: 'A', make: (r) => { const [c, d, e, f] = r.c, n = r.n(5, 7), m = r.n(3, 4); return { text: `My hat is ${f}, but ${c} sweets are my favourite: ${num(n)} of those, please! And ${ones(m, d)}, but no ${e} ones.`, parts: [of(c, n, `${num(n)} of those`, `"${up(num(n))} of those" means ${num(n)} ${c} ones, the favourite.`), of(d, m, `${num(m)} ${d}`), of(e, -1, `no ${e} ones`), of(f, 0, `My hat is ${f}`, `The hat is ${f}. Nobody asked for ${f} sweets.`)] }; } },
  { id: 'd6', level: 2, part: 'final', bands: 'B', make: (r) => { const [c, d, e] = r.c, n = r.n(5, 7), m = r.other(3, 5, n); return { text: `There aren't any ${c} sweets left at home, so I'd like ${num(n)} of those and ${ones(m, d)}. Nothing ${e}, please.`, parts: [of(c, n, `${num(n)} of those`, `There are no ${c} ones at home, so ${num(n)} of those are for the jar!`), of(d, m, `${num(m)} ${d}`), of(e, -1, `Nothing ${e}`)] }; } },
  { id: 'd7', level: 2, part: 'final', bands: 'B', make: (r) => { const [c, d, e] = r.c, n = r.n(4, 6), m = r.other(3, 5, n); return { text: `I need ${num(n + m)} sweets: ${ones(n, c)}, and the rest ${d}. If you see ${e === 'orange' ? 'an' : 'a'} ${e} one in my jar, please take it out!`, parts: [of(c, n, `${num(n)} ${c}`), of(d, m, 'the rest', `${up(num(n + m))} sweets, and ${num(n)} are ${c}. The rest is ${num(m)}!`), of(e, -1, 'take it out', `"Take it out" means no ${e} ones. Press NO!`)] }; } },
  { id: 'd8', level: 2, part: 'final', bands: 'B', make: (r) => { const p = two(r), [, , e, f] = r.c, k = r.n(2, 4); return { text: `I had ${sw(k, f)} here last week. Never again! ${up(p.say)}, please, and nothing ${e}.`, parts: [...p.parts, of(f, -1, 'Never again', `"Never again" means no ${f} ones. Press NO!`), of(e, -1, `nothing ${e}`)] }; } },
  // level 3: each
  { id: 'e1', level: 3, part: 'twist', bands: 'A', make: (r) => { const [c, d] = r.c, [k, n] = r.pick([[3, 2], [4, 2], [3, 3]]), m = r.n(3, 4); return { text: `There are ${num(k)} of us. Can we have ${sw(n, c)} each, and ${ones(m, d)} for our teacher?`, parts: [each(c, k, n), of(d, m, `${num(m)} ${d}`)] }; } },
  { id: 'e2', level: 3, part: 'twist', bands: 'A', make: (r) => { const [c, e] = r.c, k = r.n(2, 3), n = 2; return { text: `My ${num(k)} friends and I would like ${sw(n, c)} each, but no ${e} ones, please.`, parts: [each(c, k + 1, n, 'friends and I', `${up(num(k))} friends and "I" are ${num(k + 1)} people! ${up(num(k + 1))} times ${num(n)} is ${num((k + 1) * n)}.`), of(e, -1, `no ${e} ones`)] }; } },
  { id: 'e3', level: 3, part: 'twist', bands: 'A', who: 'grown', make: (r) => { const [c, d] = r.c, k = r.n(2, 4), j = r.other(2, 4, k), n = j === 2 ? 3 : 2, m = r.n(3, 4); return { text: `I have ${num(j)} children and ${num(k)} cats. Each child would like ${sw(n, c)}. And ${ones(m, d)} for me!`, parts: [each(c, j, n, 'Each child', `Each child, not each cat! ${up(num(j))} times ${num(n)} is ${num(j * n)}.`), of(d, m, `${num(m)} ${d}`)] }; } },
  { id: 'e4', level: 3, part: 'twist', bands: 'A', make: (r) => { const [c, d] = r.c, n = r.n(2, 3), m = r.n(3, 4); return { text: `This jar is for Mum, Dad and me: ${sw(n, c)} each, please! And ${ones(m, d)} for my sister.`, parts: [each(c, 3, n, 'Mum, Dad and me', `Mum, Dad and me: that is three people. Three times ${num(n)} is ${num(3 * n)}.`), of(d, m, `${num(m)} ${d}`)] }; } },
  { id: 'e5', level: 3, part: 'twist', bands: 'A', make: (r) => { const [c, e] = r.c, k = r.n(2, 4), n = k === 2 ? 4 : 2; return { text: `Please give each of my ${num(k)} sisters ${sw(n, c)}. They don't like ${e} ones, so leave them out!`, parts: [each(c, k, n, 'each of my'), of(e, -1, 'leave them out', `"Leave them out" means no ${e} ones. Press NO!`)] }; } },
  { id: 'f1', level: 3, part: 'twist', bands: 'B', make: (r) => { const [c, d] = r.c, k = r.n(4, 5), n = 2, m = r.n(3, 4); return { text: `There are ${num(k)} of us, but Dad doesn't eat sweets. ${up(ones(n, c))} each for the rest of us, and ${ones(m, d)} for my friend.`, parts: [each(c, k - 1, n, "Dad doesn't eat sweets", `${up(num(k))} people without Dad are ${num(k - 1)}. ${up(num(k - 1))} times ${num(n)} is ${num((k - 1) * n)}.`), of(d, m, `${num(m)} ${d}`)] }; } },
  { id: 'f2', level: 3, part: 'twist', bands: 'B', make: (r) => { const [c, d] = r.c, n = r.n(2, 3), m = r.n(4, 5); return { text: `My two brothers and I would each like ${sw(n, c)}, and we'd like ${ones(m, d)} to share.`, parts: [each(c, 3, n, 'brothers and I', `Two brothers and "I" are three people. Three times ${num(n)} is ${num(3 * n)}.`), of(d, m, 'to share', `"To share" means ${num(m)} for all of them together, not each.`)] }; } },
  { id: 'f3', level: 3, part: 'twist', bands: 'B', make: (r) => { const [c, d] = r.c, k = r.n(3, 4), n = 2, m = r.n(3, 4); return { text: `I'm buying presents for ${num(k)} friends: ${sw(n, c)} for each of them, and ${ones(m, d)} for myself.`, parts: [each(c, k, n, 'for each of them'), of(d, m, `${num(m)} ${d}`)] }; } },
  { id: 'f4', level: 3, part: 'twist', bands: 'B', who: 'grown', make: (r) => { const [c, e] = r.c, k = r.n(2, 4), n = k === 2 ? 4 : 2; return { text: `${up(num(k))} of my nephews are coming. Each of them would like ${sw(n, c)}, but none of them likes ${e} ones.`, parts: [each(c, k, n, 'Each of them'), of(e, -1, `none of them likes ${e}`, `Nobody there likes ${e} ones. Press NO!`)] }; } },
  { id: 'f5', level: 3, part: 'twist', bands: 'B', make: (r) => { const [c, e] = r.c, k = r.n(4, 5), n = 2; return { text: `There were ${num(k)} of us, but one has gone home. ${up(sw(n, c))} each for the rest of us, please, and nothing ${e}.`, parts: [each(c, k - 1, n, 'one has gone home', `${up(num(k))} people, but one has gone: ${num(k - 1)}. ${up(num(k - 1))} times ${num(n)} is ${num((k - 1) * n)}.`), of(e, -1, `nothing ${e}`)] }; } },
  // level 3, the last jar: "each" beside something that is not each
  { id: 'e6', level: 3, part: 'final', bands: 'A', who: 'kid', make: (r) => { const [c, d, e] = r.c, n = r.n(4, 5), m = r.n(2, 3); return { text: `We are twins! We'd like ${sw(n, c)} to share and ${ones(m, d)} each. But no ${e} ones, please.`, parts: [of(c, n, `${num(n)} ${c} sweets to share`, `"To share" means ${num(n)} for the two of them together, not each.`), each(d, 2, m, `${num(m)} ${d} ones each`, `Twins are two people. ${up(num(m))} ${d} ones each makes ${num(2 * m)}.`), of(e, -1, `no ${e} ones`)] }; } },
  { id: 'e7', level: 3, part: 'final', bands: 'A', who: 'grown', make: (r) => { const [c, d, e] = r.c, k = r.n(3, 4), n = 2, m = r.n(3, 4); return { text: `${up(num(k))} children are coming to the party. ${up(sw(n, c))} each, please, and ${ones(m, d)} for all of them together. They hate ${e} ones!`, parts: [each(c, k, n, `${up(sw(n, c))} each`), of(d, m, 'for all of them together', `"All of them together" means ${num(m)}, not ${num(m)} each.`), of(e, -1, `hate ${e} ones`)] }; } },
  { id: 'e8', level: 3, part: 'final', bands: 'A', make: (r) => { const [c, d, e] = r.c, k = r.n(2, 3), n = 2, m = 1; return { text: `My ${num(k)} friends and I would like ${sw(n, c)} and one ${d} one each. Please don't give us any ${e} ones!`, parts: [each(c, k + 1, n, 'friends and I', `${up(num(k))} friends and "I" are ${num(k + 1)} people! ${up(num(k + 1))} times ${num(n)} is ${num((k + 1) * n)}.`), each(d, k + 1, m, `one ${d} one each`, `One each, and there are ${num(k + 1)} people: ${num(k + 1)} ${d} ones.`), of(e, -1, `don't give us any ${e}`)] }; } },
  { id: 'f6', level: 3, part: 'final', bands: 'B', make: (r) => { const [c, d, e] = r.c, n = r.n(2, 3), m = r.n(3, 4); return { text: `Everyone in our band gets ${sw(n, c)}: the singer, the drummer and me. We'll share ${ones(m, d)}, but we can't stand ${e} ones.`, parts: [each(c, 3, n, 'the singer, the drummer and me', `A singer, a drummer and "me" are three people. Three times ${num(n)} is ${num(3 * n)}.`), of(d, m, "We'll share", `"Share" means ${num(m)} for all of them together, not each.`), of(e, -1, `can't stand ${e}`, `"We can't stand them" means "we hate them". Press NO for ${e}!`)] }; } },
  { id: 'f7', level: 3, part: 'final', bands: 'B', who: 'grown', make: (r) => { const [c, d, e] = r.c, n = r.n(2, 3), m = r.n(3, 4); return { text: `Both of my daughters would like ${sw(n, c)} each, and their friend wants ${ones(m, d)}. None of them eats ${e} ones.`, parts: [each(c, 2, n, 'Both of my daughters', `"Both" means two daughters. Two times ${num(n)} is ${num(2 * n)}.`), of(d, m, `${num(m)} ${d}`), of(e, -1, `None of them eats ${e}`, `Nobody there eats ${e} ones. Press NO!`)] }; } },
  { id: 'f8', level: 3, part: 'final', bands: 'B', make: (r) => { const [c, d, e] = r.c, k = r.n(4, 5), n = 2, m = r.n(3, 4); return { text: `${up(num(k))} friends are coming, but one never eats sweets. ${up(ones(n, c))} each for the others, and ${ones(m, d)} for me. Nothing ${e}!`, parts: [each(c, k - 1, n, 'one never eats sweets', `${up(num(k))} friends, but one eats none: ${num(k - 1)}. ${up(num(k - 1))} times ${num(n)} is ${num((k - 1) * n)}.`), of(d, m, `${num(m)} ${d}`), of(e, -1, `Nothing ${e}`)] }; } },
];
/** n sweets of a colour for each of k people. */
function each(colour, k, n, mark = 'each', line = '') { return of(colour, k * n, mark, line || `${up(num(k))} people, ${num(n)} sweets each. ${up(num(k))} times ${num(n)} is ${num(k * n)}!`); }
const bandOf = (grade) => (grade >= 8 ? 'B' : 'A');
export const framesOf = (level, part, grade) => FRAMES.filter((f) => f.level === level && f.part === part && (!f.bands || f.bands === bandOf(grade)));
export const frameOf = (id) => FRAMES.find((f) => f.id === id);
/** The four jars of a visit: for each one the pool of frames it may take. A warm-up with something she knows, the idea of the level twice, both together. */
export function plan(level, grade) {
  const of1 = (l, part, easy = null) => framesOf(l, part, grade).filter((f) => easy === null || !!f.easy === easy), twist = of1(level, 'twist');
  if (level === 1) return [of1(1, 'warm'), twist, twist, of1(1, 'final')]; if (level === 2) return [of1(1, 'twist', false), of1(2, 'twist', true), of1(2, 'twist', false), of1(2, 'final')]; return [of1(level - 1, 'twist', true), twist, twist, of1(level, 'final')];
}
/** An order: { id, text, want: six numbers, never: six times yes or no, parts, who }. */
export function makeOrder(id, rnd = Math.random) {
  const f = frameOf(id), x = f.make(chanceOf(rnd)); return orderOf(id, x.text, x.parts, f.who || '');
}
function orderOf(id, text, parts, who = '') { const want = COLOURS.map(() => 0), never = COLOURS.map(() => false); for (const p of parts) if (p.n < 0) never[p.k] = true; else want[p.k] = p.n; return { id, text, parts, who, want, never }; }
/** The first jar of a first visit: it does not count. At level 1 it is already set, so the first swap works at once. */
export const TRIALS = [
  () => orderOf('t1', 'Three red sweets and three blue ones, please!', [of('red', 3, 'Three red'), of('blue', 3, 'three blue')], 'kid'),
  () => orderOf('t2', 'Four red sweets and three blue ones, please, but no green ones.', [of('red', 4, 'Four red'), of('blue', 3, 'three blue'), of('green', -1, 'no green ones')], 'kid'),
  () => orderOf('t3', 'There are three of us. Can we have two red sweets each?', [each('red', 3, 2)], 'kid'),
];
/** What is wrong with a jar that was set: null, or { k: the colour, mark: the words that decide, line, bad: every wrong colour }. set: six numbers, never: six times yes or no. */
export function check(q, set, never) {
  const bad = COLOURS.map((_, k) => k).filter((k) => set[k] !== q.want[k] || never[k] !== q.never[k]); if (!bad.length) return null;
  const said = q.parts.find((p) => bad.includes(p.k)); if (said) return { k: said.k, mark: said.mark, line: said.line, bad };
  const k = bad[0]; return { k, mark: '', line: never[k] ? `Nobody said "no ${COLOURS[k]} ones". Take the NO away.` : `Nobody asked for ${COLOURS[k]} sweets.`, bad };
}
/** The words the helper underlines. */
export const helpMarks = (q) => q.parts.filter((p) => p.n).map((p) => p.mark);
export const total = (q) => q.want.reduce((a, b) => a + b, 0);
/** What the customers and the owner say when a jar is done. */
export const THANKS = { full: ['Perfect! Thank you!', 'Wow, what a jar!', 'Mmm, they look delicious!', 'Just what I wanted!'], part: ['Thank you! That is enough for now.', 'Never mind, I can start with these.'], cracked: ['It has a crack, but the sweets are fine!', 'Oh, a crack! Never mind.'] };
/** For tests/deep_print.mjs. */
export const sample = (level, grade, rnd) => plan(level, grade).flatMap((pool, i, a) => (pool === a[i - 1] ? [] : pool)).map((f) => { const q = makeOrder(f.id, rnd); return { id: q.id, ask: q.text, answer: answerOf(q) }; });
export const answerOf = (q) => COLOURS.map((c, k) => (q.never[k] ? `NO ${c}` : q.want[k] ? `${q.want[k]} ${c}` : '')).filter(Boolean).join(', ');

// ---------------------------------------------------------------- the tray
const SIZE = N * N, ALL = Array.from({ length: SIZE }, (_, i) => i), row = (i) => Math.floor(i / N), col = (i) => i % N;
export const newTray = (rnd = Math.random) => ({ b: newBoard(rnd), s: new Array(SIZE).fill('') });
/** The specials a level can make: with four or more in a line, and with an L or a T. */
export const TOOLS = [{ line: false, bend: '' }, { line: true, bend: 'line' }, { line: true, bend: 'wrap' }];
/** The cells a special clears. */
export const reach = (i, spec) => ALL.filter((j) => (spec === 'row' ? row(j) === row(i) : spec === 'col' ? col(j) === col(i) : Math.abs(row(j) - row(i)) < 2 && Math.abs(col(j) - col(i)) < 2));
const change = (t, a, b) => { for (const x of [t.b, t.s]) [x[a], x[b]] = [x[b], x[a]]; };
const lineOf = (cells) => (cells.every((i) => row(i) === row(cells[0])) || new Set(cells.map(row)).size < new Set(cells.map(col)).size ? 'row' : 'col');
/** Swaps two neighbours. False (and nothing changed) when no three meet; two specials can always be swapped. */
export function trySwap(t, a, b) { if (!adjacent(a, b)) return false; const pair = !!t.s[a] && !!t.s[b]; change(t, a, b); if (pair || matches(t.b).size) return true; change(t, a, b); return false; }
/** What bursts now, or null. moved: the two cells of the child's own swap (left out in a chain). Changes nothing. Gives { groups, hit: the cells,
 *  made: [{ i, kind, spec }] the new specials (their sweet counts too), blasts: [{ i, spec }], count: how many of each colour }. */
export function burstOf(t, level, moved = null) {
  const gs = groups(t.b), pair = !!moved && !!t.s[moved[0]] && !!t.s[moved[1]], tool = TOOLS[Math.min(level, TOOLS.length) - 1]; if (!gs.length && !pair) return null;
  const hit = new Set(gs.flatMap((g) => g.cells)), made = [], blasts = [], fired = new Set(), queue = [];
  if (tool.line) for (const g of gs) { const free = g.cells.filter((i) => !t.s[i]); if (g.cells.length < 4 || !free.length) continue; const at = moved ? moved.find((i) => free.includes(i)) : undefined; made.push({ i: at === undefined ? free[Math.floor(free.length / 2)] : at, kind: g.kind, spec: g.shape === 'L' && tool.bend === 'wrap' ? 'wrap' : lineOf(g.cells) }); }
  const add = (i) => { hit.add(i); if (t.s[i] && !fired.has(i)) { fired.add(i); queue.push(i); } }, fire = (i, spec) => { blasts.push({ i, spec }); reach(i, spec).forEach(add); };
  if (pair) { const [a, b] = moved, lines = t.s[a] !== 'wrap' && t.s[b] !== 'wrap'; fired.add(a); fired.add(b); hit.add(a); hit.add(b); fire(b, lines ? 'row' : t.s[b]); fire(b, lines ? 'col' : t.s[a] === t.s[b] ? 'row' : t.s[a]); }
  [...hit].forEach(add); while (queue.length) { const i = queue.shift(); fire(i, t.s[i]); }
  const count = new Array(KINDS).fill(0); for (const i of hit) count[t.b[i]] += 1; return { groups: gs, hit, made, blasts, count };
}
/** Takes the burst sweets away, puts the new specials down, lets everything fall. Gives back how many rows each cell's sweet fell. never: the colours
 *  nobody may burst come down more rarely, or the tray would slowly fill with them. */
export function settle(t, burst, rnd = Math.random, never = null) {
  const fresh = () => { const k = Math.floor(rnd() * KINDS) % KINDS; return never && never[k] && rnd() < 0.6 ? Math.floor(rnd() * KINDS) % KINDS : k; };
  const fall = new Array(SIZE).fill(0), keep = new Set(burst.made.map((m) => m.i)); for (const i of burst.hit) if (!keep.has(i)) { t.b[i] = -1; t.s[i] = ''; } for (const m of burst.made) t.s[m.i] = m.spec;
  for (let c = 0; c < N; c++) {
    let w = N - 1; for (let r = N - 1; r >= 0; r--) { const i = r * N + c, j = w * N + c, k = t.b[i], s = t.s[i]; if (k < 0) continue; t.b[i] = -1; t.s[i] = ''; t.b[j] = k; t.s[j] = s; fall[j] = w - r; w--; }
    const empty = w + 1; for (; w >= 0; w--) { const j = w * N + c; t.b[j] = fresh(); t.s[j] = ''; fall[j] = empty; }
  }
  return fall;
}
/** The tray is shaken: the same sweets in other places, no three together, at least one move that breaks nothing. The two lists stay the same objects. */
export function shake(t, rnd = Math.random, never = null) {
  for (let k = 0; k < 60; k++) { const order = mixed(ALL, rnd), b = order.map((i) => t.b[i]), s = order.map((i) => t.s[i]);
    for (let n = 0; n < 40; n++) { const bad = [...matches(b)]; if (!bad.length) break; const i = pickOf(bad, rnd), j = Math.floor(rnd() * SIZE) % SIZE; [b[i], b[j]] = [b[j], b[i]]; [s[i], s[j]] = [s[j], s[i]]; }
    if (!matches(b).size && canMove({ b, s }, never)) { b.forEach((v, i) => { t.b[i] = v; }); s.forEach((v, i) => { t.s[i] = v; }); return t; } }
  newBoard(rnd).forEach((v, i) => { t.b[i] = v; }); return t;
}
/** Is there a swap (with never: one that does not burst such a colour)? */
export const canMove = (t, never = null) => (never && never.some(Boolean) ? swaps(t, 1).some((m) => !never.some((x, k) => x && m.x.count[k])) : hasMove(t.b) || ALL.some((i) => t.s[i] && ((col(i) < N - 1 && t.s[i + 1]) || (i + N < SIZE && t.s[i + N]))));
/** Every swap that does something: [{ a, b, x: what would burst }]. */
export function swaps(t, level) { const out = []; for (const i of ALL) for (const j of [i + 1, i + N]) { if (j >= SIZE || !adjacent(i, j)) continue; if (trySwap(t, i, j)) { out.push({ a: i, b: j, x: burstOf(t, level, [j, i]) }); change(t, i, j); } } return out; }
/** A swap worth showing to a child who has been looking for a long time: one that helps the jar and breaks nothing; null when there is none. */
export function advise(t, level, need, never) { const list = swaps(t, level).filter((m) => !never.some((x, k) => x && m.x.count[k])), good = list.filter((m) => m.x.count.some((c, k) => c && need[k] > 0)); return good[0] || list[0] || null; }
/** A tray where one swap makes a line of four (level 2) or an L (level 3) of red: for the first try. Gives { t, a, b }: swap a and b. */
export function readyTray(level, rnd = Math.random) {
  const at = (r, c) => r * N + c, red = level === 2 ? [at(3, 1), at(3, 2), at(3, 4), at(2, 3)] : [at(3, 1), at(3, 2), at(4, 3), at(5, 3), at(2, 3)];
  for (;;) { const t = newTray(rnd); for (const i of red) t.b[i] = 0; if (t.b[at(3, 3)] === 0) t.b[at(3, 3)] = 4; if (matches(t.b).size) continue; change(t, at(2, 3), at(3, 3)); const x = burstOf(t, level, [at(3, 3), at(2, 3)]); change(t, at(2, 3), at(3, 3)); if (x && x.made.length === 1 && x.made[0].kind === 0 && x.groups.length === 1 && x.hit.size === (level === 2 ? 4 : 5)) return { t, a: at(2, 3), b: at(3, 3) }; }
}
