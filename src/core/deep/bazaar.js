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
// customers and orders two goods. Later levels: more rows in LEVELS, more FRAMES, a new line in plan().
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
];
export const HELPER = { en: 'I will underline the important words, and the pencil is free.', vi: 'Cô Layla gạch chân những chữ quan trọng, còn bút chì thì dùng miễn phí. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'grandchildren:các cháu (của ông bà)|plenty:rất nhiều|definitely:chắc chắn|scene:cảnh phim|couple:một đôi, hai cái|pies:bánh nướng có nhân|whatever:bất cứ điều gì|nowadays:ngày nay|afterwards:sau đó|indoors:ở trong nhà|sum:tổng số tiền|possible:có thể được|needn\'t:không cần|sold:đã bán (sold out: hết hàng)|tray:cái khay|unless:trừ khi|otherwise:nếu không thì|whichever:cái nào cũng được, miễn là|altogether:tổng cộng|fewer:ít hơn|twice:hai lần, gấp đôi|neither:không cái nào trong hai|nor:cũng không|fuller:đầy hơn|shopkeeper:người bán hàng|haven\'t:chưa có, không có';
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
  const out = [], shelf = newShelf(rnd), left = openStock(shelf, rnd), names = (s) => s.map((g) => `${g.en} ${g.price}`).join(', '), stock = (l) => Object.entries(l).map(([k, n]) => `${k} ${n}`).join(', ');
  if (level === 2) for (const q of mixed(newsOf(grade), rnd).slice(0, 4)) out.push({ id: q.id, ask: `NEWS: ${q.text}\n   Choose three of: ${mixed(q.goods, rnd).join(', ')}. Which one will sell best?`, answer: `${q.want.join(', ')}; best: ${q.star}` });
  if (level === 3) { const q = makeNoon(shelf, grade, rnd); out.push({ id: 'noon', ask: `NOTES: ${q.notes.map((x) => `[${x.who}] ${x.text}`).join('  ')}\n   In the baskets: ${stock(q.left)}. Which two goods must the cart bring?`, answer: q.right.join(', ') }); }
  for (const p of level === 3 ? ['warm', 'twist', 'final'] : ['warm', 'twist', 'final']) for (const id of idsFor(level, p, grade)) { const q = level === 3 ? makeStockOrder({ ids: [id], left, hit: rnd() < 0.5, rnd, grade }) : makeOrder({ id, shelf: newShelf(rnd), rnd, grade }); if (!q) continue; const pay = makePay({ total: q.total, wish: rnd() < 0.5, grade, rnd }); out.push({ id, ask: `${q.text}${level === 3 ? `   (in the baskets: ${stock(left)})` : ''}`, answer: inWords(q.want) }); if (pay && q.total) out.push({ id: pay.id, ask: `It costs ${q.total}. ${pay.text}`, answer: `change ${pay.due}${pay.rule ? ' in coins ' + JSON.stringify(pay.rule) : ''}` }); }
  return out;
}
