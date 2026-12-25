// (22/12, turn 142) Bazaar Bargain, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.14), levels 1-3. Pure rules and sentences; the board is
// ui/deep/bazaar.js. A visit has 8 tasks. A customer says what she wants, the child fills the TRAY from the six goods on the stall; then the customer
// pays with a note, often with a wish ("Keep one gold for yourself!"), and the child counts the CHANGE out of 1, 2, 5, 10 and 20. There are no
// answer buttons. Right at the first try = one point; after a mistake the customer names the words that decided, and it can be mended for record points.
//
// THE SENTENCES: every way of ordering is a FRAME: all(r) lists orders { text, want: { apple: 2 }, parts } for the goods on the stall. A part is a good that
// is named: how many are right (n, 0 for a lure), the words that decide it (mark) and what the customer says when it was wrong (line). After the
// warm-up no order can be done by taking each good that is named with the number in front of it.
// LEVEL 2: two mornings; the news says which three of six goods the town will want, and which of them will sell best. LEVEL 3: every basket holds only
// so many; the order says what to do when something is sold out ("Sorry!" can be the right answer), and at noon the child reads the notes of the
// customers and orders two goods. LEVELS 4-6 (23/12): the last part of this file, "the last levels"; their board is lateGame of ui/deep/bazaar.js.
import { GOODS, numberWord } from '../landgames.js';

export const TITLE = 'Bazaar Bargain', TASKS = 8, NEED = 6, COINS = [1, 2, 5, 10, 20], NOTES = [5, 10, 20, 50], MOST = 8, FULL = 6, THRIFT = 4;
export { GOODS, numberWord };
/** Record points: a task right the first time, a mended one, one that comes back, the fewest coins, the best seller, the note orders at noon. */
export const PAY = { right: 10, mended: 5, once: 5, thrift: 3, star: 10, noon: 15, tip: 2 };
const GOAL = 'Đúng 6 trên 8 lượt ngay lần đầu', CLEAN = 'Đúng cả 8 lượt ngay lần đầu';
export const LEVELS = [
  { en: 'The first day', vi: 'Ngày đầu bán hàng', goal: GOAL, clean: CLEAN, skill: 'Thối 4 lần bằng ít đồng xu nhất',
    idea: { en: 'Read to the end, fill the tray, then count the change. Some people have a wish!', vi: 'Lấy đúng món khách mua, rồi đếm tiền thối. Có khách nhờ thêm một điều về tiền thối đấy.' } },
  { en: 'The morning news', vi: 'Tin buổi sáng', goal: GOAL, clean: CLEAN, skill: 'Đặt sao đúng món bán chạy, cả 2 sáng',
    idea: { en: 'The news is always true. Read it first: what will people buy today?', vi: 'Đọc báo rồi mới chọn 3 món để bán. Đặt ngôi sao lên món sẽ bán chạy nhất.' } },
  { en: 'Sold out!', vi: 'Hết hàng rồi!', goal: GOAL, clean: CLEAN, skill: 'Đọc giấy nhắn, đặt đúng 2 loại hàng',
    idea: { en: 'If you have not got any oranges, what does he want? Look at your baskets!', vi: 'Mỗi giỏ chỉ còn vài món. Câu có "if" cho biết khách muốn gì khi hết hàng.' } },
  { en: 'The hagglers', vi: 'Khách mặc cả', goal: GOAL, clean: CLEAN, skill: 'Đấu giá: bán đèn thần cho người trả cao nhất',
    idea: { en: 'You set the price! Ask for all that he can pay. Is it too little for Layla? Say sorry.', vi: 'Con ra giá đúng số NHIỀU NHẤT khách trả được. Lỗ vốn thì nói "Sorry!".' } },
  { en: 'The lost word', vi: 'Khách quên tên món hàng', goal: GOAL, clean: CLEAN, skill: 'Tả đúng cả 2 món cho em trai cô Layla',
    idea: { en: 'He does not know the word! Which thing does he mean? If you are not sure, ask him.', vi: 'Khách quên tên món, chỉ tả thôi. Còn 2 món đều khớp thì hỏi thêm.' } },
  { en: "The Sultan's feast", vi: 'Đại tiệc của nhà vua', goal: GOAL, clean: CLEAN, skill: 'Tặng nhà vua đúng món quà ngài thích',
    idea: { en: 'The cook needs a whole feast, and then he wants to haggle. Listen to the old man, too!', vi: 'Bán trọn bữa tiệc 4 phần rồi mặc cả. Nhớ kỹ lời ông cụ kể nhé!' } },
];
export const HELPER = { en: 'I will underline the important words, and the pencil is free.', vi: 'Cô Layla gạch chân những chữ quan trọng, còn bút chì thì dùng miễn phí. Con có muốn cô giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'grandchildren:các cháu (của ông bà)|plenty:rất nhiều|definitely:chắc chắn|scene:cảnh phim|couple:một đôi, hai cái|pies:bánh nướng có nhân|whatever:bất cứ điều gì|nowadays:ngày nay|afterwards:sau đó|indoors:ở trong nhà|sum:tổng số tiền|possible:có thể được|needn\'t:không cần|sold:đã bán (sold out: hết hàng)|tray:cái khay|unless:trừ khi|otherwise:nếu không thì|whichever:cái nào cũng được, miễn là|altogether:tổng cộng|fewer:ít hơn|twice:hai lần, gấp đôi|neither:không cái nào trong hai|nor:cũng không|fuller:đầy hơn|shopkeeper:người bán hàng|haven\'t:chưa có, không có|provided:miễn là, với điều kiện|forgive:tha thứ|storeroom:nhà kho, phòng chứa hàng|pity:điều đáng tiếc|seventeen:mười bảy|eighteen:mười tám|nineteen:mười chín|haggle:mặc cả|hagglers:người hay mặc cả|afford:đủ tiền mua|limit:giới hạn, mức cao nhất|sultan:vua (ở xứ sa mạc)|feast:bữa tiệc lớn|musicians:nhạc công|auction:cuộc đấu giá|lent:đã cho mượn|deal:thoả thuận mua bán|describe:tả lại|halfway:ở giữa đường, ở giữa|earrings:hoa tai';
export const NAMES = ['Layla'];

// ---------------------------------------------------------------- small helpers
const pickOf = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length], up = (s) => s[0].toUpperCase() + s.slice(1), W = numberWord;
export const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
export const good = (en) => GOODS.find((g) => g.en === en);
const isFood = (g) => !['basket', 'candle', 'teapot'].includes(g.en), KIND = { 'loaf of bread': 'bread', fish: 'fish' }, SMALL = ['apple', 'egg', 'carrot', 'orange', 'lemon'], isSmall = (g) => SMALL.includes(g.en), mass = (g) => !!KIND[g.en];
/** 'an egg'; 'an egg' or 'three eggs'; the word for the whole kind: 'eggs', 'bread'. */
const one = (g) => (/^[aeiou]/.test(g.en) ? 'an ' : 'a ') + g.en;
export const some = (n, g) => (n === 1 ? one(g) : `${W(n)} ${g.pl}`), kind = (g) => KIND[g.en] || g.pl;
/** A good that is named in the order: n of it are right (0: a lure). */
const part = (g, n, mark, line = '') => ({ id: g.en, n, mark, line: line || `I said "${mark}".` }), plain = (g, n) => part(g, n, some(n, g));
const wants = (parts) => Object.fromEntries(parts.filter((p) => p.n > 0).map((p) => [p.id, p.n]));
/** What a tray costs. */
export const totalOf = (want) => Object.entries(want).reduce((s, [k, n]) => s + good(k).price * n, 0);
export const bandOf = (grade) => (grade >= 8 ? 'B' : 'A');
/** Nobody buys five teapots: the most that people ask for, also when they talk about their sister. */
const CAP = { teapot: 2, basket: 2, cake: 3, melon: 3, fish: 4 }, capOf = (g) => CAP[g.en] || MOST, NUMS = Array.from({ length: 12 }, (_, i) => W(i));
const natural = (text, want) => GOODS.every((g) => (want[g.en] || 0) <= capOf(g) && NUMS.every((w, k) => k <= capOf(g) || !text.toLowerCase().includes(`${w} ${g.pl}`)));
/** Prices a child can count with: one note of twenty is enough, in grades 8 and 9 also a note of fifty that is nearly used up. */
export const fairPrice = (total, grade) => total <= 19 || (grade >= 8 && total >= 32 && total <= 47);

