// (22/12, turn 141) The levels of the mini games (docs/KE_HOACH_MINI_GAME_SAU.md, section 1): what a child has reached in each game, the
// three stars of a level, the ideas she missed and the choice of tasks. Pure rules, no DOM; the map and the cards are in ui/levels.js, the
// games in core/deep/<id>.js (rules, sentences, LEVELS) and ui/deep/<id>.js (the board). A game with LEVELS = [] runs as it always did.
//   profile.mini.lv = { shroom: { top: 3, stars: [3, 2, 1], got: [7, 3, 1], pts: [80, 120, 60], seen: ['f12'], miss: ['f07'], tries: 0 } }
// top: the newest open level. stars, got, pts: by level - 1 (stars = how many, got = which ones: 1 the goal, 2 clean English, 4 the skill;
// a save without got still works). seen: the last 60 task ids, oldest first. miss: up to 8 ids that went wrong and were not mended.
// tries: visits in a row without the goal. lost (25/12, turn 157): by level - 1, how many sentences went wrong and were not mended in the LAST visit
// of that level; the map says so (unmended). Everything is optional: an old save has no lv at all.
import { PRIZES, wonPrize } from './landgames.js';

export const SEEN_MAX = 60, MISS_MAX = 8, HELP_AFTER = 2, GOAL = 1, CLEAN = 2, SKILL = 4;
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const whole = (v, max, min = 0) => { const n = typeof v === 'number' ? Math.floor(v) : NaN; return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : min; };
const count = (m) => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
const list = (v, n, max) => Array.from({ length: n }, (_, i) => whole(Array.isArray(v) ? v[i] : 0, max));
const ids = (v, max) => { const out = []; for (const x of Array.isArray(v) ? v : []) if (typeof x === 'string' && x && x.length <= 40) { const i = out.indexOf(x); if (i >= 0) out.splice(i, 1); out.push(x); } return out.slice(-max); };
const KNOWN = ['top', 'stars', 'got', 'pts', 'seen', 'miss', 'tries', 'lost'];
const rowOf = (profile, id) => { const lv = profile && isObj(profile.mini) && isObj(profile.mini.lv) ? profile.mini.lv : null; return lv && Object.prototype.hasOwnProperty.call(lv, id) && isObj(lv[id]) ? lv[id] : null; };

/** Where a child stands in a game of n levels: always a fresh, complete copy, whatever the save holds. Keys this file does not know (the
 *  `book` of Dream Weaver) come along as they are. top is 1..n; a level with a star opens the next one, also when that one was built later. */
export function lvOf(profile, id, n) {
  const N = Math.max(1, Math.floor(n) || 1), r = rowOf(profile, id), out = {};
  if (r) for (const k of Object.keys(r)) if (!KNOWN.includes(k) && k !== '__proto__') { try { const s = JSON.stringify(r[k]); if (s !== undefined) out[k] = JSON.parse(s); } catch { /* a thing that cannot be saved is not ours to keep */ } }
  const s = r || {}, stars = list(s.stars, N, 3), got = list(s.got, N, 7).map((m, i) => (count(m) === stars[i] && (!m || m & GOAL) ? m : [0, 1, 3, 7][stars[i]]));
  const best = profile && isObj(profile.mini) && isObj(profile.mini.best) ? profile.mini.best[id] : undefined, old = !r && typeof best === 'number' && wonPrize(id, best) ? 2 : 1;
  const starred = stars.reduce((m, x, i) => (x ? i + 2 : m), 1);
  return Object.assign(out, { top: Math.min(N, Math.max(old, starred, whole(s.top, N, 1))), stars, got, pts: list(s.pts, N, 999999), seen: ids(s.seen, SEEN_MAX), miss: ids(s.miss, MISS_MAX), tries: whole(s.tries, 99), lost: list(s.lost, N, 99) });
}
/** Has the child ever finished this level? (The idea card is shown until then.) */
export const visited = (st, level) => (st.pts[level - 1] || 0) > 0 || (st.stars[level - 1] || 0) > 0;
/** How many sentences of this level wait to be put right, for the card on the map: 0 when she has its three stars, or in an old save. */
export const unmended = (st, level) => (!st || (st.stars && st.stars[level - 1]) >= 3 ? 0 : (st.lost && st.lost[level - 1]) || 0);
/** Two visits in a row without the goal: the host offers one helper. */
export const helperDue = (st) => st.tries >= HELP_AFTER;

/** Writes the result of one visit and says what it brought. n: how many levels the game has now.
 *  res: { score, goal, clean, skill, pts, seen, miss, helper, keep }. goal may be left out in a game with a prize (then: enough points for the
 *  prize). seen: the ids of all tasks of this visit, miss: those that went wrong and were not mended (every other id in seen leaves the
 *  list of misses). helper: true = the skill star does not count. keep: { key: value } more things of the game itself to store.
 *  Returns { stars, newStar, opened, record, old, note, goal }: stars of the level now, how many new ones, the level that opened (0), whether
 *  the old record is beaten, the old record, one line in Vietnamese. Stars and top never go down. */
