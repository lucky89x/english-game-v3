// Beauty Salon (Map 2, 18/11: "mini games like the girls' games, with English"). An original makeover game: each
// customer asks in English for a hair style and colour, and (from the first tier) lipstick, eyeshadow and nail colours
// ("I'd like curly pink hair and red lipstick, please."). The child picks the tab (style, hair, lips, eyes, nails), then
// the style or colour, and the customer changes at once; DONE checks the look. Hair words, parts of the face and colours
// are the words practised. Higher tiers ask for more. Same board interface as the other arcade games.
import { speak } from './speech.js';
import { COLORS } from './style.js';
import { fromSalonOrder } from '../core/wardrobe.js';
import { Folk } from './art/shops.js';
import { salon, LADIES, part } from './art/salon_room.js';

export const STYLES = ['short', 'long', 'curly', 'wavy', 'ponytail', 'braids'];
export const TABS = [{ id: 'style', label: 'Style', name: 'hair style' }, { id: 'hair', label: 'Hair', name: 'hair colour' }, { id: 'lips', label: 'Lips', name: 'lipstick' }, { id: 'eyes', label: 'Eyes', name: 'eyeshadow' }, { id: 'nails', label: 'Nails', name: 'nail polish' }];
export const DEFAULT_LOOK = { style: 'short', hair: 'brown', lips: null, eyes: null, nails: null };
const an = (w) => (/^[aeiou]/.test(w) ? 'an' : 'a');
const list = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]);
export const hairText = (style, col) => ({ short: `short ${col} hair`, long: `long ${col} hair`, curly: `curly ${col} hair`, wavy: `wavy ${col} hair`, ponytail: `${an(col)} ${col} ponytail`, braids: `${col} braids` })[style];

/** An order: a hair style and colour, plus one (tier 1), two or all three of lips, eyes and nails. Never the look the customer already has. */
export function makeOrder(rnd, tier = 1) {
  const cols = Object.keys(COLORS), pick = (a) => a[Math.floor(rnd() * a.length)], o = { k: Math.floor(rnd() * 3) };
  do { o.style = pick(STYLES); o.hair = pick(cols); } while (o.style === DEFAULT_LOOK.style && o.hair === DEFAULT_LOOK.hair);
  const extras = ['lips', 'eyes', 'nails']; for (let i = extras.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [extras[i], extras[j]] = [extras[j], extras[i]]; }
  for (const e of extras.slice(0, Math.min(3, Math.max(1, tier)))) o[e] = pick(cols);
  return o;
}
const body = (o) => list([hairText(o.style, o.hair), ...(o.lips ? [`${o.lips} lipstick`] : []), ...(o.eyes ? [`${o.eyes} eyeshadow`] : []), ...(o.nails ? [`${o.nails} nails`] : [])]);
export const orderText = (o) => [`I'd like ${body(o)}, please.`, `Could you give me ${body(o)}, please?`, `I want ${body(o)}, please.`][o.k % 3];
/** Points for a look: 20 for each asked part done right (style, hair colour, lips, eyes, nails), minus 5 for each of lips, eyes, nails done when nobody asked. */
export function scoreLook(o, look) {
  const asked = ['style', 'hair', 'lips', 'eyes', 'nails'].filter((k) => o[k]), right = asked.filter((k) => look[k] === o[k]).length;
  const extra = ['lips', 'eyes', 'nails'].filter((k) => look[k] && !o[k]).length;
  return { right, total: asked.length, extra, points: Math.max(0, right * 20 - extra * 5) };
}

