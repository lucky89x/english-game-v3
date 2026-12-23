// (13/12, turn 115, the parent chose "Đợt 1: học cho ra học" of docs/PHE_BINH_TOAN_DIEN_2026-12-13.md) Three forms of a question that make
// the child READ a sentence or PRODUCE the answer, beside the old "pick one of three" forms. Pure rules, no DOM.
//   gap   : an example sentence of the word with the word taken out (core/examples.js, 1,028 sentences that nothing asked any more since the
//           word drops of the monsters were removed on 12/12): pick the word that fits
//   type  : the word is read aloud (or its meaning shown when the voice is off): the child TYPES it; a second try shows the first letters
//   build : the words of a sentence in a mixed order: the child puts them back in order
// And the plan of the daily lesson: which five cards, and which form each one takes.
import { exampleOf, gapChoices } from './examples.js';
import { sharesMeaning } from './meaning.js';
import { NAMES } from './explain.js';

const shuffle = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// ---------------------------------------------------------------- gap: the word that fits the sentence
/** Has this card an example sentence, and two other cards of `pool` that may stand beside it? */
export function hasGap(card, pool) { return !!gapQuestion(card, pool, () => 0.5); }
/** { en: the sentence with ___, full: the sentence with the word in, options: three words, a: index of the right one } or null.
 *  The wrong words are cards of the same unit that have a sentence of their own (the sentences of a unit are written so that no other such
 *  word fits) and never a word that is written the same or means the same as the right one. */
export function gapQuestion(card, pool, rnd = Math.random, wrong = 2) {
  const en = card && exampleOf(card.id); if (!en) return null;
  const may = new Set(gapChoices(card.id).map((w) => w.toLowerCase()));
  const others = shuffle((pool || []).filter((c) => c.id !== card.id && c.word !== card.word && !sharesMeaning(c.vi, card.vi) && may.has(c.word.toLowerCase())), rnd).slice(0, wrong);
  if (others.length < wrong) return null;
  const order = shuffle([card, ...others], rnd);
  return { en, full: en.replace('___', card.word), options: order.map((c) => c.word), a: order.indexOf(card) };
}

