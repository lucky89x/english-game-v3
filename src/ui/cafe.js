// Seaside Café (Map 2, 18/11: "cooking game with English"). An original cooking game: each customer orders in English
// ("I'd like a burger with cheese and tomato, please."); the child picks the dish on the tabs, taps the ingredients that
// go on it, and from the third tier adds the drink. SERVE checks the plate. Dishes, foods and drinks are the words
// practised; tapping a food says its name aloud. Same board interface as the other arcade games.
import { speak } from './speech.js';
import { Folk } from './art/shops.js';
import { cafe, GUESTS } from './art/cafe_room.js';

export const DISHES = {
  sandwich: { art: 'a sandwich', fill: ['cheese', 'tomato', 'lettuce', 'ham', 'egg', 'cucumber'] },
  burger: { art: 'a burger', fill: ['beef', 'cheese', 'tomato', 'lettuce', 'onion', 'egg'] },
  pizza: { art: 'a pizza', fill: ['cheese', 'tomato', 'mushroom', 'ham', 'pepper', 'olives'] },
  salad: { art: 'a salad', fill: ['lettuce', 'tomato', 'cucumber', 'carrot', 'corn', 'egg'] },
};
export const DISH_IDS = Object.keys(DISHES);
export const DRINKS = ['orange juice', 'apple juice', 'milk', 'tea', 'lemonade', 'water'];
const container = (d) => (d === 'tea' ? 'a cup of tea' : `a glass of ${d}`);
const list = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]);

/** One customer's order: a dish, its fillings (2 at tier 1, 3 after) and, from tier 3, a drink. */
export function makeOrder(rnd, tier = 1) {
  const dish = DISH_IDS[Math.floor(rnd() * DISH_IDS.length)], pool = [...DISHES[dish].fill], n = tier <= 1 ? 2 : 3, fill = [];
  while (fill.length < n) fill.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return { dish, fill, drink: tier >= 3 ? DRINKS[Math.floor(rnd() * DRINKS.length)] : null, k: Math.floor(rnd() * 3) };
}
export function orderText(o) {
  const food = `${DISHES[o.dish].art} with ${list(o.fill)}`, all = o.drink ? `${food} and ${container(o.drink)}` : food;
  return [`I'd like ${all}, please.`, `Could I have ${all}, please?`, `I'll have ${all}, please.`][o.k % 3];
}
/** Points for a plate: 20 for the right dish, 15 for each asked ingredient on it, 15 for the right drink; minus 5 for each
 *  ingredient nobody asked for and for a wrong drink. */
export function scoreOrder(o, made) {
  const dish = made.dish === o.dish, fills = o.fill.filter((f) => made.fill.includes(f)).length, drink = !!(o.drink && made.drink === o.drink);
  const extra = made.fill.filter((f) => !o.fill.includes(f)).length + (made.drink && made.drink !== o.drink ? 1 : 0);
  const total = 1 + o.fill.length + (o.drink ? 1 : 0), right = (dish ? 1 : 0) + fills + (drink ? 1 : 0);
  return { right, total, extra, points: Math.max(0, (dish ? 20 : 0) + fills * 15 + (drink ? 15 : 0) - extra * 5) };
}
const spokenAsked = (o) => `${DISHES[o.dish].art.replace(/^a /, '')} with ${list(o.fill)}${o.drink ? ` and ${o.drink}` : ''}`;

