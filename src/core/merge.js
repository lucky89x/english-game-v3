// (26/12, turn 163) Two saves of the same family become one. Before, the save that was written last simply took the place of the other: a second browser tab, or a second computer
// that shares Documents through OneDrive, could wipe out an evening or a whole child, and nobody was told. Pure rules; save.js decides when to call them.
//
//   p.marks  { machine: number }  who saved this child, and when for the last time on each machine. A copy whose marks are all in the other copy is an OLDER copy of it: it may go.
//                                 The numbers of one machine only grow, even when its clock is put back, and are never compared with those of another machine.
//   p.sum    level, EXP, gold, words at the last mark. When it does not fit, a game from before this turn has played the child: the marks prove nothing.
//   p.back   the child was taken back (import, restore) after the deletion of that moment.
//   s.gone   [{ id, at, marks }] the last 20 children deleted on purpose. Without this list a child who is only missing is always kept.
//
// Two copies that both have something of their own: the one that is farther stays, the other is handed back in `lost` and the caller puts it aside.
import { learned } from './review.js';

export const GONE_MAX = 20, MARKS_MAX = 12;
const n = (x) => Number(x) || 0;
const marksOf = (p) => (p.marks && typeof p.marks === 'object' && !Array.isArray(p.marks) ? p.marks : {});
const goneOf = (s) => (Array.isArray(s.gone) ? s.gone.filter((g) => g && g.id) : []);
const sumOf = (p) => [p.stats.level, p.stats.exp, p.stats.gold, Object.keys(p.words || {}).length].join();
/** The child without what changes by only standing there (marks, place, minutes, health). */
export function body(p) {
  const { marks: _m, sum: _s, back: _b, region: _r, time: _t, created: _c, ...q } = p, { hp: _h, ...stats } = p.stats || {}; return JSON.stringify({ ...q, stats });
}
/** The game on this machine saved the child: called at every save of the child who plays, so it only counts. */
export function stamp(p, machine, now = Date.now()) {
  const m = { ...marksOf(p) }; m[machine] = Math.max(now, n(m[machine]) + 1);
  const ids = Object.keys(m); if (ids.length > MARKS_MAX) for (const id of ids.filter((x) => x !== machine).sort((a, b) => m[a] - m[b]).slice(0, ids.length - MARKS_MAX)) delete m[id];
  p.marks = m; p.sum = sumOf(p); return p;
}
const both = (a, b) => { const out = { ...marksOf(a) }; for (const [k, v] of Object.entries(marksOf(b))) out[k] = Math.max(n(out[k]), n(v)); return out; };
/** Is everything in x also in the copy with these marks? */
const covers = (marks, x) => Object.keys(marksOf(x)).every((id) => n(marks[id]) >= n(x.marks[id]));
const within = (x, marks) => { const k = Object.keys(marksOf(x)); return k.length > 0 && x.sum === sumOf(x) && covers(marks, x); };
/** Which of two copies stays: one the parent put there on purpose (a file, a copy of another day) which the other has not seen; else the farther one: level, EXP, words, then the later save. Both windows must give the same answer, so a full tie is broken by the text. */
function farther(a, b) {
  const key = (p) => [n(p.back), p.stats.level, p.stats.exp, learned(p.words || {}), Math.max(0, ...Object.values(marksOf(p)).map(n))], x = key(a), y = key(b);
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return body(a) >= body(b);
}
/** The child is deleted on purpose. The list remembers it, so that an older copy does not bring the child back. */
export function dropChild(store, id, now = Date.now()) {
  const i = store.profiles.findIndex((p) => p.id === id && !p.admin); if (i < 0) return null;
  const [p] = store.profiles.splice(i, 1); store.gone = [...goneOf(store).filter((g) => g.id !== id), { id, at: Math.max(now, n(p.back) + 1), marks: marksOf(p) }].slice(-GONE_MAX); return p;
}
/** The child p is put into the store on purpose (a file, a copy of another day), in the place of `old` when there is one: it counts as newer than all that is known of the child. */
export function settle(store, p, old, machine, now = Date.now()) {
  const g = goneOf(store).find((x) => x.id === p.id); p.marks = both(p, old || {}); if (g) p.marks = both(p, g);
  p.back = Math.max(now, n(p.back), old ? n(old.back) + 1 : 0, g ? n(g.at) : 0); if (g) store.gone = goneOf(store).filter((x) => x !== g); return stamp(p, machine, now);
}
/** A child who is in a store lives there, whatever its list says (a game from before this turn does not know the list). */
function tidy(s) { for (const g of goneOf(s)) { const p = s.profiles.find((x) => x.id === g.id); if (p) p.back = Math.max(n(p.back), n(g.at)); } s.gone = goneOf(s).filter((g) => !s.profiles.some((p) => p.id === g.id)); }
/** Very old saves all called their only child 'legacy': on two computers these are two children. The one made later gets an id of its own, the same on every machine. */
function twoLegacy(a, b) {
  const x = a.profiles.find((p) => p.id === 'legacy'), y = b.profiles.find((p) => p.id === 'legacy'); if (!x || !y || x.name === y.name || x.created === y.created) return;
  const p = Date.parse(x.created) > Date.parse(y.created) ? x : y; p.id = 'legacy-' + n(Date.parse(p.created)).toString(36);
}
/** Puts everything of `theirs` into `mine` (in place: the game holds these objects). `theirs` must be a fresh copy: its objects are used.
 *  base: the save both started from, or null. apart: `theirs` was NOT made from base (OneDrive may put an older file, or one played without the net, in the place of ours): the
 *  children are judged by their marks alone, base only helps to add up the family ship. A window of this game always saves
 *  with a higher number (seq) than what it read; a lower one is a tab with a game from before this turn, which writes back what it has held for hours: `apart` too. active: the profile object being played here: it is never changed under the game.
 *  Returns { lost: [{ p, why: 'other'|'gone', sure }] copies that had something of their own, sure: that is proven,
 *            active: '' | 'other' | 'gone' (the child being played here was taken over by the other save, or deleted there), won: she stayed although the other save had changed her too }. */