// ---------------------------------------------------------------- the orders of levels 1 and 2
// make(r) → [text, parts], or null when these goods do not suit the sentence. r.x, r.y, r.w: goods to buy, r.z, r.v: others (lures), r.n(a, b): a number.
// part: warm, twist, final. bands: A = grades 6 and 7, B = 8 and 9 (left out: both). who: the faces that may say it (kid, grown, or looks of ui/art/kit.js).
export const FRAMES = [
  { id: 'w1', level: 1, part: 'warm', make: ({ x, y, n }) => { const k = n(2, 4), j = n(1, 3); return [`${up(some(k, x))} and ${some(j, y)}, please.`, [plain(x, k), plain(y, j)]]; } },
  { id: 'w2', level: 1, part: 'warm', bands: 'A', make: ({ x, y, n }) => { const k = n(2, 4), j = n(1, 3); return [`Good morning! Can I have ${some(k, x)} and ${some(j, y)}, please?`, [plain(x, k), plain(y, j)]]; } },
  { id: 'w3', level: 1, part: 'warm', bands: 'B', make: ({ x, y, n }) => { const k = n(2, 4), j = n(1, 3); return [`Hello! Could you give me ${some(k, x)} and ${some(j, y)}, please?`, [plain(x, k), plain(y, j)]]; } },
  { id: 'w4', level: 1, part: 'warm', make: ({ x, y, n }) => { const k = n(2, 4); return [`I'd like ${some(k, x)}, please, and ${one(y)} too. Thank you!`, [plain(x, k), plain(y, 1)]]; } },
  // level 1, grades 6 and 7
  { id: 'a1', level: 1, part: 'twist', bands: 'A', make: ({ x, y, z, n }) => { const k = n(2, 4); return [`${up(some(k, x))} and ${one(y)}, please. I don't need ${one(z)} today.`, [plain(x, k), plain(y, 1), part(z, 0, `don't need ${one(z)}`)]]; } },
  { id: 'a2', level: 1, part: 'twist', bands: 'A', make: ({ x, y, z, n }) => { if (!isFood(z)) return null; const k = n(2, 4), j = n(1, 2); return [`I've got lots of ${kind(z)} at home, so just ${some(k, x)} and ${some(j, y)}, please.`, [plain(x, k), plain(y, j), part(z, 0, 'at home', `I've got lots of ${kind(z)} at home!`)]]; } },
  { id: 'a3', level: 1, part: 'twist', bands: 'A', make: ({ x, y, n }) => { const k = n(3, 5), j = n(1, k - 1); return [`My sister bought ${some(k, x)} here, but I only want ${W(j)}. And ${one(y)}, please!`, [part(x, j, `I only want ${W(j)}`), plain(y, 1)]]; } },
  { id: 'a4', level: 1, part: 'twist', bands: 'A', make: ({ x, n }) => { if (!isFood(x)) return null; const k = n(3, 5); return [`There are ${W(k)} of us, and everybody wants ${one(x)}, please!`, [part(x, k, `There are ${W(k)} of us`, 'Everybody wants one, not only me!')]]; } },
  { id: 'a5', level: 1, part: 'twist', bands: 'A', who: 'grown', make: ({ x, n }) => { const k = n(4, 6), j = n(1, k - 2); return [`I need ${some(k, x)}, but I've already got ${W(j)}. Can you sell me the rest?`, [part(x, k - j, `I've already got ${W(j)}`)]]; } },
  { id: 'a6', level: 1, part: 'twist', bands: 'A', make: ({ x, n }) => { if (!isFood(x)) return null; const k = n(2, 4), who = ['apple', 'carrot'].includes(x.en) ? 'horse' : 'friends'; return [`${up(one(x))} for me, please, and ${W(k)} for my ${who}!`, [part(x, k + 1, `${W(k)} for my ${who}`, `One is for me, and ${W(k)} are for my ${who}!`)]]; } },
  { id: 'a7', level: 1, part: 'twist', bands: 'A', make: ({ x, y, z, n }) => { const k = n(2, 4); return [`The ${kind(z)} look${mass(z) ? 's' : ''} lovely, but not today, thank you. ${up(some(k, x))} and ${one(y)}, please!`, [plain(x, k), plain(y, 1), part(z, 0, 'not today')]]; } },
  { id: 'a8', level: 1, part: 'twist', bands: 'A', make: ({ x, y, n }) => { const k = n(2, 4); return [`I'd like ${some(k, x)} and the same number of ${y.pl}, please.`, [plain(x, k), part(y, k, `the same number of ${y.pl}`)]]; } },
  { id: 'a9', level: 1, part: 'twist', bands: 'A', make: ({ x, z, n }) => { if (z.price < 5 || x.price >= z.price) return null; const k = n(2, 4); return [`How much is ${one(z)}? ${up(W(z.price))} gold? Oh, that's too much for me! Just ${some(k, x)}, please.`, [plain(x, k), part(z, 0, 'too much for me')]]; } },
  { id: 'a10', level: 1, part: 'final', bands: 'A', make: ({ x, y, w, z, n }) => { const k = n(2, 4), j = n(1, 3), i = n(1, 2); return [`We're having a party! ${up(some(k, x))}, ${some(j, y)} and ${some(i, w)}, please, but no ${kind(z)}!`, [plain(x, k), plain(y, j), plain(w, i), part(z, 0, `no ${kind(z)}`)]]; } },
  { id: 'a11', level: 1, part: 'final', bands: 'A', make: ({ x, y, w, n }) => { if (mass(w)) return null; const k = n(2, 4), j = n(1, 2), i = n(2, 3), m = `but I do: ${W(i)}, please`; return [`My grandma wants ${some(k, x)} and ${some(j, y)}. She doesn't want any ${w.pl}, ${m}!`, [plain(x, k), plain(y, j), part(w, i, m, `The ${w.pl} are for me, not for my grandma!`)]]; } },
  { id: 'a12', level: 1, part: 'final', bands: 'A', who: 'kid', make: ({ x, y, z, n }) => { const k = n(2, 3), j = n(2, 3); return [`My mum wants ${some(k, x)}, my dad wants ${W(j)}, and I want ${one(y)}. My brother doesn't want any ${kind(z)}!`, [part(x, k + j, `my dad wants ${W(j)}`, `My mum and my dad both want ${kind(x)}!`), plain(y, 1), part(z, 0, "doesn't want")]]; } },
  // level 1, grades 8 and 9
  { id: 'b1', level: 1, part: 'twist', bands: 'B', make: ({ x, y, n }) => { const k = n(2, 4), m = `as many ${y.pl} as ${x.pl}`; return [`I'd like ${m}, and ${some(k, x)} will be enough.`, [plain(x, k), part(y, k, m)]]; } },
  { id: 'b2', level: 1, part: 'twist', bands: 'B', make: ({ x, y, n }) => { const k = n(2, 3), m = `twice as many ${y.pl}`; return [`${up(some(k, x))}, please, and ${m}. That should be enough.`, [plain(x, k), part(y, k * 2, m)]]; } },
  { id: 'b3', level: 1, part: 'twist', bands: 'B', who: 'grown', make: ({ x, y, z, n }) => { if (isFood(z) || z.en === 'candle') return null; const k = n(2, 4), j = n(1, 2); return [`I was going to buy ${one(z)}, but my old one is still fine. Just ${some(k, x)} and ${some(j, y)}, please.`, [plain(x, k), plain(y, j), part(z, 0, 'I was going to', 'I was going to buy one, but then I didn\'t!')]]; } },
  { id: 'b4', level: 1, part: 'twist', bands: 'B', who: 'grown', make: ({ x, y, n }) => { const k = n(4, 7), j = n(2, k - 1); return [`I need ${some(k, x)} altogether, but I've already got ${W(j)}. I'll take the rest, and ${one(y)}, please.`, [part(x, k - j, `I've already got ${W(j)}`), plain(y, 1)]]; } },
  { id: 'b5', level: 1, part: 'twist', bands: 'B', make: ({ x, y, z, n }) => { if (!isFood(z)) return null; const k = n(2, 4), j = n(1, 2); return [`Everyone tells me to try the ${kind(z)}, but I'd rather have ${some(k, x)} and ${some(j, y)}.`, [plain(x, k), plain(y, j), part(z, 0, "I'd rather have")]]; } },
  { id: 'b6', level: 1, part: 'twist', bands: 'B', make: ({ x, y, z, v, n }) => { const k = n(2, 4), m = `Neither ${kind(z)} nor ${kind(v)}`; return [`${m} today, thank you. Just ${some(k, x)} and ${one(y)}, please.`, [plain(x, k), plain(y, 1), part(z, 0, m), part(v, 0, m)]]; } },
  { id: 'b7', level: 1, part: 'twist', bands: 'B', make: ({ x, y, n }) => { if (mass(x)) return null; const more = n(0, 1), k = n(2, 5), m = `one ${more ? 'more' : 'fewer'} than she did`; return [`My sister bought ${some(k, x)} here. I need ${m}. And ${one(y)}, please!`, [part(x, more ? k + 1 : k - 1, m), plain(y, 1)]]; } },
  { id: 'b8', level: 1, part: 'twist', bands: 'B', make: ({ x, y, n }) => { const k = n(4, 6), j = n(2, 3); return [`If I had a bigger bag, I'd take ${some(k, x)}. I haven't, so ${W(j)} will have to do. And ${one(y)}, please.`, [part(x, j, `${W(j)} will have to do`), plain(y, 1)]]; } },
  { id: 'b9', level: 1, part: 'twist', bands: 'B', who: ['grandma', 'grandpa', 'fisher'], make: ({ x, y, n }) => { if (!isFood(x)) return null; const k = n(3, 6); return [`I've got ${W(k)} grandchildren. ${up(one(x))} for each of them, please, and ${one(y)} for me.`, [part(x, k, `${W(k)} grandchildren`, `I've got ${W(k)} of them, remember?`), plain(y, 1)]]; } },
  { id: 'b10', level: 1, part: 'twist', bands: 'B', make: ({ x, n }) => { if (!isSmall(x)) return null; const k = n(2, 3); return [`My recipe says ${some(k, x)}, but I'm cooking for twice as many people. How many is that? I'll take them!`, [part(x, k * 2, 'twice as many people')]]; } },
  { id: 'b11', level: 1, part: 'final', bands: 'B', make: ({ x, y, n }) => { const k = n(2, 3), j = n(1, 2); return [`I'm shopping for two families. One needs ${some(k, x)} and ${some(j, y)}. The other one needs the same, but without the ${j === 1 && !mass(y) ? y.en : kind(y)}.`, [part(x, k * 2, 'the same', `Both families need ${kind(x)}!`), part(y, j, 'but without the', `Only the first family wants ${kind(y)}.`)]]; } },
  { id: 'b12', level: 1, part: 'final', bands: 'B', make: ({ x, y, z, n }) => { if (mass(y)) return null; const k = n(2, 4), j = n(1, 2), i = n(1, 2), m = `${W(i)} more ${i === 1 ? y.en : y.pl} for myself`; return [`My neighbour needs ${some(k, x)} and ${some(j, y)}. I'd like ${m}, too. No ${kind(z)}, though!`, [plain(x, k), part(y, j + i, m), part(z, 0, `No ${kind(z)}`)]]; } },
  { id: 'b13', level: 1, part: 'final', bands: 'B', make: ({ x, y, w, z }) => { if (!isFood(z)) return null; const k = 2, m = `the same number of ${y.pl}`, q = `twice as many ${w.pl}`; return [`${up(some(k, x))}, please, ${m} and ${q}. I've got plenty of ${kind(z)}, so none of ${mass(z) ? 'that' : 'those'}.`, [plain(x, k), part(y, k, m), part(w, k * 2, q), part(z, 0, 'plenty of', `I've got plenty of ${kind(z)} at home!`)]]; } },
  // level 2: they need the things of the day for something
  { id: 'd1', level: 2, part: 'twist', bands: 'A', who: 'grown', make: ({ x, z, n }) => { if (x.en !== 'candle' || z.en !== 'cake') return null; const k = n(4, 7); return [`My son is ${W(k)} today. His cake is ready, but I need a candle for every year!`, [part(x, k, `is ${W(k)} today`, 'One candle for every year, please!'), part(z, 0, 'is ready', 'The cake is ready. I only need candles!')]]; } },
  { id: 'd2', level: 2, part: 'twist', bands: 'A', make: ({ x, y, n }) => { if (!isFood(x) && x.en !== 'candle') return null; const k = n(2, 3), j = n(1, 2); return [`I need ${some(k, x)} today and ${W(j)} more for tomorrow. I'll take them all now, with ${one(y)}, please.`, [part(x, k + j, `${W(j)} more for tomorrow`), plain(y, 1)]]; } },
  { id: 'e1', level: 2, part: 'twist', bands: 'B', make: ({ x, y, n }) => { if (!isSmall(x)) return null; const k = n(2, 3); return [`I'm going to be away for ${W(k)} days, and I'll eat ${some(2, x)} a day. Give me enough, please, and ${one(y)}.`, [part(x, k * 2, `${some(2, x)} a day`), plain(y, 1)]]; } },
  { id: 'e2', level: 2, part: 'twist', bands: 'B', make: ({ x, y, z, n }) => { if (!isFood(x) || !isFood(z) || mass(x)) return null; const k = n(2, 4); return [`I used to buy ${kind(z)} here every week, but these days I prefer ${kind(x)}. I'll have ${W(k)}, please, and ${one(y)}.`, [part(x, k, `I'll have ${W(k)}`), plain(y, 1), part(z, 0, 'used to')]]; } },
];
export const frame = (id) => FRAMES.find((f) => f.id === id) || STOCK.find((f) => f.id === id);
const suits = (f, grade) => !f.bands || f.bands === bandOf(grade);

/** The marked words exactly as they stand in the sentence (a capital letter at the start). */
const asWritten = (text, parts) => parts.map((p) => { const i = text.toLowerCase().indexOf(p.mark.toLowerCase()); return i < 0 ? p : { ...p, mark: text.slice(i, i + p.mark.length) }; });
/** One order for the goods on the stall. o: { id: the frame, shelf: six goods, first: goods that should be bought (the news of the day), rnd,
 *  grade }. Returns { id, text, parts, want, total, who }, or null when the frame does not suit these goods. */
export function makeOrder({ id, shelf, first = [], rnd = Math.random, grade = 6 }) {
  const f = frame(id), n = (a, b) => a + Math.floor(rnd() * (b - a + 1)) % (b - a + 1);
  for (let k = 0; k < 400; k++) {
    const lead = mixed(shelf.filter((g) => first.includes(g.en)), rnd), rest = mixed(shelf.filter((g) => !first.includes(g.en)), rnd), list = k < 200 ? [...lead, ...rest] : mixed(shelf, rnd), [x, y, w, z, v] = list, r = { x, y, w, z, v, n };
    const made = f.make(r); if (!made) continue; const [text, parts] = made, want = wants(parts), total = totalOf(want); if (!fairPrice(total, grade) || !natural(text, want)) continue;
    return { id, text, parts: asWritten(text, parts), want, total, who: f.who || '' };
  }
  return null;
}
/** What is wrong with a tray (a list of goods): [{ kind: 'extra' | 'few' | 'many' | 'none', id, mark, line }], the most important first. */
export function check(q, tray) {
  const have = {}, out = []; for (const id of tray) have[id] = (have[id] || 0) + 1; const of = (id) => q.parts.find((p) => p.id === id);
  if (!tray.length && Object.keys(q.want).length) return [{ kind: 'none', id: '', mark: q.no ? q.no.mark : '', line: q.no ? q.no.line : 'But there is something for me here! Please read my order again.' }];
  for (const id of Object.keys(have)) if (!q.want[id]) { const p = of(id); out.push({ kind: 'extra', id, mark: p ? p.mark : '', line: p ? p.line : `Sorry, I didn't ask for ${kind(good(id))}.` }); }
  for (const [id, n] of Object.entries(q.want)) if ((have[id] || 0) !== n) { const p = of(id); out.push({ kind: (have[id] || 0) < n ? 'few' : 'many', id, mark: p.mark, line: p.line }); }
  return out;
}
/** The right tray in words: 'two eggs and a melon'. */
export const inWords = (want) => { const a = Object.entries(want).map(([k, n]) => some(n, good(k))); return !a.length ? 'nothing' : a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0]; };

// ---------------------------------------------------------------- level 3: only so many in each basket
// all(r) lists every order that is clear with today's baskets. r: { x, y, left(good), n, m } for all pairs of goods; hit: is the first wish possible?
// Only clear cases: a good is sold out, or there is enough of it (or the sentence itself says what to do when there is not enough).
const clear = (r) => !r.left(r.x) || r.left(r.x) >= r.n;
/** First x, else y. */
const either = (r, text, first, second) => { const hit = r.left(r.x) > 0; if (!clear(r) || r.left(r.y) < r.m || r.n < 2) return null; return { hit, text, parts: hit ? [part(r.x, r.n, first), part(r.y, 0, second, `Look, you have still got ${kind(r.x)}! I don't need ${kind(r.y)}.`)] : [part(r.y, r.m, second)] }; };
export const STOCK = [
  { id: 's1', part: 'warm', first: true, both: true, make: (r) => either(r, `I'd like ${some(r.n, r.x)}. If you haven't got any ${kind(r.x)}, give me ${some(r.m, r.y)}, please.`, `I'd like ${some(r.n, r.x)}`, `If you haven't got any ${kind(r.x)}, give me ${some(r.m, r.y)}`) },
  { id: 's2', part: 'warm', first: true, bands: 'A', make: (r) => either(r, `${up(some(r.n, r.x))}, please. If they are sold out, I'll take ${some(r.m, r.y)}.`, some(r.n, r.x), `If they are sold out, I'll take ${some(r.m, r.y)}`) },
  { id: 's3', part: 'twist', first: true, bands: 'A', make: (r) => either(r, `Give me ${some(r.m, r.y)}, but only if you haven't got any ${kind(r.x)}. If you have, I want ${some(r.n, r.x)}!`, `If you have, I want ${some(r.n, r.x)}`, `only if you haven't got any ${kind(r.x)}`) },
  { id: 's4', part: 'twist', bands: 'A', make: (r) => (r.left(r.x) < 2 || mass(r.x) || r.n !== 2 || r.m !== 1 || !r.left(r.y) ? null : { hit: true, text: `How many ${r.x.pl} have you got? I'll take all of them! But no ${kind(r.y)}, please.`, parts: [part(r.x, r.left(r.x), 'all of them'), part(r.y, 0, `no ${kind(r.y)}`)] }) },
  { id: 's5', part: 'twist', bands: 'A', make: (r) => (!clear(r) || r.n < 2 || r.m !== 1 ? null : { hit: r.left(r.x) > 0, text: `Have you got ${some(r.n, r.x)}? If not, that's all right: I don't want anything else.`, parts: r.left(r.x) ? [part(r.x, r.n, some(r.n, r.x))] : [], other: { mark: "I don't want anything else", line: 'No, thank you! I don\'t want anything else.' }, no: { mark: some(r.n, r.x), line: `But I can see ${kind(r.x)} in your basket!` } }) },
  { id: 's6', part: 'twist', bands: 'A', make: (r) => { const h = r.left(r.x) > r.n; return !r.left(r.x) || r.n < 2 || r.m !== 1 || mass(r.x) ? null : { hit: h, text: `If you've got more than ${some(r.n, r.x)}, I'd like ${W(r.n)}. If not, just one, please.`, parts: [part(r.x, h ? r.n : 1, h ? `more than ${some(r.n, r.x)}` : 'If not, just one', `Count your ${r.x.pl}! Are there more than ${W(r.n)}?`)] }; } },
  { id: 's7', part: 'twist', bands: 'A', make: (r) => (r.left(r.x) < 3 || mass(r.x) || r.n !== 2 || r.m !== 1 ? null : { hit: true, text: `Give me all your ${r.x.pl}, please, but leave one for my friend. She is coming later.`, parts: [part(r.x, r.left(r.x) - 1, 'leave one for my friend')] }) },
  { id: 's8', part: 'twist', bands: 'A', make: (r) => { const a = r.left(r.x), b = r.left(r.y); return r.n !== 2 || r.m !== 1 || a === b || Math.max(a, b) < 2 || mass(r.x) || mass(r.y) ? null : { hit: true, text: `Are there more ${r.x.pl} or more ${r.y.pl} in your baskets? Give me two from the fuller one!`, parts: [[r.x, a > b], [r.y, b > a]].map(([g, y]) => part(g, y ? 2 : 0, 'the fuller one', 'Look at both baskets again. Which one is fuller?')) }; } },
  { id: 's9', part: 'final', first: true, bands: 'A', three: true, make: (r) => { const e = either(r, `${up(some(r.k, r.w))}, please. And have you got any ${kind(r.x)}? If you have, I want ${W(r.n)}. If you haven't, ${some(r.m, r.y)}.`, `If you have, I want ${W(r.n)}`, `If you haven't, ${some(r.m, r.y)}`); if (!e || r.left(r.w) < r.k) return null; e.parts.push(plain(r.w, r.k)); return e; } },
  { id: 't1', part: 'warm', first: true, bands: 'B', make: (r) => (mass(r.x) ? null : either(r, `Unless the ${r.x.pl} are sold out, I'd like ${W(r.n)}. If they are, ${some(r.m, r.y)} will do.`, `Unless the ${r.x.pl} are sold out`, `If they are, ${some(r.m, r.y)} will do`)) },
  { id: 't2', part: 'twist', bands: 'B', make: (r) => { const h = r.left(r.x) >= r.n; return !r.left(r.x) || r.n < 3 || r.m !== 1 || mass(r.x) ? null : { hit: h, text: `As long as you've got at least ${some(r.n, r.x)} left, I'll take ${W(r.n)}. Otherwise, I won't need any.`, parts: [part(r.x, h ? r.n : 0, h ? `at least ${some(r.n, r.x)}` : "Otherwise, I won't need any", `Count your ${r.x.pl}, please. Are there at least ${W(r.n)}?`)], no: { mark: `at least ${some(r.n, r.x)}`, line: `Count your ${r.x.pl} again. I think there are enough!` } }; } },
  { id: 't3', part: 'twist', first: true, bands: 'B', make: (r) => { const h = r.left(r.x) >= r.n; return r.n < 2 || r.left(r.y) < r.m || mass(r.x) ? null : { hit: h, text: `I only want ${r.x.pl} if you can give me ${W(r.n)}. If you can't, I'd rather have ${some(r.m, r.y)}.`, parts: h ? [part(r.x, r.n, `if you can give me ${W(r.n)}`), part(r.y, 0, `I'd rather have ${some(r.m, r.y)}`, `Look, there are enough ${r.x.pl}!`)] : [part(r.x, 0, `if you can give me ${W(r.n)}`, `Count your ${r.x.pl} again. Are there ${W(r.n)}?`), part(r.y, r.m, `If you can't, I'd rather have ${some(r.m, r.y)}`)] }; } },
  { id: 't4', part: 'twist', bands: 'B', make: (r) => { const a = r.left(r.x), b = r.left(r.y), m = "whichever you've got more of"; return r.n !== 2 || r.m !== 1 || a === b || Math.max(a, b) < 2 ? null : { hit: true, text: `I'd like two ${r.x.pl} or two ${r.y.pl}, ${m}.`, parts: [[r.x, a > b], [r.y, b > a]].map(([g, y]) => part(g, y ? 2 : 0, m)) }; } },
  { id: 't5', part: 'twist', bands: 'B', make: (r) => (r.left(r.x) < 3 || mass(r.x) || r.n !== 2 || r.m !== 1 ? null : { hit: true, text: `I'll take all the ${r.x.pl} except one. Somebody else may need it.`, parts: [part(r.x, r.left(r.x) - 1, 'except one')] }) },
  { id: 't6', part: 'twist', bands: 'B', make: (r) => (r.n < 2 || r.m !== 1 || r.left(r.x) < r.n || !r.left(r.y) ? null : { hit: true, text: `Even if you've still got some ${kind(r.y)}, don't give me any. All I need is ${some(r.n, r.x)}.`, parts: [part(r.x, r.n, `All I need is ${some(r.n, r.x)}`), part(r.y, 0, "don't give me any")] }) },
  { id: 't7', part: 'twist', bands: 'B', make: (r) => (r.n < 3 || r.m !== 1 || r.left(r.x) < 2 || r.left(r.x) === r.n ? null : { hit: r.left(r.x) > r.n, text: `I'll take ${some(r.n, r.x)}, or however many you've got left if there aren't enough.`, parts: [part(r.x, Math.min(r.n, r.left(r.x)), r.left(r.x) > r.n ? some(r.n, r.x) : "however many you've got left")] }) },
  { id: 't8', part: 'twist', first: true, bands: 'B', make: (r) => (mass(r.x) ? null : either(r, `${up(some(r.m, r.y))} will only do if the ${r.x.pl} are sold out. If they aren't, I'd much rather have ${W(r.n)} of those.`, `I'd much rather have ${W(r.n)} of those`, `if the ${r.x.pl} are sold out`)) },
  { id: 't9', part: 'final', first: true, bands: 'B', three: true, make: (r) => { const e = either(r, `I definitely need ${some(r.k, r.w)}. I'd also like ${some(r.n, r.x)}, unless they are sold out. In that case, ${some(r.m, r.y)} will be fine.`, `I'd also like ${some(r.n, r.x)}`, `In that case, ${some(r.m, r.y)} will be fine`); if (!e || r.left(r.w) < r.k) return null; e.parts.push(plain(r.w, r.k)); return e; } },
];
for (const f of STOCK) f.level = 3;
/** One order of level 3. o: { ids: frames to try in this order, left: { good: how many }, hit: should the first wish be possible, x: the good that is
 *  wanted first and n how many (the notes of noon), not: goods that are not named, rnd }. Every frame gives an order only when it is clear. */
