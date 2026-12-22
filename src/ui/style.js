// Style Studio (Map 2 boutique, 18/11: "mini games like the girls' games, with English"). An original dress-up game:
// each customer asks in English for clothes of given colours ("I'd like a pink hat and blue shoes, please."); the child
// picks a clothes type from the tabs, then a colour, and dresses the model; "Done" checks the outfit. Colours and
// clothes are the words practised. Higher tiers ask for more items. Same board interface as the arcade games.
import { speak } from './speech.js';
import { fromStyleOrder } from '../core/wardrobe.js';
import { Folk } from './art/shops.js';
import { boutique, SHOPPERS, suits, spot } from './art/boutique.js';

export const COLORS = { red: '#e8443a', blue: '#2f6fd0', yellow: '#f6c62e', green: '#3fae4a', pink: '#ff8fc0', purple: '#9a5ae0', black: '#2a2a30', white: '#f4f4f4', orange: '#ff8a1a', brown: '#8a5a30' };
export const CLOTHES = ['hat', 'T-shirt', 'skirt', 'trousers', 'dress', 'shoes', 'bag', 'glasses', 'scarf'];
const ART = { hat: 'a hat', 'T-shirt': 'a T-shirt', skirt: 'a skirt', trousers: 'trousers', dress: 'a dress', shoes: 'shoes', bag: 'a bag', glasses: 'glasses', scarf: 'a scarf' };
/** Where each piece is worn: a dress covers both the top and the bottom. */
const SLOT = { hat: 'head', 'T-shirt': 'top', skirt: 'bottom', trousers: 'bottom', dress: 'body', shoes: 'feet', bag: 'hand', glasses: 'face', scarf: 'neck' };
const article = (c, item) => (ART[item].startsWith('a ') ? `${/^[aeiou]/.test(c) ? 'an' : 'a'} ${c} ${item}` : `${c} ${item}`);

/** An order of n different pieces that can be worn together. */
export function makeOrder(rnd, n) {
  const out = [], used = new Set(), cols = Object.keys(COLORS);
  for (let t = 0; out.length < n && t < 60; t++) {
    const item = CLOTHES[Math.floor(rnd() * CLOTHES.length)], slot = SLOT[item];
    const clash = used.has(slot) || (slot === 'body' && (used.has('top') || used.has('bottom'))) || ((slot === 'top' || slot === 'bottom') && used.has('body'));
    if (clash) continue;
    used.add(slot); out.push({ item, color: cols[Math.floor(rnd() * cols.length)] });
  }
  return out;
}
export const orderText = (o) => { const p = o.map((x) => article(x.color, x.item)); return `I'd like ${p.length > 1 ? p.slice(0, -1).join(', ') + ' and ' + p[p.length - 1] : p[0]}, please.`; };
/** Points for an outfit: 20 per asked piece worn in the right colour, minus 5 for each other piece put on. */
export function scoreOutfit(order, worn) {
  let right = 0; for (const o of order) if (worn[o.item] === o.color) right += 1;
  const extra = Object.keys(worn).filter((k) => worn[k] && !order.some((o) => o.item === k && o.color === worn[k])).length;
  return { right, total: order.length, points: Math.max(0, right * 20 - extra * 5) };
}

export function styleGame(rnd = Math.random, tier = 1) {
  const per = [0, 2, 3, 4][tier] || 2, CUSTOMERS = 5;
  const g = { title: '👗 Style Studio', help: 'Đọc yêu cầu tiếng Anh của khách. Chọn loại đồ ở hàng trên, rồi chọn màu. Xong bấm DONE.', score: 0, n: 0, tab: 'hat', worn: {}, order: makeOrder(rnd, per), msg: '', msgT: 0, endT: 0, happy: 0, won: [], folk: new Folk(SHOPPERS, CUSTOMERS, suits) };
  const COLS = Object.keys(COLORS); g.folk.next(g.order); g.orderText = () => orderText(g.order);
  g.info = () => `Khách ${Math.min(g.n + 1, CUSTOMERS)}/${CUSTOMERS} · Điểm ${g.score}`;
  const say = () => speak(orderText(g.order), true, 0.9);
  setTimeout(say, 300);
  const wear = (item, color) => {
    const slot = SLOT[item];
    if (g.worn[item] === color) { delete g.worn[item]; return; }
    for (const k of Object.keys(g.worn)) { const s = SLOT[k]; if (s === slot || (slot === 'body' && (s === 'top' || s === 'bottom')) || ((slot === 'top' || slot === 'bottom') && s === 'body')) delete g.worn[k]; }
    g.worn[item] = color;
  };
  g.update = (dt) => { g.folk.update(dt); g.msgT = Math.max(0, g.msgT - dt); g.happy = Math.max(0, g.happy - dt); if (g.n >= CUSTOMERS) g.endT += dt; };
  g.click = (x, y) => {
    if (g.n >= CUSTOMERS) return;
    if (y > 92 && y < 128 && x > 226) { const i = Math.floor((x - 228) / 36); if (CLOTHES[i]) g.tab = CLOTHES[i]; return; }      // tabs
    if (y > 150 && y < 470 && x > 236) { const c = Math.floor((x - 236) / 108), r = Math.floor((y - 150) / 64), k = r * 3 + c; if (c < 3 && COLS[k]) { g.folk.touch(); wear(g.tab, COLS[k]); if (g.worn[g.tab]) g.folk.fx.sparkle(...spot(g.tab), 8, 32); } return; }      // colours
    if (y > 486 && y < 540 && x > 400) {          // DONE
      const s = scoreOutfit(g.order, g.worn), outfit = g.worn; g.score += s.points; g.n += 1; if (s.right === s.total && s.points === s.total * 20) g.won.push(...fromStyleOrder(g.order));      // a perfect customer: the wearable pieces go to the wardrobe
      g.msg = s.right === s.total ? 'Perfect! I love it!' : s.right ? `Nice, but I asked for: ${orderText(g.order).replace("I'd like ", '').replace(', please.', '')}` : `Oh no! I asked for ${orderText(g.order).replace("I'd like ", '').replace(', please.', '')}`;
      g.msgT = 2.6; g.happy = s.right === s.total ? 1.4 : 0; speak(g.msg, false, 0.95);
      if (g.n < CUSTOMERS) { g.order = makeOrder(rnd, per); g.worn = {}; setTimeout(say, 2600); }
      g.msgOk = s.right === s.total; g.folk.serve({ worn: outfit }, s.right === s.total ? 1 : s.right ? 0 : -1, s.points, g.n < CUSTOMERS ? g.order : null);
      return;
    }
    if (y > 486 && y < 540 && x > 236 && x < 390) { g.folk.press('hear'); say(); }          // hear again
  };
  g.done = () => (g.n >= CUSTOMERS && g.endT > 1.2 ? { id: 'style', score: g.score, gold: Math.min(35, Math.floor(g.score / 10)), exp: Math.min(45, Math.floor(g.score / 7)), text: `Style Studio: ${g.score} points!`, unlock: g.won } : null);
  const paint = boutique(g, { COLORS, CLOTHES, total: CUSTOMERS }); g.draw = (c, w, h, t) => paint(c, t);
  return g;
}
