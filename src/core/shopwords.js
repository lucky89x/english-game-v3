// (25/12, turn 158) What a keeper asks about the shelf, and the way back from a sale. Pure rules (ui/shop.js draws them).
// The word quest took its words from every item of the game: Bram asked for blades nobody sells, and two of the answers could carry the same
// Vietnamese name. Now a quest is made of the things on the keeper's own shelf, and no two answers of a question share a name, a meaning or a picture.
import { ITEMS, bag, home, sell, wear, shopList } from './rules.js';
import { GOODS, sellable, sellGoods, goods } from './goods.js';
import { iconOf } from './icons.js';

/** The meaning without what stands in brackets: "kiếm than hồng (hệ Lửa)" and "kiếm than hồng" are one meaning. */
export const meaning = (it) => it.vi.split(' (')[0].trim().toLowerCase();
/** The things a counter can ask about: [{ id, en, vi, icon }]. The market buys, so it asks about what it buys: the child's own things first, then the goods. */
export function shelfWords(p, k) {
  if (k !== 'market') return shopList(k).map((id) => ({ id, en: ITEMS[id].en, vi: ITEMS[id].vi, icon: '' }));
  const own = sellable(p).map((g) => ({ id: g.id, en: g.en, vi: g.vi, icon: g.icon })), have = new Set(own.map((g) => g.id));
  return [...own, ...Object.entries(GOODS).filter(([id]) => !have.has(id)).map(([id, g]) => ({ id, en: g.en, vi: g.vi, icon: g.icon }))];
}
const picOf = (w) => iconOf(w.id) || w.icon || w.id;
/** "apple" and "golden apple", "Health Potion" and "Small Health Potion": a golden apple IS an apple, so the two never stand in one question. */
const inside = (a, b) => ` ${b.en.toLowerCase()} `.includes(` ${a.en.toLowerCase()} `);
/** What the question shows as the meaning: the element stays ("kiếm neon (hệ Băng)" is the Neon Ice Blade), the numbers go. */
export const shown = (w) => w.vi.replace(/ \((?!hệ )[^)]*\)/g, '');
const apart = (a, b) => !inside(a, b) && !inside(b, a) && a.en.toLowerCase() !== b.en.toLowerCase() && meaning(a) !== meaning(b) && picOf(a) !== picOf(b);
const mix = (list, rnd) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Three questions: hear the word and touch its picture, read the meaning and choose the word, hear again. [{ kind: 'hear' | 'name', word, opts: [word, word, word], a }], or null when the shelf is too small. */
export function shopQuest(p, k, rnd = Math.random) {
  const words = shelfWords(p, k), out = [];
  for (const word of mix(words, rnd)) {
    if (out.length === 3) break; const far = mix(words, rnd).filter((w) => w.id !== word.id && apart(w, word)); let others = null;
    for (let i = 0; i < far.length && !others; i++) { const b = far.slice(i + 1).find((w) => apart(w, far[i])); if (b) others = [far[i], b]; }
    if (!others) continue; const opts = mix([word, ...others], rnd); out.push({ kind: out.length % 2 ? 'name' : 'hear', word, opts, a: opts.indexOf(word) });
  }
  return out.length === 3 ? out : null;
}

// ---------------------------------------------------------------- "sold by one click": until the shop is left, a thing can be bought back for the gold that was paid for it
/** Sells one thing; returns what is needed to give it back ({ id, gold, worn }) or null. */
export function sellOne(p, id) {
  const it = ITEMS[id]; if (!it) return null; const worn = bag(p)[it.slot] === id, gold = sell(p, id); return gold ? { id, gold, worn } : null;
}
/** Sells goods (one kind, or all of them); returns { gold, n, goods, fish } or null. */
export function sellMany(p, id = null) {
  const list = sellable(p).filter((g) => !id || g.id === id), r = sellGoods(p, id); if (!r.n) return null;
  const rec = { ...r, goods: {}, fish: {} }; for (const g of list) rec[g.fish ? 'fish' : 'goods'][g.id] = g.n; return rec;
}
/** Gives back what a record of a sale says, for the same gold. { ok, less } (less: the gold that is missing). */
export function buyBack(p, rec) {
  const less = rec.gold - p.stats.gold; if (less > 0) return { ok: false, less };
  if (rec.goods) { const g = goods(p), f = p.fish || (p.fish = {}); for (const [id, n] of Object.entries(rec.goods)) g[id] = (g[id] || 0) + n; for (const [id, n] of Object.entries(rec.fish)) f[id] = (f[id] || 0) + n; } else {
    const it = ITEMS[rec.id], b = bag(p);
    if (it.slot === 'food') { if (rec.id === 'bread') b.food += 1; else if (rec.id === 'forest_stew') b.stew = (b.stew || 0) + 1; else { const P = b.pantry || (b.pantry = {}); P[rec.id] = (P[rec.id] || 0) + 1; } }
    else if (it.slot === 'home' || it.slot === 'yard') { const h = home(p); if (h.items.includes(rec.id)) return { ok: false, less: 0 }; h.items.push(rec.id); }
    else { if (b.owned.includes(rec.id)) return { ok: false, less: 0 }; b.owned.push(rec.id); if (rec.worn && !b[it.slot]) { b[it.slot] = rec.id; wear(p); } }
  }
  p.stats.gold -= rec.gold; return { ok: true, less: 0 };
}