export function makeStockOrder({ ids, left, hit = null, x = '', n = 0, not = [], rnd = Math.random, grade = 6 }) {
  const shelf = Object.keys(left).map(good), pool = shelf.filter((g) => g.en === x || !not.includes(g.en));
  for (const strict of [true, false]) for (const id of ids) {
    const f = frame(id), list = [];
    for (const gx of pool) { if (x && gx.en !== x) continue; for (const gy of pool) { if (gy === gx) continue; for (let a = 1; a <= 5; a++) { if (n ? a !== n : a > capOf(gx)) continue; for (let b = 1; b <= 3; b++) { const w = f.three ? pickOf(pool.filter((g) => g !== gx && g !== gy), rnd) : null, o = f.make({ x: gx, y: gy, w, k: 2, n: a, m: b, left: (g) => left[g.en] || 0 }); if (o && (!strict || hit === null || o.hit === hit)) list.push(o); } } } }
    const ok = list.filter((o) => { const w = wants(o.parts); return fairPrice(totalOf(w), grade) && natural(o.text, w); }); if (!ok.length) continue; const o = pickOf(ok, rnd), want = wants(o.parts), parts = o.other ? [...o.parts, ...shelf.filter((g) => !want[g.en]).map((g) => ({ id: g.en, n: 0, ...o.other }))] : o.parts;
    return { id, text: o.text, parts: asWritten(o.text, parts), want, total: totalOf(want), who: f.who || '', hit: o.hit, no: o.no };
  }
  return null;
}
/** How many of each good are in the baskets in the morning: one is sold out, one is nearly sold out. */
export const openStock = (shelf, rnd = Math.random) => { const n = mixed([0, 2, 3, 4, 5, 6], rnd); return Object.fromEntries(shelf.map((g, i) => [g.en, Math.min(n[i], capOf(g) + 1)])); };

// ---------------------------------------------------------------- level 3: the notes at noon
const NOTE = {
  A: { want: [(n, g) => `Please keep ${some(n, g)} for me!`, (n, g) => `I'm coming this afternoon for ${some(n, g)}.`, (n, g) => `I need ${some(n, g)} today. I'll come after work.`, (n, g) => `Can I have ${some(n, g)} at four o'clock?`], no: [(g) => `I've got enough ${kind(g)} now. Thank you!`, (g) => `Don't keep any ${kind(g)} for me today.`] },
  B: { want: [(n, g) => `I'll come round later for ${some(n, g)}.`, (n, g) => `Whatever happens, I must have ${some(n, g)} by this evening.`, (n, g) => `Would you mind keeping ${some(n, g)} for me?`, (n, g) => `I've promised my children ${some(n, g)}, so please keep them.`], no: [(g) => `I've changed my mind about the ${kind(g)}. I don't need any after all.`, (g) => `You needn't keep any ${kind(g)} for me any more.`] },
};
export const WRITERS = ['baker', 'captain', 'farmer', 'explorer', 'fisher', 'painter'], CART = 5, KINDS = 2;
/** Noon: the lunch crowd has bought a lot. Returns { left: the baskets now, notes: four of { who, text, id, n, need: not enough in the basket }, right: the
 *  two goods to order }. One note asks for something that is there, one says that somebody does NOT want a good that is sold out. */
export function makeNoon(shelf, grade, rnd = Math.random) {
  const [a, b, c, d, e, f] = mixed(shelf, rnd), T = NOTE[bandOf(grade)], say = mixed(T.want, rnd), who = mixed(WRITERS, rnd), n = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1)) % (hi - lo + 1), of = (g, lo, hi) => Math.min(capOf(g), n(lo, hi)), nb = of(b, 3, 4), nc = of(c, 2, 3);
  const note = (w, g, k, text, need) => ({ who: w, id: g.en, n: k, text, need }), na = of(a, 2, 4);
  return { left: { [a.en]: 0, [b.en]: n(0, 1), [c.en]: nc + n(1, 2), [d.en]: 0, [e.en]: n(3, 5), [f.en]: n(3, 5) }, right: [a.en, b.en],
    notes: mixed([note(who[0], a, na, say[0](na, a), true), note(who[1], b, nb, say[1](nb, b), true), note(who[2], c, nc, say[2](nc, c), false), note(who[3], d, 0, pickOf(T.no, rnd)(d), false)], rnd) };
}
/** Is this the right order for the cart? { ok, line, mark (words of a note), note }. */
export function checkNoon(noon, picked) {
  const bad = picked.find((id) => !noon.right.includes(id)); if (!bad) return { ok: true, line: 'Just what they need! My cart is on its way.', mark: '', note: -1 };
  const i = noon.notes.findIndex((q) => q.id === bad), q = noon.notes[i], all = kind(good(bad)); return { ok: false, note: i, mark: q ? (q.n ? some(q.n, good(bad)) : q.text) : '', line: !q ? `Nobody has asked for ${all}.` : q.n ? `We have still got enough ${all} for this note.` : `Look at this note: no ${all}!` };
}

// ---------------------------------------------------------------- level 2: the morning news
/** goods: what Layla can buy today; want: what the town will buy, star: what will sell best; why: the words of the news for each good that is named. */
export const NEWS = [
  { id: 'n1', pic: 'sun', bands: 'A', text: "It will be very hot today, too hot for tea. So nobody will buy a teapot. The school is having a picnic with apples and eggs. And everybody will want lemons for cold drinks!", goods: ['lemon', 'apple', 'egg', 'teapot', 'fish', 'candle'], star: 'lemon', why: { lemon: "everybody will want lemons", apple: 'a picnic with apples', egg: 'a picnic with apples and eggs', teapot: 'nobody will buy a teapot' } },
  { id: 'n2', pic: 'moon', bands: 'A', text: 'There will be no lights in the town tonight, so every house needs candles. The cook of the school is making carrot soup, and she needs some bread too. The fishermen are giving away fish, so nobody will buy it here.', goods: ['candle', 'carrot', 'loaf of bread', 'fish', 'teapot', 'orange'], star: 'candle', why: { candle: 'every house needs candles', carrot: 'is making carrot soup', 'loaf of bread': 'needs some bread', fish: 'nobody will buy it here' } },
  { id: 'n3', pic: 'gift', bands: 'A', text: "Two girls are six today. They don't like melons, but their mum needs a cake and some candles. And the baker is ill, so the whole town will come to you for bread!", goods: ['loaf of bread', 'cake', 'candle', 'melon', 'fish', 'basket'], star: 'loaf of bread', why: { 'loaf of bread': 'the whole town will come to you for bread', cake: 'needs a cake', candle: 'some candles', melon: "don't like melons" } },
  { id: 'n4', pic: 'boat', bands: 'A', text: 'A ship with two hundred sailors is coming. Sailors eat fish every day, so they are tired of it. They all love oranges! Some of them will buy eggs for breakfast, and a few will need a basket.', goods: ['orange', 'egg', 'basket', 'fish', 'candle', 'teapot'], star: 'orange', why: { orange: 'They all love oranges', egg: 'will buy eggs', basket: 'a few will need a basket', fish: 'they are tired of it' } },
  { id: 'n5', pic: 'heart', bands: 'A', text: "It's Grandma's Day! Nobody will buy candles: every grandma got candles last year. A few children will buy a melon, and some will buy a cake. But most of them want a teapot!", goods: ['teapot', 'cake', 'melon', 'candle', 'carrot', 'fish'], star: 'teapot', why: { teapot: "most of them want a teapot", cake: "some will buy a cake", melon: "will buy a melon", candle: 'Nobody will buy candles' } },
  { id: 'n6', pic: 'medal', bands: 'A', text: 'The big horse race is today! Horses like apples, but they like carrots even more. Every rider will buy lots of carrots. The riders need bread for lunch. Lemons make horses angry, so keep them away!', goods: ['carrot', 'apple', 'loaf of bread', 'lemon', 'teapot', 'candle'], star: 'carrot', why: { carrot: 'lots of carrots', apple: 'Horses like apples', 'loaf of bread': 'need bread', lemon: 'keep them away' } },
  { id: 'n7', pic: 'pot', bands: 'A', text: "Forty people are learning to make fruit salad today. Each of them needs one melon and five oranges. They don't need apples: the teacher has got a big box. The street cats are hungry, so a few people will buy fish for them.", goods: ['orange', 'melon', 'fish', 'apple', 'candle', 'teapot'], star: 'orange', why: { orange: 'five oranges', melon: 'one melon', fish: 'will buy fish', apple: "don't need apples" } },
  { id: 'n8', pic: 'cloud', bands: 'A', text: 'It will rain all day! People will stay at home and drink tea. Nearly every family wants a new teapot. Some will buy a cake or a candle for the dark evening. Nobody will have a picnic, so baskets will not sell.', goods: ['teapot', 'cake', 'candle', 'basket', 'fish', 'carrot'], star: 'teapot', why: { teapot: 'Nearly every family wants a new teapot', cake: 'will buy a cake', candle: 'or a candle', basket: 'baskets will not sell' } },
  { id: 'm1', pic: 'mountain', bands: 'B', text: "A hotel needs some fish and a few lemons for a wedding. It has already got enough cakes. The mountain road is closed, so no eggs will reach the other shops. Nearly everybody will come to you for them.", goods: ['egg', 'fish', 'lemon', 'cake', 'teapot', 'basket'], star: 'egg', why: { egg: 'Nearly everybody will come to you for them', fish: 'needs some fish', lemon: 'a few lemons', cake: 'already got enough cakes' } },
  { id: 'm2', pic: 'tree', bands: 'B', text: "A famous painter is giving a class today. Each student has to paint one melon and four lemons. They will go on after dark, so some of them will need a candle. Lunch is free for them, so don't expect to sell any bread.", goods: ['lemon', 'melon', 'candle', 'loaf of bread', 'fish', 'basket'], star: 'lemon', why: { lemon: 'four lemons', melon: 'one melon', candle: 'will need a candle', 'loaf of bread': "don't expect to sell any bread" } },
  { id: 'm3', pic: 'heart', bands: 'B', text: "Cakes are not popular this week. Visitors often take a teapot home as a present, and some people will buy carrots. The doctors say that oranges are good for us, so they will sell faster than anything else.", goods: ['orange', 'carrot', 'teapot', 'cake', 'fish', 'candle'], star: 'orange', why: { orange: 'faster than anything else', carrot: "will buy carrots", teapot: 'take a teapot home', cake: 'not popular' } },
  { id: 'm4', pic: 'star', bands: 'B', text: 'If you want to sell candles, think again: the town has just got new street lights. A film team is arriving this morning. For one scene they need fifty baskets, ten melons and a couple of teapots.', goods: ['basket', 'melon', 'teapot', 'candle', 'fish', 'carrot'], star: 'basket', why: { basket: 'fifty baskets', melon: 'ten melons', teapot: 'a couple of teapots', candle: 'think again' } },
  { id: 'm5', pic: 'boat', bands: 'B', text: "The fishing boats can't go out, so anyone who wants fish will have to buy it from you, and here that means almost everyone. The baker needs a few eggs and apples for his pies. There is no point in selling lemons: they grow in every garden.", goods: ['fish', 'egg', 'apple', 'lemon', 'candle', 'basket'], star: 'fish', why: { fish: 'almost everyone', egg: 'a few eggs', apple: 'apples for his pies', lemon: 'no point in selling lemons' } },
  { id: 'm6', pic: 'crown', bands: 'B', text: "The young king is going to visit the school, and all three hundred pupils must bring him an apple. His cook is looking for some bread and a few carrots. Whatever you do, don't show him a cake: he can't stand sweet things.", goods: ['apple', 'loaf of bread', 'carrot', 'cake', 'teapot', 'candle'], star: 'apple', why: { apple: 'all three hundred pupils must bring him an apple', 'loaf of bread': 'some bread', carrot: 'a few carrots', cake: "can't stand sweet things" } },
  { id: 'm7', pic: 'lantern', bands: 'B', text: 'Tonight is the Night of Lights. People used to put melons on the river, but nowadays they use candles, at least five for each family. Afterwards, some families eat fish, and others share an orange.', goods: ['candle', 'fish', 'orange', 'melon', 'basket', 'teapot'], star: 'candle', why: { candle: 'at least five for each family', fish: 'some families eat fish', orange: 'share an orange', melon: 'used to put melons' } },
  { id: 'm8', pic: 'cloud', bands: 'B', text: 'A sandstorm is coming, and people will have to stay indoors for two days. Bread will sell best, since everyone needs it. Some families will buy eggs or carrots as well. Nobody is going to carry a basket through that wind.', goods: ['loaf of bread', 'egg', 'carrot', 'basket', 'teapot', 'orange'], star: 'loaf of bread', why: { 'loaf of bread': 'Bread will sell best', egg: 'will buy eggs', carrot: 'or carrots', basket: 'Nobody is going to carry a basket' } },
];
for (const q of NEWS) q.want = Object.keys(q.why).slice(0, 3);
export const newsOf = (grade) => NEWS.filter((q) => suits(q, grade));
/** What Layla says to a wrong choice: { ok, line, mark }. picked: three goods. */
export function checkNews(q, picked) {
  const bad = picked.find((id) => !q.want.includes(id)); if (!bad) return { ok: true, line: 'Yes! That is what the town needs today.', mark: '' };
  return q.why[bad] ? { ok: false, line: `Read this again. Will anybody buy ${kind(good(bad))}?`, mark: q.why[bad] } : { ok: false, line: `The news says nothing about ${kind(good(bad))}.`, mark: '' };
}
/** Six goods for the stall after the news: the three of the day and three others that the news did not talk about. */
export const shelfOf = (q, rnd = Math.random) => byName([...q.want, ...mixed(GOODS.filter((g) => !q.goods.includes(g.en)), rnd).slice(0, 3).map((g) => g.en)].map(good));
const byName = (list) => [...list].sort((a, b) => a.en.localeCompare(b.en));
/** Six goods for a stall: at least one thing that is no food, at least one that is dear, not too many dear ones. */
export function newShelf(rnd = Math.random, not = []) { for (let k = 0; ; k++) { const s = mixed(GOODS.filter((g) => k > 60 || !not.includes(g.en)), rnd).slice(0, 6), dear = s.filter((g) => g.price >= 5).length; if (s.some((g) => !isFood(g)) && s.filter(isFood).length >= 4 && dear >= 1 && dear <= 3) return byName(s); } }

