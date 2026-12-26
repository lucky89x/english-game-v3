// (25/12, turn 161) The grammar sentences a child got wrong come back. Words had their boxes (core/review.js); a grammar sentence was explained once and forgotten.
// profile.gram = { g8_u07: { <key of the sentence>: [wrong, right in a row, due day] } }: only sentences that were missed. One comes back from the next day on (never the same
// day: she has just read the answer), a second time three days later; right both times and it is known and taken out. Pure: the day is given.
import { GRAMMAR, grammarFor, asked, noteFor } from './grammar.js';

export const KEEP = 30;      // at most so many sentences of one Unit wait
/** A short key of a sentence: its text could be mended in a later version, then the old key finds nothing and is dropped. */
export const keyOf = (q) => { let h = 5381; for (const c of String(q)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
let at = null;
/** Where a sentence stands: { unit: 'g8_u07', g } by its text or by its key. */
function index() { if (!at) { at = { q: new Map(), key: new Map() }; for (const [unit, list] of Object.entries(GRAMMAR)) for (const g of list) { const x = { unit, g }; if (!at.q.has(g.q)) at.q.set(g.q, x); at.key.set(unit + keyOf(g.q), x); } } return at; }
const plain = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : null), rowsOf = (p) => plain(p && p.gram) || {}, unitOf = (p, u) => plain(rowsOf(p)[u]) || {};
const good = (r) => Array.isArray(r) && r.length === 3 && r.every(Number.isFinite);

/** The day a missed sentence comes back. (25/12, turn 162) Never more than three days ahead: a later date was written while the clock of the computer stood in the future, and the sentence waits for today. */
const dayOf = (r, day) => (r[2] > day + 3 ? day : r[2]);

/** An answer to the sentence q on this day. */
export function note(p, q, ok, day) {
  const x = index().q.get(q); if (!p || !x) return; const k = keyOf(q), all = rowsOf(p), unit = unitOf(p, x.unit), r = good(unit[k]) ? unit[k] : null;
  if (!ok) { p.gram = all; all[x.unit] = unit; for (const y of Object.keys(unit)) if (!index().key.has(x.unit + y)) delete unit[y];      // sentences reworded since
    unit[k] = [(r ? r[0] : 0) + 1, 0, day + 1]; const ks = Object.keys(unit); if (ks.length > KEEP) delete unit[ks.filter((y) => y !== k).sort((a, b) => (unit[a][0] - unit[b][0]) || (unit[a][2] - unit[b][2]))[0]]; return; }
  if (!r || day < dayOf(r, day)) return;      // never missed, or the right answer straight after the wrong one: that shows only that she read it
  if (r[1] >= 1) { delete unit[k]; if (!Object.keys(unit).length) delete all[x.unit]; } else unit[k] = [r[0], 1, day + 3];
}
/** The missed sentences that wait for this grade: [{ unit, g, wrong, due }], the ones that wait longest first. */
export function missed(p, grade) {
  const out = []; for (const unit of Object.keys(rowsOf(p))) if (unit.startsWith(`g${grade}_`)) for (const [k, r] of Object.entries(unitOf(p, unit))) { const x = index().key.get(unit + k); if (x && good(r)) out.push({ unit, g: x.g, wrong: r[0], right: r[1], due: r[2] }); }
  return out.sort((a, b) => a.due - b.due || b.wrong - a.wrong);
}
export const isBack = (p, q, day) => { const x = index().q.get(q), r = x && unitOf(p, x.unit)[keyOf(q)]; return good(r) && dayOf(r, day) <= day; };
/** The memory page of the Unit a sentence belongs to, for a sentence missed twice or more (the answer alone did not help her): { no, name, vi, ex: [en, vi] } or null. */
export function pageFor(p, q) {
  const x = index().q.get(q), r = x && unitOf(p, x.unit)[keyOf(q)]; if (!good(r) || r[0] < 2 || r[1]) return null;
  const m = /^g(\d)_u(\d+)$/.exec(x.unit), n = noteFor(Number(m[1]), Number(m[2])); return n ? { no: Number(m[2]), name: n.name, vi: n.vi, ex: n.ex[0] } : null;
}
/** Right once since it was missed: one more time and it is known. */
export const isHalf = (p, q, day) => isBack(p, q, day) && unitOf(p, index().q.get(q).unit)[keyOf(q)][1] === 1;
/** n sentences to ask now: the first half (at least one) are missed ones whose day has come, of any Unit of the grade; the rest are of this Unit and not in the book at all
 *  (a missed one waits for its day), unless the Unit has too few others. The LAST one of several is therefore never an old one: it may be a sentence to put in order, which shows the right form. */
export function ask(p, grade, unit, n, day, rnd = Math.random) {
  if (!grammarFor(grade, unit, 1e3).length) return [];      // a Unit without grammar asks words only
  const back = missed(p, grade).filter((x) => dayOf([0, 0, x.due], day) <= day).slice(0, Math.max(1, Math.floor(n / 2))).map((x) => x.g), key = `g${grade}_u${String(unit).padStart(2, '0')}`, rows = unitOf(p, key); asked(back);
  return [...back, ...(back.length < n ? grammarFor(grade, unit, n - back.length, rnd, (g) => back.includes(g) || good(rows[keyOf(g.q)])) : [])];
}
/** For the parents: the grammar a child still misses, by Unit: [{ no, name, n, wrong, ex }], the most trouble first. */
export function troubles(p, grade) {
  const by = {}; for (const x of missed(p, grade)) { const no = Number(x.unit.slice(4)), t = by[no] || (by[no] = { no, name: (noteFor(grade, no) || {}).name || '', n: 0, half: 0, wrong: 0, ex: '', top: 0 }); t.n += 1; if (x.right) t.half += 1; t.wrong += x.wrong; if (x.wrong > t.top) { t.top = x.wrong; t.ex = x.g.q.replace('___', x.g.options[x.g.a]); } }
  return Object.values(by).sort((a, b) => b.wrong - a.wrong || a.no - b.no).map(({ top, ...t }) => t);
}