export function finish(profile, id, n, level, res) {
  const st = lvOf(profile, id, n), N = st.stars.length, L = whole(level, N, 1), i = L - 1, r = isObj(res) ? res : {};
  const goal = typeof r.goal === 'boolean' ? r.goal : wonPrize(id, r.score), mask = goal ? GOAL | (r.clean ? CLEAN : 0) | (r.skill && !r.helper ? SKILL : 0) : 0;
  const was = st.got[i], now = was | mask, old = st.pts[i], pts = whole(typeof r.pts === 'number' ? r.pts : r.score, 999999), record = old > 0 && pts > old, top = st.top;
  st.got[i] = now; st.stars[i] = count(now); st.pts[i] = Math.max(old, pts); st.tries = goal ? 0 : Math.min(99, st.tries + 1);
  if (goal && L >= st.top) st.top = Math.min(N, L + 1);
  const seen = ids(r.seen, SEEN_MAX), bad = ids(r.miss, MISS_MAX); st.seen = ids([...st.seen, ...seen], SEEN_MAX); st.miss = ids([...st.miss.filter((x) => !seen.includes(x)), ...bad], MISS_MAX);
  st.lost[i] = typeof r.undone === 'number' ? whole(r.undone, 99) : new Set((Array.isArray(r.miss) ? r.miss : []).filter((x) => typeof x === 'string' && x)).size;      // undone: from a game whose ids name a kind of sentence, not one sentence
  if (isObj(r.keep)) for (const k of Object.keys(r.keep)) if (!KNOWN.includes(k) && k !== '__proto__') st[k] = r.keep[k];
  if (isObj(profile)) {      // what a newer game wrote about levels this one does not have stays in the save
    const raw = rowOf(profile, id) || {}, tail = (k, max) => (Array.isArray(raw[k]) ? raw[k].slice(N, 24).map((v) => whole(v, max)) : []);
    if (!isObj(profile.mini)) profile.mini = { stars: [], best: {} }; if (!isObj(profile.mini.lv)) profile.mini.lv = {};
    profile.mini.lv[id] = { ...st, top: Math.max(st.top, whole(raw.top, 24, 1)), stars: [...st.stars, ...tail('stars', 3)], got: [...st.got, ...tail('got', 7)], pts: [...st.pts, ...tail('pts', 999999)], lost: [...st.lost, ...tail('lost', 99)] };
  }
  const newStar = count(now) - count(was), opened = st.top > top ? st.top : 0;
  const parts = [newStar ? `Màn ${L}: thêm ${newStar} sao (${st.stars[i]}/3).` : '', opened ? `Mở màn ${opened}!` : '', record ? `Kỷ lục mới của màn ${L}: ${pts} điểm (cũ ${old}).` : `Màn ${L}: ${pts} điểm${old > 0 ? `, kỷ lục ${old}` : ''}.`];
  return { stars: st.stars[i], newStar, opened, record, old, note: parts.filter(Boolean).join(' '), goal };
}

const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
/** k tasks out of a pool of { id, … }: at most two the child missed last time, then new ones, then those seen longest ago. The first of the list
 *  matter most; shuffle them when the order in the game does not. A pool that is too small gives what it has. */
export function pickFresh(pool, k, st, rnd = Math.random) {
  const miss = (st && st.miss) || [], seen = (st && st.seen) || [], all = mixed(pool, rnd), out = all.filter((x) => miss.includes(x.id)).slice(0, Math.min(2, k));
  const rest = all.filter((x) => !out.includes(x)), fresh = rest.filter((x) => !seen.includes(x.id)), old = rest.filter((x) => seen.includes(x.id)).sort((a, b) => seen.indexOf(a.id) - seen.indexOf(b.id));
  return [...out, ...fresh, ...old].slice(0, Math.max(0, k));
}

/** A missed IDEA comes back `gap` or more tasks later as an EXTRA task: worth record points, never a point of the score, so it cannot help
 *  somebody who guesses. At most `max` in one visit. Per visit: const again = new Again(); after a wrong task again.missed(n, idea, id);
 *  before the next task: const a = again.due(n) (null, or { idea, id } which is then taken off the list); solved: again.mended(id). */
export class Again {
  constructor(gap = 2, max = 2) { this.gap = gap; this.max = max; this.list = []; this.given = 0; this.lost = new Set(); }
  missed(n, idea, id) { this.lost.add(id); this.list.push({ n, idea, id }); }
  due(n) { if (this.given >= this.max) return null; const i = this.list.findIndex((x) => n - x.n >= this.gap); if (i < 0) return null; this.given += 1; return this.list.splice(i, 1)[0]; }
  mended(id) { this.lost.delete(id); }
  /** The ids for the `miss` of the result. */
  get miss() { return [...this.lost]; }
}

// ---------------------------------------------------------------- players made of rules, for the tests (section 1.8, rule 5)
/** What each player may reach at most (or at least): [from, to] as shares of the visits with the goal. */
export const BOTS = { random: [0, 0.01], still: [0, 0], blind: [0, 0.03], half: [0, 0.25], reader: [0.95, 1] };
/** Plays n visits with every player. make(player, rnd) plays ONE visit and gives back its result ({ goal, clean, skill } or { score }). Returns
 *  { random: { goal, clean, skill }, … } as shares. names: the players to try (keys of BOTS or your own). */
export function bots(make, n = 2000, names = Object.keys(BOTS), seed = 1) {
  const out = {};
  for (const name of names) {
    let s = (seed * 7919 + name.length * 131 + name.charCodeAt(0)) >>> 0; const sum = { goal: 0, clean: 0, skill: 0 };
    const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < n; i++) { const r = make(name, rnd); for (const k of Object.keys(sum)) if (r[k]) sum[k] += 1; }
    out[name] = Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, v / n]));
  }
  return out;
}
/** What is wrong with the numbers of bots(): a list of lines, empty when all is well. limits: other limits for a game, as BOTS. */
export function botFaults(rates, limits = {}) {
  const out = []; for (const [name, r] of Object.entries(rates)) { const lim = limits[name] || BOTS[name]; if (lim && (r.goal < lim[0] || r.goal > lim[1])) out.push(`${name}: ${(r.goal * 100).toFixed(1)}% goals, allowed ${lim[0] * 100}-${lim[1] * 100}%`); } return out;
}
/** The points for the goal star of a game with a prize. */
export const goalOf = (id) => (PRIZES[id] ? PRIZES[id].score : 0);