// ---------------------------------------------------------------- the change
/** All ways to give an amount with the coins that a wish allows, as { coin: how many }: used for "right" and for the fewest coins. rule: { max: the biggest
 *  coin, min: the smallest coin, count: exactly so many }. */
export function waysOf(due, rule = null) {
  const list = COINS.filter((v) => (!rule || !rule.max || v <= rule.max) && (!rule || !rule.min || v >= rule.min)).reverse(), out = [], go = (i, rest, got) => { if (!rest) { if (!rule || !rule.count || got.length === rule.count) out.push(got); return; } if (i >= list.length || (rule && rule.count && got.length >= rule.count)) return; if (list[i] <= rest) go(i, rest - list[i], [...got, list[i]]); go(i + 1, rest, got); };
  go(0, due, []); return out;
}
export const fewest = (due, rule = null) => Math.min(...waysOf(due, rule).map((w) => w.length));
const NOTE_WORD = { 5: 'five', 10: 'ten', 20: 'twenty', 50: 'fifty' };
/** How a customer pays. keep: what the child may keep of the change ('all' for everything), rule: which coins he wants; fit(change): possible? */
export const PAYS = [
  { id: 'p1', make: (n) => ({ text: `Here is ${n} gold.` }) }, { id: 'p2', make: (n) => ({ text: `Here you are: ${n} gold.` }) }, { id: 'p3', make: (n) => ({ text: `I've only got a ${n}, sorry!` }) },
  { id: 'k1', wish: true, fit: (c) => c <= 6, make: (n) => ({ text: `Here is ${n} gold. Keep the change!`, keep: 'all', mark: 'Keep the change', line: 'No, no! "Keep the change" means it is yours.' }) },
  { id: 'k2', wish: true, bands: 'A', fit: (c) => c >= 3, make: (n) => ({ text: `Here is ${n} gold. One gold is for you!`, keep: 1, mark: 'One gold is for you', line: 'You forgot something: one gold is for you!' }) },
  { id: 'k3', wish: true, bands: 'B', fit: (c) => c >= 4, make: (n) => ({ text: `Here is ${n} gold. Keep two for yourself and give me the rest.`, keep: 2, mark: 'Keep two for yourself', line: 'You forgot something: two gold are for you!' }) },
  { id: 'k4', wish: true, bands: 'B', fit: (c) => c >= 4, make: (n) => ({ text: `Here is ${n} gold. I still owe you two gold from yesterday, so take that as well.`, keep: 2, mark: 'I still owe you two gold', line: 'And the two gold from yesterday? Please take them too.' }) },
  { id: 'c1', wish: true, bands: 'A', fit: (c) => c >= 5 && c <= 9, make: (n) => ({ text: `Here is ${n} gold. Can I have small coins, please? Only ones and twos!`, rule: { max: 2 }, mark: 'Only ones and twos', line: 'The sum is right, but I need small coins!' }) },
  { id: 'c2', wish: true, bands: 'A', fit: (c) => c >= 4 && c !== 5, make: (n) => ({ text: `Here is ${n} gold. No ones, please! There is a little hole in my pocket.`, rule: { min: 2 }, mark: 'No ones', line: 'Oh no! The ones will fall out of my pocket.' }) },
  { id: 'c3', wish: true, bands: 'B', fit: (c) => c >= 5 && c <= 9, make: (n) => ({ text: `Here is ${n} gold. I need some small coins, so nothing bigger than a two, please.`, rule: { max: 2 }, mark: 'nothing bigger than a two', line: 'The sum is right, but these coins are too big for me.' }) },
  { id: 'c4', wish: true, bands: 'B', fit: (c) => c >= 3, make: (n) => ({ text: `Here is ${n} gold. I'd like my change in exactly three coins, if that's possible.`, rule: { count: 3 }, mark: 'exactly three coins', line: 'The sum is right, but that is not three coins.' }) },
  { id: 'c5', wish: true, bands: 'B', fit: (c) => c >= 4 && c !== 5, make: (n) => ({ text: `Here is ${n} gold. There's a hole in my pocket, so anything except ones, please.`, rule: { min: 2 }, mark: 'anything except ones', line: 'Oh no! The ones will fall out of my pocket.' }) },
];
/** Two sorts of paying: with a wish or without; id: just this one. Returns { id, text, note, change, due, rule, keep, mark, line }, or null when no wish fits this price. */
export function makePay({ total, wish = false, grade = 6, not = [], id = '', rnd = Math.random }) {
  const notes = NOTES.filter((v) => v > total && (v <= 20 || total > 19)).slice(0, 2), list = [];
  for (const p of PAYS) if (id ? p.id === id : !!p.wish === wish && suits(p, grade) && !not.includes(p.id)) for (const note of notes) { const c = note - total; if (p.fit && !p.fit(c)) continue; const o = p.make(NOTE_WORD[note]), due = o.keep === 'all' ? 0 : c - (o.keep || 0); if (due > 0 && !waysOf(due, o.rule).length) continue;
      // the wish must matter: the usual coins do not grant it by chance
      if (o.rule && waysOf(due, o.rule).some((w) => w.length === fewest(due))) continue; if (note >= 10 || !wish) list.push({ id: p.id, note, change: c, due, rule: null, keep: 0, mark: '', line: '', ...o }); }
  return list.length ? pickOf(list, rnd) : null;
}
/** The coins in the customer's hand: { ok, kind: 'less' | 'more' | 'wish' | '', line, mark }. */
export function checkCoins(pay, coins) {
  const sum = coins.reduce((a, b) => a + b, 0), r = pay.rule, bad = (k, line, mark = '') => ({ ok: false, kind: k, line, mark, sum });
  if (sum !== pay.due) return pay.keep && sum && sum === pay.change || pay.keep === 'all' ? bad('wish', pay.line, pay.mark) : !sum ? bad('less', 'Wait! Where is my change?') : sum < pay.due ? bad('less', 'Sorry, that is not enough. Please count again.') : bad('more', 'Oh, that is too much! Please count again.');
  if (r && ((r.max && coins.some((v) => v > r.max)) || (r.min && coins.some((v) => v < r.min)) || (r.count && coins.length !== r.count))) return bad('wish', pay.line, pay.mark);
  return { ok: true, kind: '', line: '', mark: '', sum };
}
/** Did she give the change with as few coins as this customer allows? */
export const thrifty = (pay, coins) => pay.due > 0 && coins.length === fewest(pay.due, pay.rule);

// ---------------------------------------------------------------- what happens in a visit
/** The words the helper underlines: the lures and the small words, never a number alone. */
export const helpMarks = (q) => q.parts.filter((p) => !p.n || p.mark.toLowerCase() !== some(p.n, good(p.id))).map((p) => p.mark);
/** The eight tasks of a level: { kind: 'sale', part, wish: null (the exact money) | false | true } or { kind: 'news' } or { kind: 'noon' } (no point). */
export function plan(level, rnd = Math.random) {
  const sale = (part, wish = null, more = {}) => ({ kind: 'sale', part, wish, ...more });
  if (level === 1) return [sale('warm', false), sale('warm', true), sale('twist', false), sale('twist', true), { ...sale('twist', false), fresh: true }, sale('twist', true), sale('twist', false), sale('final', true)];
  if (level === 2) return [{ kind: 'news' }, sale('warm'), sale('twist', false), sale('twist'), { kind: 'news' }, sale('twist'), sale('twist', true), sale('final')];
  const h = mixed([true, false], rnd); return [sale('warm', null, { hit: true }), sale('warm', false, { hit: false }), sale('twist', null, { hit: h[0] }), sale('twist', true, { hit: h[1] }), { kind: 'noon' }, sale('note', null, { note: 0 }), sale('note', false, { note: 1 }), sale('twist', null, { hit: h[1] }), sale('final', true, { hit: h[0] })];
}
/** The ids of the frames for a kind of task. */
export const idsFor = (level, part, grade) => (level === 3 ? STOCK.filter((f) => suits(f, grade) && (part === 'note' ? f.first && f.part !== 'final' : part === 'twist' ? f.part === 'twist' : f.part === part)) : FRAMES.filter((f) => suits(f, grade) && f.part === part && f.level <= level)).map((f) => f.id);
export const THANKS = ['Perfect! Thank you very much.', 'That is just right. Thank you!', 'Lovely! See you again soon.', 'You read my mind! Thank you.', 'Great! I will tell my friends about you.'], SORRY = ['Never mind. Thank you for looking!', 'All right, no problem. Goodbye!'], TIP = ['You are very kind. Thank you!', 'What a clever shopkeeper! Goodbye.'], MENDED = ['Now it is right. Thank you!', 'That is better. Thank you!'];
/** The very first try of a level: no points. */
export const TRIALS = [
  () => ({ id: '', text: 'An apple, please.', parts: [plain(good('apple'), 1)], want: { apple: 1 }, total: 2, who: '' }),
  () => ({ id: '', pic: 'cloud', text: "It's cold today. Everybody will buy a hot cake! The school needs eggs and some bread.", goods: ['cake', 'egg', 'loaf of bread', 'lemon', 'basket', 'candle'], want: ['cake', 'egg', 'loaf of bread'], star: 'cake', why: { cake: 'Everybody will buy a hot cake', egg: 'needs eggs', 'loaf of bread': 'some bread' } }),
  () => ({ id: '', text: "I'd like two apples. If you haven't got any apples, give me two lemons.", want: { lemon: 2 }, total: 4, who: '', hit: false, parts: [part(good('lemon'), 2, "If you haven't got any apples, give me two lemons")] }),
];
export const TRIAL_LEFT = { apple: 0, carrot: 3, egg: 5, lemon: 4, melon: 2, teapot: 1 };
export const TRIAL_PAY = { id: '', text: 'Here is five gold.', note: 5, change: 3, due: 3, rule: null, keep: 0, mark: '', line: '' };
/** For tests/deep_print.mjs: some tasks of a level as a person would solve them, and the answer apart. */
export function sample(level, grade, rnd = Math.random) {
  if (level > 3) return sampleLate(level, grade, rnd);
  const out = [], shelf = newShelf(rnd), left = openStock(shelf, rnd), names = (s) => s.map((g) => `${g.en} ${g.price}`).join(', '), stock = (l) => Object.entries(l).map(([k, n]) => `${k} ${n}`).join(', ');
  if (level === 2) for (const q of mixed(newsOf(grade), rnd).slice(0, 4)) out.push({ id: q.id, ask: `NEWS: ${q.text}\n   Choose three of: ${mixed(q.goods, rnd).join(', ')}. Which one will sell best?`, answer: `${q.want.join(', ')}; best: ${q.star}` });
  if (level === 3) { const q = makeNoon(shelf, grade, rnd); out.push({ id: 'noon', ask: `NOTES: ${q.notes.map((x) => `[${x.who}] ${x.text}`).join('  ')}\n   In the baskets: ${stock(q.left)}. Which two goods must the cart bring?`, answer: q.right.join(', ') }); }
  for (const p of level === 3 ? ['warm', 'twist', 'final'] : ['warm', 'twist', 'final']) for (const id of idsFor(level, p, grade)) { const q = level === 3 ? makeStockOrder({ ids: [id], left, hit: rnd() < 0.5, rnd, grade }) : makeOrder({ id, shelf: newShelf(rnd), rnd, grade }); if (!q) continue; const pay = makePay({ total: q.total, wish: rnd() < 0.5, grade, rnd }); out.push({ id, ask: `${q.text}${level === 3 ? `   (in the baskets: ${stock(left)})` : ''}`, answer: inWords(q.want) }); if (pay && q.total) out.push({ id: pay.id, ask: `It costs ${q.total}. ${pay.text}`, answer: `change ${pay.due}${pay.rule ? ' in coins ' + JSON.stringify(pay.rule) : ''}` }); }
  return out;
}