// ---------------------------------------------------------------- type: the child writes the word
/** What is compared: lower case, one space between words, the three kinds of apostrophe as one. */
export const tidy = (s) => String(s == null ? '' : s).toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim();
const lettersOf = (s) => tidy(s).replace(/[^a-z]/g, '');
/** Can this word be typed on the letter keys? Letters, spaces, hyphens and apostrophes only; 3 to 14 letters. */
export function typeable(word) { const t = tidy(word), n = lettersOf(word).length; return /^[a-z]+(?:[ '-][a-z]+)*$/.test(t) && n >= 3 && n <= 14; }
function distance(a, b) {      // edit distance, with two neighbours changing places as one step
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
/** 'ok' (the same letters: spaces, hyphens and capitals do not count), 'near' (one letter off), 'wrong', or 'empty'. */
export function typeCheck(word, typed) {
  const a = lettersOf(word), b = lettersOf(typed); if (!b) return 'empty';
  if (a === b) return 'ok';
  return distance(a, b) <= 1 ? 'near' : 'wrong';
}
/** The pattern shown above the keys: one "_" a letter, spaces and hyphens kept. open = how many letters of every word are given. */
export function typeHint(word, open = 0) {
  return String(word).split(/([ '-])/).map((part) => (/^[ '-]$/.test(part) ? part : [...part].map((ch, i) => (i < open ? ch.toLowerCase() : '_')).join(''))).join('');
}
/** The letters typed so far laid over the pattern: "sch___ b__" (spaces and hyphens are put in for the child). */
export function typeShown(word, typed) {
  const t = lettersOf(typed); let k = 0;
  return [...String(word)].map((ch) => (/[ '-]/.test(ch) ? ch : k < t.length ? t[k++] : (k++, '_'))).join('') + (t.length > lettersOf(word).length ? t.slice(lettersOf(word).length) : '');
}
/** How many letters the word has (the keys stop taking letters two past it). */
export const typeLength = (word) => lettersOf(word).length;

// ---------------------------------------------------------------- build: the words of a sentence put back in order
/** The pieces of a sentence: one word each, or groups of neighbours when the sentence is longer than `max` words. */
export function pieces(sentence, max = 8) {
  const words = String(sentence).trim().split(/\s+/).filter(Boolean); if (words.length <= max) return words;
  const size = Math.ceil(words.length / max), out = []; for (let i = 0; i < words.length; i += size) out.push(words.slice(i, i + size).join(' '));
  return out;
}
/** Can the sentence be asked in this form? Four words or more (three pieces have too few wrong orders), no gap left in it. */
export const buildable = (sentence) => { const n = String(sentence || '').trim().split(/\s+/).filter(Boolean).length; return n >= 4 && n <= 24 && !String(sentence).includes('___'); };
/** { answer: the pieces in order, tiles: the same pieces mixed (never in the right order) } or null. */
export function buildTiles(sentence, rnd = Math.random, max = 8) {
  if (!buildable(sentence)) return null;
  // (16/12) no clue in the pieces: the capital of the first word (kept for "I" and names) and the full stop or question mark at the end
  // are taken off; the board shows the end mark after the line, and buildSentence puts the sentence back together
  const answer = pieces(sentence, max), last = answer.length - 1, m = /^(.*?)([.?!]+)$/.exec(answer[last]), end = m && m[1] ? m[2] : '';
  if (end) answer[last] = m[1];
  const w0 = answer[0].split(' ')[0].replace(/[^A-Za-z']/g, ''), keep = w0 === 'I' || /^I'/.test(w0) || NAMES.has(w0.replace(/'s$/, '')), cap = /^[A-Z]/.test(answer[0]);
  if (cap && !keep) answer[0] = answer[0][0].toLowerCase() + answer[0].slice(1);
  let tiles = answer;
  for (let n = 0; n < 12 && tiles.join('\u0001') === answer.join('\u0001'); n++) tiles = shuffle(answer, rnd);
  if (tiles.join('\u0001') === answer.join('\u0001')) tiles = [...answer.slice(1), answer[0]];
  return { answer, tiles, end, cap: cap && !keep };
}
/** The sentence the pieces make, with its capital and its end mark back. */
export const buildSentence = (b) => { const s = b.answer.join(' '); return (b.cap ? s[0].toUpperCase() + s.slice(1) : s) + (b.end || ''); };
/** Is the order the child made the sentence? Compared as text, so two pieces written the same may change places. */
export const buildRight = (answer, picked) => Array.isArray(picked) && picked.length === answer.length && picked.every((t, i) => t === answer[i]);
/** How many pieces stand in the right place from the start (what the correction shows in green). */
export const buildLead = (answer, picked) => { let n = 0; while (n < answer.length && picked[n] === answer[n]) n++; return n; };

// ---------------------------------------------------------------- the daily lesson
export const LESSON_WORDS = 5;
/** The five cards of a lesson: up to three NEW words, then words that are DUE again (so every lesson reviews), then any other word.
 *  words: the profile's review rows; due: ids due today (lowest box first). */
export function lessonCards(pool, words, due, rnd = Math.random, n = LESSON_WORDS) {
  const fresh = shuffle(pool.filter((c) => !words[c.id]), rnd), old = due.map((id) => pool.find((c) => c.id === id)).filter(Boolean);
  const seen = shuffle(pool.filter((c) => words[c.id]), rnd).sort((a, b) => words[a.id].box - words[b.id].box);
  const take = [...fresh.slice(0, old.length || seen.length ? 3 : n), ...old, ...seen, ...fresh];
  return [...new Set(take)].slice(0, n);
}
/** The form of each question of the lesson, and one more at the end: a word of the five that the child TYPES.
 *  New words are met in the easy forms first (meaning, the sentence it fits); a word the child already knows is asked in the sentence form
 *  or by ear. opts: { known(card) -> bool, voice: bool, pool: the unit's cards }.
 *  (13/12, turn 116, A2) with the voice on, the third word is heard in its whole SENTENCE ('hear'): the sentence is read, the child picks the word.
 *  Returns [{ card, form }] with form: 'mean' | 'word' | 'listen' | 'hear' | 'gap' | 'type'. */
export function lessonPlan(five, { known = () => false, voice = false, pool = five } = {}) {
  const plan = five.map((card, n) => {
    const gap = hasGap(card, pool);
    if (gap && voice && n === 2) return { card, form: 'hear' };
    if (gap && (known(card) || n % 2 === 1)) return { card, form: 'gap' };
    return { card, form: n % 4 === 0 ? 'mean' : voice ? 'listen' : 'word' };
  });
  if (!plan.some((p) => p.form === 'gap')) { const k = five.findIndex((c, i) => plan[i].form !== 'hear' && hasGap(c, pool)); if (k >= 0) plan[k] = { card: five[k], form: 'gap' }; }      // the heard sentence stays heard; another word is read in its sentence
  const can = five.filter((c) => typeable(c.word)), last = can.find(known) || can[0];      // the typed word: one the child knew before, else the first of the lesson
  if (last) plan.push({ card: last, form: 'type' });
  return plan;
}