export function cafeGame(rnd = Math.random, tier = 1) {
  const CUSTOMERS = 5, big = tier < 3;      // up to tier 2 the food tiles are big; tier 3 makes room for the drinks
  const g = { title: '🍳 Seaside Café', help: 'Đọc món khách gọi. Chọn món ở hàng trên (sandwich, burger, pizza, salad), bấm các nguyên liệu khách muốn' + (tier >= 3 ? ', chọn thêm đồ uống' : '') + '. Xong bấm SERVE.',
    score: 0, n: 0, dish: 'sandwich', fill: [], drink: null, order: makeOrder(rnd, tier), msg: '', msgT: 0, endT: 0, mood: 0, moodT: 0, folk: new Folk(GUESTS, CUSTOMERS), dropF: null, dropT: 0 };
  g.folk.next(g.order); g.orderText = () => orderText(g.order);
  g.info = () => `Khách ${Math.min(g.n + 1, CUSTOMERS)}/${CUSTOMERS} · Điểm ${g.score}`;
  const say = () => speak(orderText(g.order), true, 0.9);
  setTimeout(say, 300);
  const th = big ? 148 : 72, row = th + 8, shelf = () => DISHES[g.dish].fill;
  g.update = (dt) => { g.msgT = Math.max(0, g.msgT - dt); g.moodT = Math.max(0, g.moodT - dt); g.folk.update(dt); g.dropT = Math.max(0, g.dropT - dt); if (g.n >= CUSTOMERS) g.endT += dt; };
  g.click = (x, y) => {
    if (g.n >= CUSTOMERS) return;
    if (y > 92 && y < 130 && x > 232) { const d = DISH_IDS[Math.floor((x - 236) / 79)]; if (d && d !== g.dish) { g.folk.touch(); g.dish = d; g.fill = []; speak(DISHES[d].art.replace(/^a /, ''), false, 0.9); } return; }      // dish tabs
    if (y >= 146 && y < 146 + row * 2 && x > 236) {          // ingredient tiles
      const c = Math.floor((x - 236) / 108), r = Math.floor((y - 146) / row), f = shelf()[r * 3 + c];
      if (c < 3 && f && (y - 146) % row < th) { g.folk.touch(); const i = g.fill.indexOf(f); if (i >= 0) g.fill.splice(i, 1); else { g.fill.push(f); g.dropF = f; g.dropT = 0.26; speak(f, false, 0.9); } }
      return;
    }
    if (!big && y >= 322 && y < 322 + 118 && x > 236) {      // drinks (tier 3)
      const c = Math.floor((x - 236) / 108), r = Math.floor((y - 322) / 62), d = DRINKS[r * 3 + c];
      if (c < 3 && d && (y - 322) % 62 < 54) { g.folk.touch(); g.drink = g.drink === d ? null : d; if (g.drink) speak(d, false, 0.9); }
      return;
    }
    if (y > 486 && y < 540 && x > 400) {          // SERVE
      const s = scoreOrder(g.order, { dish: g.dish, fill: g.fill, drink: g.drink }), plate = { dish: g.dish, fill: g.fill, drink: g.drink }; g.score += s.points; g.n += 1;
      const perfect = s.right === s.total && !s.extra;
      g.msg = perfect ? 'Perfect! It looks delicious!' : `Hmm, I asked for ${spokenAsked(g.order)}.`; g.msgT = 2.8; g.mood = perfect ? 1 : -1; g.moodT = 2.4; speak(g.msg, false, 0.95);
      if (g.n < CUSTOMERS) { g.order = makeOrder(rnd, tier); g.fill = []; g.drink = null; g.dish = 'sandwich'; setTimeout(say, 2800); }
      g.msgOk = perfect; g.folk.serve(plate, perfect ? 1 : s.right ? 0 : -1, s.points, g.n < CUSTOMERS ? g.order : null, 2.6);
      return;
    }
    if (y > 486 && y < 540 && x > 236 && x < 390) { g.folk.press('hear'); say(); }      // hear again
  };
  g.done = () => (g.n >= CUSTOMERS && g.endT > 1.2 ? { id: 'cafe', score: g.score, gold: Math.min(35, Math.floor(g.score / 12)), exp: Math.min(45, Math.floor(g.score / 8)), text: `Seaside Café: ${g.score} points!` } : null);
  const paint = cafe(g, { DISHES, DISH_IDS, DRINKS, total: CUSTOMERS, big }); g.draw = (c, w, h, t) => paint(c, t);
  return g;
}