// ================================================================ the last levels (23/12, turn 144)
// LEVEL 4, the hagglers: one thing on the stand with a price; Layla paid less for it. The customer's sentence tells the MOST he can pay; the child sets
// exactly that price on a board of twenty numbers, or says "Sorry!" when it is less than Layla paid. Sometimes he walks away and comes back with a better
// offer (two turns, one point). In the middle: an auction, three sentences that depend on each other.
// LEVEL 5, the lost word: eight goods, the customer describes one. When two or three goods fit, the child chooses a question that tells them apart. In the
// middle the child describes a thing herself: two of four cards.
// LEVEL 6, the Sultan's feast: four parts of a feast (an order, "if you haven't got enough", a lost word, a number of guests), an old man with a secret,
// then the cook haggles for all of it, pays with a note, and the child chooses a present for the Sultan: the secret tells which.
Object.assign(PAY, { auction: 15, tell: 10, gift: 15, ask: 3 });
const between = (rnd) => (a, b) => a + Math.floor(rnd() * (b - a + 1)) % (b - a + 1), list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0]), G$ = (n) => `${W(n)} gold`;

// ---------------------------------------------------------------- level 4: what people haggle for, and what they say
/** The things on the stand: en, the picture of ui/art (or of bazaar_art2.js), t: prices on the tag. */
export const WARES = [
  { en: 'carpet', pic: '*carpet', t: [16, 20] }, { en: 'lantern', pic: 'lantern', t: [10, 16] }, { en: 'clock', pic: 'clock', t: [12, 20] }, { en: 'umbrella', pic: 'umbrella', t: [10, 16] }, { en: 'ring', pic: 'ring', t: [14, 20] }, { en: 'wooden box', pic: 'chest', t: [12, 20] },
  { en: 'old map', pic: 'scroll', t: [10, 16] }, { en: 'drum', pic: '*drum', t: [12, 18] }, { en: 'teapot', pic: 'teapot', t: [10, 15] }, { en: 'toy boat', pic: 'boat', t: [10, 15] }, { en: 'big basket', pic: 'basket', t: [10, 14] }, { en: 'blue cup', pic: 'cup', t: [11, 18] },
];
const HE = ['omar', 'hassan', 'man', 'dad', 'grandpa'], SHE = ['woman', 'mum', 'grandma'];
// make({ T: the price on the tag, n(a, b), m: what he offered before }) → [text, the most he can pay, the words that decide, the sum for the explanation], or null.
// part: warm, twist, back (he comes back after "Sorry!"), final; low: it can also be too little for Layla; half, double: fits the feast of level 6 (feast: true).
export const HAG = [
  { id: 'g1', part: 'warm', bands: 'A', make: ({ n }) => { const a = n(5, 14); return [`It's lovely, but I've only got ${G$(a)}.`, a, `I've only got ${G$(a)}`, `${a}`]; } },
  { id: 'g2', part: 'warm', bands: 'A', make: ({ n }) => { const a = n(5, 14); return [`I can pay ${G$(a)} for it, but not more.`, a, `${G$(a)} for it, but not more`, `${a}`]; } },
  { id: 'g3', part: 'warm', bands: 'A', make: ({ T, n }) => { const b = n(2, 4); return [`Can you make it ${G$(b)} cheaper? Then I'll take it!`, T - b, `${G$(b)} cheaper`, `${T} − ${b}`]; } },
  { id: 'g4', part: 'twist', low: true, bands: 'A', make: ({ n }) => { const a = n(8, 18), b = n(2, 5); return [`I've got ${G$(a)}, but I need ${W(b)} for the bus home.`, a - b, `I need ${W(b)} for the bus home`, `${a} − ${b}`]; } },
  { id: 'g5', part: 'twist', bands: 'A', make: ({ n }) => { const a = n(4, 11), b = n(2, 6); return a === b ? null : [`I've got ${G$(a)}, and my brother can give me ${W(b)} more.`, a + b, `my brother can give me ${W(b)} more`, `${a} + ${b}`]; } },
  { id: 'g6', part: 'twist', low: true, bands: 'A', make: ({ n }) => { const a = n(5, 13), b = n(1, 4); return [`My friend paid ${G$(a)} for hers. I can pay ${W(b)} more than that, and that's all.`, a + b, `${W(b)} more than that`, `${a} + ${b}`]; } },
  { id: 'g7', part: 'twist', low: true, bands: 'A', make: ({ n }) => { const a = n(9, 19), b = n(3, 6); return [`I had ${G$(a)} this morning, but I spent ${W(b)} on cakes.`, a - b, `I spent ${W(b)}`, `${a} − ${b}`]; } },
  { id: 'g8', part: 'twist', low: true, bands: 'A', make: ({ T }) => (T % 2 ? null : [`${up(G$(T))}? No, no! I'll pay half of that, and not one gold more!`, T / 2, 'half of that', `half of ${T}`]) },
  { id: 'g9', part: 'twist', low: true, bands: 'A', make: ({ n }) => { const b = n(2, 4), v = pickOf([5, 10], n.rnd); return [`Look in my bag: a ${W(v)} and ${W(b)} twos. That's all my money!`, v + b * 2, `a ${W(v)} and ${W(b)} twos`, `${v} + ${b * 2}`]; } },
  { id: 'g10', part: 'twist', bands: 'A', make: ({ n }) => { const a = n(3, 6); return [`There are three of us, and each of us has got ${G$(a)}. We want to buy it together!`, a * 3, 'each of us', `3 × ${a}`]; } },
  { id: 'g11', part: 'twist', bands: 'A', make: ({ n }) => { const a = n(5, 12), b = n(3, 7); return a === b ? null : [`I've got ${G$(a)}. My sister has got ${W(b)}, but she won't give me any!`, a, `but she won't give me any`, `${a}`]; } },
  { id: 'g12', part: 'back', bands: 'A', make: ({ m, n }) => { const b = n(3, 7); return [`I'm back! I said ${W(m)}, but I can pay ${G$(b)} more than that.`, m + b, `${G$(b)} more than that`, `${m} + ${b}`]; } },
  { id: 'g13', part: 'back', bands: 'A', who: HE, make: ({ n }) => { const a = n(12, 19), b = n(2, 5); return [`Hello again! Now my wife and I have got ${G$(a)} together, but we need ${W(b)} for bread.`, a - b, `we need ${W(b)} for bread`, `${a} − ${b}`]; } },
  { id: 'g14', part: 'back', bands: 'A', make: ({ n }) => { const a = n(5, 11), b = n(3, 7); return a === b ? null : [`Wait! I've got ${G$(a)} in this pocket and ${W(b)} in that one. That's all my money!`, a + b, `in this pocket and ${W(b)} in that one`, `${a} + ${b}`]; } },
  { id: 'g15', part: 'back', bands: 'A', make: ({ T, n }) => { const b = n(2, 5); return [`Don't put it away! I'll pay your price if you take ${G$(b)} off.`, T - b, `take ${G$(b)} off`, `${T} − ${b}`]; } },
  { id: 'g16', part: 'final', bands: 'A', make: ({ n }) => { const a = n(6, 12), b = n(4, 8), c = n(2, 4); return [`I had ${G$(a)}, and then my mum gave me ${W(b)} more. But I must keep ${W(c)} for the bus!`, a + b - c, `gave me ${W(b)} more. But I must keep ${W(c)}`, `${a} + ${b} − ${c}`]; } },
  { id: 'g17', part: 'final', bands: 'A', make: ({ n }) => { const a = n(4, 7), b = n(1, 3); return [`My dad has got ${G$(a)}, and I've got the same. But we must keep ${W(b)} gold for our lunch!`, a * 2 - b, `I've got the same. But we must keep ${W(b)} gold for our lunch`, `${a} + ${a} − ${b}`]; } },
  // grades 8 and 9
  { id: 'j1', part: 'warm', bands: 'B', make: ({ n }) => { const a = n(5, 15); return [`I'm afraid ${G$(a)} is all I can afford.`, a, `${G$(a)} is all I can afford`, `${a}`]; } },
  { id: 'j2', part: 'warm', bands: 'B', make: ({ n }) => { const a = n(5, 15); return [`However nice it is, I won't pay a coin more than ${G$(a)}.`, a, `I won't pay a coin more than ${G$(a)}`, `${a}`]; } },
  { id: 'j3', part: 'warm', bands: 'B', make: ({ T, n }) => { const b = n(2, 5); return [`If you take ${G$(b)} off the price, I'll buy it now.`, T - b, `take ${G$(b)} off`, `${T} − ${b}`]; } },
  { id: 'j4', part: 'twist', low: true, bands: 'B', make: ({ n }) => { const a = n(9, 19), b = n(3, 6); return [`I was going to spend ${G$(a)}, but I've just lost ${W(b)}.`, a - b, `I've just lost ${W(b)}`, `${a} − ${b}`]; } },
  { id: 'j5', part: 'twist', low: true, bands: 'B', make: ({ n }) => { const a = n(8, 17), b = n(2, 4); return [`The shop next door asks ${G$(a)}. If you go ${W(b)} lower than that, I'll buy yours.`, a - b, `${W(b)} lower than that`, `${a} − ${b}`]; } },
  { id: 'j6', part: 'twist', bands: 'B', make: ({ n }) => { const a = n(4, 11), b = n(2, 7); return a === b ? null : [`I've saved ${G$(a)}, and my aunt has just lent me another ${W(b)}.`, a + b, `has just lent me another ${W(b)}`, `${a} + ${b}`]; } },
  { id: 'j7', part: 'twist', low: true, bands: 'B', feast: true, make: ({ T }) => (T % 2 ? null : [`You're asking ${G$(T)}? I can't pay more than half of that.`, T / 2, 'half of that', `half of ${T}`]) },
  { id: 'j8', part: 'twist', low: true, bands: 'B', make: ({ n }) => { const b = n(4, 13); return [`I've got twenty gold, but I'll need at least ${W(b)} for dinner.`, 20 - b, `I'll need at least ${W(b)} for dinner`, `20 − ${b}`]; } },
  { id: 'j9', part: 'twist', bands: 'B', make: ({ T, n }) => { const a = T - 2 * n(2, 4); return a < 4 ? null : [`You say ${W(T)}, I say ${W(a)}. Let's meet halfway!`, (T + a) / 2, "Let's meet halfway", `halfway between ${a} and ${T}`]; } },
  { id: 'j10', part: 'twist', bands: 'B', make: ({ n }) => { const a = n(3, 6); return [`My brother has got ${G$(a)}, and I've got twice as much. We'll put it all together!`, a * 3, "I've got twice as much", `${a} + ${a * 2}`]; } },
  { id: 'j11', part: 'twist', low: true, bands: 'B', make: ({ n }) => { const a = n(5, 13), b = n(1, 4); return [`My neighbour paid ${G$(a)} for hers. Since yours is nicer, I'd go ${W(b)} higher.`, a + b, `I'd go ${W(b)} higher`, `${a} + ${b}`]; } },
  { id: 'j12', part: 'twist', bands: 'B', make: ({ n }) => { const a = n(6, 13), b = n(3, 5); return a === b ? null : [`I've got ${G$(a)}. I'd have ${W(b)} more if my friend had paid me back, but he hasn't.`, a, "but he hasn't", `${a}`]; } },
  { id: 'j13', part: 'back', bands: 'B', make: ({ m, n }) => { const b = n(3, 7); return [`I've thought about it again. I'll add ${G$(b)} to the ${W(m)} I offered you.`, m + b, `add ${G$(b)} to the ${W(m)}`, `${m} + ${b}`]; } },
  { id: 'j14', part: 'back', bands: 'B', make: ({ T, n }) => { const b = n(2, 5); return [`Nobody else sells one as nice as yours. I'll pay your price, less ${G$(b)}.`, T - b, `your price, less ${G$(b)}`, `${T} − ${b}`]; } },
  { id: 'j15', part: 'back', bands: 'B', who: SHE, make: ({ n }) => { const a = n(12, 19), b = n(2, 5); return [`I've sold my earrings for ${G$(a)}! I'll keep ${W(b)}, and the rest is yours.`, a - b, `I'll keep ${W(b)}, and the rest is yours`, `${a} − ${b}`]; } },
  { id: 'j16', part: 'back', bands: 'B', make: ({ m, n }) => { const a = m, b = n(3, 7); return !a || a === b ? null : [`Wait! I'd forgotten my other pocket. There was ${G$(b)} in it, so with these ${W(a)} I can pay more!`, a + b, `${G$(b)} in it, so with these ${W(a)}`, `${b} + ${a}`]; } },
  { id: 'j17', part: 'final', bands: 'B', make: ({ n }) => { const a = n(14, 20), b = n(3, 5), c = n(2, 4); return b === c ? null : [`I was given ${G$(a)} for my birthday. I've spent ${W(b)}, and I've promised my sister ${W(c)}.`, a - b - c, `I've spent ${W(b)}, and I've promised my sister ${W(c)}`, `${a} − ${b} − ${c}`]; } },
  { id: 'j18', part: 'final', bands: 'B', make: ({ n }) => { const a = n(4, 7), b = n(1, 3); return [`We've each got ${G$(a)}, my husband and I, but we'd like to keep ${W(b)} for a cup of tea.`, a * 2 - b, `We've each got ${G$(a)}, my husband and I, but we'd like to keep ${W(b)}`, `${a} + ${a} − ${b}`]; }, who: SHE },
  // level 6: the cook of the Sultan haggles for the whole feast; T is a big number
  { id: 'q1', part: 'feast', low: true, bands: 'A', make: ({ T }) => (T % 2 ? null : [`${up(G$(T))} for the feast? Oh no! I'll give you half of that.`, T / 2, 'half of that', `half of ${T}`]) },
  { id: 'q2', part: 'feast', low: true, bands: 'A', make: ({ n }) => { const b = n(8, 15); return [`I've got thirty gold for the feast, but I need ${W(b)} for the musicians.`, 30 - b, `I need ${W(b)} for the musicians`, `30 − ${b}`]; } },
  { id: 'q3', part: 'feast2', bands: 'A', make: ({ T, n }) => { const b = n(3, 8); return [`I'm back! The Sultan is hungry. I'll pay your price if you take ${G$(b)} off.`, T - b, `take ${G$(b)} off`, `${T} − ${b}`]; } },
  { id: 'q4', part: 'feast2', bands: 'A', make: ({ m, n }) => { const b = n(6, 14); return [`I'm back! I said ${W(m)}, but the Sultan gave me ${G$(b)} more!`, m + b, `the Sultan gave me ${G$(b)} more`, `${m} + ${b}`]; } },
  { id: 'q5', part: 'feast', low: true, bands: 'B', make: ({ T }) => (T % 2 ? null : [`You're asking ${G$(T)}? The Sultan never pays more than half of that!`, T / 2, 'half of that', `half of ${T}`]) },
  { id: 'q6', part: 'feast', low: true, bands: 'B', make: ({ n }) => { const b = n(12, 20); return [`I was given forty gold this morning, but I've already spent ${W(b)} on flowers.`, 40 - b, `I've already spent ${W(b)}`, `40 − ${b}`]; } },
  { id: 'q7', part: 'feast2', bands: 'B', make: ({ T, n }) => { const a = T - 2 * n(3, 6); return [`There's no other shop open! You say ${W(T)}, and now I say ${W(a)}. Shall we meet halfway?`, (T + a) / 2, 'Shall we meet halfway', `halfway between ${a} and ${T}`]; } },
  { id: 'q8', part: 'feast2', bands: 'B', make: ({ m, n }) => { const b = n(6, 14); return [`The Sultan would never forgive me! I'll add another ${W(b)} to the ${W(m)} I offered you.`, m + b, `add another ${W(b)} to the ${W(m)}`, `${m} + ${b}`]; } },
];
export const CELLS = 20, lowest = (tag) => Math.max(1, tag - CELLS + 1);
const hag = (id) => HAG.find((f) => f.id === id);
/** One offer. o: { ids: frames to try in this order, low: is it too little for Layla?, tag, paid (0: free to choose), m: the offer before, rnd }.
 *  A big price (the feast) leaves only the upper numbers on the board: what Layla paid is always one of them, so there is always a red one.
 *  Returns { id, text, max, tag, paid, low, sum, marks, who }, or null. */
