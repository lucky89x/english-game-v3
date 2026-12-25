// (25/12, turn 158) One small line for everything the big sign in the middle says (ui/ui.js toast). Before, every message covered the one before it: a reward hid
// "you levelled up", the daily reward hid the ship's. Two kinds:
//  - news (it begins with one of the signs below): it is never lost. It waits until the news before it has been read;
//  - quick feedback (everything else: "+40 máu", "Mana đã đầy"): shown at once, because it answers what the child has just done. A quick line that comes over
//    a news line lets that news come back afterwards.
// Pure: the clock is given, so the unit test needs no browser.
import { maxHp } from './save.js';
import { ITEMS, playerAtk } from './rules.js';
import { free } from './skills.js';

const SIGNS = ['🎁', '📜', '⚓', '🏆', '🏡', '🏠', '🎪', '⚔', '🐠', '⚠', '🦉', '🎟', '✔ Xong', '🏅', '🎉', '✨ Rớt', 'Quest done!'];
export const isNews = (text) => SIGNS.some((s) => String(text).startsWith(s));
/** How long a line stands, in milliseconds: a long one stays long enough to be read. */
export const readTime = (text) => Math.min(7, Math.max(2.2, 1 + String(text).length * 0.06)) * 1000;
const LEAST = 1100;      // a quick line stands at least this long before a waiting news takes its place

export class NewsLine {
  constructor() { this.now = null; this.wait = []; }
  /** A new message at time t (ms). Returns the line to show now, or null when it waits (or is already there). */
  push(text, low, t) {
    text = String(text); const x = { text, low: !!low, news: isNews(text), long: readTime(text), at: t }, cur = this.showing(t);
    if (!x.news) {      // quick: at once; a news line that had not been read comes back first
      if (cur && cur.news && t - cur.at < cur.long * 0.7) this.wait.unshift(cur);
      return (this.now = x);
    }
    if ((cur && cur.text === text) || this.wait.some((w) => w.text === text)) return null;
    if (this.wait.length || (cur && (cur.news || t - cur.at < LEAST))) { this.wait.push(x); return null; }
    return (this.now = x);
  }
  /** The line on the screen at time t, or null. */
  showing(t) { return this.now && t - this.now.at < this.now.long ? this.now : null; }
  /** Called now and then: the next waiting line when its turn has come, else null. */
  tick(t) {
    if (!this.wait.length) return null; const cur = this.showing(t);
    if (cur && (cur.news || t - cur.at < Math.max(LEAST, cur.long * 0.75))) return null;
    const x = this.wait.shift(); x.at = t; return (this.now = x);
  }
  clear() { this.now = null; this.wait = []; }
}

/** What the levels from `from` to `to` gave this child, for the level-up card: more health, stronger hits, skill points to spend, and the goods that can be bought
 *  now for the first time. sellers: who sells them in the lands that are open ([] : no goods on the card). */
export function levelGains(profile, from, to, sellers = []) {
  const at = (level) => ({ ...profile, stats: { ...profile.stats, level } }), a = at(from), b = at(to), have = (profile.inv && profile.inv.owned) || [];
  const goods = Object.entries(ITEMS).filter(([id, it]) => it.level > from && it.level <= to && sellers.includes(it.seller) && ['weapon', 'armor', 'charm'].includes(it.slot) && !have.includes(id)).map(([id]) => id);
  const el = profile.magic && profile.magic.el, mine = goods.filter((id) => !ITEMS[id].el || ITEMS[id].el === el);      // the gear of the other three elements is of no use to this hero
  return { from, to, hp: [maxHp(a), maxHp(b)], atk: [playerAtk(a), playerAtk(b)], points: to - from, free: free(b), goods: mine };
}