export function mergeStores(mine, theirs, { base = null, apart = false, active = null, machine = 'x', now = Date.now() } = {}) {
  const out = { lost: [], active: '', won: false }; tidy(mine); tidy(theirs); twoLegacy(mine, theirs);
  const kin = !!base && !apart && n(theirs.seq) > n(base.seq), first = (id) => (kin ? base.profiles.find((p) => p.id === id) : null), same = (a, b) => !!a && !!b && body(a) === body(b);
  const level = (a, b) => JSON.stringify(marksOf(a)) === JSON.stringify(marksOf(b)) && sumOf(a) === sumOf(b), still = (p, b) => !!b && (same(p, b) || level(p, b));      // still: nobody has played the child since (drawing her house may add an empty list)
  const buried = (s, p) => { const g = s.gone.find((x) => x.id === p.id); return g && !(n(p.back) >= n(g.at)) ? g : null; };
  const bury = (p, g) => { if (!p.admin && !still(p, first(p.id)) && !within(p, marksOf(g))) out.lost.push({ p, why: 'gone', sure: true }); };
  for (const t of theirs.profiles) {
    const i = mine.profiles.findIndex((p) => p.id === t.id), m = mine.profiles[i];
    if (!m) { const g = buried(mine, t); if (g) bury(t, g); else if (!(t.admin && mine.profiles.some((p) => p.admin))) mine.profiles.push(t); continue; }
    const b = first(t.id), marks = both(m, t), back = Math.max(n(m.back), n(t.back)), eq = same(m, t); let take = false, fight = false;
    // nothing played differs, but the minutes and the place may: the copy that was saved later has them
    if (eq) take = m !== active && covers(marksOf(t), m) && !covers(marksOf(m), t);
    else {
      if (still(t, b)) take = m !== active && same(m, b);
      else if (still(m, b)) take = true;
      else if (!b && level(m, t) && Object.keys(marksOf(m)).length) take = m !== active && n(theirs.seq) > n(mine.seq);
      else { const old = !b && within(m, marksOf(t)), older = !b && within(t, marksOf(m)); if (old !== older) take = old; else { fight = true; take = !farther(m, t); } }
    }
    const win = take ? t : m, lose = take ? m : t; if (fight && !win.admin) out.lost.push({ p: JSON.parse(JSON.stringify(lose)), why: 'other', sure: !!b || (within(m, marksOf(m)) && within(t, marksOf(t))) });
    if (take && m === active) { mine.profiles[i] = t; out.active = 'other'; } else if (take) { for (const k of Object.keys(m)) delete m[k]; Object.assign(m, t); } else if (fight && m === active) out.won = true;
    const p = mine.profiles[i], fits = p.sum === sumOf(p); p.marks = marks; if (back) p.back = back; if (fight || !fits) stamp(p, machine, now);
  }
  for (const m of [...mine.profiles]) {
    if (theirs.profiles.some((p) => p.id === m.id)) continue;
    const g = buried(theirs, m); if (!g) continue;
    bury(m, g); mine.profiles.splice(mine.profiles.indexOf(m), 1); if (m === active) out.active = 'gone';
  }
  const gone = new Map(); for (const g of [...mine.gone, ...theirs.gone]) { const o = gone.get(g.id); gone.set(g.id, o ? { ...(n(g.at) > n(o.at) ? g : o), marks: both(o, g) } : g); }
  mine.gone = [...gone.values()].filter((g) => !mine.profiles.some((p) => p.id === g.id)).sort((a, b) => n(a.at) - n(b.at)).slice(-GONE_MAX); if (!mine.gone.length) delete mine.gone;
  mine.family = family(mine.family, theirs.family, base && base.family); if (!mine.family) delete mine.family;
  for (const k of Object.keys(theirs)) if (!(k in mine)) mine[k] = theirs[k];
  mine.seq = Math.max(n(mine.seq), n(theirs.seq)); if (!mine.profiles.some((p) => p.id === mine.last)) mine.last = theirs.last || '';
  return out;
}
/** The family ship and the weekly board (family.js): what each window added since the common save is added up; without a common save the higher number counts. A ship reward is never paid twice. */
function family(m, t, b) {
  if (!m || !t) return m || t;
  const add = (x, y, z) => (z == null ? Math.max(n(x), n(y)) : Math.max(n(x), n(y), n(x) + n(y) - n(z))), most = (x, y, z) => Object.fromEntries([...new Set([...Object.keys(x || {}), ...Object.keys(y || {})])].map((k) => [k, add((x || {})[k], (y || {})[k], z ? n(z[k]) : null)]));
  const out = { ...t, ...m, pts: add(m.pts, t.pts, b ? n(b.pts) : null), claimed: most(m.claimed, t.claimed, null) };
  if (n(m.week) !== n(t.week)) { const w = n(m.week) > n(t.week) ? m : t; return { ...out, week: w.week, scores: w.scores, last: w.last, snap: w.snap }; }
  return { ...out, scores: most(m.scores, t.scores, b && n(b.week) === n(m.week) ? b.scores || {} : null), last: m.last || t.last, snap: { ...t.snap, ...m.snap } };
}