export function makeOffer({ ids, low = false, tags = [10, 20], paid = 0, m = 0, rnd = Math.random }) {
  const n = between(rnd); n.rnd = rnd;
  for (const id of ids) { const f = hag(id); if (low && !f.low) continue; for (let k = 0; k < 160; k++) {
    const T = n(tags[0], tags[1]), made = f.make({ T, n, m }); if (!made) continue; const [text, max, mark, sum] = made; if (max > T - 2 || max < 3 || (T > CELLS && max < lowest(T) - (low ? 9 : 0)) || (m && max <= m)) continue;
    const P = paid || (low ? max + n(2, 4) : max - n(1, 4)); if (P < 2 || P > T - 2 || (!paid && P < T * 0.3) || (low ? max >= P : max <= P) || (low && T > CELLS && P <= lowest(T))) continue;
    return { id, text, max, tag: T, paid: P, low, sum, marks: [mark], who: f.who || '' };
  } } return null;
}
/** What the child says: a price, or 0 for "Sorry!". { ok, kind, line, by: who answers: 'him' | 'layla', marks }. The number is never told. */
export function checkPrice(q, price) {
  const no = (kind, line, by = 'him') => ({ ok: false, kind, line, by, marks: q.marks, mark: q.marks[0] });
  if (q.low) return !price ? { ok: true, kind: '' } : price < q.paid ? no('loss', 'Careful! I paid more than that for it myself.', 'layla') : no('high', "But that's more than I can pay!");
  if (!price) return no('sorry', 'Wait! He can pay enough. Count his money again.', 'layla'); if (price === q.max) return { ok: true, kind: '' };
  return price > q.max ? no('high', "That's too much! Listen to me again, please.") : price < q.paid ? no('loss', 'Careful! I paid more than that for it myself.', 'layla') : no('less', 'So cheap? I can pay a bit more than that!');
}
export const DEALS = ["It's a deal! Thank you!", 'Done! You are good at this.', 'All right, you win. I love it!', "Deal! I'll tell all my friends."], LEAVE = ['What a pity! Maybe another day.', "Never mind. I'll save some more money."], AWAY = ['Oh. Then I must go. Goodbye!', "That's a pity. I'm leaving now!"];
/** The names for the people of the auction. */
export const BIDDERS = { farmer: 'the farmer', captain: 'the captain', baker: 'the baker', painter: 'the painter', explorer: 'the explorer', tailor: 'the tailor', queen: 'the queen', builder: 'the builder' };
const BID = {
  A: { base: [(v) => `I'll pay ${G$(v)} for the lamp!`, (v) => `I want it! Here is ${G$(v)}.`],
    more: [(b, x) => `I'll pay ${G$(b)} more than ${x}!`, (b, x) => `I can give you as much as ${x}, and ${W(b)} more!`], less: [(b, x) => `I can only pay ${G$(b)} less than ${x}.`], own: [(a, b) => `I've got ${G$(a)}, but I need ${W(b)} for my lunch.`, (a, b) => `I had ${G$(a)} yesterday, but I spent ${W(b)}.`] },
  B: { base: [(v) => `I could go as high as ${G$(v)}.`, (v) => `I'm ready to pay ${G$(v)} for it.`],
    more: [(b, x) => `Whatever ${x} pays, I'll pay ${W(b)} more.`, (b, x) => `I don't mind paying ${W(b)} more than ${x}.`], less: [(b, x) => `I'm afraid I'll have to stop ${G$(b)} below ${x}.`], own: [(a, b) => `I'd offer ${G$(a)} if I didn't have to pay ${W(b)} for a room tonight.`, (a, b) => `I came here with ${G$(a)}, but I've already spent ${W(b)}.`] },
};
/** Three people want the lamp: { bids: [{ who, text, v, ref: the one he talks about, sum }], best: index, max }. The highest number that is said is a trap. */
export function makeAuction(grade, rnd = Math.random) {
  const n = between(rnd), T = BID[bandOf(grade)];
  for (;;) {
    const who = mixed(Object.keys(BIDDERS), rnd).slice(0, 3), v1 = n(6, 12), up2 = rnd() < 0.75, b = n(2, 4), v2 = up2 ? v1 + b : v1 - b, a = n(14, 19), c = n(4, 9), v3 = a - c, vs = [v1, v2, v3], max = Math.max(...vs); if (vs.filter((v) => v > max - 1).length > 1 || max > 18 || max === v1) continue;
    const bids = [{ who: who[0], text: pickOf(T.base, rnd)(v1), v: v1, sum: `${v1}` }, { who: who[1], text: pickOf(up2 ? T.more : T.less, rnd)(b, BIDDERS[who[0]]), v: v2, sum: `${v1} ${up2 ? '+' : '−'} ${b}` }, { who: who[2], text: pickOf(T.own, rnd)(a, c), v: v3, sum: `${a} − ${c}` }], all = mixed(bids, rnd);
    return { bids: all, best: all.findIndex((x) => x.v === max), max };
  }
}
export function checkAuction(q, i, price) { const b = q.bids[i]; if (i === q.best && price === q.max) return { ok: true, line: 'Sold! The lamp is yours!' }; return { ok: false, line: i !== q.best ? 'Somebody else can pay more than that!' : price > q.max ? "That's more than I can pay!" : 'I can pay a bit more than that!', who: i !== q.best ? 'layla' : b.who }; }

// ---------------------------------------------------------------- level 5: things without a name
const set = (s) => s.split(' ').map((x) => (x === 'bread' ? 'loaf of bread' : x)), called = (en) => (en === 'loaf of bread' ? 'bread' : en);
/** What is true about the goods. yes: for these; maybe: people may not agree (such a good is never left over by chance); it, they: the words for one thing
 *  and for several, first for grades 6 and 7, then for 8 and 9. */
export const TRUTHS = [
  { id: 'u1', yes: 'basket candle teapot', it: ["you can't eat it", "it isn't something to eat"], they: ["you can't eat them", "they aren't something to eat"], no: true },
  { id: 'u2', yes: 'apple egg carrot bread fish melon cake orange lemon', it: ['you can eat it', "it's something to eat"], they: ['you can eat them', 'people eat them'] },
  { id: 'u3', yes: 'apple orange lemon', it: ['it grows on a tree', "it's picked from a tree"], they: ['they grow on trees', 'they are picked from trees'] },
  { id: 'u4', yes: 'egg carrot bread fish melon cake basket candle teapot', it: ["it doesn't grow on a tree", "it isn't picked from a tree"], they: ["they don't grow on trees", "they aren't picked from trees"], no: true },
  { id: 'u5', yes: 'apple melon orange lemon', it: ["it's a fruit", "it's a kind of fruit"], they: ['they are fruit', 'they are a kind of fruit'] },
  { id: 'u6', yes: 'egg carrot bread fish cake basket candle teapot', it: ["it isn't a fruit", "it isn't any kind of fruit"], they: ["they aren't fruit", "they aren't any kind of fruit"], no: true },
  { id: 'u7', yes: 'bread cake', it: ['a baker makes it', "it's made by a baker"], they: ['a baker makes them', 'they are made by a baker'] },
  { id: 'u8', yes: 'orange carrot', maybe: 'cake basket bread', it: ['its colour is orange', 'its colour is orange'], they: ['their colour is orange', 'their colour is orange'] },
  { id: 'u9', yes: 'egg teapot', maybe: 'candle melon cake', it: ['it breaks when you drop it', "it'll break if you aren't careful with it"], they: ['they break when you drop them', "they'll break if you aren't careful with them"] },
  { id: 'u10', yes: 'fish egg', maybe: 'carrot', it: ['you cook it before you eat it', 'it has to be cooked before you eat it'], they: ['you cook them before you eat them', 'they have to be cooked before you eat them'] },
  { id: 'u11', yes: 'apple orange melon', maybe: 'lemon egg cake teapot basket candle bread', it: ["it's round like a ball", "it's as round as a ball"], they: ['they are round like balls', 'they are as round as balls'] },
  { id: 'u12', yes: 'basket teapot', maybe: 'candle', it: ['you can use it again and again', 'it can be used for many years'], they: ['you can use them again and again', 'they can be used for many years'] },
].map((u) => ({ ...u, yes: set(u.yes), maybe: set(u.maybe || '') }));
// what is true about the prices: r, s: goods on the stall, k: a number of gold
const PRICE = [
  { id: 'p1', make: ({ r }) => ({ test: (g) => g.price < r.price, it: [`it's cheaper than the ${called(r.en)}`, `it isn't as expensive as the ${called(r.en)}`], they: [`they are cheaper than the ${called(r.en)}`, `they aren't as expensive as the ${called(r.en)}`] }) },
  { id: 'p2', make: ({ r }) => ({ test: (g) => g.price > r.price, it: [`it's more expensive than the ${called(r.en)}`, `it costs more than the ${called(r.en)}`], they: [`they are more expensive than the ${called(r.en)}`, `they cost more than the ${called(r.en)}`] }) },
  { id: 'p3', make: ({ r }) => ({ test: (g) => g !== r && g.price === r.price, it: [`it costs the same as the ${called(r.en)}`, `it costs exactly as much as the ${called(r.en)}`], they: [`they cost the same as the ${called(r.en)}`, `they cost exactly as much as the ${called(r.en)}`] }) },
  { id: 'p4', make: ({ r, k }) => (k > 3 ? null : { test: (g) => g.price === r.price + k, it: [`it costs ${G$(k)} more than the ${called(r.en)}`, `it costs ${G$(k)} more than the ${called(r.en)}`], they: [`they cost ${G$(k)} more than the ${called(r.en)}`, `they cost ${G$(k)} more than the ${called(r.en)}`] }) },
  { id: 'p5', bands: 'B', make: ({ r }) => ({ test: (g) => g.price === r.price * 2, it: ['', `it costs twice as much as the ${called(r.en)}`], they: ['', `they cost twice as much as the ${called(r.en)}`] }) },
  { id: 'p6', make: ({ k }) => (k < 4 ? null : { test: (g) => g.price < k, it: [`it costs less than ${G$(k)}`, `it costs less than ${G$(k)}`], they: [`they cost less than ${G$(k)}`, `they cost less than ${G$(k)}`] }) },
  { id: 'p7', make: ({ r, s }) => (r.price - s.price < 2 ? null : { both: true, test: (g) => g.price < r.price && g.price > s.price, it: [`it's cheaper than the ${called(r.en)}, but more expensive than the ${called(s.en)}`, `it costs less than the ${called(r.en)}, but more than the ${called(s.en)}`], they: [`they are cheaper than the ${called(r.en)}, but more expensive than the ${called(s.en)}`, `they cost less than the ${called(r.en)}, but more than the ${called(s.en)}`] }) },
];
/** The clue in the words of a grade: { id, words, test(g): true | false | null (people may not agree), price }. */
const truth = (u, B, many) => ({ id: u.id, words: (many ? u.they : u.it)[B], test: (g) => (u.maybe.includes(g.en) ? null : u.yes.includes(g.en)), no: u.no });
const priceClue = (p, goods, B, rnd, many) => { const [r, s] = mixed(goods, rnd), k = between(rnd)(1, 8), o = p.make({ r, s, k }); return o && { id: p.id, words: (many ? o.they : o.it)[B], test: o.test, price: true, both: o.both, no: B > 0 && p.id === 'p1' }; };
/** Which goods fit all clues; null when people may not agree about one of them. */
export function fitting(goods, clues) { const out = []; for (const g of goods) { const t = clues.map((c) => c.test(g)); if (t.includes(false)) continue; if (t.includes(null)) return null; out.push(g); } return out; }
/** The questions a child can ask: [text for A, text for B, answer(good) or null when it is not clear]. */
const yes = (ids, a, b, maybe = '') => { const y = set(ids), m = set(maybe); return (g) => (m.includes(g.en) ? null : y.includes(g.en) ? a : b); }, word = (o) => (g) => o[g.en] || null;
export const QUESTIONS = [
  { id: 'e1', q: ['Can I eat it?', 'Is it something to eat?'], a: (g) => (isFood(g) ? 'Yes, you can eat it.' : "No, you can't eat it.") },
  { id: 'e2', q: ['What colour is it?', 'What colour is it?'], a: word({ apple: "It's red.", carrot: "It's orange.", orange: "It's orange.", 'loaf of bread': "It's brown.", lemon: "It's yellow.", melon: "It's green.", basket: "It's brown.", candle: "It's white.", fish: "It's blue." }) },
  { id: 'e3', q: ['Does it grow on a tree?', 'Does it grow on a tree?'], a: yes('apple orange lemon', 'Yes, on a tree.', 'No, not on a tree.') },
  { id: 'e4', q: ['Is it a fruit?', 'Is it any kind of fruit?'], a: yes('apple melon orange lemon', "Yes, it's a fruit.", "No, it isn't a fruit.") },
  { id: 'e5', q: ['Does a baker make it?', 'Is it made by a baker?'], a: yes('bread cake', 'Yes, a baker makes it.', 'No, not a baker.') },
  { id: 'e6', q: ['Does it break if I drop it?', 'Will it break if I drop it?'], a: yes('egg teapot', "Yes, it'll break!", "No, it won't break.", 'candle melon cake') },
  { id: 'e7', q: ['What do you do with it?', 'What do you use it for?'], a: (g) => ({ basket: 'I carry things in it.', candle: 'I light it when it is dark.', teapot: 'I make tea in it.' })[g.en] || 'I eat it, of course!' },
  { id: 'e8', q: ['Where does it come from?', 'Where does it come from?'], a: word({ apple: 'From a tree.', orange: 'From a tree.', lemon: 'From a tree.', carrot: 'From under the ground.', egg: 'From a bird.', fish: 'From the sea.', 'loaf of bread': 'From the baker.', cake: 'From the baker.' }) },
  { id: 'e9', q: ['Do you cook it first?', 'Do you have to cook it first?'], a: yes('fish egg', 'Yes, you cook it first.', "No, you don't cook it.", 'carrot') },
];
/** Questions that depend on the prices. */
const costQs = (n) => [3, 4, 5, 6, 7].map((k) => ({ id: `c${k}`, q: [`Does it cost more than ${G$(k)}?`, `Does it cost more than ${G$(k)}?`], a: (g) => (g.price > k ? `Yes, more than ${W(k)}.` : `No, not more than ${W(k)}.`), n }));
/** How a customer says it. c: the words of the clues, S: the first one with a capital letter. */
const joined = (a, b) => { const but = (!a.no !== !b.no && (b.no || !b.price)) || ['u12,u9', 'u2,u9'].includes([a.id, b.id].sort().join()); return `${a.words}${but || a.no ? ',' : ''} ${but ? 'but' : 'and'} ${b.words}`; };
const OPEN = { A: ["What's the word? ", "I don't know the English word. ", "I've forgotten the name! ", ''], B: ["What do you call it? ", "I can't think of the word. ", "I'm sorry, I don't know what it's called. ", ''] };
/** One shopper who does not know the word. o: { goods: what is on the stall, left: how many goods fit her words (1: enough, 2-3: the child has to ask), use: the clue to
 *  practise, three: three clues, not: goods that were asked for already, rnd, grade, many: for level 6 }.
 *  Returns { id, text, clues, want, fits, asks: [{ q, a, good: does it tell them apart }] } or null. */