export function salonGame(rnd = Math.random, tier = 1) {
  const CUSTOMERS = 5, COLS = Object.keys(COLORS);
  const g = { title: '💇 Beauty Salon', help: 'Đọc yêu cầu tiếng Anh của khách. Chọn kiểu tóc, màu tóc, son môi, phấn mắt, sơn móng ở hàng trên, rồi chọn kiểu hoặc màu. Xong bấm DONE.',
    score: 0, n: 0, tab: 'style', look: { ...DEFAULT_LOOK }, order: makeOrder(rnd, tier), msg: '', msgT: 0, endT: 0, happy: 0, won: [], folk: new Folk(LADIES, CUSTOMERS) };
  g.folk.next(g.order); g.orderText = () => orderText(g.order); const changed = (id) => { g.folk.touch(); g.folk.fx.sparkle(...part(id), 9, 40); };
  g.info = () => `Khách ${Math.min(g.n + 1, CUSTOMERS)}/${CUSTOMERS} · Điểm ${g.score}`;
  const say = () => speak(orderText(g.order), true, 0.9);
  setTimeout(say, 300);
  g.update = (dt) => { g.msgT = Math.max(0, g.msgT - dt); g.happy = Math.max(0, g.happy - dt); g.folk.update(dt); if (g.n >= CUSTOMERS) g.endT += dt; };
  g.click = (x, y) => {
    if (g.n >= CUSTOMERS) return;
    if (y > 92 && y < 130 && x > 232) { const i = Math.floor((x - 236) / 63); if (TABS[i] && (x - 236) % 63 < 60) { g.tab = TABS[i].id; speak(TABS[i].name, false, 0.9); } return; }      // tabs
    if (y >= 156 && y < 366 && x > 236 && g.tab === 'style') {
      const c = Math.floor((x - 236) / 108), r = Math.floor((y - 156) / 106), k = r * 3 + c;
      if (c < 3 && (y - 156) % 106 < 98 && STYLES[k]) { g.look.style = STYLES[k]; changed('style'); speak(STYLES[k] === 'ponytail' || STYLES[k] === 'braids' ? STYLES[k] : `${STYLES[k]} hair`, false, 0.9); }
      return;
    }
    if (y >= 156 && y < 410 && x > 236) {
      const c = Math.floor((x - 236) / 108), r = Math.floor((y - 156) / 62), k = r * 3 + c, col = COLS[k];
      if (c < 3 && (y - 156) % 62 < 56 && col) { const t = g.tab; if (t !== 'hair' && g.look[t] === col) { g.look[t] = null; g.folk.touch(); } else { g.look[t] = col; changed(t); speak(col, false, 0.9); } }
      return;
    }
    if (y > 486 && y < 540 && x > 400) {          // DONE
      const s = scoreLook(g.order, g.look), look = g.look, asked = body(g.order); g.score += s.points; g.n += 1;
      const perfect = s.right === s.total && !s.extra; if (perfect) g.won.push(...fromSalonOrder(g.order));      // a perfect customer: hair bow, headband and bracelet go to the wardrobe
      g.msg = perfect ? 'Wow! I look beautiful!' : `Hmm, I asked for ${asked}.`; g.msgT = 2.8; g.happy = perfect ? 1.8 : 0; speak(g.msg, false, 0.95);
      if (g.n < CUSTOMERS) { g.order = makeOrder(rnd, tier); g.look = { ...DEFAULT_LOOK }; g.tab = 'style'; setTimeout(say, 2800); }
      g.msgOk = perfect; g.folk.serve({ look }, perfect ? 1 : s.right ? 0 : -1, s.points, g.n < CUSTOMERS ? g.order : null, 2.6);
      return;
    }
    if (y > 486 && y < 540 && x > 236 && x < 390) { g.folk.press('hear'); say(); }      // hear again
  };
  g.done = () => (g.n >= CUSTOMERS && g.endT > 1.2 ? { id: 'salon', score: g.score, gold: Math.min(35, Math.floor(g.score / 12)), exp: Math.min(45, Math.floor(g.score / 9)), text: `Beauty Salon: ${g.score} points!`, unlock: g.won } : null);
  const paint = salon(g, { COLORS, STYLES, TABS, total: CUSTOMERS }); g.draw = (c, w, h, t) => paint(c, t);
  return g;
}
