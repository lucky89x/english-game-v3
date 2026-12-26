// (25/12, turn 158) What the word book (key B, ui/wordbook.js) shows: the words of the twelve Units of the child's grade, how well the child knows each one, and a
// search in both languages. Pure: reads the review rows (core/review.js) and never writes them; looking into the book teaches and pays nothing.
import { exampleOf } from './examples.js';
import { dueNow } from './review.js';
import { BOOK_SENTENCES } from './booksentences.js';
import { DICT, PHRASES } from './explain.js';

export const KNOWN_BOX = 3;      // answered right on three different days (core/review.js: one box a day)
/** 'known' · 'learning' (met, not sure yet) · 'new' (never asked). */
export const stateOf = (row) => (!row ? 'new' : (row.box || 0) >= KNOWN_BOX ? 'known' : 'learning');
/** Should this word be looked at again today? Missed and not climbed again, or its day has come. */
export const again = (row, today) => !!row && ((row.wrong > 0 && row.box < 2) || dueNow(row, today));

const uid = (grade, n) => `g${grade}_u${String(n).padStart(2, '0')}`;
/** All words of one Unit (1-12) as [{ id, word, vi, unit, state, again, right, wrong }]; no word is left out, however long. */
export function wordsOf(units, grade, n, words = {}, today = 0) {
  const u = units && units[n - 1], out = [], had = new Set(); if (!u) return out;
  for (const v of u.vocabulary || []) {
    const id = `${uid(grade, n)}:${v.word.toLowerCase()}`; if (had.has(id)) continue; had.add(id); const row = words[id];
    out.push({ id, word: v.word, vi: v.vi, unit: n, state: stateOf(row), again: again(row, today), right: (row && row.right) || 0, wrong: (row && row.wrong) || 0 });
  }
  return out;
}
/** (26/12, turn 162) The meanings of the words the parents' page names. It is opened in the parents' own account, whose words are of another grade: the page asks for the files
 *  of the grades in its list. A child who changed grade has words of both. */
export const gradesOf = (ids) => [...new Set(ids.map((id) => /^g([6-9])_u\d\d:/.exec(id)).filter(Boolean).map((m) => Number(m[1])))].sort();
/** All meanings of one grade: Map 'g8_u03:word' -> Vietnamese. */
export function meanings(units, grade) { const m = new Map(); for (let n = 1; n <= 12; n++) for (const w of wordsOf(units, grade, n)) m.set(w.id, w.vi); return m; }
/** The meaning of one word: by: { 6: Map, 8: Map … }, marks: the places of the forest, whose words ('forest:cave') belong to no Unit. '' when it is not known (yet). */
export function meaningOf(by, id, marks = []) { const g = /^g(\d)_/.exec(id), mark = g ? null : marks.find((l) => 'forest:' + l.en === id); return (g && by[g[1]] && by[g[1]].get(id)) || (mark && mark.vi) || ''; }
export const countOf = (list) => { const c = { all: list.length, known: 0, learning: 0, new: 0, again: 0 }; for (const w of list) { c[w.state] += 1; if (w.again) c.again += 1; } return c; };
export const FILTERS = [['all', 'Tất cả'], ['again', 'Cần ôn'], ['learning', 'Đang học'], ['known', 'Đã thuộc'], ['new', 'Mới']];
export const filtered = (list, f) => (f === 'all' ? list : f === 'again' ? list.filter((w) => w.again) : list.filter((w) => w.state === f));

/** Lower case, no accents, đ = d: "truong" finds "trường học". */
export const plain = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
/** Words of all Units whose English or Vietnamese has `q` in it: whole word first, then the ones that begin with it. */
export function search(units, grade, q, words = {}, today = 0) {
  const key = plain(q); if (!key) return []; const hits = [], typed = String(q).toLowerCase().normalize('NFC').trim(), marked = typed !== key;      // typed with accents: 'trường' means trường, 'trưởng' comes after it
  for (let n = 1; n <= 12; n++) for (const w of wordsOf(units, grade, n, words, today)) {
    const en = plain(w.word), vi = plain(w.vi), padE = ` ${en} `, padV = ` ${vi.replace(/[(),;]/g, ' ')} `;
    const rank = en === key ? 0 : en.startsWith(key) ? 1 : padE.includes(` ${key} `) || padV.includes(` ${key} `) ? 2 : padE.includes(` ${key}`) || padV.includes(` ${key}`) ? 3 : key.length > 2 && (en.includes(key) || vi.includes(key)) ? 4 : -1;
    if (rank >= 0) hits.push([marked && !w.vi.toLowerCase().normalize('NFC').includes(typed) ? rank + 10 : rank, hits.length, w]);
  }
  return hits.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((h) => h[2]);
}
/** Other words of the game (core/explain.js: some 3,000 with their meaning) for a search: 'school' is in no Unit of grade 8, and a book that says "not found" helps nobody. have: the words
 *  already found. They belong to no Unit (unit 0, state 'extra') and are never counted. */
export function extras(q, have = [], most = 15) {
  const key = plain(q), typed = String(q).toLowerCase().normalize('NFC').trim(); if (key.length < 2) return []; const had = new Set(have.map((w) => w.word.toLowerCase())), hits = [];
  for (const [en, vi] of [...PHRASES, ...DICT]) {
    if (had.has(en)) continue; const v = ` ${plain(vi).replace(/[(),;:]/g, ' ')} `;
    const rank = en === key ? 0 : v.trim() === key ? 1 : en.startsWith(key) ? 2 : v.startsWith(` ${key} `) ? 3 : v.includes(` ${key} `) ? 4 : -1;
    if (rank < 0) continue; had.add(en); hits.push([(typed !== key && !vi.toLowerCase().normalize('NFC').includes(typed) ? 10 : 0) + rank, en.length, { id: 'x:' + en, word: en, vi, unit: 0, state: 'extra', again: false, right: 0, wrong: 0 }]);
  }
  return hits.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, most).map((h) => h[2]);
}
/** The sentence of a word, cut at the word: [before, word, after]; null when none was written. */
export function sentenceOf(id, word) {
  const k = String(id).indexOf(':'), own = k > 0 && BOOK_SENTENCES[id.slice(0, k)], b = own && own[id.slice(k + 1)]; if (b) { const [x, rest] = b.split('[['), [y, z] = rest.split(']]'); return [x, y, z]; }
  const s = exampleOf(id); if (!s || !s.includes('___')) return null;
  const i = s.indexOf('___'), before = s.slice(0, i), first = !before.trim() || /[.!?]\s*$/.test(before);      // the first word of a sentence has a capital letter
  return [before, first ? word[0].toUpperCase() + word.slice(1) : word, s.slice(i + 3)];
}