export function makeRiddle({ goods, left = 1, use = '', three = false, not = [], rnd = Math.random, grade = 6, many = false, pool = null }) {
  const B = bandOf(grade) === 'B' ? 1 : 0, prices = PRICE.filter((p) => suits(p, grade));
  for (let k = 0; k < 900; k++) {
    const g = pickOf(goods.filter((x) => (!not.includes(x.en) || k > 600) && (!pool || pool.includes(x.en))), rnd); if (!g) return null; const us = TRUTHS.filter((u) => u.yes.includes(g.en)); let u = us.find((x) => x.id === use) || (k < 300 && use ? null : pickOf(us, rnd)); if (!u) continue;
    const a = truth(u, B, many), b = rnd() < 0.72 || three ? priceClue(pickOf(prices, rnd), goods, B, rnd, many) : truth(pickOf(us, rnd), B, many); if (!b || b.id === a.id || b.test(g) !== true) continue;
    let clues = [a, b]; if (three) { const d = truth(pickOf(us, rnd), B, many); if (d.id === a.id) continue; clues = [b, a, d]; } if (new Set(clues.map((c) => c.id)).size < clues.length) continue;
    const fits = fitting(goods, clues); if (!fits || fits.length !== left) continue; const without = clues.map((c) => goods.filter((x) => clues.every((d) => d === c || d.test(x) !== false)).length); if (without.some((n) => n <= left)) continue;
    // "but" stands before the second words, so a price with its own "but" comes last
    if (!three && (b.both ? false : rnd() < 0.5)) clues = [b, a]; if (clues[0].both) clues.reverse(); if (three && clues.some((c) => c.both)) continue;
    const said = three ? `${up(clues[0].words)}. ${up(joined(clues[1], clues[2]))}.` : clues[1].both ? `${up(clues[0].words)}. ${up(clues[1].words)}.` : `${up(joined(clues[0], clues[1]))}.`, open = many ? '' : pickOf(OPEN[bandOf(grade)], rnd), text = open + said; if (text.length > 125) continue;
    const q = { id: u.id, text, said, clues, want: g.en, fits: fits.map((x) => x.en), asks: [] }; if (left === 1) return q;
    const all = [...QUESTIONS, ...costQs()].map((e) => ({ id: e.id, q: e.q[B], answers: fits.map(e.a), a: e.a(g) })).filter((e) => e.answers.every(Boolean)), split = all.filter((e) => new Set(e.answers).size === fits.length), dull = all.filter((e) => new Set(e.answers).size === 1);
    if (!split.length || dull.length < 2) continue; q.asks = mixed([{ ...pickOf(split, rnd), good: true }, ...mixed(dull, rnd).slice(0, 2).map((e) => ({ ...e, good: false }))], rnd); return q;
  }
  return null;
}
/** The good that the child gives. asked: indexes of the questions. { ok } or { ok: false, more: it fits, but something else fits too } or { ok: false, line, marks }. */
export function checkRiddle(q, id, asked = []) {
  const g = good(id), bad = q.clues.filter((c) => c.test(g) !== true); if (bad.length) return { ok: false, kind: 'clue', line: bad[0].price ? 'No. Look at the prices again, please!' : `No, that's not it. I said: ${bad[0].words}!`, marks: [bad[0].words], mark: bad[0].words, id };
  const told = asked.map((i) => q.asks[i]); for (const e of told) if (e.answers[q.fits.indexOf(id)] !== e.a) return { ok: false, kind: 'told', line: `No, I told you: "${e.a}"`, marks: [], mark: '', id };
  const open = q.fits.filter((x) => told.every((e) => e.answers[q.fits.indexOf(x)] === e.a)); if (open.length > 1) return { ok: false, more: true, line: 'Maybe! But something else fits my words, too. Ask me!', marks: [] };
  return { ok: true };
}
export const FOUND = ['Yes, that is the one! Thank you!', "That's it! So that is the word.", 'Yes! Now I will remember the word.', 'Exactly! You are so clever.'], NOTHING = "There's nothing like that here!";
/** Layla's brother must fetch a thing: two of four cards say which. { want, cards: [{ words, clue }], right: [i, j], brings(i, j): the good he brings ('' for nothing) }. */
export function makeTell({ goods, rnd = Math.random, grade = 6, not = '' }) {
  const B = bandOf(grade) === 'B' ? 1 : 0, prices = PRICE.filter((p) => suits(p, grade) && p.id !== 'p7');
  for (;;) {
    const g = pickOf(goods, rnd); if (g.en === not) continue; const us = mixed(TRUTHS.filter((u) => u.yes.includes(g.en)), rnd), a = truth(us[0], B), b = priceClue(pickOf(prices, rnd), goods, B, rnd), c = rnd() < 0.5 ? truth(us[1], B) : priceClue(pickOf(prices, rnd), goods, B, rnd), d = rnd() < 0.5 ? truth(pickOf(TRUTHS, rnd), B) : priceClue(pickOf(prices, rnd), goods, B, rnd), cards = [a, b, c, d]; if (cards.some((x) => !x) || new Set(cards.map((x) => x.words)).size < 4 || new Set(cards.map((x) => x.id)).size < 4) continue;
    if ([a, b, c].some((x) => x.test(g) !== true) || d.test(g) !== false || d.words.endsWith(` ${called(g.en)}`)) continue; const one = fitting(goods, [a, b]); if (!one || one.length !== 1 || [a, b, c].some((x) => goods.filter((y) => x.test(y) !== false).length < 2)) continue;
    const sure = (x, y) => goods.filter((z) => z !== g && x.test(z) === true && y.test(z) === true); if (!sure(a, c).length || !sure(b, c).length) continue;
    const all = mixed(cards, rnd), right = [all.indexOf(a), all.indexOf(b)].sort(); return { want: g.en, cards: all.map((x) => ({ words: `${up(x.words)}.`, clue: x })), right, brings: (i, j) => { const x = all[i], y = all[j]; if (x.test(g) === true && y.test(g) === true) { const s = sure(x, y); return s.length ? s[0].en : g.en; } const s = goods.filter((z) => x.test(z) === true && y.test(z) === true); return s.length ? s[0].en : ''; } };
  }
}
export function checkTell(q, picked) { const [i, j] = [...picked].sort(), got = q.brings(i, j), ok = got === q.want, lie = [i, j].find((k) => q.cards[k].clue.test(good(q.want)) !== true); return { ok, got, line: ok ? 'Here it is! That was easy.' : lie !== undefined ? (got ? 'Here you are! Is that not right?' : NOTHING) : 'Here you are! It is just what you said.', why: ok ? '' : lie !== undefined ? 'One card is not true for this thing.' : 'Your cards are true, but they fit this one, too.' }; }
/** Eight goods for the stall of level 5: at least two that are no food, and two fruits. */
export function newStall(rnd = Math.random, not = []) { for (let k = 0; ; k++) { const s = mixed(GOODS, rnd).slice(0, 8); if (s.filter((g) => !isFood(g)).length >= 2 && s.filter((g) => ['apple', 'orange', 'lemon', 'melon'].includes(g.en)).length >= 2 && (k > 80 || s.filter((g) => not.includes(g.en)).length < 7)) return byName(s); } }

// ---------------------------------------------------------------- level 6: the feast
const SOUP = ['carrot', 'egg', 'loaf of bread', 'fish', 'lemon'], SWEET = ['apple', 'orange', 'melon'];
// make({ x, y, z: goods, n }) → [text, parts]; course 1 the soup, 2 the big plate (left: what is in the baskets), 3 the sweet plate (a lost word), 4 the table. old: the old man.
const FEAST = [
  { id: 'v1', part: 'c1', bands: 'A', make: ({ x, y, z, n }) => { const k = n(2, 4); return [`First, the soup! ${up(some(k, x))} and the same number of ${y.pl}, please. The Sultan can't eat ${kind(z)}!`, [plain(x, k), part(y, k, `the same number of ${y.pl}`), part(z, 0, `can't eat ${kind(z)}`)]]; } },
  { id: 'v2', part: 'c1', bands: 'A', make: ({ x, y, n }) => { const k = n(4, 6), j = n(1, 3); return [`First, the soup! I need ${some(k, x)}, but I've already got ${W(j)} in my bag. And ${some(2, y)}, please!`, [part(x, k - j, `I've already got ${W(j)}`), plain(y, 2)]]; } },
  { id: 'v3', part: 'c1', bands: 'A', make: ({ x, y, z, n }) => { const k = n(4, 6), j = n(2, 3); return [`First, the soup, for ${W(k)} people! Everybody gets ${one(x)}. The pot needs ${some(j, y)}, but no ${kind(z)}!`, [part(x, k, `for ${W(k)} people`, 'Everybody gets one! How many people are there?'), plain(y, j), part(z, 0, `no ${kind(z)}`)]]; } },
  { id: 'v4', part: 'c1', bands: 'B', make: ({ x, y, z, n }) => { const k = n(2, 4), m = `as many ${x.pl} as ${y.pl}`; return [`Let's begin with the soup. I need ${m}, and ${some(k, y)} will do. Leave out the ${kind(z)}, though.`, [part(x, k, m), plain(y, k), part(z, 0, `Leave out the ${kind(z)}`)]]; } },
  { id: 'v5', part: 'c1', bands: 'B', make: ({ x, y, n }) => { const k = n(2, 3), j = n(1, 2); if (x.price * k * 2 > 16) return null; return [`Let's begin with the soup. Last year I took ${some(k, x)} and ${some(j, y)}. This year we'll have twice as many guests!`, [part(x, k * 2, 'twice as many guests'), part(y, j * 2, 'twice as many guests')]]; } },
  { id: 'v6', part: 'c1', bands: 'B', make: ({ x, y, z, n }) => { const k = n(2, 4), j = n(1, 2), m = `${W(j)} more than usual`; return [`Let's begin with the soup. I usually take ${some(k, x)}, but tonight I need ${m}. And ${some(2, y)}, but no ${kind(z)}.`, [part(x, k + j, m), plain(y, 2), part(z, 0, `no ${kind(z)}`)]]; } },
  { id: 'v7', part: 'c2', bands: 'A', make: ({ x, y, n }) => { const k = n(3, 4), j = n(1, 3); return [`Now the big plate! ${up(some(k, x))}, please. If you haven't got enough, give me ${some(j, y)}.`, { x: k, y: j }, some(k, x), `If you haven't got enough, give me ${some(j, y)}`]; } },
  { id: 'v8', part: 'c2', bands: 'A', make: ({ x, y, n }) => { const k = n(3, 4), j = n(1, 3); return [`Now the big plate! I'd like ${some(j, y)}, but only if you haven't got ${some(k, x)}. The Sultan likes those best!`, { x: k, y: j }, 'The Sultan likes those best', `only if you haven't got ${some(k, x)}`]; } },
  { id: 'v9', part: 'c2', bands: 'B', make: ({ x, y, n }) => { const k = n(3, 4), j = n(1, 3); return [`For the big plate I'd like ${some(k, x)}, unless you've got fewer than that. In that case, ${some(j, y)} will be fine.`, { x: k, y: j }, some(k, x), `unless you've got fewer than that. In that case, ${some(j, y)}`]; } },
  { id: 'v10', part: 'c2', bands: 'B', make: ({ x, y, n }) => { const k = n(3, 4), j = n(1, 3); return [`${up(some(j, y))} will do for the big plate, but the Sultan would rather have ${some(k, x)}. Let me have those, provided there are enough.`, { x: k, y: j }, `would rather have ${some(k, x)}`, 'provided there are enough']; } },
  { id: 'v11', part: 'c3', bands: 'A', make: (k, said) => `Now the sweet plate! I need ${W(k)} of those things... Oh, what's the word? ${said}` },
  { id: 'v12', part: 'c3', bands: 'B', make: (k, said) => `Next, the sweet plate. ${up(W(k))} of those things will be enough, but what do you call them? ${said}` },
  { id: 'v13', part: 'c4', bands: 'A', make: ({ n, z }) => { const k = n(2, 4); return [`Last, the table! ${up(W(k * 2))} guests are coming, and every two guests need a candle. A teapot, too, but no ${kind(z)}!`, [part(good('candle'), k, 'every two guests need a candle', 'Two guests can sit at one candle. How many candles is that?'), part(good('teapot'), 1, 'A teapot, too'), part(z, 0, `no ${kind(z)}`)]]; } },
  { id: 'v14', part: 'c4', bands: 'A', make: ({ n }) => { const k = n(2, 3); return [`Last, the table! There are ${W(k)} tables, and each table needs two candles. The Sultan sits alone: one more candle for him!`, [part(good('candle'), k * 2 + 1, 'one more candle for him', 'Two for each table, and one more for the Sultan!')]]; } },
  { id: 'v15', part: 'c4', bands: 'B', make: ({ n, z }) => { const k = n(2, 4); return [`Finally, the table. We're expecting ${W(k * 3)} guests, and one candle is enough for three of them. We needn't have any ${kind(z)}, but a teapot would be nice.`, [part(good('candle'), k, 'one candle is enough for three of them', 'Three guests can share one candle. How many do I need?'), part(good('teapot'), 1, 'a teapot would be nice'), part(z, 0, "needn't have any")]]; } },
  { id: 'v16', part: 'c4', bands: 'B', make: ({ n }) => { const k = n(2, 3); return [`Finally, the table. Each of the ${W(k)} tables needs two candles, except the Sultan's, which must have three. I've got enough teapots.`, [part(good('candle'), k * 2 + 1, 'must have three', "Two for each table, but three for the Sultan's table!"), part(good('teapot'), 0, 'enough teapots')]]; } },
  { id: 'v17', part: 'old', bands: 'A', make: ({ x, n }) => { const k = n(3, 5), j = n(1, 2); return [`Good evening! I'd love ${some(k, x)}, but an old man can't carry so much. Just ${W(j)}, please.`, [part(x, j, `Just ${W(j)}`)]]; } },
  { id: 'v18', part: 'old', bands: 'A', make: ({ x, y, n }) => { const j = n(1, 2); return [`Good evening! Everybody is buying ${kind(y)}, but I only want ${some(j, x)}. I'm not very hungry.`, [part(x, j, `I only want ${some(j, x)}`), part(y, 0, 'Everybody is buying')]]; } },
  { id: 'v19', part: 'old', bands: 'B', make: ({ x, n }) => { const k = n(3, 5), j = n(1, 2); return [`Good evening! I'd have taken ${some(k, x)} if my bag weren't so old. ${up(W(j))} will have to do.`, [part(x, j, `${up(W(j))} will have to do`)]]; } },
  { id: 'v20', part: 'old', bands: 'B', make: ({ x, y, n }) => { const j = n(1, 2); return [`Good evening! They say your ${kind(y)} ${mass(y) ? 'is' : 'are'} the best in town, but my doctor says no. ${up(some(j, x))} will be plenty.`, [part(x, j, `${up(some(j, x))} will be plenty`), part(y, 0, 'my doctor says no')]]; } },
];
/** The secret of the old man: what the Sultan really wants. Two goods are named, or none: then the story tells. */
export const SECRETS = [
  { id: 'x1', bands: 'A', want: 'orange', text: 'I know a secret. The Sultan has got a hundred teapots! But every evening he asks for one simple orange, and nobody listens.', mark: 'he asks for one simple orange' },
  { id: 'x2', bands: 'A', want: 'melon', text: 'I know a secret. Everybody gives the Sultan cakes, and he gives them to the birds. When he was a boy, he loved melons, and he still does!', mark: 'he loved melons, and he still does' },
  { id: 'x3', bands: 'A', want: 'candle', text: "I know a secret. The Sultan never drinks tea, so don't give him a teapot. He is afraid of the dark, but he doesn't tell anybody.", mark: 'He is afraid of the dark' },
  { id: 'x4', bands: 'A', want: 'basket', text: 'I know a secret. The Sultan loves picnics by the river. But a mouse has made a big hole in the old thing that he carries his food in!', mark: 'the old thing that he carries his food in' },
  { id: 'x5', bands: 'A', want: 'apple', text: "I know a secret. The Sultan's best friend is his white horse. A cake is bad for a horse, but it loves the small red fruit that grows on our trees!", mark: 'it loves the small red fruit' },
  { id: 'x6', bands: 'A', want: 'teapot', text: "I know a secret. The Sultan broke something last night, and today he had to make his tea in a flower pot! A cake or a candle can't help him.", mark: 'he had to make his tea in a flower pot' },
  { id: 'y1', bands: 'B', want: 'orange', text: 'Can you keep a secret? People think the Sultan wants expensive things. In fact, nothing makes him happier than a fresh orange.', mark: 'nothing makes him happier than a fresh orange' },
  { id: 'y2', bands: 'B', want: 'candle', text: 'Can you keep a secret? The Sultan used to collect teapots, but he has given them all away. These days he reads all night, so he always needs more light.', mark: 'he always needs more light' },
  { id: 'y3', bands: 'B', want: 'basket', text: "Can you keep a secret? The Sultan has had enough of cakes. He would love to go shopping like everyone else, if only he had something to put his shopping in.", mark: 'if only he had something to put his shopping in' },
  { id: 'y4', bands: 'B', want: 'teapot', text: "Can you keep a secret? The Sultan can't stand sweet things. What he misses most is his cup of tea: he has just dropped the thing that his grandmother made it in.", mark: 'he has just dropped the thing that his grandmother made it in' },
  { id: 'y5', bands: 'B', want: 'melon', text: 'Can you keep a secret? As a boy, the Sultan used to take melons from the palace garden when nobody was looking. He says that no cake has ever tasted as good.', mark: 'used to take melons' },
  { id: 'y6', bands: 'B', want: 'apple', text: "Can you keep a secret? The Sultan's horse is ill, and she won't touch anything except apples. He worries about her far more than about his dinner.", mark: "she won't touch anything except apples" },
];
/** The tests read every sentence of the feast. */
export const FEAST_IDS = FEAST.map((f) => f.id);
/** The whole feast: { shelves: [six goods, six goods], left: the baskets of the first evening hour, secret, courses: [soup, big plate, sweet plate, table], old, total, paid,
 *  offers: [too little, the last one] }. Every course is like an order of makeOrder. pick(list): chooses frames (the fresh ones first). ids: only these frames (tests). */
export function makeFeast({ grade = 6, rnd = Math.random, pick = null, only = null }) {
  const n = between(rnd), by = (part) => { const l = FEAST.filter((f) => f.part === part && suits(f, grade)), o = only && l.find((f) => only.includes(f.id)); return o || (pick ? pick(l) : pickOf(l, rnd)); }, fr = { c1: by('c1'), c2: by('c2'), c3: by('c3'), c4: by('c4'), old: by('old') }, sec = SECRETS.filter((x) => suits(x, grade)), secret = (only && sec.find((x) => only.includes(x.id))) || (pick ? pick(sec) : pickOf(sec, rnd)), low = pick ? pick(HAG.filter((f) => f.part === 'feast' && suits(f, grade))) : pickOf(HAG.filter((f) => f.part === 'feast' && suits(f, grade)), rnd);
  for (let k = 0; ; k++) {
    const extra = pickOf(['orange', 'melon', 'apple'], rnd), one1 = byName([...SOUP, extra].map(good)), fruits = SWEET.includes(secret.want) ? [secret.want, pickOf(SWEET.filter((x) => x !== secret.want), rnd)] : mixed(SWEET, rnd).slice(0, 2), two = byName(['cake', 'candle', 'teapot', 'basket', ...fruits].map(good));
    const order = (f, text, parts, more = {}) => { const want = wants(parts); return { id: f.id, part: f.part, text, parts: asWritten(text, parts), want, total: totalOf(want), who: '', ...more }; }, small = SOUP.map(good), [a, b, z] = mixed(small, rnd);
    if (mass(a) || mass(b)) continue; const r1 = fr.c1.make({ x: a, y: b, z, n }); if (!r1) continue; const c1 = order(fr.c1, ...r1); if (!natural(c1.text, c1.want)) continue;
    // the big plate: what is left after the soup decides
    const [x, y] = mixed(small.filter((g) => !mass(g) || g.en === 'loaf of bread').filter((g) => !c1.want[g.en]), rnd); if (!x || !y || mass(x)) continue; const hit = rnd() < 0.4, r2 = fr.c2.make({ x, y, n }), [t2, q2, m1, m2] = r2, left = Object.fromEntries(one1.map((g) => [g.en, (c1.want[g.en] || 0) + n(2, 3)])); left[x.en] = hit ? q2.x + n(0, 1) : q2.x - n(1, 2); left[y.en] = Math.max(left[y.en], q2.y + 1); if (Object.values(left).some((v) => v > FULL)) continue;
    const c2 = order(fr.c2, t2, hit ? [part(x, q2.x, m1, `Count my ${x.pl}, please. There are enough!`), part(y, 0, m2, `But there are enough ${x.pl}! Count them.`)] : [part(x, 0, m2, `Count your ${x.pl}. Are there ${W(q2.x)}?`), part(y, q2.y, m2)], { hit }); if (hit) c2.parts[0].line = `Count your ${x.pl}. There are enough!`; if (!natural(t2, c2.want)) continue;
    const rd = makeRiddle({ goods: two, left: 1, rnd, grade, many: true, pool: ['cake', ...fruits] }); if (!rd) continue; const kk = n(2, 3), t3 = fr.c3.make(kk, rd.said); if (t3.length > 165) continue; const w3 = `${W(kk)} of those things`, c3 = order(fr.c3, t3, [part(good(rd.want), kk, up(w3) === t3.slice(t3.indexOf(up(w3)), t3.indexOf(up(w3)) + w3.length) ? up(w3) : w3, `How many did I say?`), ...two.filter((g) => g.en !== rd.want).map((g) => { const c = rd.clues.find((d) => d.test(g) !== true); return part(g, 0, c.words, c.price ? 'No, look at the prices again!' : 'No, that is the wrong thing!'); })], { riddle: rd });
    const r4 = fr.c4.make({ n, z: good(pickOf(['basket', 'cake'], rnd)) }), c4 = order(fr.c4, ...r4), ox = pickOf(one1.filter((g) => !mass(g) && g.price < 5), rnd), oy = pickOf(one1.filter((g) => g !== ox), rnd), ro = fr.old.make({ x: ox, y: oy, n }), old = order(fr.old, ...ro); if (!natural(old.text, old.want) || one1.some((g) => (c1.want[g.en] || 0) + (c2.want[g.en] || 0) + (old.want[g.en] || 0) > left[g.en])) continue;
    const total = c1.total + c2.total + c3.total + c4.total; if (total < 34 || total > 49) continue; const first = makeOffer({ ids: [low.id], low: true, tags: [total, total], rnd }); if (!first) continue;
    const second = makeOffer({ ids: mixed(HAG.filter((f) => f.part === 'feast2' && suits(f, grade)).map((f) => f.id), rnd), tags: [total, total], paid: first.paid, m: first.max, rnd }); if (!second || second.max > 45) continue;
    return { shelves: [one1, two], left, secret, courses: [c1, c2, c3, c4], old, total, paid: first.paid, offers: [first, second] };
  }
}
export const COURSES = ['The soup', 'The big plate', 'The sweet plate', 'The table'], CART_FULL = ['Good! That goes on the cart.', 'Lovely! What a feast this will be.', 'Just right! Next, please.', 'Perfect! Now let me see the bill.'];

// ---------------------------------------------------------------- what happens in a visit of levels 4 to 6
/** The steps: 'hag' (turns: the parts of the talk), 'auction', 'riddle', 'tell', and for the feast 'order', 'secret', 'feastlow', 'feastsell', 'pay', 'gift'. */
export function planLate(level, rnd = Math.random) {
  const h = (part, low = false, back = false) => ({ kind: 'hag', part, low, back }), r = (left, more = {}) => ({ kind: 'riddle', left, ...more });
  if (level === 4) return [h('warm'), h('warm'), h('twist'), h('twist', true, true), { kind: 'auction' }, ...mixed([h('twist', true), h('twist'), h('twist', true, true)], rnd), h('final')];
  if (level === 5) return [r(1), r(1), r(2), r(1), { kind: 'tell' }, r(2, { fresh: true }), ...mixed([r(1), r(3)], rnd), { kind: 'tell', again: true }, r(1, { three: true })];
  return [{ kind: 'order', at: 0 }, { kind: 'order', at: 1 }, { kind: 'order', at: 'old' }, { kind: 'secret' }, { kind: 'order', at: 2 }, { kind: 'order', at: 3 }, { kind: 'feastlow' }, { kind: 'feastsell' }, { kind: 'pay' }, { kind: 'gift' }];
}
/** The ids of the haggle frames for a part. */
export const hagIds = (part, grade, low = false) => HAG.filter((f) => f.part === part && suits(f, grade) && (!low || f.low)).map((f) => f.id);
/** The very first tries: no points. */
export const LATE_TRIALS = {
  6: (shelf) => { const x = shelf.find((g) => g.en !== 'loaf of bread'), mark = `two ${x.pl}`; return { id: '', text: `Good morning! Please put ${mark} in my cart.`, parts: [part(x, 2, mark, `I asked for ${mark}, please.`)], want: { [x.en]: 2 }, total: 2 * x.price, who: '' }; },
  4: () => ({ id: '', text: "I like it! I've got seven gold.", max: 7, tag: 10, paid: 5, low: false, sum: '7', marks: ["I've got seven gold"], who: '' }),
  5: () => { const c = [{ id: '', words: "you can't eat it", test: (g) => !isFood(g) }, { id: '', words: "it's cheaper than the teapot", test: (g) => g.price < 9, price: true }]; return { id: '', text: "What's the word? You can't eat it, and it's cheaper than the teapot.", said: '', clues: c, want: 'candle', fits: ['candle'], asks: [] }; },
};
export const TRIAL_STALL = ['apple', 'cake', 'candle', 'carrot', 'egg', 'fish', 'orange', 'teapot'].map(good);
function sampleLate(level, grade, rnd) {
  const out = [], price = (s) => s.map((g) => `${called(g.en)} ${g.price}`).join(', '), offer = (q, note = '') => ({ id: q.id, ask: `${note}Price on the tag: ${q.tag}. Layla paid ${q.paid}. "${q.text}" What do you say?`, answer: q.low ? 'Sorry!' : `${q.max} gold` });
  if (level === 4) {
    for (const part of ['warm', 'twist', 'final']) for (const id of hagIds(part, grade)) for (const low of part === 'twist' && hag(id).low ? [false, true] : [false]) { const q = makeOffer({ ids: [id], low, rnd }); if (q) { out.push(offer(q)); } }
    for (const id of hagIds('back', grade)) for (let i = 0; i < 40; i++) { const a = makeOffer({ ids: mixed(hagIds('twist', grade, true), rnd), low: true, rnd }), b = a && makeOffer({ ids: [id], tags: [a.tag, a.tag], paid: a.paid, m: a.max, rnd }); if (b) { out.push(offer(b, `(He offered ${a.max} before.) `)); break; } }
    for (let i = 0; i < 4; i++) { const q = makeAuction(grade, rnd); out.push({ id: 'auction', ask: `AUCTION. ${q.bids.map((b) => `[${BIDDERS[b.who]}] ${b.text}`).join('  ')} Who gets the lamp, and for how much?`, answer: `${BIDDERS[q.bids[q.best].who]}, ${q.max}` }); }
  } else if (level === 5) {
    for (let i = 0; i < 12; i++) { const goods = newStall(rnd), left = i % 3 === 2 ? 2 : i % 6 === 1 ? 3 : 1, q = makeRiddle({ goods, left, three: i % 6 === 3, use: TRUTHS[i % 12].id, rnd, grade }); if (q) out.push({ id: q.id, ask: `[${price(goods)}] "${q.text}"${q.asks.length ? `   Which question tells you what it is? ${q.asks.map((e, k) => `${k + 1}) ${e.q}`).join('  ')}` : ''}`, answer: q.asks.length ? `${q.fits.map(called).join(' or ')}; ask ${q.asks.findIndex((e) => e.good) + 1}` : called(q.want) }); }
    for (let i = 0; i < 4; i++) { const goods = newStall(rnd), q = makeTell({ goods, rnd, grade }); out.push({ id: 'tell', ask: `[${price(goods)}] Which TWO cards say that you mean the ${called(q.want)} and nothing else? ${q.cards.map((c, k) => `${k + 1}) ${c.words}`).join('  ')}`, answer: q.right.map((i) => i + 1).join(' and ') }); }
  } else {
    const f = makeFeast({ grade, rnd }), stock = Object.entries(f.left).map(([k, n]) => `${called(k)} ${n}`).join(', '); [...f.courses.slice(0, 2), f.old, ...f.courses.slice(2)].forEach((q) => out.push({ id: q.id, ask: `"${q.text}"${q.part === 'c2' ? `   (in the baskets: ${stock}; the soup has been taken out: ${inWords(f.courses[0].want)})` : ''}${q.part === 'c3' ? `   [${price(f.shelves[1])}]` : ''}`, answer: inWords(q.want) }));
    out.push(offer(f.offers[0]), offer(f.offers[1], `(He offered ${f.offers[0].max} before.) `)); for (const x of mixed(SECRETS.filter((s) => suits(s, grade)), rnd).slice(0, 3)) out.push({ id: x.id, ask: `"${x.text}" What will you give the Sultan? [apple, basket, cake, candle, melon, orange, teapot]`, answer: x.want });
  }
  return out;
}
